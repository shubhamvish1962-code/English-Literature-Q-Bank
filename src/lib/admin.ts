import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface UserWithRoles {
  id: string;
  email: string | null;
  created_at: string;
  role: "admin" | "user";
}

export function useAdminStatus() {
  return useQuery({
    queryKey: ["admin", "status"],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const [{ data: isAdmin }, { count }] = await Promise.all([
        supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }),
        supabase
          .from("user_roles")
          .select("*", { count: "exact", head: true })
          .eq("role", "admin"),
      ]);

      return {
        userId: user.id,
        isAdmin: Boolean(isAdmin),
        adminCount: count ?? 0,
      };
    },
  });
}

export function useClaimFirstAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Check if any admin exists
      const { count, error: countErr } = await supabase
        .from("user_roles")
        .select("*", { count: "exact", head: true })
        .eq("role", "admin");
      if (countErr) throw new Error(countErr.message);
      if ((count ?? 0) > 0) {
        throw new Error(
          "An admin already exists. Ask an existing admin to grant you the role.",
        );
      }

      const { error } = await supabase
        .from("user_roles")
        .insert({ user_id: user.id, role: "admin" });
      if (error) throw new Error(error.message);
      return { ok: true };
    },
    onSuccess: () => {
      toast.success("You are now an admin.");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useListUsersWithRoles() {
  return useQuery({
    queryKey: ["admin", "users"],
    queryFn: async () => {
      // Client-side: we can only read user_roles table (no auth.admin access)
      const { data: rolesRows, error } = await supabase
        .from("user_roles")
        .select("user_id, role, created_at")
        .order("created_at", { ascending: true });
      if (error) throw new Error(error.message);

      const users: UserWithRoles[] = (rolesRows ?? []).map((r) => ({
        id: r.user_id,
        email: null, // Can't access email from client without service role
        created_at: r.created_at,
        role: r.role as "admin" | "user",
      }));

      return { users };
    },
  });
}

export function useSetUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (vars: { userId: string; role: "admin"; grant: boolean }) => {
      if (vars.grant) {
        const { error } = await supabase
          .from("user_roles")
          .upsert(
            { user_id: vars.userId, role: vars.role },
            { onConflict: "user_id,role", ignoreDuplicates: true },
          );
        if (error) throw new Error(error.message);
      } else {
        const { error } = await supabase
          .from("user_roles")
          .delete()
          .eq("user_id", vars.userId)
          .eq("role", vars.role);
        if (error) throw new Error(error.message);
      }
      return { ok: true };
    },
    onSuccess: (_data, vars) => {
      toast.success(vars.grant ? "Admin granted." : "Admin revoked.");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
