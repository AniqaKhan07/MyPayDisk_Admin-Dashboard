"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { signIn, signOut, useOwnerSession } from "@/lib/owner-session";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

const inputClass =
  "mt-1 h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary aria-invalid:border-danger";

interface FieldErrors {
  email?: string;
  password?: string;
}

function validate(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!email.trim()) errors.email = "Enter your email address.";
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = "Enter a valid email address.";
  if (!password) errors.password = "Enter your password.";
  else if (password.length < MIN_PASSWORD) errors.password = `Password must be at least ${MIN_PASSWORD} characters.`;
  return errors;
}

/**
 * Figma "Welcome back screen" (57:2, 57:56, 57:97): default, validation error and submitting states.
 * Demo auth only — any valid email and 8+ character password signs in and is kept in localStorage.
 */
export function LoginForm() {
  const router = useRouter();
  const session = useOwnerSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(email, password);
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

    setSubmitting(true);
    // Simulated network round trip so the loading state is visible.
    window.setTimeout(() => {
      signIn(email.trim().toLowerCase());
      router.push("/owner/dashboard");
    }, 600);
  };

  return (
    <div className="space-y-4">
      {session && (
        <div role="status" className="rounded-lg border border-border bg-primary-soft px-3 py-2.5 text-xs text-foreground">
          Signed in as <span className="font-semibold">{session.email}</span>.{" "}
          <Link href="/owner/dashboard" className="font-medium text-primary hover:underline">
            Continue to dashboard
          </Link>{" "}
          ·{" "}
          <button type="button" onClick={signOut} className="font-medium text-primary hover:underline">
            Sign out
          </button>
        </div>
      )}

      <form className="space-y-4" noValidate onSubmit={onSubmit}>
        <label className="block text-sm font-medium text-foreground">
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            className={`${inputClass} border-border`}
          />
          {errors.email && (
            <span id="login-email-error" className="mt-1 block text-xs font-normal text-danger">
              {errors.email}
            </span>
          )}
        </label>

        <label className="block text-sm font-medium text-foreground">
          Password
          <span className="relative block">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? "login-password-error" : undefined}
              className={`${inputClass} border-border pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2 mt-0.5 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
            </button>
          </span>
          {errors.password && (
            <span id="login-password-error" className="mt-1 block text-xs font-normal text-danger">
              {errors.password}
            </span>
          )}
        </label>

        <div className="flex justify-end">
          <Link href="/owner/forgot-password" className="text-sm font-medium text-primary hover:underline">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-70"
        >
          {submitting && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
          {submitting ? "Signing in…" : "Sign in"}
        </button>

        <p className="text-center text-xs text-muted-foreground">
          Demo mode: any valid email and a password of {MIN_PASSWORD}+ characters.
        </p>
      </form>
    </div>
  );
}
