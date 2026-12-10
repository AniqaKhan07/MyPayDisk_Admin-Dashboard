"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";

const RESEND_COOLDOWN = 30;

interface ResetLinkSentProps {
  email: string;
  onChangeEmail: () => void;
}

/** Figma "Reset link sent screen" (57:148 / 57:190): confirmation with resend and back links. */
export function ResetLinkSent({ email, onChangeEmail }: ResetLinkSentProps) {
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  return (
    <div className="text-center">
      <MailCheck className="mx-auto size-10 text-primary" aria-hidden />
      <h1 className="mt-4 text-2xl font-semibold text-foreground">Check your email</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        If an owner account exists for <span className="font-medium text-foreground">{email}</span>, a password reset
        link is on its way.
      </p>

      <div className="mt-6 space-y-3 text-sm">
        <button
          type="button"
          disabled={cooldown > 0}
          onClick={() => {
            setResent(true);
            setCooldown(RESEND_COOLDOWN);
          }}
          className="h-10 w-full rounded-lg border border-border font-medium text-foreground hover:border-primary disabled:text-muted-foreground disabled:hover:border-border"
        >
          {cooldown > 0 ? `Resend link in ${cooldown}s` : "Resend link"}
        </button>
        {resent && (
          <p role="status" className="text-xs text-success">
            We sent another link to {email}.
          </p>
        )}
        <p className="text-muted-foreground">
          Wrong address?{" "}
          <button type="button" onClick={onChangeEmail} className="font-medium text-primary hover:underline">
            Use a different email
          </button>
        </p>
        <Link href="/owner/login" className="inline-block font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
