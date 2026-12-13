"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";

type Props = { title?: string; message?: string; dashboardHref?: string };

export function AccessDenied({
  title = "You don’t have access",
  message = "Your current account doesn’t have permission to view this page or perform this action. You can return to the previous page or go to your Dashboard.",
  dashboardHref = "/owner/dashboard",
}: Props) {
  const router = useRouter();
  const goBack = () => (window.history.length > 1 ? router.back() : router.push(dashboardHref));

  return (
    <section className="flex min-h-[24rem] flex-col items-center justify-center rounded-xl border border-border bg-linear-to-br from-card-from to-card-to px-4 py-10 sm:min-h-[28rem] sm:px-6 sm:py-12 text-center shadow-card">
      <span className="rounded-full bg-surface p-4 text-primary"><Lock className="size-6" /></span>
      <h2 className="mt-5 text-lg font-semibold">{title}</h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{message}</p>
      <button type="button" onClick={goBack} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg sm:w-auto bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-strong">
        <ArrowLeft className="size-4" /> Back to Previous Page
      </button>
      <Link href={dashboardHref} className="mt-4 inline-flex items-center gap-1 text-sm text-primary hover:underline">
        Dashboard <ArrowRight className="size-4" />
      </Link>
    </section>
  );
}
