import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatNumber } from "@/lib/analytics/format";
import type { ClientRow } from "@/types/analytics";
import { TablePagination } from "../TablePagination";

const numeric = ["Bookings", "Completed", "Cancelled", "Pending", "Rescheduled"];
const columns = ["Client", "Registered", ...numeric, "Last activity", "Actions"];

interface Props {
  title: string;
  subtitle: string;
  rows: ClientRow[];
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function ClientTable({ title, subtitle, rows, page, pageSize, total, onPageChange }: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border/70 bg-card-from shadow-card">
     <header className="px-4 pb-4 pt-5 sm:px-6">
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-1.5 text-xs text-muted-foreground">{subtitle}</p>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead>
            <tr className="border-y border-chart-panel-border bg-chart-panel text-xs text-muted-foreground">
              {columns.map((h) => (
                <th key={h} scope="col" className={`px-6 py-3 font-normal ${numeric.includes(h) ? "text-right" : ""}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-6 py-10 text-center text-sm text-muted-foreground">
                  No clients with bookings in this period.
                </td>
              </tr>
            )}

            {rows.map((r) => (
              <tr key={r.id} className="border-b border-chart-panel-border/70 last:border-b-0">
                <td className="max-w-[220px] px-6 py-3.5">
                  <p className="font-semibold">{r.name}</p>
                  <p className="mt-0.5 break-all text-xs text-muted-foreground">{r.email}</p>
                </td>
                <td className="whitespace-nowrap px-6 py-3.5 text-[13px] text-muted-foreground">{r.registered}</td>
                <td className="px-6 py-3.5 text-right text-[13px] tabular-nums">{formatNumber(r.bookings)}</td>
                <td className="px-6 py-3.5 text-right text-[13px] tabular-nums">{formatNumber(r.completed)}</td>
                <td className="px-6 py-3.5 text-right text-[13px] tabular-nums">{formatNumber(r.cancelled)}</td>
                <td className="px-6 py-3.5 text-right text-[13px] tabular-nums">{formatNumber(r.pending)}</td>
                <td className="px-6 py-3.5 text-right text-[13px] tabular-nums">{formatNumber(r.rescheduled)}</td>
                <td className="whitespace-nowrap px-6 py-3.5 text-[13px] text-muted-foreground">{r.lastActivity}</td>
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/owner/clients/${r.id}`}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft/70"
                    >
                      View client
                      <ArrowUpRight className="size-3.5" aria-hidden />
                    </Link>
                    <Link
                      href={`/owner/bookings?client=${r.id}`}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-card-from px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                    >
                      View bookings
                      <ArrowUpRight className="size-3.5" aria-hidden />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <TablePagination
        page={page}
        pageSize={pageSize}
        total={total}
        noun="clients with bookings"
        previousStyle="outline"
        onPageChange={onPageChange}
      />
    </section>
  );
}