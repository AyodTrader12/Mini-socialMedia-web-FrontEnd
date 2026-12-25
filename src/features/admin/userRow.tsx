import { Link } from "react-router-dom";
import { Avatar } from "../../components/Avatar";
import type { AdminUser } from "../../types/Api";
import type { AdminAction } from "./useAdmin";
import { ConfirmButton } from "./confirmButton";

type Props = {
  user: AdminUser;
  meId: string;
  busy: boolean;
  onAction: (action: AdminAction) => void;
};

function Badge({ children, tone = "muted" }: { children: React.ReactNode; tone?: "muted" | "good" | "bad" | "brand" }) {
  const tones = {
    muted: "bg-muted text-muted-foreground",
    good: "bg-secondary text-secondary-foreground",
    bad: "bg-destructive/15 text-destructive",
    brand: "bg-primary text-primary-foreground",
  };
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export function UserRow({ user: u, meId, busy, onAction }: Props) {
  const isMe = u.id === meId;
  const isAdmin = u.role === "admin";

  // These mirror the server's safety rules. The server still enforces them.
  const canSuspend = !isMe && !isAdmin && !u.isSuspended;
  const canDelete = !isMe && !isAdmin;
  const canChangeRole = !isMe;

  return (
    <li className="flex flex-col gap-3 rounded-2xl border bg-card p-4 text-card-foreground sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar username={u.username} src={u.avatar} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">
            <Link to={`/u/${u.username}`} className="hover:underline">
              {u.fullName || `@${u.username}`}
            </Link>
            {isMe && <span className="ml-1 font-normal text-muted-foreground">(you)</span>}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            @{u.username} · {u.email}
          </p>
          <div className="mt-1 flex flex-wrap gap-1">
            {isAdmin && <Badge tone="brand">Admin</Badge>}
            <Badge tone={u.isVerified ? "good" : "muted"}>{u.isVerified ? "Verified" : "Unverified"}</Badge>
            {u.isSuspended && <Badge tone="bad">Suspended</Badge>}
            {u.providers.map((p) => (
              <Badge key={p}>{p}</Badge>
            ))}
            <span className="px-1 text-xs text-muted-foreground">
              Joined {new Date(u.createdAt).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" })}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {busy && <span className="text-xs text-muted-foreground">Working...</span>}

        {!u.isVerified && (
          <ConfirmButton
            label="Verify"
            disabled={busy}
            onConfirm={() => onAction({ id: u.id, kind: "verify" })}
          />
        )}

        {u.isSuspended ? (
          <ConfirmButton
            label="Unsuspend"
            disabled={busy}
            onConfirm={() => onAction({ id: u.id, kind: "unsuspend" })}
          />
        ) : (
          canSuspend && (
            <ConfirmButton
              label="Suspend"
              danger
              disabled={busy}
              onConfirm={() => onAction({ id: u.id, kind: "suspend" })}
            />
          )
        )}

        {canChangeRole && (
          <ConfirmButton
            label={isAdmin ? "Remove admin" : "Make admin"}
            disabled={busy}
            onConfirm={() => onAction({ id: u.id, kind: "role", role: isAdmin ? "user" : "admin" })}
          />
        )}

        {canDelete && (
          <ConfirmButton
            label="Delete"
            confirmLabel="Delete forever"
            danger
            disabled={busy}
            onConfirm={() => onAction({ id: u.id, kind: "delete" })}
          />
        )}
      </div>
    </li>
  );
}