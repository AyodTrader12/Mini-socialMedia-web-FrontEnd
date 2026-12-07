import { useFeed } from "../features/posts/useFeed";
import { PostCard } from "../features/posts/postCard";
import { PostSkeleton } from "../features/posts/postSkeleton";
import { useOnVisible } from "../lib/useOnVisible";
import { getErrorMessage } from "../lib/Api";
import { secondaryButton } from "../components/ui";

export default function HomePage() {
  const feed = useFeed();
  const { fetchNextPage, hasNextPage, isFetchingNextPage, isError } = feed;

  const sentinel = useOnVisible(() => fetchNextPage(), Boolean(hasNextPage) && !isFetchingNextPage && !isError);

  if (feed.isPending) {
    return (
      <div className="space-y-4">
        <PostSkeleton />
        <PostSkeleton />
        <PostSkeleton />
      </div>
    );
  }

  // Failed before anything loaded
  if (!feed.data) {
    return (
      <div className="space-y-3 py-10 text-center">
        <p className="text-destructive">{getErrorMessage(feed.error)}</p>
        <button onClick={() => feed.refetch()} className={secondaryButton}>
          Try again
        </button>
      </div>
    );
  }

  const posts = feed.data.pages.flatMap((page) => page.posts);

  if (posts.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="font-medium">Nothing here yet</p>
        <p className="text-sm text-muted-foreground">Be the first to post something.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      {isFetchingNextPage && <PostSkeleton />}

      {/* Failed while loading more: keep what we have, offer a retry */}
      {isError && (
        <div className="space-y-2 py-4 text-center">
          <p className="text-sm text-destructive">{getErrorMessage(feed.error)}</p>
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