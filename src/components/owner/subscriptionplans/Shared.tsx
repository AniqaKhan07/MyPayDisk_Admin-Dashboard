import Link from "next/link";
import type { ReactNode } from "react";
import { Info, Lock } from "lucide-react";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { plans, routes, total } from "@/lib/subscription-records";

export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <section className={`rounded-xl border border-border bg-linear-to-br from-card-from to-card-to shadow-card ${className}`}>{children}</section>
);

export const StatusBadge = ({ active }: { active: boolean }) => (
  <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${active ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}>
    <span className="size-1.5 rounded-full bg-current" />
    {active ? "Active" : "Inactive"}
  </span>
);

export function Shell({ title, description, tab, children }: { title: string; description: string; tab: "list" | "plans"; children: ReactNode }) {
  const tabs = [
    { key: "list", label: "Subscriptions", count: total, href: routes.list },
    { key: "plans", label: "Plans", count: plans.length, href: routes.plans },
  ];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader title={title} description={description} />
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground">
          <Lock className="size-3.5" /> Read-only
        </span>
      </div>
     <nav className="flex gap-6 overflow-x-auto border-b border-border">
        {tabs.map((t) => (
          <Link key={t.key} href={t.href} aria-current={t.key === tab ? "page" : undefined}
            className={`-mb-px flex items-center gap-2 border-b-2 pb-3 text-sm font-medium ${t.key === tab ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>
            {t.label}
            <span className="rounded bg-primary-soft px-1.5 text-xs">{t.count}</span>
          </Link>
        ))}
      </nav>
      <p className="flex items-start gap-2 rounded-lg border border-border bg-primary-soft px-4 py-3 text-sm text-primary">
        <Info className="mt-0.5 size-4 shrink-0" />
        Illustrative sample data · Subscription records and renewal dates are examples, not live billing information.
      </p>
      {children}
      <footer className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
        <span>Forma Admin / Subscriptions & Plans</span>
        <span>Sample snapshot · 15 Oct 2026</span>
      </footer>
    </div>
  );
}
