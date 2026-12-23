import { useState } from "react";
import { getErrorMessage } from "../../lib/Api";
import { RULES } from "../../lib/mediaRules";
import { primaryButton, secondaryButton } from "../../components/ui";
import type { Post } from "../../types/Api";
import { useUpdatePost } from "../posts/usePostMutation";

export function EditPostForm({ post, onDone }: { post: Post; onDone: () => void }) {
  const update = useUpdatePost();
  const [caption, setCaption] = useState(post.caption);
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const next = caption.trim();

    // Nothing changed: no request, no "edited" label
    if (next === post.caption) {
      onDone();
      return;
    }

    // Same rule as the server: a post with no media needs text
    if (next === "" && post.media.length === 0) {
      setError("A text post can't be empty. Delete it instead.");
      return;
    }

    setError(null);
    try {
      await update.mutateAsync({ postId: post.id, caption: next });
      onDone();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <form onSubmit={save} className="space-y-2">
      <textarea
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        maxLength={RULES.captionLength}
        rows={3}
        autoFocus
        disabled={update.isPending}
        aria-label="Edit caption"
        className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 outline-none focus:ring-2 focus:ring-ring"
      />

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-2">
        <span className="mr-auto text-xs text-muted-foreground">
          {caption.length}/{RULES.captionLength}
        </span>
        <button type="button" onClick={onDone} disabled={update.isPending} className={secondaryButton}>
          Cancel
        </button>
        <button type="submit" disabled={update.isPending} className={`${primaryButton} !w-auto px-5`}>
          {update.isPending ? "Saving..." : "Save"}
        </button>
      </div>
    </form>
  );
}