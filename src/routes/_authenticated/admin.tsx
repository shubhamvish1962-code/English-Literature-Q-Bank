import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Loader2, ShieldCheck, ShieldOff, UserCog } from "lucide-react";
import {
  useAdminStatus,
  useClaimFirstAdmin,
  useListUsersWithRoles,
  useSetUserRole,
} from "@/lib/admin";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminPage,
});

function AdminPage() {
  const statusQuery = useAdminStatus();
  const usersQuery = useListUsersWithRoles();
  const claimMutation = useClaimFirstAdmin();
  const roleMutation = useSetUserRole();

  if (statusQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
      </div>
    );
  }

  const status = statusQuery.data;

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-3">
        <UserCog className="h-6 w-6 text-muted-foreground" />
        <div>
          <h1 className="font-serif text-2xl font-semibold">Admin</h1>
          <p className="text-sm text-muted-foreground">
            Manage who can add, edit, or delete questions and tags.
          </p>
        </div>
      </header>

      {status && !status.isAdmin && status.adminCount === 0 && (
        <Card className="p-5">
          <h2 className="font-medium">No admins yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Claim the first admin role for your account. After that, only admins
            can grant admin to others.
          </p>
          <Button
            className="mt-4"
            onClick={() => claimMutation.mutate()}
            disabled={claimMutation.isPending}
          >
            {claimMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Claim admin role
          </Button>
        </Card>
      )}

      {status && !status.isAdmin && status.adminCount > 0 && (
        <Card className="p-5">
          <h2 className="font-medium">Admin access required</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your account does not have the admin role. Ask an existing admin to
            grant it.
          </p>
        </Card>
      )}

      {status?.isAdmin && (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b px-5 py-3">
            <h2 className="font-medium">Users with roles</h2>
            <span className="text-xs text-muted-foreground">
              {usersQuery.data?.users.length ?? 0} total
            </span>
          </div>

          {usersQuery.isLoading && (
            <div className="flex items-center justify-center py-10 text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading users…
            </div>
          )}

          {usersQuery.data && (
            <ul className="divide-y">
              {usersQuery.data.users.map((u) => {
                const isAdmin = u.role === "admin";
                const isSelf = u.id === status.userId;
                const busy =
                  roleMutation.isPending &&
                  roleMutation.variables?.userId === u.id;
                return (
                  <li
                    key={`${u.id}-${u.role}`}
                    className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-medium font-mono text-sm">
                          {u.id.slice(0, 8)}…
                        </span>
                        {isSelf && (
                          <Badge variant="outline" className="text-[10px]">
                            you
                          </Badge>
                        )}
                        {isAdmin && (
                          <Badge className="gap-1">
                            <ShieldCheck className="h-3 w-3" /> admin
                          </Badge>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        role assigned {new Date(u.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {isAdmin ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            roleMutation.mutate({
                              userId: u.id,
                              role: "admin",
                              grant: false,
                            })
                          }
                          disabled={busy}
                        >
                          {busy ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <ShieldOff className="mr-2 h-4 w-4" />
                          )}
                          Revoke admin
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() =>
                            roleMutation.mutate({
                              userId: u.id,
                              role: "admin",
                              grant: true,
                            })
                          }
                          disabled={busy}
                        >
                          {busy ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <ShieldCheck className="mr-2 h-4 w-4" />
                          )}
                          Grant admin
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {usersQuery.error && (
            <div className="px-5 py-4 text-sm text-destructive">
              {(usersQuery.error as Error).message}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
