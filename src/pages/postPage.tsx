import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { api, getErrorMessage } from "../lib/Api";
import { useAuth } from "../auth/AuthProvider";
import { ThemeToggle } from "../theme/ThemeToggle";
import { PostCard } from "../features/posts/postCard";
import { PostSkeleton } from "../features/posts/postSkeleton";
import { primaryButton, secondaryButton } from "../components/ui";
import {CommentSection} from "../features/comments/commentSection";
import type { Post } from "../types/Api";
import {useNavigate} from "react-router-dom"
export default function PostPage() {
  const { id } = useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const query = useQuery({
    queryKey: ["post", id],
    enabled: Boolean(id),
    queryFn: async () => (await api.get<{ post: Post }>(`/posts/${id}`)).data.post,
  });

  const notFound = axios.isAxiosError(query.error) && query.error.response?.status === 404;

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b px-4 py-2">
        <Link to="/" className="text-lg font-semibold">
          Mini Social
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {!loading &&
            (user ? (
              <Link to="/" className={secondaryButton}>
                Back to feed
              </Link>
            ) : (
              <Link to="/login" className={`${secondaryButton}`}>
                Log in
              </Link>
            ))}
        </div>
      </header>

      <main className="mx-auto max-w-xl space-y-4 px-4 py-6">
        {query.isPending && <PostSkeleton />}

        {notFound && (
          <div className="py-16 text-center">
            <p className="font-medium">This post doesn't exist</p>
            <p className="text-sm text-muted-foreground">It may have been deleted.</p>
          </div>
        )}

        {query.isError && !notFound && (
          <div className="space-y-3 py-10 text-center">
            <p className="text-destructive">{getErrorMessage(query.error)}</p>
            <button onClick={() => query.refetch()} className={secondaryButton}>
              Try again
            </button>
          </div>
        )}

        {query.data && (
  <PostCard post={query.data} expanded onDeleted={() => navigate("/", { replace: true })} />
)}
        {query.data && <CommentSection post={query.data} />}

        {!loading && !user && query.data && (
          <div className="space-y-3 rounded-2xl border bg-secondary p-5 text-center text-secondary-foreground">
            <p className="font-medium">Join Mini Social to like, comment and see more posts</p>
            <Link to="/register" className={`${primaryButton} inline-block`}>
              Sign up
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}