"use client";

import { useMemo, useState } from "react";
import {  periodLabel} from "@/lib/analytics/format";
import { analyticsMeta as meta, bookingSeries } from "@/lib/analytics/overview-data";
import {
  activityChartFooter,
  activitySeries,
  bookingChartFooter,
  professionalRows,
  professionalStats,
  professionalTableNote,
  professionalTotals,
} from "@/lib/analytics/professionals-data";
import { StatGrid } from "../overview/StatCard";
import type { Period } from "@/types/analytics";
import { ChartCard } from "../charts/ChartCard";
import { LineChart } from "../charts/LineChart";
import { ReportToolbar } from "../overview/ReportToolbar";
import { SampleDataBanner } from "../overview/SampleDataNotice";
import { ReportFooter } from "../ReportFooter";
import { ProfessionalTable } from "./ProfessionalTable";
import { useDateRange } from "../DateRangeContext";
import { rangedLabels, rangedSeries } from "@/lib/analytics/date-range";

export function ProfessionalsReport() {
  const [period, setPeriod] = useState<Period>("day");

  const { range } = useDateRange();

  const view = useMemo(
    () => ({
      labels: rangedLabels(range, period),
      bookings: rangedSeries(bookingSeries, range, period),
    
      activity: period === "day" ? rangedSeries(activitySeries("day"), range, "day") : activitySeries(period),
    }),
    [period, range],
  );

  const badge = periodLabel[period];
  const isDay = period === "day";

  return (
    <div className="space-y-6">
      <ReportToolbar
        variant="report"
        rangeLabel={meta.rangeLabel}
        currency={meta.currency}
        dataset={meta.dataset}
        period={period}
        onPeriodChange={setPeriod}
      />
          <SampleDataBanner rangeLabel={meta.rangeLabel} currency={meta.currency} />
      <StatGrid stats={professionalStats} columns={4} />

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard
          title="Professional booking trends"
          subtitle="Bookings linked to professional profiles over time"
          badge={badge}
          legend={view.bookings.map(({ label, color }) => ({ label, color }))}
          footer={`${bookingChartFooter} · ${badge} counts`}
        >
          <LineChart
            labels={view.labels}
            series={view.bookings}
            intervals={3}
            yMax={isDay ? 100 : undefined}
            ariaLabel="Bookings linked to professionals over time"
          />
        </ChartCard>

        <ChartCard
          title="Professional activity"
          subtitle="Distinct professionals with recorded activity"
          badge={badge}
          legend={view.activity.map(({ label, color }) => ({ label, color }))}
          footer={activityChartFooter}
        >
          <LineChart
            labels={view.labels}
            series={view.activity}
            intervals={6}
            yMax={isDay ? 120 : undefined}
            ariaLabel="Distinct active professionals over time"
          />
        </ChartCard>
      </div>

      <ProfessionalTable
        title="Professional detail"
        subtitle="Booking and activity metrics by professional · No ranking applied"
        rows={professionalRows}
        total={professionalTotals.withBookings}
        note={professionalTableNote}
      />

      <ReportFooter lastUpdated={meta.lastUpdated} />
    </div>
  );
}