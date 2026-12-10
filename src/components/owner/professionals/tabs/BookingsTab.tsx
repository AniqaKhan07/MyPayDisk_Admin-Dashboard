"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { CALENDAR_TODAY, calendarStatuses } from "@/components/owner/calendar/calendar-data";
import { formatLongDate, formatTimeRange, statusStyles } from "@/components/owner/calendar/calendar-utils";
import { clientHref } from "@/components/owner/layout/search-index";
import { useProfessional } from "@/components/owner/professionals/ProfessionalDetail";
import { EmptyRows, FilterSelect, MetricTile, Pagination, SearchInput, primaryClass } from "@/components/owner/professionals/ui";
import { ALL, servicePrice, useDetailFilters } from "@/components/owner/professionals/use-professionals";
import { Panel } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { formatUsd } from "@/lib/currency";

const PAGE_SIZE = 6;

/** Figma "Professional Details — Bookings" (57:6079), read from the Platform Calendar store. */
export function BookingsTab() {
  const { record, stats } = useProfessional();
  const { filters, patch } = useDetailFilters();
  const [page, setPage] = useState(1);
  const sessions = [...stats.sessions].reverse();
  const needle = filters.bookingsQuery.trim().toLowerCase();
  const rows = sessions.filter(
    (event) =>
      (filters.bookingsStatus === ALL || event.status === filters.bookingsStatus) &&
      (!needle || [event.id, event.client, event.service].join(" ").toLowerCase().includes(needle)),
  );
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const filtered = needle !== "" || filters.bookingsStatus !== ALL;
  const count = (predicate: (event: (typeof sessions)[number]) => boolean) => sessions.filter(predicate).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Bookings" value={sessions.length} context="On the platform calendar (Oct 2026)" />
        <MetricTile label="Upcoming" value={count((event) => event.date >= CALENDAR_TODAY && event.status !== "Cancelled")} context="From Oct 11, 2026 onwards" />
        <MetricTile label="Completed" value={count((event) => event.date < CALENDAR_TODAY && event.status !== "Cancelled")} context="Past sessions that took place" />
        <MetricTile label="Cancelled" value={count((event) => event.status === "Cancelled")} context="Refunds handled in Payments & Refunds" />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <SearchInput
          label="Search bookings"
          value={filters.bookingsQuery}
          onChange={(bookingsQuery) => {
            patch({ bookingsQuery });
            setPage(1);
          }}
          placeholder="Search booking ID, client or service"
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
      </div>

      <Panel title="Bookings" aside={{ label: `${record.name} · all clients · times in ET` }}>
        {rows.length === 0 ? (
          <EmptyRows
            title={sessions.length === 0 ? "No bookings yet" : "No bookings match"}
            description={
              sessions.length === 0
                ? `${record.name} has no bookings on the platform calendar yet.`
                : "Try another booking ID, client or service, or clear the status filter."
            }
            action={
              filtered ? (
                <button type="button" onClick={() => patch({ bookingsQuery: "", bookingsStatus: ALL })} className={primaryClass}>
                  <RotateCcw className="size-4" aria-hidden />
                  Reset filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead>
                  <tr className="h-[38px] border-b border-border/80 bg-surface/60 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                    <th className="pl-5 font-semibold">Booking</th>
                    <th className="font-semibold">Client</th>
                    <th className="font-semibold">Service</th>
                    <th className="font-semibold">Status</th>
                    <th className="font-semibold">Time</th>
                    <th className="font-semibold">Amount</th>
                    <th className="pr-5">
                      <span className="sr-only">Open</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((event) => (
                    <tr key={event.id} className="h-16 border-b border-border/60 last:border-0 hover:bg-primary-soft/30">
                      <td className="pl-5">
                        <p className="text-[13px] font-semibold text-foreground">{event.id}</p>
                        <p className="text-[11px] text-muted-foreground">{formatLongDate(event.date)}</p>
                      </td>
                      <td>
                        <Link href={clientHref(event.client ?? "")} className="text-[13px] font-medium text-foreground hover:text-primary">
                          {event.client}
                        </Link>
                        <p className="text-[11px] text-muted-foreground">Client</p>
                      </td>
                      <td>
                        <p className="text-[13px] text-foreground">{event.service}</p>
                        <p className="text-[11px] text-muted-foreground">{event.mode}</p>
                      </td>
                      <td>
                        <StatusPill tone={statusStyles[event.status].pill}>{event.status}</StatusPill>
                      </td>
                      <td>
                        <p className="text-[12px] text-foreground">{formatTimeRange(event)}</p>
                        <p className="text-[11px] text-muted-foreground">{event.duration} min</p>
                      </td>
                      <td className="text-[13px] font-medium text-foreground tabular-nums">{formatUsd(servicePrice(record, event.service))}</td>
                      <td className="pr-5 text-right">
                        <Link
                          href={`/owner/bookings/${event.id}`}
                          aria-label={`Open booking ${event.id}`}
                          className="inline-flex size-[38px] items-center justify-center rounded-lg text-primary hover:bg-primary-soft"
                        >
                          <ArrowUpRight className="size-4" aria-hidden />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={current} pageSize={PAGE_SIZE} total={rows.length} noun="bookings" onPage={setPage} />
          </>
        )}
      </Panel>
    </div>
  );
}
