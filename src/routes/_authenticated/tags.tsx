import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useAllTags } from "@/lib/questions";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Search as SearchIcon } from "lucide-react";

export const Route = createFileRoute("/_authenticated/tags")({
  component: TagsPage,
});

const CATEGORY_ORDER = ["author", "period", "genre", "theory", "device", "other"] as const;
const CATEGORY_LABEL: Record<string, string> = {
  author: "Authors",
  period: "Periods & Movements",
  genre: "Genres",
  theory: "Theory & Theorists",
  device: "Devices & Terms",
  other: "Other",
};

function TagsPage() {
  const q = useAllTags();
  const [filter, setFilter] = useState("");

  const tags = (q.data ?? []).filter((t) => t.name.toLowerCase().includes(filter.toLowerCase()));
  const grouped = new Map<string, typeof tags>();
  for (const t of tags) {
    if (!grouped.has(t.category)) grouped.set(t.category, []);
    grouped.get(t.category)!.push(t);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">Browse tags</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Click any tag to see every question under it.
        </p>
      </div>

      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter tags…"
          className="pl-9 h-11"
        />
      </div>

      {q.isLoading && <p className="text-sm text-muted-foreground">Loading tags…</p>}

      {q.data && tags.length === 0 && (
        <Card className="border-dashed p-8 text-center">
          <h3 className="font-serif text-lg font-medium">No tags yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Tags will appear here once questions have been imported.
          </p>
        </Card>
      )}

      {CATEGORY_ORDER.map((cat) => {
        const list = grouped.get(cat);
        if (!list || list.length === 0) return null;
        return (
          <section key={cat}>
            <h2 className="mb-2 font-serif text-lg font-semibold">{CATEGORY_LABEL[cat]}</h2>
            <div className="flex flex-wrap gap-1.5">
              {list
                .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
                .map((t) => (
                  <Link
                    key={t.id}
                    to="/tag/$name"
                    params={{ name: t.name }}
                    className="rounded-full border bg-card px-3 py-1 text-sm hover:bg-accent"
                  >
                    {t.name}
                    <span className="ml-1.5 text-xs text-muted-foreground tabular-nums">{t.count}</span>
                  </Link>
                ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
