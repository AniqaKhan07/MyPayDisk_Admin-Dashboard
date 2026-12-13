import { formatNumber, formatPercentFixed, formatUsd } from "@/lib/analytics/format";
import { summarizePlans } from "@/lib/analytics/subscriptions-data";
import type { PlanRow } from "@/types/analytics";

const columns = ["Plan", "Active", "Share", "Monthly price", "MRR contribution", "Gross collections", "Refunds", "Net collections"];

interface Props {
  title: string;
  subtitle: string;
  badge: string;
  rows: PlanRow[];

  overallActive: number;
  footnote: string;
}

export function PlanPerformanceTable({ title, subtitle, badge, rows, overallActive, footnote }: Props) {
  const total = summarizePlans(rows);

  return (
    <section className="overflow-hidden rounded-2xl border border-border/70 bg-surface shadow-card">
     <header className="flex flex-wrap items-start justify-between gap-3 px-4 pb-4 pt-5 sm:px-6">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-1.5 text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <span className="shrink-0 text-[11px] text-muted-foreground">{badge}</span>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr className="border-y border-chart-panel-border bg-chart-panel text-xs text-muted-foreground">
              {columns.map((h) => (
                <th key={h} scope="col" className="px-6 py-3 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-[13px] tabular-nums">
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-chart-panel-border/70">
                <td className="px-6 py-4">
                  <span className="flex items-center gap-2.5 font-medium">
                    <span aria-hidden className="size-2.5 rounded-[3px]" style={{ background: p.color }} />
                    {p.name}
                  </span>
                </td>
                <td className="px-6 py-4">{formatNumber(p.active)}</td>
                <td className="px-6 py-4">{formatPercentFixed(p.active / overallActive)}</td>
                <td className="px-6 py-4">{formatUsd(p.price)} / month</td>
                <td className="px-6 py-4 font-semibold">{formatUsd(p.active * p.price)}</td>
                <td className="px-6 py-4">{formatUsd(p.gross)}</td>
                <td className="px-6 py-4">{formatUsd(p.refunds)}</td>
                <td className="px-6 py-4">{formatUsd(p.gross - p.refunds)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-chart-panel text-[13px] font-semibold tabular-nums">
              <td className="px-6 py-4">Total</td>
              <td className="px-6 py-4">{formatNumber(total.active)}</td>
              <td className="px-6 py-4">{formatPercentFixed(total.active / overallActive)}</td>
              <td className="px-6 py-4">—</td>
              <td className="px-6 py-4">{formatUsd(total.mrr)}</td>
              <td className="px-6 py-4">{formatUsd(total.gross)}</td>
              <td className="px-6 py-4">{formatUsd(total.refunds)}</td>
              <td className="px-6 py-4">{formatUsd(total.net)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

    <p className="border-t border-chart-panel-border px-4 py-4 text-[11px] text-muted-foreground sm:px-6">{footnote}</p>
    </section>
  );
}