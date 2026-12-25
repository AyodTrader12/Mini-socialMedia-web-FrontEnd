import { useState } from "react";
import { Search } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { getErrorMessage } from "../lib/Api";
import { useDebounced } from "../lib/useDebounced";
import { secondaryButton, inputClass } from "../components/ui";
import { UserRow } from "../features/admin/userRow";
import {
  useAdminAction,
  useAdminStats,
  useAdminUsers,
  type StatusFilter,
} from "../features/admin/useAdmin";

const TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "verified", label: "Verified" },
  { value: "unverified", label: "Unverified" },
  { value: "suspended", label: "Suspended" },
];

export default function AdminPage() {
  const { user: me } = useAuth();
  const stats = useAdminStats();

  const [status, setStatus] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const q = useDebounced(search.trim().toLowerCase());
  const users = useAdminUsers({ status, q, page });
  const action = useAdminAction();

  const cards = [
    { label: "Total users", value: stats.data?.total },
    { label: "Verified", value: stats.data?.verified },
    { label: "Unverified", value: stats.data?.unverified },
    { label: "Suspended", value: stats.data?.suspended },
    { label: "Admins", value: stats.data?.admins },
    { label: "New this week", value: stats.data?.newThisWeek },
  ];

  const runAction = (a: Parameters<typeof action.mutate>[0]) => {
    action.reset(); // clear the previous error
    action.mutate(a);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Admin</h1>

      {stats.isError && <p className="text-sm text-destructive">{getErrorMessage(stats.error)}</p>}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border bg-card p-4 text-card-foreground">
            <p className="text-2xl font-semibold">{c.value ?? "–"}</p>
            <p className="text-sm text-muted-foreground">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter users">
          {TABS.map((t) => (
            <button
              key={t.value}
              role="tab"
              aria-selected={status === t.value}
              onClick={() => {
                setStatus(t.value);
                setPage(1);
              }}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                status === t.value ? "bg-secondary text-secondary-foreground" : "hover:bg-muted"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by username or email"
            aria-label="Search users"
            className={`${inputClass} pl-9`}
          />
        </div>
      </div>

      {action.isError && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {getErrorMessage(action.error)}
        </p>
      )}

      {users.isPending && <p className="py-8 text-center text-sm text-muted-foreground">Loading users...</p>}

      {users.isError && !users.data && (
        <div className="space-y-3 py-8 text-center">
          <p className="text-destructive">{getErrorMessage(users.error)}</p>
          <button onClick={() => users.refetch()} className={secondaryButton}>
            Try again
          </button>
        </div>
      )}

      {users.data && (
        <>
          <p className="text-sm text-muted-foreground">
            {users.data.total} {users.data.total === 1 ? "user" : "users"}
          </p>

          {users.data.users.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No users match this filter.</p>
          ) : (
            <ul className={`space-y-3 ${users.isPlaceholderData ? "opacity-60" : ""}`}>
              {users.data.users.map((u) => (
                <UserRow
                  key={u.id}
                  user={u}
                  meId={me!.id}
                  busy={action.isPending && action.variables?.id === u.id}
                  onAction={runAction}
                />
              ))}
            </ul>
          )}

          {users.data.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <button onClick={() => setPage((p) => p - 1)} disabled={page <= 1} className={secondaryButton}>
                Previous
              </button>
              <span className="text-sm text-muted-foreground">
                Page {users.data.page} of {users.data.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= users.data.totalPages}
                className={secondaryButton}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}