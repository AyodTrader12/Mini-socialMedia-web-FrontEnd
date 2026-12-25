import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/Api";
import type { AdminStats, AdminUsersPage } from "../../types/Api";

export type StatusFilter = "all" | "verified" | "unverified" | "suspended";
export type AdminFilters = { status: StatusFilter; q: string; page: number };

export function useAdminStats() {
  return useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => (await api.get<{ stats: AdminStats }>("/admin/stats")).data.stats,
  });
}

export function useAdminUsers(filters: AdminFilters) {
  return useQuery({
    queryKey: ["admin", "users", filters],
    queryFn: async () => {
      const { data } = await api.get<AdminUsersPage>("/admin/users", {
        params: {
          status: filters.status === "all" ? undefined : filters.status,
          q: filters.q || undefined,
          page: filters.page,
          limit: 15,
        },
      });
      return data;
    },
    // Keep showing the old rows while the next page or filter loads, so the list doesn't blink
    placeholderData: keepPreviousData,
  });
}

export type AdminAction =
  | { id: string; kind: "verify" | "suspend" | "unsuspend" | "delete" }
  | { id: string; kind: "role"; role: "user" | "admin" };

export function useAdminAction() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (a: AdminAction) => {
      if (a.kind === "delete") await api.delete(`/admin/users/${a.id}`);
      else if (a.kind === "role") await api.patch(`/admin/users/${a.id}/role`, { role: a.role });
      else await api.patch(`/admin/users/${a.id}/${a.kind}`);
    },
    onSuccess: (_data, a) => {
      // Refresh the stat cards and the list
      qc.invalidateQueries({ queryKey: ["admin"] });
      // A deleted user's posts vanish from the app, so mark every other cache stale
      if (a.kind === "delete") {
        qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "admin", refetchType: "none" });
      }
    },
  });
}