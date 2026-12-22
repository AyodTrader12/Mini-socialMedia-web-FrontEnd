import { useAuth } from "../../auth/AuthProvider";
import { getErrorMessage } from "../../lib/Api";
import { secondaryButton } from "../../components/ui";
import type { Post } from "../../types/Api";
import { CommentForm } from "../comments/commentForm";
import { CommentItem } from "../comments/commentItem";
import { useComments } from "../../hooks/useComment";
import { useDeleteComment } from "../comments/useCommentMutation";

export function CommentSection({ post }: { post: Post }) {
  const { user } = useAuth();
  const query = useComments(post.id);
  const remove = useDeleteComment(post.id);

  const comments = query.data?.pages.flatMap((p) => p.comments) ?? [];

  // Convenience only: the server makes the real decision
  const canDelete = (authorId: string) =>
    Boolean(user) && (user!.id === authorId || user!.id === post.author.id || user!.role === "admin");

  return (
    <section aria-label="Comments" className="space-y-4">
      <h2 className="font-semibold">
        Comments <span className="text-muted-foreground">({post.commentsCount})</span>
      </h2>

      <CommentForm postId={post.id} />

      {remove.isError && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {getErrorMessage(remove.error)}
        </p>
      )}

      {query.isPending && (
        <div className="space-y-3" aria-hidden>
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex animate-pulse gap-3">
              <div className="h-8 w-8 rounded-full bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/3 rounded bg-muted" />
                <div className="h-3 w-3/4 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      )}

      {query.isError && !query.data && (
        <div className="space-y-2 text-center">
          <p className="text-sm text-destructive">{getErrorMessage(query.error)}</p>
          <button onClick={() => query.refetch()} className={secondaryButton}>
            Try again
          </button>
        </div>
      )}

      {query.data && comments.length === 0 && (
        <p className="py-4 text-center text-sm text-muted-foreground">No comments yet. Be the first.</p>
      )}

      {comments.length > 0 && (
        <ul className="space-y-4">
          {comments.map((c) => (
            <CommentItem
              key={c.id}
              comment={c}
              canDelete={canDelete(c.author.id)}
              deleting={remove.isPending && remove.variables === c.id}
              onDelete={() => remove.mutate(c.id)}
            />
          ))}
        </ul>
      )}

      {query.hasNextPage && (
        <div className="text-center">
          <button onClick={() => query.fetchNextPage()} disabled={query.isFetchingNextPage} className={secondaryButton}>
            {query.isFetchingNextPage ? "Loading..." : "Show more comments"}
          </button>
        </div>
      )}

      {query.isError && query.data && (
        <p className="text-center text-sm text-destructive">{getErrorMessage(query.error)}</p>
      )}
    </section>
  );
}