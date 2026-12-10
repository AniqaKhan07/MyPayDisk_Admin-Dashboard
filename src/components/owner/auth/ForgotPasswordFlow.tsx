"use client";

import { useState } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { ResetLinkSent } from "@/components/owner/auth/ResetLinkSent";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Request form → "Reset link sent". No email is actually sent until the auth backend exists. */
export function ForgotPasswordFlow() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (sentTo) {
    return <ResetLinkSent email={sentTo} onChangeEmail={() => setSentTo(null)} />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Reset your password</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter the email for your owner account and we&apos;ll send a reset link.
        </p>
      </div>

      <form
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          const value = email.trim();
          if (!EMAIL_PATTERN.test(value)) {
            setError(value ? "Enter a valid email address." : "Enter your email address.");
            return;
          }
          setError(null);
          setSubmitting(true);
          window.setTimeout(() => {
            setSubmitting(false);
            setSentTo(value.toLowerCase());
          }, 600);
        }}
      >
        <label className="block text-sm font-medium text-foreground">
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "reset-email-error" : undefined}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary aria-invalid:border-danger"
          />
          {error && (
            <span id="reset-email-error" className="mt-1 block text-xs font-normal text-danger">
              {error}
            </span>
          )}
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-70"
        >
          {submitting && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
          {submitting ? "Sending…" : "Send reset link"}
        </button>

        <p className="text-center text-sm">
          <Link href="/owner/login" className="font-medium text-primary hover:underline">
            Back to sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
