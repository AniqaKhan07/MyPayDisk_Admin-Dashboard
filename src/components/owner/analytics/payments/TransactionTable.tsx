import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatUsd2 } from "@/lib/analytics/format";
import type { Transaction, TransactionStatus } from "@/types/analytics";
import { NumberedPagination } from "../NumberPagination";

const statusStyle: Record<TransactionStatus, string> = {
  succeeded: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  failed: "bg-red-50 text-red-600",
};

const statusLabel: Record<TransactionStatus, string> = {
  succeeded: "Succeeded",
  pending: "Pending",
  failed: "Failed",
};

const columns = [
  "Transaction ID",
  "Date",
  "Professional / profile",
  "Booking / client",
  "Gross (USD)",
  "Status",
  "Refunded (USD)",
  "Action",
];

interface Props {
  title: string;
  subtitle: string;
  badge: string;
  rows: Transaction[];
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function TransactionTable({ title, subtitle, badge, rows, page, pageSize, total, onPageChange }: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border/70 bg-surface shadow-card">
     <header className="flex flex-wrap items-start justify-between gap-3 px-4 pb-4 pt-5 sm:px-6">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-1.5 text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <span className="text-[11px] text-muted-foreground">{badge}</span>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1040px] text-left text-sm">
          <thead>
            <tr className="border-y border-chart-panel-border bg-chart-panel text-xs text-muted-foreground">
              {columns.map((h) => (
                <th key={h} scope="col" className="px-6 py-3 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-6 py-10 text-center text-sm text-muted-foreground">
                  No transactions match these filters. Change the status or professional to see more.
                </td>
              </tr>
            )}

            {rows.map((t) => (
              <tr key={t.id} className="border-b border-chart-panel-border/70 last:border-b-0">
                <td className="px-6 py-4 text-[13px]">{t.id}</td>
                <td className="px-6 py-4 text-[13px]">{t.date}</td>

                <td className="px-6 py-4">
                  <Link
                    href={`/owner/professionals/${t.professional.id}`}
                    className="text-[13px] text-primary underline underline-offset-2"
                  >
                    {t.professional.name}
                  </Link>
                  <Link
                    href={`/owner/professionals/${t.professional.id}`}
                    className="mt-0.5 flex items-center gap-0.5 text-xs text-muted-foreground hover:text-primary"
                  >
                    {t.professional.id} · Profile
                    <ArrowUpRight className="size-3" aria-hidden />
                  </Link>
                </td>

                <td className="px-6 py-4">
                  <Link
                    href={`/owner/bookings/${t.booking.ref}`}
                    className="inline-flex items-center gap-0.5 text-[13px] text-primary underline underline-offset-2"
                  >
                    {t.booking.ref}
                    <ArrowUpRight className="size-3" aria-hidden />
                  </Link>
                  <p className="mt-0.5 text-xs text-muted-foreground">{t.booking.client}</p>
                </td>

                <td className="px-6 py-4 text-[13px] font-medium tabular-nums">{formatUsd2(t.gross)}</td>

                <td className="px-6 py-4">
                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[t.status]}`}>
                    {statusLabel[t.status]}
                  </span>
                </td>

                <td className="px-6 py-4 text-[13px] tabular-nums">
                  {t.refunded === null ? (
                    <span className="text-muted-foreground">—</span>
                  ) : (
                    <>
                      {formatUsd2(t.refunded)}
                      {t.refunded > 0 && <p className="mt-0.5 text-[11px] text-muted-foreground">Completed refund</p>}
                    </>
                  )}
                </td>

                <td className="px-6 py-4">
                  <Link
                    href={`/owner/payments/${t.id}`}
                    className="inline-block rounded-lg bg-primary-soft px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft/70"
                  >
                    View transaction
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <NumberedPagination page={page} pageSize={pageSize} total={total} noun="attempts" onPageChange={onPageChange} />
    </section>
  );
}