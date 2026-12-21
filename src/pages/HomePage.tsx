import { CreatePostForm } from "../features/posts/createPostForm";
import { PostList } from "../features/posts/postList";
import { useFeed } from "../features/posts/useFeed";

export default function HomePage() {
  const feed = useFeed();

  return (
    <div className="space-y-4">
      <CreatePostForm />
      <PostList query ={feed} emptyTitle="Nothing here yet" emptyText="Be the first to post something." />
    </div>
  );
}