"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { AuthCard } from "@/components/owner/auth/AuthCard";
import { AuthField, AuthSubmit } from "@/components/owner/auth/AuthField";
import { CheckInbox } from "@/components/owner/auth/CheckInbox";
import { requestPasswordReset, validateEmail } from "@/lib/owner-accounts";

/**
 * Figma "Forgot your password?" (57:56) → "Check your inbox" (57:148).
 * No email is sent yet: the request is saved locally and the inbox screen links to the reset page.
 */
export function ForgotPasswordFlow() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (sentTo) {
    return <CheckInbox email={sentTo} onChangeEmail={() => setSentTo(null)} />;
  }

  return (
    <AuthCard
      title="Forgot your password?"
      description="Enter the email linked to your owner account and we'll send you a reset link."
      footer={
        <>
          Remembered it?{" "}
          <Link href="/owner/login" className="font-semibold text-primary hover:underline">
            Back to log in
          </Link>
        </>
      }
    >
      <form
        noValidate
        className="space-y-[18px]"
        onSubmit={(event) => {
          event.preventDefault();
          const nextError = validateEmail(email);
          setError(nextError);
          if (nextError) return;
          setSubmitting(true);
          window.setTimeout(() => {
            // Saved for any address so the screen never reveals which emails are registered.
            requestPasswordReset(email);
            setSubmitting(false);
            setSentTo(email.trim().toLowerCase());
          }, 600);
        }}
      >
        <AuthField
          label="Email address"
          name="email"
          type="email"
          icon={Mail}
          value={email}
          onChange={setEmail}
          placeholder="you@company.com"
          autoComplete="email"
          error={error}
          autoFocus
        />
        <AuthSubmit label="Send reset link" loadingLabel="Sending…" loading={submitting} />
      </form>
    </AuthCard>
  );
}
