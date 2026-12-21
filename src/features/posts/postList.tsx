import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { PostsPage } from "../../types/Api";
import { getErrorMessage } from "../../lib/Api";
import { useOnVisible } from "../../lib/useOnVisible";
import { secondaryButton } from "../../components/ui";
import { PostCard } from "../posts/postCard";
import { PostSkeleton } from "../posts/postSkeleton";

type Props = {
  query: UseInfiniteQueryResult<InfiniteData<PostsPage, string | undefined>, Error>;
  emptyTitle: string;
  emptyText: string;
};

export function PostList({ query, emptyTitle, emptyText }: Props) {
  const { fetchNextPage, hasNextPage, isFetchingNextPage, isError } = query;

  const sentinel = useOnVisible(() => fetchNextPage(), Boolean(hasNextPage) && !isFetchingNextPage && !isError);

  if (query.isPending) {
    return (
      <div className="space-y-4">
        <PostSkeleton />
        <PostSkeleton />
        <PostSkeleton />
      </div>
    );
  }

  if (!query.data) {
    return (
      <div className="space-y-3 py-10 text-center">
        <p className="text-destructive">{getErrorMessage(query.error)}</p>
        <button onClick={() => query.refetch()} className={secondaryButton}>
          Try again
        </button>
      </div>
    );
  }

  const posts = query.data.pages.flatMap((page) => page.posts);

  if (posts.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="font-medium">{emptyTitle}</p>
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      {isFetchingNextPage && <PostSkeleton />}

      {isError && (
        <div className="space-y-2 py-4 text-center">
          <p className="text-sm text-destructive">{getErrorMessage(query.error)}</p>
          <button onClick={() => fetchNextPage()} className={secondaryButton}>
            Try again
          </button>
        </div>
      )}

      {hasNextPage ? (
        <div ref={sentinel} className="h-1" />
      ) : (
        <p className="py-6 text-center text-sm text-muted-foreground">You're all caught up</p>
      )}
    </div>
  );
}