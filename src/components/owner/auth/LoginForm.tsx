"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LockOpen, Mail } from "lucide-react";
import { AuthAlert, AuthCard } from "@/components/owner/auth/AuthCard";
import { AuthField, AuthSubmit } from "@/components/owner/auth/AuthField";
import {
  DEMO_ACCOUNT,
  setRememberedEmail,
  useRememberedEmail,
  validateEmail,
  verifyCredentials,
} from "@/lib/owner-accounts";
import { signIn, signOut, useOwnerSession } from "@/lib/owner-session";

interface FieldErrors {
  email?: string;
  password?: string;
}

/**
 * Figma "Welcome back screen" (57:2): Owner / Admin login with remember me, forgot password,
 * loading and error states. Checks credentials against the demo accounts in localStorage.
 */
export function LoginForm() {
  const router = useRouter();
  const session = useOwnerSession();
  const rememberedEmail = useRememberedEmail();

  // `null` = untouched, so the remembered email (read after hydration) shows through.
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [rememberInput, setRememberInput] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const email = emailInput ?? rememberedEmail;
  const remember = rememberInput ?? rememberedEmail !== "";

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FieldErrors = {
      email: validateEmail(email),
      password: password ? undefined : "Enter your password.",
    };
    setErrors(nextErrors);
    setFormError(null);
    if (nextErrors.email || nextErrors.password) return;

    setSubmitting(true);
    // Simulated network round trip so the loading state is visible.
    window.setTimeout(() => {
      const result = verifyCredentials(email, password);
      if (!result.ok) {
        setFormError(result.error);
        setSubmitting(false);
        return;
      }
      setRememberedEmail(remember ? result.account.email : null);
      signIn(result.account.email, result.account.name);
      router.push("/owner/dashboard");
    }, 600);
  };

  return (
    <AuthCard
      title="Owner / Admin login"
      description="Sign in to manage professionals, clients, bookings and payments across the platform."
      footer={
        <>
          New to MyPayDesk?{" "}
          <Link href="/owner/signup" className="font-semibold text-primary hover:underline">
            Create an owner account
          </Link>
          <span className="mt-1 block text-[13px]">
            Demo: {DEMO_ACCOUNT.email} ·{" "}
            <button
              type="button"
              onClick={() => {
                setEmailInput(DEMO_ACCOUNT.email);
                setPassword(DEMO_ACCOUNT.password);
                setErrors({});
                setFormError(null);
              }}
              className="font-medium text-primary hover:underline"
            >
              Use demo account
            </button>
          </span>
        </>
      }
    >
      {session && (
        <AuthAlert tone="info">
          Signed in as <span className="font-semibold">{session.email}</span>.{" "}
          <Link href="/owner/dashboard" className="font-semibold underline-offset-2 hover:underline">
            Continue to dashboard
          </Link>{" "}
          ·{" "}
          <button type="button" onClick={signOut} className="font-semibold underline-offset-2 hover:underline">
            Sign out
          </button>
        </AuthAlert>
      )}
      {formError && <AuthAlert>{formError}</AuthAlert>}

      <form className="space-y-[18px]" noValidate onSubmit={onSubmit}>
        <AuthField
          label="Email address"
          name="email"
          type="email"
          icon={Mail}
          value={email}
          onChange={setEmailInput}
          placeholder="you@company.com"
          autoComplete="email"
          error={errors.email}
        />
        <AuthField
          label="Password"
          name="password"
          type="password"
          icon={LockOpen}
          value={password}
          onChange={setPassword}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password}
        />

       <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-[15px] leading-[1.45]">
          <label className="flex cursor-pointer items-center gap-2.5 text-foreground">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRememberInput(event.target.checked)}
              className="size-[17px] rounded accent-primary"
            />
            Remember me
          </label>
          <Link href="/owner/forgot-password" className="font-semibold text-primary hover:underline">
            Forgot password?
          </Link>
        </div>

        <AuthSubmit label="Log in" loadingLabel="Logging in…" loading={submitting} />
      </form>
    </AuthCard>
  );
}
