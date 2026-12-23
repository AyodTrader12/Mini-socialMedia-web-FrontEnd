import { useParams,Link } from "react-router-dom";
import axios from "axios";
import { CalendarDays } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { normalizePublicProfile } from "../auth/normalizeUser";
import { Avatar } from "../components/Avatar";
import { secondaryButton } from "../components/ui";
import { getErrorMessage } from "../lib/Api";
import { PostList } from "../features/posts/postList";
import { useProfile, useUserPosts } from "../hooks/useProfile";

function ProfileSkeleton() {
  return (
    <div className="flex animate-pulse items-center gap-4" aria-hidden>
      <div className="h-20 w-20 rounded-full bg-muted" />
      <div className="space-y-2">
        <div className="h-4 w-40 rounded bg-muted" />
        <div className="h-3 w-24 rounded bg-muted" />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { username = "" } = useParams();
  const { user } = useAuth();

  const profile = useProfile(username);
  const posts = useUserPosts(username, Boolean(profile.data));

  const notFound = axios.isAxiosError(profile.error) && profile.error.response?.status === 404;

  if (profile.isPending) return <ProfileSkeleton />;

  if (notFound) {
    return (
      <div className="py-16 text-center">
        <p className="font-medium">User not found</p>
        <p className="text-sm text-muted-foreground">There's no one called @{username}.</p>
      </div>
    );
  }

  if (!profile.data) {
    return (
      <div className="space-y-3 py-10 text-center">
        <p className="text-destructive">{getErrorMessage(profile.error)}</p>
        <button onClick={() => profile.refetch()} className={secondaryButton}>
          Try again
        </button>
      </div>
    );
  }

  const p = normalizePublicProfile(profile.data);
  const isMe = user?.id === p.id;
  const joined = new Date(p.createdAt).toLocaleDateString("en", { month: "long", year: "numeric" });

  return (
    <div className="space-y-6">
      <section className="space-y-3 rounded-2xl border bg-card p-5 text-card-foreground">
        <div className="flex items-center gap-4">
          <Avatar username={p.username} src={p.avatar} size="lg" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-semibold">{p.fullName || `@${p.username}`}</h1>
            <p className="truncate text-sm text-muted-foreground">@{p.username}</p>
          </div>
          {/* Day 20 adds an "Edit profile" button here when isMe is true */}
          {isMe && (
            <Link to="/settings" className={secondaryButton}>
              Edit profile
            </Link>
          )}
        </div>

        {p.bio && <p className="whitespace-pre-wrap break-words">{p.bio}</p>}

        <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarDays size={14} />
          Joined {joined}
        </p>
      </section>

      <h2 className="font-semibold">{isMe ? "Your posts" : "Posts"}</h2>
      <PostList
        query={posts}
        emptyTitle="No posts yet"
        emptyText={isMe ? "Share something from the home page." : `@${p.username} hasn't posted anything.`}
      />
    </div>
  );
}