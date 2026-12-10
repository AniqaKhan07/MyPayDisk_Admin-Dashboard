"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, LoaderCircle, LockOpen } from "lucide-react";
import { AuthAlert, AuthCard } from "@/components/owner/auth/AuthCard";
import { AuthField, AuthSubmit, primaryActionClass } from "@/components/owner/auth/AuthField";
import { AuthSuccess } from "@/components/owner/auth/AuthSuccess";
import {
  PASSWORD_MIN_LENGTH,
  clearPasswordReset,
  updatePassword,
  usePasswordReset,
  validateNewPassword,
} from "@/lib/owner-accounts";
import { signIn } from "@/lib/owner-session";
import { useHydrated } from "@/lib/owner-storage";

interface FieldErrors {
  password?: string;
  confirm?: string;
}

/** Figma "Set a new password" (57:97) → "You're all set" (57:190). */
export function ResetPasswordFlow() {
  const hydrated = useHydrated();
  const request = usePasswordReset();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [doneFor, setDoneFor] = useState<string | null>(null);

  if (doneFor) {
    return (
      <AuthCard>
        <AuthSuccess
          kicker="Password updated"
          title="You're all set"
          details="Your password has been changed and you're now signed in on this device."
          note={
            <>
              <p className="font-semibold">Signed in as {doneFor}</p>
              <p className="text-xs text-muted-foreground">Use your new password next time you log in.</p>
            </>
          }
          action={
            <Link href="/owner/dashboard" className={primaryActionClass}>
              Continue to dashboard
              <ArrowRight className="size-[17px]" aria-hidden />
            </Link>
          }
        />
      </AuthCard>
    );
  }

  // Stored reset request is only readable after hydration; avoid flashing the "invalid link" state.
  if (!hydrated) {
    return (
      <AuthCard>
        <div className="flex justify-center py-16 text-muted-foreground">
          <LoaderCircle className="size-6 animate-spin" aria-label="Loading" />
        </div>
      </AuthCard>
    );
  }

  if (!request) {
    return (
      <AuthCard
        title="Reset link expired"
        description="This password reset link is no longer valid. Request a new one to continue."
        footer={
          <Link href="/owner/login" className="font-semibold text-primary hover:underline">
            Back to sign in
          </Link>
        }
      >
        <Link href="/owner/forgot-password" className={primaryActionClass}>
          Request a new link
          <ArrowRight className="size-[17px]" aria-hidden />
        </Link>
      </AuthCard>
    );
  }

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FieldErrors = {
      password: validateNewPassword(password),
      confirm: !confirm ? "Confirm your new password." : confirm !== password ? "Passwords don't match." : undefined,
    };
    setErrors(nextErrors);
    setFormError(null);
    if (nextErrors.password || nextErrors.confirm) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const result = updatePassword(request.email, password);
      setSubmitting(false);
      if (!result.ok) {
        setFormError(result.error);
        return;
      }
      clearPasswordReset();
      signIn(result.account.email, result.account.name);
      setDoneFor(result.account.email);
    }, 600);
  };

  return (
    <AuthCard
      title="Set a new password"
      description={
        <>
          Choose a new password for <span className="font-semibold text-foreground">{request.email}</span>.
        </>
      }
      footer={
        <Link href="/owner/login" className="font-semibold text-primary hover:underline">
          Back to sign in
        </Link>
      }
    >
      {formError && (
        <AuthAlert>
          {formError}{" "}
          <Link href="/owner/signup" className="font-semibold underline">
            Create an account
          </Link>
        </AuthAlert>
      )}
      <form className="space-y-[18px]" noValidate onSubmit={onSubmit}>
        <AuthField
          label="New password"
          name="new-password"
          type="password"
          icon={LockOpen}
          value={password}
          onChange={setPassword}
          placeholder="Enter a new password"
          autoComplete="new-password"
          error={errors.password}
          hint={`At least ${PASSWORD_MIN_LENGTH} characters, with a letter and a number.`}
          autoFocus
        />
        <AuthField
          label="Confirm new password"
          name="confirm-password"
          type="password"
          icon={LockOpen}
          value={confirm}
          onChange={setConfirm}
          placeholder="Re-enter the new password"
          autoComplete="new-password"
          error={errors.confirm}
        />
        <AuthSubmit label="Update password" loadingLabel="Updating…" loading={submitting} />
      </form>
    </AuthCard>
  );
}
