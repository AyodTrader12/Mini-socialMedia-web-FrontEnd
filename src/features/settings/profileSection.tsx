import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/AuthProvider";
import { normalizeUser } from "../../auth/normalizeUser";
import { Field } from "../../components/Field";
import { inputClass, primaryButton } from "../../components/ui";
import { api, getErrorMessage } from "../../lib/Api";
import { profileSchema, type ProfileForm } from "../../lib/Schema";
import type { ApiUser, User } from "../../types/Api";
import { Section } from "./section";

const toValues = (u: User): ProfileForm => ({
  username: u.username,
  fullName: u.fullName ?? "",
  bio: u.bio ?? "",
});

export function ProfileSection({ user }: { user: User }) {
  const { setUser } = useAuth();
  const qc = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileForm>({ resolver: zodResolver(profileSchema), defaultValues: toValues(user) });

  const onSubmit = async (values: ProfileForm) => {
    setServerError(null);
    setSaved(false);
    try {
      const { data } = await api.patch<{ user: ApiUser }>("/users/profile", values);
      const updatedUser = normalizeUser(data.user);
      setUser(updatedUser);
      reset(toValues(updatedUser)); // the form now matches the server, so "unsaved changes" clears
      qc.invalidateQueries({ refetchType: "none" }); // names on cached posts are stale
      setSaved(true);
    } catch (err) {
      setServerError(getErrorMessage(err)); // e.g. "Username already taken"
    }
  };

  return (
    <Section title="Profile" description="This is what other people see.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="Username" error={errors.username?.message}>
          <input autoComplete="username" className={inputClass} {...register("username")} />
        </Field>

        <Field label="Name" error={errors.fullName?.message}>
          <input autoComplete="name" className={inputClass} {...register("fullName")} />
        </Field>

        <Field label="Bio" error={errors.bio?.message}>
          <textarea rows={3} maxLength={160} className={`${inputClass} resize-none`} {...register("bio")} />
          <span className="block text-right text-xs text-muted-foreground">{watch("bio").length}/160</span>
        </Field>

        {serverError && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {serverError}
          </p>
        )}
        {saved && !isDirty && (
          <p role="status" className="rounded-lg bg-muted px-3 py-2 text-sm">
            Profile updated.
          </p>
        )}

        <button type="submit" disabled={!isDirty || isSubmitting} className={`${primaryButton} !w-auto px-6`}>
          {isSubmitting ? "Saving..." : "Save changes"}
        </button>
      </form>
    </Section>
  );
}