"use client";

import Link from "next/link";
import { useState } from "react";
import { calendarStatuses } from "@/components/owner/calendar/calendar-data";
import { formatLongDate, formatTimeRange } from "@/components/owner/calendar/calendar-utils";
import { useClient } from "@/components/owner/clients/ClientDetail";
import { BookingStatusPill, TabHeading, TableHead, paymentTone } from "@/components/owner/clients/client-ui";
import { CLIENTS_TODAY } from "@/components/owner/clients/clients-data";
import { ALL, useClientDetailFilters } from "@/components/owner/clients/use-clients";
import { EmptyRows, FilterSelect, Pagination, SearchInput } from "@/components/owner/professionals/ui";
import { Panel } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { formatUsd } from "@/lib/currency";

const PAGE_SIZE = 8;

/** Figma "Client Details — Booking History" (57:3247). */
export function ClientBookingsTab() {
  const { record, stats } = useClient();
  const { filters, patch } = useClientDetailFilters();
  const [page, setPage] = useState(1);

  const needle = filters.bookingsQuery.trim().toLowerCase();
  const rows = [...stats.sessions].reverse().filter((event) => {
    if (filters.bookingsStatus !== ALL && event.status !== filters.bookingsStatus) return false;
    return !needle || [event.id, event.professional, event.service, event.mode].join(" ").toLowerCase().includes(needle);
  });
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const payment = (id: string) => stats.payments.find((row) => row.bookingId === id);

  return (
    <div className="space-y-5">
      <TabHeading title="Booking history" description={`Every session ${record.name} has booked on MyPayDesk, newest first. Times in ET.`}>
        <SearchInput
          label="Search bookings"
          value={filters.bookingsQuery}
          onChange={(bookingsQuery) => {
            patch({ bookingsQuery });
            setPage(1);
          }}
          placeholder="Search booking ID, professional or service"
        />
        <FilterSelect
          label="Booking status"
          value={filters.bookingsStatus}
          highlight={filters.bookingsStatus !== ALL}
          onChange={(bookingsStatus) => {
            patch({ bookingsStatus });
            setPage(1);
          }}
          options={[{ value: ALL, label: "All statuses" }, ...calendarStatuses.map((status) => ({ value: status, label: status }))]}
        />
      </TabHeading>

      <Panel title="Bookings" aside={{ label: `${rows.length} of ${stats.sessions.length} on the platform calendar · ${record.pastBookings} earlier` }}>
        {rows.length === 0 ? (
          <EmptyRows
            title={stats.sessions.length ? "No bookings match" : "No bookings yet"}
            description={stats.sessions.length ? "Try another booking ID, professional or status." : `${record.name} has not booked a session in this period.`}
            action={
              stats.sessions.length > 0 && (
                <button type="button" onClick={() => patch({ bookingsQuery: "", bookingsStatus: ALL })} className="text-[12px] font-semibold text-primary hover:underline">
                  Clear search
                </button>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <TableHead
                columns={[{ label: "Booking ID" }, { label: "Date & time" }, { label: "Professional & service" }, { label: "Duration" }, { label: "Status" }, { label: "Payment" }]}
              />
              <tbody>
                {rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((event) => {
                  const pay = payment(event.id);
                  return (
                    <tr key={event.id} className="h-16 border-b border-border/60 last:border-0 hover:bg-primary-soft/30">
                      <td className="pl-5">
                        <Link href={`/owner/bookings/${event.id}`} className="text-[13px] font-semibold text-primary hover:underline">
                          {event.id}
                        </Link>
                        <p className="text-[11px] text-muted-foreground">{event.date < CLIENTS_TODAY ? "Past" : event.date === CLIENTS_TODAY ? "Today" : "Upcoming"}</p>
                      </td>
                      <td>
                        <p className="text-[13px] font-medium text-foreground">{formatLongDate(event.date)}</p>
                        <p className="text-[11px] text-muted-foreground">{formatTimeRange(event)}</p>
                      </td>
                      <td>
                        <p className="text-[13px] font-medium text-foreground">{event.professional}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {event.service} · {event.mode}
                        </p>
                      </td>
                      <td className="text-[12px] text-[#4b5468]">{event.duration} min</td>
                      <td>
                        <BookingStatusPill status={event.status} />
                      </td>
                      <td className="pr-5">
                        {pay && (
                          <div className="flex items-center gap-2">
                            <StatusPill tone={paymentTone[pay.status]}>{pay.status}</StatusPill>
                            <span className="text-[12px] text-muted-foreground tabular-nums">{formatUsd(Math.abs(pay.amount))}</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {rows.length > 0 && <Pagination page={current} pageSize={PAGE_SIZE} total={rows.length} noun="bookings" onPage={setPage} />}
      </Panel>
    </div>
  );
}
