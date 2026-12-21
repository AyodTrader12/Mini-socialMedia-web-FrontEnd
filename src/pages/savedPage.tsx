import { PostList } from "../features/posts/postList";
import { useSaved } from "../features/posts/useSaved";

export default function SavedPage() {
  const saved = useSaved();

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Saved</h1>
      <PostList
        query={saved}
        emptyTitle="No saved posts yet"
        emptyText="Tap the bookmark on any post to keep it here."
      />
    </div>
  );
}