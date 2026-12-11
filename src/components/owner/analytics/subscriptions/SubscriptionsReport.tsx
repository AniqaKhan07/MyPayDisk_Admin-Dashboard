"use client";

import { useMemo, useState } from "react";
import { formatNumber } from "@/lib/analytics/format";
import { analyticsMeta as meta } from "@/lib/analytics/overview-data";
import {
  changeEvents,
  changeLabels,
  changeOptions,
  changeSubtitle,
  endingBase,
  movement,
  movementFooter,
  planLegend,
  planMixRows,
  planNames,
  planOptions,
  plans,
  subscriptionStats,
  summarizePlans,
  waterfallSteps,
} from "@/lib/analytics/subscriptions-data";
import { ChartCard } from "../charts/ChartCard";
import { RankedBars } from "../charts/RankedBars";
import { WaterfallChart } from "../charts/WaterfallChart";
import { FilterBar, type FilterField } from "../filters/FilterBar";
import { InfoNote } from "../InfoNote";
import { SampleDataBanner } from "../overview/SampleDataNotice";
import { StatGrid } from "../overview/StatCard";
import { ReportFooter } from "../ReportFooter";
import { ChangeTable } from "./ChangeTable";
import { PlanPerformanceTable } from "./PlanPerformanceTable";

const PAGE_SIZE = 6;
const overallActive = summarizePlans(plans).active;

export function SubscriptionsReport() {
  const [plan, setPlan] = useState("all");
  const [change, setChange] = useState("all");
  const [page, setPage] = useState(1);

  const visiblePlans = useMemo(() => (plan === "all" ? plans : plans.filter((p) => p.id === plan)), [plan]);
  const filtered = useMemo(
    () => changeEvents.filter((e) => (plan === "all" || e.plan === plan) && (change === "all" || e.kind === change)),
    [plan, change],
  );
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const isFiltered = filtered.length !== changeEvents.length;

  const withReset = (set: (v: string) => void) => (value: string) => {
    set(value);
    setPage(1);
  };

  const fields: FilterField[] = [
    { id: "plan-filter", label: "Plan", value: plan, options: planOptions, onChange: withReset(setPlan) },
    { id: "change-filter", label: "Change", value: change, options: changeOptions, onChange: withReset(setChange) },
  ];

  return (
    <div className="space-y-6">
      <FilterBar rangeLabel={meta.rangeLabel} currency={meta.currency} fields={fields} />
      <SampleDataBanner rangeLabel={meta.rangeLabel} currency={meta.currency} shownBelow={false} />
      <StatGrid stats={subscriptionStats} />

      <InfoNote title="Run rate and collections are different measures">
        MRR is the ending monthly run rate, not collected or recognized revenue. Subscription collections exclude all professional
        service payments. This sample assumes no other actual platform revenue sources; no profit is calculated.
      </InfoNote>

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard
          title="Active subscriptions by plan"
          subtitle="Ending active base · Sep 30 2026 · Sample plan catalog"
          badge={`${formatNumber(overallActive)} active`}
          legend={planLegend}
          showSampleNote={false}
          footerStyle="plain"
          footer={`Unit: active subscriptions · Share of ${formatNumber(overallActive)} ending active subscriptions.`}
        >
          <RankedBars rows={planMixRows} intervals={3} ariaLabel="Active subscriptions by plan" />
        </ChartCard>

        <ChartCard
          title="Active subscription movement"
          subtitle="Opening base + additions − cancellations = ending base"
          badge="Subscriptions"
          showSampleNote={false}
          footerStyle="plain"
          footer={movementFooter}
        >
          <WaterfallChart steps={waterfallSteps} intervals={4} ariaLabel="Active subscription movement" />
        </ChartCard>
      </div>

      <PlanPerformanceTable
        title="Plan performance & collections"
        subtitle="Sample plan catalog · Active and MRR at Sep 30; collections and refunds during Sep 1–30 2026"
        badge="All amounts in USD"
        rows={visiblePlans}
        overallActive={overallActive}
        footnote="MRR = ending active count × monthly price. Collections are period cash activity and will not necessarily equal ending MRR."
      />

      <ChangeTable
        title="Subscriber & change details"
        subtitle={isFiltered ? `Filtered ${formatNumber(filtered.length)} change events · Latest first` : changeSubtitle}
        badge="Sep 2026"
        rows={rows}
        planNames={planNames}
        kindLabels={changeLabels}
        page={page}
        pageSize={PAGE_SIZE}
        total={filtered.length}
        onPageChange={setPage}
      />

      <InfoNote title="Subscription reporting definitions">
        Active base: {movement.opening} opening + {movement.added} new + {movement.reactivated} reactivated − {movement.cancelled}{" "}
        cancelled = {endingBase}. Upgrades and downgrades only move plans. Cancelled rows show the last plan price, contribute no
        ending MRR and have no next renewal. Example plans and all records are sample data.
      </InfoNote>

      <ReportFooter right="As of Sep 30 2026" />
    </div>
  );
}