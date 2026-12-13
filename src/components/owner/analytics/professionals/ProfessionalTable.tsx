import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatNumber } from "@/lib/analytics/format";
import type { ProfessionalRow } from "@/types/analytics";

const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const numeric = ["Bookings", "Completed", "Cancelled", "Rescheduled"];
const columns = ["Professional", ...numeric, "Last activity", "Actions"];

interface Props {
  title: string;
  subtitle: string;
  rows: ProfessionalRow[];
  /** Total professionals with bookings, for the footer summary. */
  total: number;
  note: string;
}

export function ProfessionalTable({ title, subtitle, rows, total, note }: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border/70 bg-card-from shadow-card">
      <header className="px-4 pb-4 pt-5 sm:px-6">
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-1.5 text-xs text-muted-foreground">{subtitle}</p>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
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
                  No professionals with bookings in this period.
                </td>
              </tr>
            )}

            {rows.map((r) => (
              <tr key={r.id} className="border-b border-chart-panel-border/70 last:border-b-0">
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
                    >
                      {initials(r.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium">{r.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {r.title} · {formatNumber(r.bookings)} bookings
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-3.5 text-right text-[13px] tabular-nums">{formatNumber(r.bookings)}</td>
                <td className="px-6 py-3.5 text-right text-[13px] tabular-nums">{formatNumber(r.completed)}</td>
                <td className="px-6 py-3.5 text-right text-[13px] tabular-nums">{formatNumber(r.cancelled)}</td>
                <td className="px-6 py-3.5 text-right text-[13px] tabular-nums">{formatNumber(r.rescheduled)}</td>
                <td className="whitespace-nowrap px-6 py-3.5 text-[13px] text-muted-foreground">{r.lastActivity}</td>
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/owner/professionals/${r.id}`}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft/70"
                    >
                      View profile
                      <ArrowUpRight className="size-3.5" aria-hidden />
                    </Link>
                    <Link
                      href={`/owner/bookings?professional=${r.id}`}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-card-from px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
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

      <p className="border-t border-chart-panel-border px-4 py-4 text-[11px] text-muted-foreground sm:px-6">
        Showing {rows.length} of {formatNumber(total)} professionals with bookings. {note}
      </p>
    </section>
  );
}