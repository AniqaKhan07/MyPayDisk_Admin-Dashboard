"use client";

import { useMemo, useState } from "react";
import { useDateRange } from "../DateRangeContext";
import { rangedLabels, rangedSeries } from "@/lib/analytics/date-range";
import { aggregateSeries, formatNumber, formatThousands, formatUsd, periodLabel, periodLabels, sum } from "@/lib/analytics/format";
import {
  analyticsMeta as meta,
  bookingSeries,
  overviewStats,
  paymentSeries,
  subscriptionPlans,
  userGrowthSeries,
} from "@/lib/analytics/overview-data";
import type { ChartSeries, Period } from "@/types/analytics";
import { BarChart } from "../charts/BarChart";
import { ChartCard } from "../charts/ChartCard";
import { LineChart } from "../charts/LineChart";
import { ExploreReports } from "./ExploreReports";
import { ReportToolbar } from "./ReportToolbar";
import { SampleDataBanner } from "./SampleDataNotice";
import { StatGrid } from "./StatCard";

const legendOf = (series: ChartSeries[]) => series.map(({ label, color }) => ({ label, color }));
const total = (series: ChartSeries[], key: string) => sum(series.find((s) => s.key === key)?.values ?? []);

export function AnalyticsOverview() {
  const [period, setPeriod] = useState<Period>("day");

    const { range } = useDateRange();

  const view = useMemo(
    () => ({
      labels: rangedLabels(range, period),
      growth: rangedSeries(userGrowthSeries, range, period),
      bookings: rangedSeries(bookingSeries, range, period),
      payments: rangedSeries(paymentSeries, range, period),
    }),
    [period, range],
  );

  const badge = periodLabel[period];
  const pros = total(userGrowthSeries, "pros");
  const clients = total(userGrowthSeries, "clients");
  const completed = total(bookingSeries, "completed");
  const cancelled = total(bookingSeries, "cancelled");
  const pending = total(bookingSeries, "pending");
  const totalSubs = subscriptionPlans.reduce((a, p) => a + p.value, 0);

  return (
    <div className="space-y-6">
      <ReportToolbar
        rangeLabel={meta.rangeLabel}
        currency={meta.currency}
        dataset={meta.dataset}
        period={period}
        onPeriodChange={setPeriod}
      />
      <SampleDataBanner rangeLabel={meta.rangeLabel} currency={meta.currency} />
      <StatGrid stats={overviewStats} />

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard
          title="User growth chart"
          subtitle={`New professional and client registrations · ${meta.rangeLabel}`}
          badge={badge}
          legend={legendOf(view.growth)}
          footer={`${formatNumber(pros + clients)} registrations = ${pros} professionals + ${clients} clients · ${badge} counts`}
        >
          <LineChart labels={view.labels} series={view.growth} intervals={6} ariaLabel="New registrations over time" />
        </ChartCard>

        <ChartCard
          title="Booking trends chart"
          subtitle={`Completed, cancelled and pending bookings · ${meta.rangeLabel}`}
          badge={badge}
          legend={legendOf(view.bookings)}
          footer={`${formatNumber(completed + cancelled + pending)} bookings · ${formatNumber(completed)} completed / ${cancelled} cancelled / ${pending} pending`}
        >
          <LineChart labels={view.labels} series={view.bookings} intervals={3} ariaLabel="Bookings over time" />
        </ChartCard>

        <ChartCard
          title="Payment trends chart"
          subtitle={`Professional service payments and refunds · ${meta.rangeLabel}`}
          badge={badge}
          legend={legendOf(view.payments)}
          footer={`${meta.currency} · ${formatUsd(total(paymentSeries, "payments"))} service payments / ${formatUsd(total(paymentSeries, "refunds"))} refunds · Not platform revenue`}
        >
          <LineChart
            labels={view.labels}
            series={view.payments}
            intervals={6}
            formatY={formatThousands}
            ariaLabel="Payments and refunds over time"
          />
        </ChartCard>

        <ChartCard
          title="Subscription distribution chart"
          subtitle={`Active subscription plan mix · ${meta.rangeLabel}`}
          badge="By plan"
          legend={subscriptionPlans.map(({ label, color }) => ({ label, color }))}
          footer={`${totalSubs} active subscriptions at Sep 30 · ${subscriptionPlans.map((p) => `${p.label} ${p.value}`).join(" / ")}`}
        >
          <BarChart data={subscriptionPlans} intervals={3} ariaLabel="Active subscriptions by plan" />
        </ChartCard>
      </div>

      <ExploreReports />

      <footer className="flex flex-wrap justify-between gap-2 border-t border-border/70 pt-4 text-xs text-muted-foreground">
        <span>Reporting workspace · Sample data · Not connected to live records</span>
        <span>Last updated: {meta.lastUpdated}</span>
      </footer>
    </div>
  );
}