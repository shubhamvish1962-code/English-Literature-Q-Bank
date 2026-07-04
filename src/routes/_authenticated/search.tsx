import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useSearchQuestions, useStats, type QuestionRow } from "@/lib/questions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ArrowDownAZ, ArrowUpAZ, CalendarClock, Filter, Search as SearchIcon } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export const Route = createFileRoute("/_authenticated/search")({
  component: SearchPage,
});

const CATEGORIES = [
  { key: "author", label: "Author" },
  { key: "period", label: "Period" },
  { key: "genre", label: "Genre" },
  { key: "theory", label: "Theory" },
  { key: "device", label: "Device" },
  { key: "other", label: "Other" },
];

const SESSIONS = ["June", "December", "August", "January", "November"];

function SearchPage() {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"asc" | "desc">("asc");
  const [yearMin, setYearMin] = useState<string>("");
  const [yearMax, setYearMax] = useState<string>("");
  const [sessions, setSessions] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState("");

  const stats = useStats();
  const mutation = useSearchQuestions();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(q);
    mutation.mutate({
      q,
      sort,
      yearMin: yearMin ? Number(yearMin) : null,
      yearMax: yearMax ? Number(yearMax) : null,
      sessions,
      categories,
      papers: [],
    });
  };

  const rows = mutation.data?.rows ?? [];
  const showEmpty = stats.data && stats.data.questionCount === 0;

  return (
    <div className="space-y-6">
      <section>
        <h1 className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
          Search the question bank
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {stats.data ? (
            <>
              {stats.data.questionCount} questions ·{" "}
              {stats.data.years.length > 0
                ? `${stats.data.years[0]}–${stats.data.years[stats.data.years.length - 1]}`
                : "no years yet"}{" "}
              · {stats.data.tagCount} tags
            </>
          ) : (
            "Loading…"
          )}
        </p>
      </section>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search: Shakespeare, Modernist, Bildungsroman…"
            className="pl-9 h-11"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" className="h-11 px-5" disabled={mutation.isPending}>
            {mutation.isPending ? "Searching…" : "Search"}
          </Button>
          <FiltersSheet
            yearMin={yearMin} setYearMin={setYearMin}
            yearMax={yearMax} setYearMax={setYearMax}
            sessions={sessions} setSessions={setSessions}
            categories={categories} setCategories={setCategories}
            years={stats.data?.years ?? []}
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-11 w-11"
            onClick={() => setSort(sort === "asc" ? "desc" : "asc")}
            title={sort === "asc" ? "Oldest first" : "Newest first"}
          >
            {sort === "asc" ? <ArrowUpAZ className="h-4 w-4" /> : <ArrowDownAZ className="h-4 w-4" />}
          </Button>
        </div>
      </form>

      {showEmpty && (
        <Card className="border-dashed p-8 text-center">
          <h3 className="font-serif text-lg font-medium">No questions yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Send your PDFs to the assistant and they'll be parsed and inserted here.
          </p>
        </Card>
      )}

      {mutation.isSuccess && (
        <ResultsList
          rows={rows}
          searchTerm={submitted}
          onOpenChronology={() => null}
        />
      )}
      {mutation.isError && (
        <p className="text-sm text-destructive">
          Search failed: {(mutation.error as Error).message}
        </p>
      )}
    </div>
  );
}

