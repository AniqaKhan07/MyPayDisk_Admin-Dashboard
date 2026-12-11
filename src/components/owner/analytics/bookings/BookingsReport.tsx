"use client";

import { useMemo, useState } from "react";
import { bookingChartFooter, bookingRows, bookingStats, bookingStatusFootnote, bookingStatusRows, bookingTotals } from "@/lib/analytics/booking-data";
import { useDateRange } from "../DateRangeContext";
import { rangedLabels, rangedSeries } from "@/lib/analytics/date-range";
import {  periodLabel, } from "@/lib/analytics/format";
import { analyticsMeta as meta, bookingSeries } from "@/lib/analytics/overview-data";
import type { Period } from "@/types/analytics";
import { BreakdownPanel } from "../BreakdownPanel";
import { ChartCard } from "../charts/ChartCard";
import { LineChart } from "../charts/LineChart";
import { ReportFooter } from "../ReportFooter";
import { ReportToolbar } from "../overview/ReportToolbar";
import { SampleDataBanner } from "../overview/SampleDataNotice";
import { StatGrid } from "../overview/StatCard";
import { BookingTable } from "./BookingTable";

const PAGE_SIZE = 7;

export function BookingsReport() {
  const [period, setPeriod] = useState<Period>("day");
  const [page, setPage] = useState(1);

    const { range } = useDateRange();

  const chart = useMemo(
    () => ({
      labels: rangedLabels(range, period),
      series: rangedSeries(bookingSeries, range, period),
    }),
    [period, range],
  );

  const rows = bookingRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <ReportToolbar
        variant="report"
        note="Static preview"
        rangeLabel={meta.rangeLabel}
        currency={meta.currency}
        dataset={meta.dataset}
        period={period}
        onPeriodChange={setPeriod}
      />
      <SampleDataBanner rangeLabel={meta.rangeLabel} currency={meta.currency} />
      <StatGrid stats={bookingStats} columns={4} />

      <div className="grid gap-5 lg:grid-cols-[1.85fr_1fr]">
        <ChartCard
          title="Booking trends"
          subtitle="Booking counts over time, grouped by status"
          badge={periodLabel[period]}
          legend={chart.series.map(({ label, color }) => ({ label, color }))}
          footer={bookingChartFooter}
        >
          <LineChart
            labels={chart.labels}
            series={chart.series}
            intervals={3}
            yMax={period === "day" ? 100 : undefined}
            ariaLabel="Bookings by status over time"
          />
        </ChartCard>

        <BreakdownPanel mutedTitle title="Booking counts by status" rows={bookingStatusRows} footnote={bookingStatusFootnote} />
      </div>

      <BookingTable
        title="Booking-level table"
        subtitle="Booking ID, date, professional, client, status and row View booking action · identity links for professional and client"
        rows={rows}
        page={page}
        pageSize={PAGE_SIZE}
        total={bookingTotals.total}
        onPageChange={setPage}
      />

      <ReportFooter left="Sample data · Not connected to live records" right="Sample snapshot: Sep 30, 2026" />
    </div>
  );
}