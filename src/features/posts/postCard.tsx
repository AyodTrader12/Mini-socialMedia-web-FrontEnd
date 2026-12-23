import { useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import type { Post } from "../../types/Api";
import { useAuth } from "../../auth/AuthProvider";
import { Avatar } from "../../components/Avatar";
import { secondaryButton } from "../../components/ui";
import { getErrorMessage } from "../../lib/Api";
import { timeAgo } from "../../lib/time";
import { MediaGrid } from "../posts/mediaGrid";
import { LikeButton } from "../../buttons/LikeButton";
import { BookmarkButton } from "../../buttons/BookmarkButton";
import { ShareButton } from "../../buttons/shareButton";
import { PostMenu } from "../posts/postMenu";
import { EditPostForm } from "../posts/editPostForm";
import { useDeletePost } from "../posts/usePostMutation";

type Props = {
  post: Post;
  expanded?: boolean;
  onDeleted?: () => void;
};

export function PostCard({ post, expanded = false, onDeleted }: Props) {
  const { user } = useAuth();
  const { author } = post;

  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const del = useDeletePost();

  const isAuthor = user?.id === author.id;
  const canDelete = isAuthor || user?.role === "admin";

  const confirmDelete = async () => {
    try {
      await del.mutateAsync(post.id);
      onDeleted?.();
    } catch {
      // the error shows in the confirmation box below
    }
  };

  return (
    <article className="space-y-3 rounded-2xl border bg-card p-4 text-card-foreground">
      <header className="flex items-center gap-3">
      <Link to={`/u/${author.username}`} aria-label={`${author.username}'s profile`}>
  <Avatar username={author.username} src={author.avatar} />
</Link>
<div className="min-w-0 flex-1">
  <p className="truncate text-sm font-semibold">
    <Link to={`/u/${author.username}`} className="hover:underline">
      {author.fullName || `@${author.username}`}
    </Link>
  </p>
  <p className="truncate text-xs text-muted-foreground">
    @{author.username} ·{" "}
    <Link to={`/posts/${post.id}`} className="hover:underline">
      {timeAgo(post.createdAt)}
    </Link>
    {post.editedAt && " · edited"}
  </p>
</div>
{canDelete && (
  <PostMenu
    canEdit={isAuthor}
    onEdit={() => setEditing(true)}
    onDelete={() => setConfirming(true)}
  />
)}
      </header>

      {editing ? (
        <EditPostForm post={post} onDone={() => setEditing(false)} />
      ) : (
        post.caption && <p className="whitespace-pre-wrap break-words">{post.caption}</p>
      )}

      <MediaGrid media={post.media} expanded={expanded} />

      {confirming && (
        <div role="alertdialog" aria-label="Confirm delete" className="space-y-2 rounded-xl bg-destructive/10 p-3 text-sm">
          <p>
            Delete this post? This can't be undone.
            {!isAuthor && " You're removing it as an admin."}
          </p>
          {del.isError && (
            <p role="alert" className="text-destructive">
              {getErrorMessage(del.error)}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={confirmDelete}
              disabled={del.isPending}
              className="rounded-full bg-destructive px-4 py-1.5 text-sm font-medium text-white disabled:opacity-60"
            >
              {del.isPending ? "Deleting..." : "Delete"}
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
                del.reset();
              }}
              disabled={del.isPending}
              className={secondaryButton}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <footer className="flex items-center gap-2 pt-1">
        <LikeButton post={post} />
        <Link
          to={`/posts/${post.id}`}
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <MessageCircle size={16} />
          {post.commentsCount}
        </Link>
        <div className="ml-auto flex items-center gap-1">
          <BookmarkButton post={post} />
          <ShareButton postId={post.id} caption={post.caption} />
        </div>
      </footer>
    </article>
  );
}