function FiltersSheet(props: {
  yearMin: string; setYearMin: (v: string) => void;
  yearMax: string; setYearMax: (v: string) => void;
  sessions: string[]; setSessions: (v: string[]) => void;
  categories: string[]; setCategories: (v: string[]) => void;
  years: number[];
}) {
  const activeCount =
    (props.yearMin ? 1 : 0) + (props.yearMax ? 1 : 0) + props.sessions.length + props.categories.length;
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button type="button" variant="outline" className="h-11 gap-1">
          <Filter className="h-4 w-4" /> Filters
          {activeCount > 0 && (
            <Badge variant="secondary" className="ml-1 h-5 min-w-5 rounded-full px-1.5">
              {activeCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-sm">
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
        </SheetHeader>
        <div className="mt-6 space-y-6 px-4">
          <div>
            <Label className="text-sm">Year range</Label>
            <div className="mt-2 flex items-center gap-2">
              <Input
                inputMode="numeric" placeholder="From"
                value={props.yearMin} onChange={(e) => props.setYearMin(e.target.value)}
              />
              <span className="text-muted-foreground">–</span>
              <Input
                inputMode="numeric" placeholder="To"
                value={props.yearMax} onChange={(e) => props.setYearMax(e.target.value)}
              />
            </div>
            {props.years.length > 0 && (
              <p className="mt-1.5 text-xs text-muted-foreground">
                Available: {props.years[0]}–{props.years[props.years.length - 1]}
              </p>
            )}
          </div>
          <div>
            <Label className="text-sm">Session</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {SESSIONS.map((s) => (
                <label key={s} className="flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm">
                  <Checkbox
                    checked={props.sessions.includes(s)}
                    onCheckedChange={(v) =>
                      props.setSessions(v ? [...props.sessions, s] : props.sessions.filter((x) => x !== s))
                    }
                  />
                  {s}
                </label>
              ))}
            </div>
          </div>
          <div>
            <Label className="text-sm">Tag category</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <label key={c.key} className="flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm">
                  <Checkbox
                    checked={props.categories.includes(c.key)}
                    onCheckedChange={(v) =>
                      props.categories.includes(c.key)
                        ? props.setCategories(props.categories.filter((x) => x !== c.key))
                        : props.setCategories([...props.categories, c.key])
                    }
                  />
                  {c.label}
                </label>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function ResultsList({
  rows,
  searchTerm,
  showChronology = true,
}: {
  rows: QuestionRow[];
  searchTerm?: string;
  showChronology?: boolean;
  onOpenChronology?: () => void;
}) {
  const [view, setView] = useState<"list" | "chronology">("list");
  const chronology = useMemo(() => buildChronology(rows), [rows]);

  if (rows.length === 0) {
    return (
      <Card className="border-dashed p-8 text-center">
        <h3 className="font-serif text-lg font-medium">No matches</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Try a different keyword, or clear filters.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {rows.length} question{rows.length === 1 ? "" : "s"}
          {searchTerm ? <> for "<span className="text-foreground">{searchTerm}</span>"</> : null}
        </p>
        {showChronology && (
          <div className="flex overflow-hidden rounded-md border text-sm">
            <button
              className={`px-3 py-1.5 ${view === "list" ? "bg-accent text-foreground" : "text-muted-foreground"}`}
              onClick={() => setView("list")}
            >
              Questions
            </button>
            <button
              className={`px-3 py-1.5 border-l ${view === "chronology" ? "bg-accent text-foreground" : "text-muted-foreground"}`}
              onClick={() => setView("chronology")}
            >
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="h-3.5 w-3.5" /> Chronology
              </span>
            </button>
          </div>
        )}
      </div>

      {view === "list" ? (
        <div className="space-y-4">
          {rows.map((row) => <QuestionCard key={row.id} row={row} />)}
        </div>
      ) : (
        <ChronologyView data={chronology} />
      )}
    </div>
  );
}

function QuestionCard({ row }: { row: QuestionRow }) {
  const opts: { key: "A" | "B" | "C" | "D"; text: string }[] = [
    { key: "A", text: row.option_a },
    { key: "B", text: row.option_b },
    { key: "C", text: row.option_c },
    { key: "D", text: row.option_d },
  ];
  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Badge variant="secondary" className="font-medium">{row.year}</Badge>
        {row.session && <Badge variant="outline">{row.session}</Badge>}
        {row.paper && <Badge variant="outline">{row.paper}</Badge>}
      </div>
      <p className="font-serif text-[1.05rem] leading-relaxed text-foreground sm:text-lg">
        {row.question_text}
      </p>
      <ol className="mt-4 space-y-2">
        {opts.map((o) => {
          const isCorrect = o.key === row.correct_answer;
          return (
            <li
              key={o.key}
              className={
                "flex gap-3 rounded-md border px-3 py-2 text-sm leading-relaxed " +
                (isCorrect
                  ? "border-correct/40 bg-correct-surface text-foreground"
                  : "border-border bg-background")
              }
            >
              <span
                className={
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold " +
                  (isCorrect ? "bg-correct text-correct-foreground" : "bg-muted text-muted-foreground")
                }
              >
                {o.key}
              </span>
              <span className="pt-0.5">{o.text}</span>
            </li>
          );
        })}
      </ol>
      {row.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {row.tags.map((t) => (
            <Link
              key={t.id}
              to="/tag/$name"
              params={{ name: t.name }}
              className="rounded-full border bg-secondary px-2 py-0.5 text-xs text-secondary-foreground hover:bg-accent"
            >
              {t.name}
            </Link>
          ))}
        </div>
      )}
    </Card>
  );
}

function buildChronology(rows: QuestionRow[]) {
  const buckets = new Map<number, { session: string | null; count: number }[]>();
  for (const r of rows) {
    if (!buckets.has(r.year)) buckets.set(r.year, []);
    const arr = buckets.get(r.year)!;
    const existing = arr.find((x) => x.session === r.session);
    if (existing) existing.count += 1;
    else arr.push({ session: r.session, count: 1 });
  }
  return [...buckets.entries()].sort(([a], [b]) => a - b);
}

function ChronologyView({ data }: { data: [number, { session: string | null; count: number }[]][] }) {
  if (data.length === 0) return null;
  const max = Math.max(...data.map(([, s]) => s.reduce((n, x) => n + x.count, 0)));
  return (
    <Card className="p-5 sm:p-6">
      <h3 className="font-serif text-lg font-semibold">Frequency over time</h3>
      <p className="mt-1 text-sm text-muted-foreground">Years in which this topic appeared, with counts.</p>
      <div className="mt-5 space-y-3">
        {data.map(([year, sessions]) => {
          const total = sessions.reduce((n, s) => n + s.count, 0);
          return (
            <div key={year} className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3">
              <span className="font-serif text-sm font-medium text-muted-foreground">{year}</span>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-correct"
                  style={{ width: `${(total / max) * 100}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">
                {total} · {sessions.map((s) => `${s.session ?? "—"} (${s.count})`).join(", ")}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
