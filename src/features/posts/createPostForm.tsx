import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ImagePlus, X } from "lucide-react";
import { useAuth } from "../../auth/AuthProvider";
import { Avatar } from "../../components/Avatar";
import { getErrorMessage } from "../../lib/Api";
import { RULES, checkAdd, type Picked } from "../../lib/mediaRules";
import { primaryButton, secondaryButton } from "../../components/ui";
import { useCreatePost } from "./useCreatePost";

export function CreatePostForm() {
  const { user } = useAuth();
  const createPost = useCreatePost();

  const [caption, setCaption] = useState("");
  const [items, setItems] = useState<Picked[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const fileInput = useRef<HTMLInputElement>(null);
  const abort = useRef<AbortController | null>(null);

  // Release preview memory when the form disappears
  const itemsRef = useRef(items);
  itemsRef.current = items;
  useEffect(() => () => itemsRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  if (!user) return null;

  if (!user.isVerified) {
    return (
      <div className="rounded-2xl border bg-card p-4 text-center text-sm text-muted-foreground">
        <Link to="/verify" className="font-medium text-foreground underline">
          Verify your email
        </Link>{" "}
        to start posting.
      </div>
    );
  }

  const pending = createPost.isPending;
  const hasContent = caption.trim().length > 0 || items.length > 0;
  const finishing = pending && progress >= 1;

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = ""; // lets the user pick the same file again later
    if (picked.length === 0) return;

    const { accepted, error } = checkAdd(items, picked);
    setError(error);
    setItems((prev) => [
      ...prev,
      ...accepted.map((file) => ({
        file,
        url: URL.createObjectURL(file),
        kind: file.type.startsWith("video/") ? ("video" as const) : ("image" as const),
      })),
    ]);
  };

  const removeItem = (url: string) => {
    URL.revokeObjectURL(url);
    setItems((prev) => prev.filter((p) => p.url !== url));
    setError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasContent || pending) return;

    setError(null);
    setProgress(0);
    abort.current = new AbortController();

    try {
      await createPost.mutateAsync({
        caption: caption.trim(),
        username: user.username,
        files: items.map((p) => p.file),
        onProgress: setProgress,
        signal: abort.current.signal,
      });
      items.forEach((p) => URL.revokeObjectURL(p.url));
      setItems([]);
      setCaption("");
    } catch (err) {
      if (!axios.isCancel(err)) setError(getErrorMessage(err));
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border bg-card p-4 text-card-foreground">
      <div className="flex gap-3">
        <Avatar username={user.username} src={user.avatar} />
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          maxLength={RULES.captionLength}
          rows={items.length > 0 || caption ? 3 : 2}
          disabled={pending}
          placeholder="What's on your mind?"
          aria-label="Post caption"
          className="w-full resize-none bg-transparent pt-2 outline-none placeholder:text-muted-foreground"
        />
      </div>

      {items.length > 0 && (
        <div className={items[0].kind === "video" ? "" : "grid grid-cols-3 gap-2 sm:grid-cols-4"}>
          {items.map((p) => (
            <div key={p.url} className="relative overflow-hidden rounded-lg bg-muted">
              {p.kind === "video" ? (
                <video src={p.url} controls className="max-h-72 w-full bg-black" />
              ) : (
                <img src={p.url} alt="" className="aspect-square w-full object-cover" />
              )}
              {!pending && (
                <button
                  type="button"
                  onClick={() => removeItem(p.url)}
                  aria-label="Remove attachment"
                  className="absolute right-1 top-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {pending && items.length > 0 && (
        <div className="space-y-1">
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            className="h-2 overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full bg-primary transition-[width]" style={{ width: `${progress * 100}%` }} />
          </div>
          <p className="text-xs text-muted-foreground">
            {finishing ? "Finishing up..." : `Uploading ${Math.round(progress * 100)}%`}
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3 border-t pt-3">
        <input
          ref={fileInput}
          type="file"
          multiple
          accept={RULES.accept}
          onChange={onPick}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          disabled={pending}
          aria-label="Add photos or video"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-60"
        >
          <ImagePlus size={20} />
        </button>

        <span className="ml-auto text-xs text-muted-foreground">
          {caption.length}/{RULES.captionLength}
        </span>

        {pending && !finishing && (
          <button type="button" onClick={() => abort.current?.abort()} className={secondaryButton}>
            Cancel
          </button>
        )}

        <button type="submit" disabled={!hasContent || pending} className={`${primaryButton} !w-auto px-5`}>
          {pending ? "Posting..." : "Post"}
        </button>
      </div>
    </form>
  );
}