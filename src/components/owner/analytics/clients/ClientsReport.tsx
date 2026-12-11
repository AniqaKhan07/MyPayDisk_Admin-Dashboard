"use client";

import { useMemo, useState } from "react";
import {  periodLabel, } from "@/lib/analytics/format";
import { useDateRange } from "../DateRangeContext";
import { rangedLabels, rangedSeries } from "@/lib/analytics/date-range";
import {
  bookingFooter,
  clientRows,
  clientStats,
  clientTotals,
  registrationFooter,
  registrationSeries,
} from "@/lib/analytics/clients-data";
import { analyticsMeta as meta, bookingSeries } from "@/lib/analytics/overview-data";
import type { Period } from "@/types/analytics";
import { ChartCard } from "../charts/ChartCard";
import { LineChart } from "../charts/LineChart";
import { ReportToolbar } from "../overview/ReportToolbar";
import { SampleDataBanner } from "../overview/SampleDataNotice";
import { StatGrid } from "../overview/StatCard";
import { ReportFooter } from "../ReportFooter";
import { ClientTable } from "./ClientTable";

const PAGE_SIZE = 5;

export function ClientsReport() {
  const [period, setPeriod] = useState<Period>("day");
  const [page, setPage] = useState(1);

   const { range } = useDateRange();

  const view = useMemo(
    () => ({
      labels: rangedLabels(range, period),
      registrations: rangedSeries(registrationSeries, range, period),
      bookings: rangedSeries(bookingSeries, range, period),
    }),
    [period, range],
  );

  const badge = periodLabel[period];
  const isDay = period === "day";
  const rows = clientRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <ReportToolbar
        variant="inline"
        rangeLabel={meta.rangeLabel}
        currency={meta.currency}
        dataset={meta.dataset}
        period={period}
        onPeriodChange={setPeriod}
      />
      <SampleDataBanner rangeLabel={meta.rangeLabel} currency={meta.currency} />
      <StatGrid stats={clientStats} columns={4} />

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard
          title="Registration trends"
          subtitle={`New client registrations · ${meta.rangeLabel}`}
          badge={badge}
          legend={view.registrations.map(({ label, color }) => ({ label, color }))}
          footer={`${registrationFooter} · ${badge} counts`}
        >
          <LineChart
            labels={view.labels}
            series={view.registrations}
            intervals={3}
            yMax={isDay ? 40 : undefined}
            ariaLabel="New client registrations over time"
          />
        </ChartCard>

        <ChartCard
          title="Booking trends"
          subtitle={`Completed, cancelled and pending bookings · ${meta.rangeLabel}`}
          badge={badge}
          legend={view.bookings.map(({ label, color }) => ({ label, color }))}
          footer={bookingFooter}
        >
          <LineChart
            labels={view.labels}
            series={view.bookings}
            intervals={3}
            yMax={isDay ? 100 : undefined}
            ariaLabel="Client bookings by status over time"
          />
        </ChartCard>
      </div>

      <ClientTable
        title="Client activity detail"
        subtitle="Booking outcomes and last recorded activity by client"
        rows={rows}
        page={page}
        pageSize={PAGE_SIZE}
        total={clientTotals.withBookings}
        onPageChange={setPage}
      />

      <ReportFooter lastUpdated={meta.lastUpdated} />
    </div>
  );
}