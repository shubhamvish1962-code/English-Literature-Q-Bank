import { createFileRoute, Link } from "@tanstack/react-router";
import { useTagByName, useTagQuestions } from "@/lib/questions";
import { ResultsList } from "./search";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/_authenticated/tag/$name")({
  component: TagDetailPage,
});

function TagDetailPage() {
  const { name } = Route.useParams();
  const tagQuery = useTagByName(name);
  const resultsQuery = useTagQuestions(tagQuery.data?.id);

  return (
    <div className="space-y-5">
      <Link
        to="/tags"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> All tags
      </Link>
      <h1 className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">{name}</h1>
      {tagQuery.data && (
        <p className="text-sm text-muted-foreground capitalize">{tagQuery.data.category}</p>
      )}
      {resultsQuery.data && (
        <ResultsList rows={resultsQuery.data.rows} searchTerm={name} />
      )}
      {resultsQuery.isLoading && <p className="text-sm text-muted-foreground">Loading questions…</p>}
    </div>
  );
}
