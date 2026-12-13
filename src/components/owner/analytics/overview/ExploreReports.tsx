import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { analyticsReports } from "../reports";

export function ExploreReports() {
  return (
    <section aria-labelledby="explore-reports" className="space-y-3">
      <h2 id="explore-reports" className="text-sm font-medium">
        Explore reports
      </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {analyticsReports.map((r) => (
          <li key={r.href}>
            <Link
              href={r.href}
              className="group flex h-full flex-col justify-between rounded-xl border border-border/70 bg-surface/90 p-4 shadow-card transition-colors hover:border-primary/40"
            >
              <span className="flex items-start justify-between gap-2 text-sm font-medium">
                {r.title}
                <ArrowUpRight className="size-4 shrink-0 text-primary" aria-hidden />
              </span>
              <span className="mt-4 text-xs text-muted-foreground">{r.hint}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}