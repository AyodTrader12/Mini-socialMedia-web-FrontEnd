import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bookmark } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { getErrorMessage } from "../lib/Api";
import type { Post } from "../types/Api";
import { useToggleBookmark } from "../features/posts/useToggleBookmark";

const base =
  "inline-flex items-center rounded-full px-2 py-1 text-muted-foreground hover:bg-muted hover:text-foreground";

export function BookmarkButton({ post }: { post: Post }) {
  const { user } = useAuth();
  const location = useLocation();
  const toggle = useToggleBookmark();
  const [notice, setNotice] = useState<string | null>(null);

  const icon = <Bookmark size={16} className={post.bookmarkedByMe ? "fill-primary text-primary" : ""} />;

  if (!user) {
    return (
      <Link to="/login" state={{ from: location }} aria-label="Log in to save this post" className={base}>
        {icon}
      </Link>
    );
  }

  const onClick = () => {
    if (toggle.isPending) return;
    setNotice(null);
    toggle.mutate(
      { postId: post.id, bookmark: !post.bookmarkedByMe },
      { onError: (err) => setNotice(getErrorMessage(err)) }
    );
  };

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        aria-pressed={post.bookmarkedByMe}
        aria-label={post.bookmarkedByMe ? "Remove from saved" : "Save post"}
        className={base}
      >
        {icon}
      </button>
      {notice && (
        <span role="status" className="text-xs text-destructive">
          {notice}
        </span>
      )}
    </span>
  );
}