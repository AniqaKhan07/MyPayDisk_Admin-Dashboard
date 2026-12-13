"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CalendarClock, CalendarX, Info, RotateCcw } from "lucide-react";
import { formatLongDate } from "@/components/owner/calendar/calendar-utils";
import { useClient } from "@/components/owner/clients/ClientDetail";
import { TabHeading, TableHead } from "@/components/owner/clients/client-ui";
import { useClientDetailFilters } from "@/components/owner/clients/use-clients";
import { EmptyRows, MetricTile, Pagination, SearchInput } from "@/components/owner/professionals/ui";
import { Panel } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { formatUsd } from "@/lib/currency";

const PAGE_SIZE = 8;

/** Figma "Client Details — Reschedule & Cancellation History" (57:2703). */
export function ClientReschedulesTab() {
  const { record, stats } = useClient();
  const { filters, patch } = useClientDetailFilters();
  const [page, setPage] = useState(1);

  const all = stats.reschedules;
  const needle = filters.reschedulesQuery.trim().toLowerCase();
  const rows = all.filter((row) => !needle || [row.bookingId, row.type, row.changedBy, row.reason, row.professional, row.service].join(" ").toLowerCase().includes(needle));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rescheduled = all.filter((row) => row.type === "Rescheduled").length;
  const cancelled = all.filter((row) => row.type === "Cancelled").length;

  return (
    <div className="space-y-5">
      <TabHeading
        title="Reschedule & cancellation history"
        description={`Every time one of ${record.name}'s bookings moved or was cancelled, who changed it and why.`}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricTile label="Reschedules" value={rescheduled} context="Moved to a new time" icon={<CalendarClock className="size-4" aria-hidden />} />
        <MetricTile label="Cancellations" value={cancelled} context="Cancelled by client, professional or owner" icon={<CalendarX className="size-4" aria-hidden />} />
        <MetricTile label="Refunded on cancellation" value={formatUsd(stats.refunded)} context="Returned to the original payment method" icon={<RotateCcw className="size-4" aria-hidden />} />
      </div>

      <Panel title="Change history" aside={{ label: `${rows.length} of ${all.length} changes` }}>
        <div className="border-b border-border px-5 py-3">
          <SearchInput
            label="Search changes"
            value={filters.reschedulesQuery}
            onChange={(reschedulesQuery) => {
              patch({ reschedulesQuery });
              setPage(1);
            }}
            placeholder="Search booking ID, type, who changed it or reason"
          />
        </div>
        {rows.length === 0 ? (
          <EmptyRows
            title={all.length ? "No changes match" : "No reschedules or cancellations"}
            description={all.length ? "Try a booking ID or a name." : `${record.name} has kept every booking as scheduled.`}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] text-left">
              <TableHead
                columns={[
                  { label: "Booking & date" },
                  { label: "Type" },
                  { label: "Outcome" },
                  { label: "Changed by" },
                  { label: "Original → new time", className: "w-[248px]" },
                  { label: "Reason", className: "w-[268px]" },
                ]}
              />
              <tbody>
                {rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((row) => (
                  <tr key={row.bookingId} className="h-[72px] border-b border-border last:border-0 hover:bg-primary-soft/30">
                    <td className="pl-5">
                      <Link href={`/owner/bookings/${row.bookingId}`} className="text-[13px] font-semibold text-primary hover:underline">
                        {row.bookingId}
                      </Link>
                      <p className="text-[11px] text-muted-foreground">
                        {formatLongDate(row.date)} · {row.professional}
                      </p>
                    </td>
                    <td>
                      <StatusPill tone={row.type === "Cancelled" ? "danger" : "info"}>{row.type}</StatusPill>
                    </td>
                    <td className="text-[12px] font-medium text-foreground">{row.outcome}</td>
                    <td className="text-[12px] text-[#4b5468]">{row.changedBy}</td>
                    <td className="text-[11px] leading-[1.45] text-[#4b5468]">
                      <span className={row.type === "Rescheduled" ? "text-muted-foreground line-through" : ""}>{row.original}</span>
                      {row.type === "Rescheduled" && (
                        <span className="flex items-center gap-1 font-medium text-foreground">
                          <ArrowRight className="size-3" aria-hidden />
                          {row.next}
                        </span>
                      )}
                    </td>
                    <td className="pr-5 text-[12px] leading-[1.45] text-[#4b5468]">{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {rows.length > 0 && <Pagination page={current} pageSize={PAGE_SIZE} total={rows.length} noun="changes" onPage={setPage} />}
      </Panel>

      <div className="flex items-start gap-3 rounded-2xl border border-primary/15 bg-primary-soft/50 px-5 py-4">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        <div>
          <p className="text-[13px] font-semibold text-foreground">How this history is kept</p>
          <p className="text-[11px] leading-[1.45] text-[#4b5468]">
            Changes made by the client, the professional or an owner on the Platform Calendar appear here automatically. Cancelled paid bookings
            are refunded in full to the original payment method; refunds also show on the Payments tab.
          </p>
        </div>
      </div>
    </div>
  );
}
