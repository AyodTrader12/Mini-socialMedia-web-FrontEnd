import { Link } from "react-router-dom";
import { Heart, MessageCircle } from "lucide-react";
import type { Post } from "../../types/Api";
import { Avatar } from "../../components/Avatar";
import { timeAgo } from "../../lib/time";
import { MediaGrid } from "../../features/posts/mediaGrid";
import { ShareButton } from "../../features/posts/shareButton";

export function PostCard({ post, expanded = false }: { post: Post; expanded?: boolean }) {
  const { author } = post;

  return (
    <article className="space-y-3 rounded-2xl border bg-card p-4 text-card-foreground">
      <header className="flex items-center gap-3">
        <Avatar username={author.username} src={author.avatar} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{author.fullName || `@${author.username}`}</p>
          <p className="truncate text-xs text-muted-foreground">
            @{author.username} ·{" "}
            <Link to={`/post/${post.id}`} className="hover:underline">
              {timeAgo(post.createdAt)}
            </Link>
            {post.editedAt && " · edited"}
          </p>
        </div>
      </header>

      {post.caption && <p className="whitespace-pre-wrap break-words">{post.caption}</p>}

      <MediaGrid media={post.media} expanded={expanded} />

      <footer className="flex items-center gap-4 pt-1">
        {/* Like and comment become real buttons on Days 16 and 17 */}
        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <Heart size={16} className={post.likedByMe ? "fill-primary text-primary" : ""} />
          {post.likesCount}
        </span>
        <Link
          to={`/post/${post.id}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <MessageCircle size={16} />
          {post.commentsCount}
        </Link>
        <div className="ml-auto">
          <ShareButton postId={post.id} caption={post.caption} />
        </div>
      </footer>
    </article>
  );
}