"use client";

import { useMemo, useState } from "react";
import { useDateRange } from "../DateRangeContext";
import { rangedLabels, rangedSeries } from "@/lib/analytics/date-range";
import {  formatNumber, periodLabel,  } from "@/lib/analytics/format";
import { analyticsMeta as meta, userGrowthSeries } from "@/lib/analytics/overview-data";
import {
  registrations,
  statusBreakdown,
  statusFootnote,
  userGrowthStats,
  userGrowthTotals,
} from "@/lib/analytics/user-growth-data";
import type { Period } from "@/types/analytics";
import { ChartCard } from "../charts/ChartCard";
import { LineChart } from "../charts/LineChart";
import { ReportFooter } from "../ReportFooter";
import { ReportToolbar } from "../overview/ReportToolbar";
import { SampleDataBanner } from "../overview/SampleDataNotice";
import { StatGrid } from "../overview/StatCard";
import { RegistrationTable } from "./registrationTable";
import { StatusBreakdown } from "./StatusBreakdown";

const PAGE_SIZE = 6;

export function UserGrowthReport() {
  const [period, setPeriod] = useState<Period>("day");
  const [page, setPage] = useState(1);

    const { range } = useDateRange();

  const chart = useMemo(
    () => ({
      labels: rangedLabels(range, period),
      series: rangedSeries(userGrowthSeries, range, period),
    }),
    [period, range],
  );

  const rows = registrations.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const { professionals, clients, registrations: total } = userGrowthTotals;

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
      <StatGrid stats={userGrowthStats} columns={5} />

      <div className="grid gap-5 lg:grid-cols-[1.85fr_1fr]">
        <ChartCard
          title="Registration trends"
          subtitle="Professional and client registrations over time"
          badge={periodLabel[period]}
          legend={chart.series.map(({ label, color }) => ({ label, color }))}
          footer={`Period total: ${professionals} professionals + ${clients} clients = ${formatNumber(total)} registrations`}
        >
          <LineChart
            labels={chart.labels}
            series={chart.series}
            intervals={6}
            yMax={period === "day" ? 40 : undefined}
            ariaLabel="Registrations over time"
          />
        </ChartCard>

        <StatusBreakdown items={statusBreakdown} footnote={statusFootnote} />
      </div>

      <RegistrationTable
        title="Registration detail"
        subtitle={`${periodLabel[period]} view · Use Day, Week or Month above to choose the reporting interval.`}
        rows={rows}
        page={page}
        pageSize={PAGE_SIZE}
        total={total}
        onPageChange={setPage}
      />

      <ReportFooter lastUpdated={meta.lastUpdated} />
    </div>
  );
}