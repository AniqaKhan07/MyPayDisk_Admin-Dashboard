"use client";

import Link from "next/link";
import { CalendarCheck, CalendarDays, CircleDollarSign, Phone, ReceiptText, ShieldCheck } from "lucide-react";
import { formatLongDate, formatTimeRange } from "@/components/owner/calendar/calendar-utils";
import { useClient } from "@/components/owner/clients/ClientDetail";
import { BookingStatusPill, TableHead, TimelineIcon, paymentTone } from "@/components/owner/clients/client-ui";
import { clientStatusTone } from "@/components/owner/clients/clients-data";
import { EmptyRows, FieldRows, MetricTile, formatDate, formatDateTime } from "@/components/owner/professionals/ui";
import { Panel } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { formatUsd } from "@/lib/currency";

/** Figma "Client Details — Overview" (57:3559). */
export function ClientOverviewTab() {
  const { record, stats, base } = useClient();
  const upcoming = stats.upcoming.slice(0, 4);
  const paymentFor = (bookingId: string) => stats.payments.find((row) => row.bookingId === bookingId);
  const next = stats.upcoming[0];

  return (
    <div className="space-y-6">
     <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Total bookings"
          value={stats.totalBookings}
          context={`${stats.sessions.filter((event) => event.status === "Cancelled").length} cancelled · not counted`}
          icon={<CalendarDays className="size-4" aria-hidden />}
        />
        <MetricTile
          label="Upcoming bookings"
          value={stats.upcoming.length}
          context={next ? `Next: ${formatLongDate(next.date)}` : "Nothing scheduled"}
          icon={<CalendarCheck className="size-4" aria-hidden />}
        />
        <MetricTile label="Total paid" value={formatUsd(stats.totalPaid)} context="Lifetime, after refunds" icon={<CircleDollarSign className="size-4" aria-hidden />} />
        <MetricTile
          label={stats.outstanding > 0 ? "Outstanding balance" : "Refunded"}
          value={formatUsd(stats.outstanding > 0 ? stats.outstanding : stats.refunded)}
          context={stats.outstanding > 0 ? `${stats.outstandingRows.length} payment${stats.outstandingRows.length === 1 ? "" : "s"} to collect` : "Returned to the client"}
          icon={<ReceiptText className="size-4" aria-hidden />}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[365px_minmax(0,1fr)]">
        <Panel title="Account summary">
          <FieldRows
            rows={[
              { label: "Full name", value: record.name },
              { label: "Email", value: <a href={`mailto:${record.email}`} className="text-primary hover:underline">{record.email}</a> },
              {
                label: "Phone",
                value: (
                  <span className="inline-flex flex-wrap items-center gap-2">
                    {record.phone}
                    {record.phone !== "Not provided" && (
                      <a href={`tel:${record.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1 rounded-md bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary-strong hover:bg-primary hover:text-white">
                        <Phone className="size-3" aria-hidden />
                        Call now
                      </a>
                    )}
                  </span>
                ),
              },
              { label: "Location", value: record.location },
              { label: "Time zone", value: record.timezone },
              { label: "Registered", value: formatDate(record.joinedAt) },
              { label: "Payment method", value: record.paymentMethod },
              { label: "Account status", value: <StatusPill tone={clientStatusTone[record.status]}>{record.status}</StatusPill> },
            ]}
          />
        </Panel>

        <Panel title="Upcoming appointments" aside={{ label: "View bookings", href: `${base}/bookings` }}>
          {upcoming.length === 0 ? (
            <EmptyRows title="No upcoming appointments" description={`${record.name} has nothing scheduled. Past sessions are in Booking History.`} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left">
                <TableHead columns={[{ label: "Service & date" }, { label: "Professional" }, { label: "Status" }, { label: "Payment" }]} />
                <tbody>
                  {upcoming.map((event) => {
                    const payment = paymentFor(event.id);
                    return (
                      <tr key={event.id} className="h-16 border-b border-border last:border-0 hover:bg-primary-soft/30">
                        <td className="pl-5">
                          <Link href={`/owner/bookings/${event.id}`} className="text-[13px] font-semibold text-foreground hover:text-primary">
                            {event.service}
                          </Link>
                          <p className="text-[11px] text-muted-foreground">
                            {formatLongDate(event.date)} · {formatTimeRange(event)} ET
                          </p>
                        </td>
                        <td className="text-[12px] text-[#4b5468]">{event.professional}</td>
                        <td>
                          <BookingStatusPill status={event.status} />
                        </td>
                        <td className="pr-5">{payment && <StatusPill tone={paymentTone[payment.status]}>{payment.status}</StatusPill>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-auto flex items-center gap-2 border-t border-border px-5 py-3 text-[11px] text-muted-foreground">
            <CalendarCheck className="size-3.5 text-primary" aria-hidden />
            {stats.totalBookings} bookings in total · {record.pastBookings} before Oct 2026 · times shown in ET
          </p>
        </Panel>
      </div>

      <div className={`flex flex-wrap items-center gap-4 rounded-2xl border border-primary/15 bg-primary-soft/50 px-5 py-4`}>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background text-primary shadow-card">
          <ShieldCheck className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-foreground">Intake answers are private to professionals</p>
          <p className="text-[11px] leading-[1.45] text-[#4b5468]">
            Owners see that intake forms exist but not the answers. Request access from the professional on the Intake Information tab.
          </p>
        </div>
        <Link href={`${base}/intake`}>
          <StatusPill tone={record.intakeRequest.status === "requested" ? "warning" : "lavender"}>
            {record.intakeRequest.status === "requested" ? "Access requested" : "Restricted"}
          </StatusPill>
        </Link>
      </div>

      <Panel title="Recent activity" aside={{ label: "View timeline", href: `${base}/activity` }}>
        <ul className="divide-y divide-border/60">
          {stats.timeline.slice(0, 5).map((item, index) => (
            <li key={`${item.at}-${index}`} className="flex items-center gap-3 px-5 py-3">
              <TimelineIcon icon={item.icon} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-foreground">{item.title}</p>
                <p className="truncate text-[11px] text-muted-foreground">{item.detail}</p>
              </div>
              <p className="hidden shrink-0 text-[11px] text-muted-foreground sm:block">{formatDateTime(item.at)}</p>
              <StatusPill tone={item.tone}>{item.status}</StatusPill>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
