import Link from "next/link";
import { ShieldX } from "lucide-react";

export function AccessDenied() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-20 text-center">
      <ShieldX className="size-10 text-danger" aria-hidden />
      <h1 className="mt-4 text-xl font-semibold text-foreground">Access denied</h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Your admin role does not include this area. Ask a super admin to update your access.
      </p>
      <Link href="/owner/dashboard" className="mt-6 text-sm font-medium text-primary hover:underline">
        Back to dashboard
      </Link>
    </div>
  );
}
