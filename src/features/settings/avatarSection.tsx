import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/AuthProvider";
import { normalizeUser } from "../../auth/normalizeUser";
import { Avatar } from "../../components/Avatar";
import { primaryButton, secondaryButton } from "../../components/ui";
import { api, getErrorMessage } from "../../lib/Api";
import { RULES } from "../../lib/mediaRules";
import type { ApiUser, User } from "../../types/Api";
import { Section } from "./section";

const TYPES = ["image/jpeg", "image/png", "image/webp"];

export function AvatarSection() {
  const { user, setUser } = useAuth();
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);

  const [picked, setPicked] = useState<{ file: File; url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Free the preview memory when the picture changes or the page closes
  useEffect(() => {
    return () => {
      if (picked) URL.revokeObjectURL(picked.url);
    };
  }, [picked]);

  const onSaved = (updated: User) => {
    setUser(updated);
    setPicked(null);
    // Old posts and comments in the cache still show the old picture. Mark them stale.
    qc.invalidateQueries({ refetchType: "none" });
  };

  const upload = useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.append("avatar", file); // field name must be "avatar"
      const { data } = await api.put<{ user: ApiUser }>("/users/avatar/uploadAvatar", form);
      return normalizeUser(data.user);
    },
    onSuccess: onSaved,
  });

  const remove = useMutation({
    mutationFn: async () => {
      const { data } = await api.delete<{ user: ApiUser }>("/users/avatar/deleteAvatar");
      return normalizeUser(data.user);
    },
    onSuccess: onSaved,
  });

  if (!user) return null;
  const busy = upload.isPending || remove.isPending;

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!TYPES.includes(file.type)) return setError("Only JPG, PNG and WebP images are allowed");
    if (file.size > RULES.imageSize) return setError("The image must be 5MB or smaller");

    setError(null);
    setPicked({ file, url: URL.createObjectURL(file) });
  };

  const save = () => {
    if (!picked) return;
    setError(null);
    upload.mutate(picked.file, { onError: (err) => setError(getErrorMessage(err)) });
  };

  return (
    <Section title="Profile photo" description="JPG, PNG or WebP, up to 5MB. It's cropped to a square.">
      <div className="flex items-center gap-4">
        {picked ? (
          <img src={picked.url} alt="New profile photo preview" className="h-20 w-20 rounded-full object-cover" />
        ) : (
          <Avatar username={user.username} src={user.avatar} size="lg" />
        )}

        <div className="flex flex-wrap gap-2">
          <input ref={input} type="file" accept={TYPES.join(",")} onChange={onPick} className="hidden" />

          {picked ? (
            <>
              <button onClick={save} disabled={busy} className={`${primaryButton} !w-auto px-5`}>
                {upload.isPending ? "Uploading..." : "Save photo"}
              </button>
              <button onClick={() => setPicked(null)} disabled={busy} className={secondaryButton}>
                Cancel
              </button>
            </>
          ) : (
            <>
              <button onClick={() => input.current?.click()} disabled={busy} className={secondaryButton}>
                Change photo
              </button>
              {user.avatar && (
                <button
                  onClick={() => {
                    setError(null);
                    remove.mutate(undefined, { onError: (err) => setError(getErrorMessage(err)) });
                  }}
                  disabled={busy}
                  className={secondaryButton}
                >
                  {remove.isPending ? "Removing..." : "Remove"}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </Section>
  );
}