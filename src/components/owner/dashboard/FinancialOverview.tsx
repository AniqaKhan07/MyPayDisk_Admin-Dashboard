import { MetricCard } from "@/components/owner/dashboard/MetricCard";
import {
  financialMetrics,
  financialSummary,
  subscriptionRevenueNote,
} from "@/components/owner/dashboard/dashboard-data";
import { cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";

/** Figma "Financial overview" (67:225). */
export function FinancialOverview() {
  return (
    <section aria-labelledby="financial-overview" className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id="financial-overview" className="text-lg leading-[1.45] font-semibold text-foreground">
            Financial overview
          </h2>
          <p className="text-[11px] leading-[1.45] text-subtle-foreground">{financialSummary}</p>
        </div>
        <div className="pt-2.5">
          <StatusPill tone="neutral">Unavailable</StatusPill>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {financialMetrics.map((metric) => (
          <MetricCard key={metric.title} metric={metric} />
        ))}
      </div>

      <div className={`p-5 ${cardClassName}`}>
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[13px] leading-[1.45] font-semibold text-foreground">Subscription Revenue</h3>
          <StatusPill tone="neutral">Attribution needed</StatusPill>
        </div>
        <p className="mt-2 text-[29px] leading-[1.45] text-foreground">Unavailable</p>
        <p className="mt-2 text-[10px] leading-[1.45] text-muted-foreground">{subscriptionRevenueNote}</p>
      </div>
    </section>
  );
}
