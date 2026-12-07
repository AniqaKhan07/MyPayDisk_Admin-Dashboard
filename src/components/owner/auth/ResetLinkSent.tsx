import Link from "next/link";
import { MailCheck } from "lucide-react";

export function ResetLinkSent() {
  return (
    <div className="text-center">
      <MailCheck className="mx-auto size-10 text-primary" aria-hidden />
      <h1 className="mt-4 text-2xl font-semibold text-foreground">Check your email</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        If an owner account exists for that address, a password reset link is on its way.
      </p>
      <Link
        href="/owner/login"
        className="mt-6 inline-block text-sm font-medium text-primary hover:underline"
      >
        Back to sign in
      </Link>
    </div>
  );
}
