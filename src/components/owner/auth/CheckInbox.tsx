"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AuthCard } from "@/components/owner/auth/AuthCard";
import { primaryActionClass } from "@/components/owner/auth/AuthField";
import { AuthSuccess } from "@/components/owner/auth/AuthSuccess";
import { requestPasswordReset } from "@/lib/owner-accounts";

const RESEND_COOLDOWN = 30;

interface CheckInboxProps {
  email: string;
  onChangeEmail: () => void;
}

/** Figma "Reset link sent screen" (57:148): Check your inbox, resend note, back to sign in. */
export function CheckInbox({ email, onChangeEmail }: CheckInboxProps) {
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  return (
    <AuthCard>
      <p className="mb-7 text-center text-[15px] leading-[1.5] font-medium text-muted-foreground">Password reset</p>
      <AuthSuccess
        title="Check your inbox"
        message={
          <>
            We sent a reset link to <span className="font-semibold">{email}</span>
          </>
        }
        details="The link expires in 30 minutes. If you don't see it, check your spam folder."
        note={
          <>
            <p>
              Didn&apos;t get the email?{" "}
              {cooldown > 0 ? (
                <span className="text-muted-foreground">Resend in {cooldown}s</span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    requestPasswordReset(email);
                    setResent(true);
                    setCooldown(RESEND_COOLDOWN);
                  }}
                  className="font-semibold text-primary hover:underline"
                >
                  Resend link
                </button>
              )}{" "}
              ·{" "}
              <button type="button" onClick={onChangeEmail} className="font-semibold text-primary hover:underline">
                Use another email
              </button>
            </p>
            {resent && (
              <p role="status" className="mt-1 text-success">
                A new link is on its way.
              </p>
            )}
            <p className="mt-1.5 text-xs text-muted-foreground">
              Demo mode — no email is sent.{" "}
              <Link href="/owner/reset-password" className="font-semibold text-primary hover:underline">
                Open the reset link
              </Link>
            </p>
          </>
        }
        action={
          <Link href="/owner/login" className={primaryActionClass}>
            Back to sign in
            <ArrowRight className="size-[17px]" aria-hidden />
          </Link>
        }
      />
    </AuthCard>
  );
}
