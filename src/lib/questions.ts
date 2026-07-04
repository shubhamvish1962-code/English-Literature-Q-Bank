import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface QuestionRow {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: "A" | "B" | "C" | "D";
  year: number;
  session: string | null;
  paper: string | null;
  tags: { id: string; name: string; category: string }[];
}

interface RawQuestion {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  year: number;
  session: string | null;
  paper: string | null;
  question_tags: { tags: { id: string; name: string; category: string } | null }[] | null;
}

function normalize(rows: RawQuestion[]): QuestionRow[] {
  return rows.map((r) => ({
    id: r.id,
    question_text: r.question_text,
    option_a: r.option_a,
    option_b: r.option_b,
    option_c: r.option_c,
    option_d: r.option_d,
    correct_answer: r.correct_answer as "A" | "B" | "C" | "D",
    year: r.year,
    session: r.session,
    paper: r.paper,
    tags: (r.question_tags ?? [])
      .map((qt) => qt.tags)
      .filter((t): t is { id: string; name: string; category: string } => t !== null),
  }));
}

export interface SearchParams {
  q: string;
  yearMin?: number | null;
  yearMax?: number | null;
  sessions: string[];
  papers: string[];
  categories: string[];
  tagId?: string | null;
  sort: "asc" | "desc";
  limit?: number;
}

export async function searchQuestionsClient(data: SearchParams): Promise<{ rows: QuestionRow[] }> {
  const limit = data.limit ?? 200;

  // If a tagId is provided, use it directly. Otherwise fuzzy-match against tag names.
  let matchedTagIds: string[] = [];
  if (data.tagId) {
    matchedTagIds = [data.tagId];
  } else if (data.q.trim().length >= 2) {
    const { data: tagMatches } = await supabase
      .from("tags")
      .select("id")
      .ilike("name", `%${data.q.trim()}%`)
      .limit(50);
    matchedTagIds = (tagMatches ?? []).map((t) => t.id);
  }

  let query = supabase
    .from("questions")
    .select(
      "id, question_text, option_a, option_b, option_c, option_d, correct_answer, year, session, paper, question_tags!inner(tags(id, name, category))",
    )
    .order("year", { ascending: data.sort === "asc" })
    .order("created_at", { ascending: true })
    .limit(limit);

  // Filters
  if (data.yearMin != null) query = query.gte("year", data.yearMin);
  if (data.yearMax != null) query = query.lte("year", data.yearMax);
  if (data.sessions.length > 0) query = query.in("session", data.sessions);
  if (data.papers.length > 0) query = query.in("paper", data.papers);

  // Search: match by text OR by matched tag ids
  if (data.tagId) {
    query = query.eq("question_tags.tag_id", data.tagId);
  } else if (data.q.trim().length >= 2) {
    const orParts: string[] = [`question_text.ilike.%${data.q.trim()}%`];
    query = query.or(orParts.join(","));
  }

  const { data: textRows, error } = await query;
  if (error) throw new Error(error.message);
  let rows = normalize((textRows ?? []) as unknown as RawQuestion[]);

  // Second fetch: questions matching tag ids from the search term
  if (!data.tagId && matchedTagIds.length > 0 && data.q.trim().length >= 2) {
    let byTagQuery = supabase
      .from("questions")
      .select(
        "id, question_text, option_a, option_b, option_c, option_d, correct_answer, year, session, paper, question_tags!inner(tag_id, tags(id, name, category))",
      )
      .in("question_tags.tag_id", matchedTagIds)
      .order("year", { ascending: data.sort === "asc" })
      .limit(limit);
    if (data.yearMin != null) byTagQuery = byTagQuery.gte("year", data.yearMin);
    if (data.yearMax != null) byTagQuery = byTagQuery.lte("year", data.yearMax);
    if (data.sessions.length > 0) byTagQuery = byTagQuery.in("session", data.sessions);
    if (data.papers.length > 0) byTagQuery = byTagQuery.in("paper", data.papers);

    const { data: tagRows } = await byTagQuery;
    const extra = normalize((tagRows ?? []) as unknown as RawQuestion[]);
    const seen = new Set(rows.map((r) => r.id));
    for (const r of extra) {
      if (!seen.has(r.id)) rows.push(r);
    }
    rows.sort((a, b) => (data.sort === "asc" ? a.year - b.year : b.year - a.year));
  }

  // Optional category filter
  if (data.categories.length > 0) {
    const cats = new Set(data.categories);
    rows = rows.filter((r) => r.tags.some((t) => cats.has(t.category)));
  }

  return { rows };
}

export function useSearchQuestions() {
  return useMutation({
    mutationFn: (params: SearchParams) => searchQuestionsClient(params),
  });
}

export function useStats() {
  return useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const [{ count: qCount }, { count: tCount }, { data: years }] = await Promise.all([
        supabase.from("questions").select("*", { count: "exact", head: true }),
        supabase.from("tags").select("*", { count: "exact", head: true }),
        supabase.from("questions").select("year").order("year"),
      ]);
      const uniqueYears = [...new Set((years ?? []).map((y) => y.year))].sort(
        (a, b) => a - b,
      );
      return {
        questionCount: qCount ?? 0,
        tagCount: tCount ?? 0,
        years: uniqueYears,
      };
    },
  });
}

export function useAllTags() {
  return useQuery({
    queryKey: ["tags"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tags")
        .select("id, name, category, question_tags(count)")
        .order("name");
      if (error) throw new Error(error.message);
      return (data ?? []).map((t) => ({
        id: t.id,
        name: t.name,
        category: t.category,
        count:
          Array.isArray(t.question_tags) && t.question_tags.length > 0
            ? (t.question_tags[0] as unknown as { count: number }).count
            : 0,
      }));
    },
  });
}

export function useTagByName(name: string) {
  return useQuery({
    queryKey: ["tag", name],
    queryFn: async () => {
      const { data: tag, error } = await supabase
        .from("tags")
        .select("id, name, category")
        .ilike("name", name)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return tag;
    },
  });
}

export function useTagQuestions(tagId: string | undefined, sort: "asc" | "desc" = "asc") {
  return useQuery({
    queryKey: ["tag-questions", tagId],
    queryFn: () =>
      searchQuestionsClient({
        q: "",
        tagId: tagId!,
        sort,
        sessions: [],
        categories: [],
        papers: [],
      }),
    enabled: !!tagId,
  });
}
