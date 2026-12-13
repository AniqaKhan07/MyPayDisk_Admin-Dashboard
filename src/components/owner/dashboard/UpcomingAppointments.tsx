import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  upcomingAppointments,
  type BookingStatus,
} from "@/components/owner/dashboard/dashboard-data";
import { clientHref, professionalHref } from "@/components/owner/layout/search-index";
import { Panel } from "@/components/owner/shared/Panel";
import { StatusPill, type PillTone } from "@/components/owner/shared/StatusPill";

const statusTone: Record<BookingStatus, PillTone> = {
  Confirmed: "lavender",
  Pending: "neutral",
};

/** Column template from Figma 67:480: 72 / 132 / 179 / 179 / 113 + 13px action. */
const columns = "grid grid-cols-[72px_132px_minmax(0,1fr)_minmax(0,1fr)_113px_13px] items-center gap-x-2";

/** Figma "Upcoming appointments" (67:472). */
export function UpcomingAppointments() {
  const { rows, caption, scheduled } = upcomingAppointments;

  return (
    <Panel title="Upcoming appointments" aside={{ label: "View calendar →", href: "/owner/calendar" }}>
     <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-5 pt-3 text-[11px] leading-[1.45] text-muted-foreground">
        <p>{caption}</p>
        <p className="font-medium text-foreground">{scheduled} scheduled</p>
      </div>

      <div className="flex-1 overflow-x-auto px-5 py-3">
        <table className="w-full min-w-[640px] text-left">
          <thead>
            <tr className={`${columns} h-[25px] border-b border-border text-[9px] leading-[1.45] font-semibold tracking-wide text-muted-foreground`}>
              <th scope="col" className="font-semibold">TIME</th>
              <th scope="col" className="font-semibold">BOOKING</th>
              <th scope="col" className="font-semibold">PROFESSIONAL</th>
              <th scope="col" className="font-semibold">CLIENT</th>
              <th scope="col" className="font-semibold">STATUS</th>
              <th scope="col"><span className="sr-only">Open</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr key={row.bookingId} className={`${columns} h-[59px]`}>
                <td>
                  <p className="text-[11px] leading-[1.45] font-semibold text-foreground">{row.time}</p>
                  <p className="text-[9px] leading-[1.45] text-muted-foreground">{row.date}</p>
                </td>
                <td>
                  <Link href={`/owner/bookings/${row.bookingId}`} className="text-[11px] leading-[1.45] font-semibold text-foreground hover:text-primary">
                    {row.bookingId}
                  </Link>
                  <p className="text-[10px] leading-[1.45] text-muted-foreground">{row.service}</p>
                </td>
                <td className="truncate text-[11px] leading-[1.45]">
                  <Link href={professionalHref(row.professional)} className="text-foreground hover:text-primary">
                    {row.professional}
                  </Link>
                </td>
                <td className="truncate text-[11px] leading-[1.45]">
                  <Link href={clientHref(row.client)} className="text-foreground hover:text-primary">
                    {row.client}
                  </Link>
                </td>
                <td>
                  <StatusPill tone={statusTone[row.status]}>{row.status}</StatusPill>
                </td>
                <td>
                  <Link
                    href={`/owner/bookings/${row.bookingId}`}
                    aria-label={`Open booking ${row.bookingId}`}
                    className="text-muted-foreground hover:text-primary"
                  >
                    <ArrowUpRight className="size-[13px]" aria-hidden />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-border px-5 py-2">
        <p className="text-[10px] leading-[1.45] text-muted-foreground">
          Showing the next {rows.length} of {scheduled} appointments
        </p>
        <Link href="/owner/bookings" className="text-[11px] leading-[1.45] font-medium text-primary hover:underline">
          All bookings →
        </Link>
      </div>
    </Panel>
  );
}
