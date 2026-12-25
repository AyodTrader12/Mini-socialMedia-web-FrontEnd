import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field } from "../../components/Field";
import { PasswordInput } from "../../components/PasswordInput";
import { inputClass, primaryButton } from "../../components/ui";
import { api, getErrorMessage } from "../../lib/Api";
import { changePasswordSchema, type ChangePasswordForm } from "../../lib/Schema";
import { Section } from "./section";

export function PasswordSection() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordForm>({ resolver: zodResolver(changePasswordSchema) });

  const onSubmit = async ({ currentPassword, newPassword }: ChangePasswordForm) => {
    setServerError(null);
    setDone(false);
    try {
      await api.post("/auth/change-password", { currentPassword, newPassword });
      reset();
      setDone(true);
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  // The server says this when the account was created with Google and has no password yet
  const noPasswordYet = serverError?.includes("no password yet");

  return (
    <Section title="Password" description="Use at least 8 characters.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="Current password" error={errors.currentPassword?.message}>
          <PasswordInput autoComplete="current-password" className={inputClass} {...register("currentPassword")} />
        </Field>

        <Field label="New password" error={errors.newPassword?.message}>
          <PasswordInput autoComplete="new-password" className={inputClass} {...register("newPassword")} />
        </Field>

        <Field label="Confirm new password" error={errors.confirm?.message}>
          <PasswordInput autoComplete="new-password" className={inputClass} {...register("confirm")} />
        </Field>

        {serverError && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {serverError}{" "}
            {noPasswordYet && (
              <Link to="/forgot-password" className="font-medium underline">
                Set a password
              </Link>
            )}
          </p>
        )}
        {done && (
          <p role="status" className="rounded-lg bg-muted px-3 py-2 text-sm">
            Password changed.
          </p>
        )}

        <button type="submit" disabled={isSubmitting} className={`${primaryButton} !w-auto px-6`}>
          {isSubmitting ? "Changing..." : "Change password"}
        </button>
      </form>
    </Section>
  );
}