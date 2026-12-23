import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Avatar } from "../../components/Avatar";
// import { timeAgo } from "../../lib/time";
import type { Comment } from "../../types/Api";
import { Link } from "react-router-dom";
type Props = {
  comment: Comment;
  canDelete: boolean;
  deleting: boolean;
  onDelete: () => void;
};

export function CommentItem({ comment, canDelete, deleting, onDelete }: Props) {
  const [confirming, setConfirming] = useState(false);
  const { author } = comment;

  return (
    <li className="flex gap-3">
      <Link to={`/u/${author.username}`} aria-label={`${author.username}'s profile`}>
  <Avatar username={author.username} src={author.avatar} size="sm" />
</Link>

      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <span className="font-semibold">
  <Link to={`/u/${author.username}`} className="hover:underline">
    {author.fullName || `@${author.username}`}
  </Link>
</span>{" "}
        </p>
        <p className="whitespace-pre-wrap break-words text-sm">{comment.text}</p>
      </div>

      {canDelete &&
        (confirming ? (
          <div className="flex shrink-0 items-center gap-2 text-xs">
            <button
              type="button"
              onClick={onDelete}
              disabled={deleting}
              className="font-medium text-destructive disabled:opacity-60"
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
            <button type="button" onClick={() => setConfirming(false)} disabled={deleting} className="text-muted-foreground">
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label="Delete comment"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive"
          >
            <Trash2 size={14} />
          </button>
        ))}
    </li>
  );
}