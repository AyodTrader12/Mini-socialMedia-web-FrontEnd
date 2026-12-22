import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import { getErrorMessage } from "../../lib/Api";
import { primaryButton } from "../../components/ui";
import { useAddComment } from "../comments/useCommentMutation";

const MAX = 300;

export function CommentForm({ postId }: { postId: string }) {
  const { user } = useAuth();
  const location = useLocation();
  const add = useAddComment(postId);

  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!user) {
    return (
      <p className="rounded-xl bg-muted px-4 py-3 text-center text-sm">
        <Link to="/login" state={{ from: location }} className="font-medium underline">
          Log in
        </Link>{" "}
        to join the conversation.
      </p>
    );
  }

  if (!user.isVerified) {
    return (
      <p className="rounded-xl bg-muted px-4 py-3 text-center text-sm">
        <Link to="/verify" className="font-medium underline">
          Verify your email
        </Link>{" "}
        to comment.
      </p>
    );
  }

  const trimmed = text.trim();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed || add.isPending) return;
    setError(null);
    try {
      await add.mutateAsync(trimmed);
      setText("");
    } catch (err) {
      setError(getErrorMessage(err)); // the text stays so nothing is lost
    }
  };

  return (
    <form onSubmit={submit} className="space-y-2">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={MAX}
        rows={2}
        disabled={add.isPending}
        placeholder="Write a comment..."
        aria-label="Write a comment"
        className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 outline-none focus:ring-2 focus:ring-ring"
      />

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {text.length}/{MAX}
        </span>
        <button type="submit" disabled={!trimmed || add.isPending} className={`${primaryButton} !w-auto px-5`}>
          {add.isPending ? "Posting..." : "Comment"}
        </button>
      </div>
    </form>
  );
}