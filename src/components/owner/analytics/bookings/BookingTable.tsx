import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { BookingRow, BookingStatus, Person } from "@/types/analytics";
import { TablePagination } from "../TablePagination";

const statusStyle: Record<BookingStatus, string> = {
  completed: "bg-primary-soft font-semibold text-primary",
  pending: "border border-border bg-muted text-muted-foreground",
  cancelled: "border border-border bg-muted text-muted-foreground",
};

const statusLabel: Record<BookingStatus, string> = {
  completed: "Completed",
  pending: "Pending",
  cancelled: "Cancelled",
};

const columns = ["Booking ID", "Date", "Professional", "Client", "Status", "Action"];

function Identity({ person, basePath }: { person: Person; basePath: string }) {
  return (
    <div className="pl-6">
      <Link href={`${basePath}/${person.handle.slice(1)}`} className="font-semibold text-primary hover:underline">
        {person.name}
      </Link>
      <p className="mt-0.5 text-xs text-muted-foreground">{person.handle}</p>
    </div>
  );
}

interface Props {
  title: string;
  subtitle: string;
  rows: BookingRow[];
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function BookingTable({ title, subtitle, rows, page, pageSize, total, onPageChange }: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border/70 bg-surface shadow-card">
    <header className="px-4 pb-4 pt-5 sm:px-6">
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-1.5 text-xs text-muted-foreground">{subtitle}</p>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] text-left text-sm">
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
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-chart-panel-border/70 last:border-b-0">
                <td className="px-6 py-3.5 text-muted-foreground">{r.id}</td>
                <td className="px-6 py-3.5 text-muted-foreground">{r.date}</td>
                <td className="px-0 py-3.5">
                  <Identity person={r.professional} basePath="/owner/professionals" />
                </td>
                <td className="px-0 py-3.5">
                  <Identity person={r.client} basePath="/owner/clients" />
                </td>
                <td className="px-6 py-3.5">
                  <span className={`inline-block min-w-27 rounded-full px-4 py-1.5 text-center text-xs ${statusStyle[r.status]}`}>
                    {statusLabel[r.status]}
                  </span>
                </td>
                <td className="px-6 py-3.5">
                  <Link
                    href={`/owner/bookings/${r.id}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary-soft px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft/70"
                  >
                    View booking
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <TablePagination page={page} pageSize={pageSize} total={total} noun="bookings" onPageChange={onPageChange} />
    </section>
  );
}