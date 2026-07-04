import { createFileRoute, Link, Outlet, redirect, useNavigate, useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { BookOpen, LogOut, Search, ShieldCheck, Tags } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    return { user: data.user };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const navigate = useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    router.invalidate();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/search" className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            <span className="font-serif text-base font-semibold tracking-tight sm:text-lg">
              English Literature Q-Bank
            </span>
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link
              to="/search"
              className="rounded-md px-2.5 py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
              activeProps={{ className: "rounded-md px-2.5 py-1.5 bg-accent text-foreground" }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Search className="h-4 w-4" /> <span className="hidden sm:inline">Search</span>
              </span>
            </Link>
            <Link
              to="/tags"
              className="rounded-md px-2.5 py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
              activeProps={{ className: "rounded-md px-2.5 py-1.5 bg-accent text-foreground" }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Tags className="h-4 w-4" /> <span className="hidden sm:inline">Tags</span>
              </span>
            </Link>
            <Link
              to="/admin"
              className="rounded-md px-2.5 py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
              activeProps={{ className: "rounded-md px-2.5 py-1.5 bg-accent text-foreground" }}
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" /> <span className="hidden sm:inline">Admin</span>
              </span>
            </Link>
            <Button variant="ghost" size="sm" onClick={signOut} className="ml-1">
              <LogOut className="h-4 w-4" />
              <span className="ml-1 hidden sm:inline">Sign out</span>
            </Button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
