import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../auth/AuthProvider";
import { AuthLayout } from "../Layout/AuthLayout";
import { Field } from "../components/Field";
import { PasswordInput } from "../components/PasswordInput";
import { inputClass, primaryButton } from "../components/ui";
import { api, getErrorMessage } from "../lib/Api";
import { forgotSchema, resetSchema, type ForgotForm, type ResetForm } from "../lib/Schema";

function EmailStep({ initial, onSent }: { initial: string; onSent: (email: string) => void }) {
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotForm>({ resolver: zodResolver(forgotSchema), defaultValues: { email: initial } });

  const onSubmit = async ({ email }: ForgotForm) => {
    setError(null);
    try {
      // The server answers the same whether or not the email exists, so we do too
      await api.post("/auth/forgot-password", { email });
      onSent(email);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Field label="Email" error={errors.email?.message}>
        <input type="email" autoComplete="email" className={inputClass} {...register("email")} />
      </Field>
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <button type="submit" disabled={isSubmitting} className={primaryButton}>
        {isSubmitting ? "Sending..." : "Send code"}
      </button>
    </form>
  );
}

function ResetStep({ email, onDone, onBack }: { email: string; onDone: () => void; onBack: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetForm>({ resolver: zodResolver(resetSchema) });

  const onSubmit = async ({ otp, newPassword }: ResetForm) => {
    setError(null);
    try {
      await api.post("/auth/reset-password", { email, otp, newPassword });
      onDone();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Field label="6-digit code" error={errors.otp?.message}>
        <input
          inputMode="numeric"
          maxLength={6}
          autoComplete="one-time-code"
          placeholder="123456"
          className={`${inputClass} text-center text-lg tracking-[0.4em]`}
          {...register("otp")}
        />
      </Field>

      <Field label="New password" error={errors.newPassword?.message}>
         <PasswordInput autoComplete="new-password" className={inputClass} {...register("newPassword")} />
      </Field>

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <button type="submit" disabled={isSubmitting} className={primaryButton}>
        {isSubmitting ? "Saving..." : "Set new password"}
      </button>
      <button type="button" onClick={onBack} className="w-full text-center text-sm text-muted-foreground underline">
        Use a different email or send a new code
      </button>
    </form>
  );
}

export default function ForgotPasswordPage() {
  const { user } = useAuth();
  const [step, setStep] = useState<"email" | "reset" | "done">("email");
  const [email, setEmail] = useState("");

  const titles = {
    email: { title: "Forgot your password?", subtitle: "We'll email you a 6-digit code" },
    reset: { title: "Check your email", subtitle: `If ${email} has an account, a code is on its way` },
    done: { title: "Password updated", subtitle: "You can now log in with your new password" },
  }[step];

  return (
    <AuthLayout title={titles.title} subtitle={titles.subtitle}>
      {step === "email" && (
        <EmailStep
          initial={user?.email ?? ""}
          onSent={(e) => {
            setEmail(e);
            setStep("reset");
          }}
        />
      )}
      {step === "reset" && <ResetStep email={email} onDone={() => setStep("done")} onBack={() => setStep("email")} />}
      {step === "done" && (
        <Link to={user ? "/" : "/login"} className={`${primaryButton} block text-center`}>
          {user ? "Back to the app" : "Go to login"}
        </Link>
      )}

      {step !== "done" && (
        <p className="text-center text-sm text-muted-foreground">
          <Link to={user ? "/settings" : "/login"} className="underline">
            Back
          </Link>
        </p>
      )}
    </AuthLayout>
  );
}