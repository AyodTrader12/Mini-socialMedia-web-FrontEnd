
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Heart } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { getErrorMessage } from "../lib/Api";
import type { Post } from "../types/Api";
import {useToggleLike} from "../features/posts/useToggleLike";

const base =
  "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-sm text-muted-foreground hover:bg-muted hover:text-foreground";

export function LikeButton({ post }: { post: Post }) {
  const { user } = useAuth();
  const location = useLocation();
  const toggle = useToggleLike();
  const [notice, setNotice] = useState<string | null>(null);

  const icon = <Heart size={16} className={post.likedByMe ? "fill-primary text-primary" : ""} />;

  // Visitors (shared link) are sent to log in, then returned here
  if (!user) {
    return (
      <Link to="/login" state={{ from: location }} aria-label="Log in to like this post" className={base}>
        {icon}
        {post.likesCount}
      </Link>
    );
  }

  const onClick = () => {
    if (toggle.isPending) return; // ignore double-clicks while a request is in flight
    const like = !post.likedByMe;

    // The server requires verification to like (unliking is always allowed)
    if (like && !user.isVerified) {
      setNotice("Verify your email to like posts");
      return;
    }

    setNotice(null);
    toggle.mutate({ postId: post.id, like }, { onError: (err) => setNotice(getErrorMessage(err)) });
  };

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        aria-pressed={post.likedByMe}
        aria-label={post.likedByMe ? "Unlike" : "Like"}
        className={base}
      >
        {icon}
        {post.likesCount}
      </button>
      {notice && (
        <span role="status" className="text-xs text-destructive">
          {notice}
        </span>
      )}
    </span>
  );
}