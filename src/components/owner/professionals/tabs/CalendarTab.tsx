"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, ExternalLink } from "lucide-react";
import { AgendaList } from "@/components/owner/calendar/AgendaList";
import { CALENDAR_DEFAULT_DATE, CALENDAR_TODAY } from "@/components/owner/calendar/calendar-data";
import {
  calendarViews,
  formatLongDate,
  formatTimeRange,
  rangeLabel,
  shiftAnchor,
  statusStyles,
  visibleRange,
  weekDays,
  type CalendarView,
} from "@/components/owner/calendar/calendar-utils";
import { MonthGrid } from "@/components/owner/calendar/MonthGrid";
import { TimeGrid } from "@/components/owner/calendar/TimeGrid";
import { clientHref } from "@/components/owner/layout/search-index";
import { useProfessional } from "@/components/owner/professionals/ProfessionalDetail";
import { FieldRows, actionClass, formatDateTime } from "@/components/owner/professionals/ui";
import { Panel, cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import type { IsoDate } from "@/lib/date-range";

/** Figma "Professional Details — Calendar" (57:5786): this professional's week, read-only. */
export function CalendarTab() {
  const { record, events } = useProfessional();
  const [view, setView] = useState<CalendarView>("Week");
  const [anchor, setAnchor] = useState<IsoDate>(CALENDAR_DEFAULT_DATE);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const own = events.filter((event) => event.professional === record.name);
  const range = visibleRange(view, anchor);
  const visible = own.filter((event) => event.date >= range.from && event.date <= range.to);
  const selected = own.find((event) => event.id === selectedId) ?? null;
  const sync = record.integrations.find((item) => item.provider === "Google Calendar" && item.connected) ?? record.integrations.find((item) => item.provider === "Microsoft Outlook" && item.connected);
  const unit = view === "Day" ? "day" : view === "Month" ? "month" : "week";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <StatusPill tone="primary">{record.name} only</StatusPill>
          <span className="text-xs leading-[1.45] text-[#4b5468]">
            {visible.filter((event) => event.kind === "session").length} sessions and {visible.filter((event) => event.kind === "block").length} time blocks in view
          </span>
        </div>
        <span className="text-[11px] leading-[1.45] text-muted-foreground">Times shown in America/New_York</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
       <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setAnchor(CALENDAR_TODAY)} className={actionClass}>
            Today
          </button>
          <button type="button" aria-label={`Previous ${unit}`} onClick={() => setAnchor(shiftAnchor(view, anchor, -1))} className="flex size-[33px] items-center justify-center rounded-lg hover:bg-background hover:shadow-card">
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <button type="button" aria-label={`Next ${unit}`} onClick={() => setAnchor(shiftAnchor(view, anchor, 1))} className="flex size-[33px] items-center justify-center rounded-lg hover:bg-background hover:shadow-card">
            <ChevronRight className="size-4" aria-hidden />
          </button>
          <h2 className="text-[19px] leading-[1.45] font-semibold text-foreground">{rangeLabel(view, anchor)}</h2>
        </div>
        <div role="group" aria-label="Calendar view" className="flex gap-0.5 rounded-lg bg-divider p-1">
          {calendarViews.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => setView(option)}
              className={`h-[30px] rounded-[5px] px-4 text-[11px] transition ${view === option ? "bg-linear-to-r from-card-from to-card-to font-semibold text-primary" : "font-normal text-muted-foreground hover:text-foreground"}`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_288px]">
        <section className={`overflow-hidden ${cardClassName}`} aria-label={`${record.name}'s ${unit}`}>
          {view === "Month" ? (
            <MonthGrid anchor={anchor} events={visible} selectedId={selectedId} onSelect={setSelectedId} onPickDay={(date) => { setView("Day"); setAnchor(date); }} />
          ) : view === "List" ? (
            visible.length ? (
              <AgendaList events={visible} selectedId={selectedId} onSelect={setSelectedId} />
            ) : (
              <p className="px-5 py-16 text-center text-sm text-muted-foreground">Nothing scheduled this week.</p>
            )
          ) : (
            <TimeGrid
              days={view === "Day" ? [anchor] : weekDays(anchor)}
              events={visible}
              focusDate={anchor}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onPickDay={(date) => {
                setView("Day");
                setAnchor(date);
              }}
              overlay={
                visible.length === 0 ? (
                  <div className="rounded-2xl bg-background/90 px-8 py-6 text-center shadow-card">
                    <p className="text-[15px] font-semibold text-foreground">No sessions this {unit}</p>
                    <p className="mt-1 text-[12px] text-muted-foreground">Use Today or the arrows to move to a busier {unit}.</p>
                  </div>
                ) : undefined
              }
            />
          )}
         <div className="flex min-h-[43px] flex-wrap items-center justify-between gap-2 border-t border-border px-5 py-2 text-[10px] text-muted-foreground">
            <span>Read-only view · schedule, reschedule or cancel from the Platform Calendar</span>
            <Link href="/owner/calendar" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
              Open platform calendar
              <ExternalLink className="size-3" aria-hidden />
            </Link>
          </div>
        </section>

        <aside className="flex flex-col gap-4">
          <Panel title="Appointment details">
            {selected ? (
              <div className="space-y-4 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-muted-foreground">{selected.id}</span>
                  {selected.kind === "block" ? <StatusPill tone="neutral">Blocked</StatusPill> : <StatusPill tone={statusStyles[selected.status].pill}>{selected.status}</StatusPill>}
                </div>
                <div>
                  <p className="text-[20px] leading-[1.45] font-semibold text-foreground">{selected.kind === "block" ? selected.note : selected.service}</p>
                  <p className="text-[12px] text-muted-foreground">{selected.kind === "block" ? "Unavailable for bookings" : selected.mode}</p>
                </div>
                <div className="space-y-2 border-y border-border py-3 text-[12px]">
                  <p className="flex items-center gap-2">
                    <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
                    {formatLongDate(selected.date)}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="size-4 text-muted-foreground" aria-hidden />
                    {formatTimeRange(selected)} ET
                  </p>
                </div>
                {selected.client && (
                  <p className="text-[12px]">
                    <span className="block text-[10px] font-medium text-muted-foreground uppercase">Client</span>
                    <Link href={clientHref(selected.client)} className="font-semibold text-foreground hover:text-primary">
                      {selected.client}
                    </Link>
                  </p>
                )}
                {selected.kind === "session" && (
                  <Link href={`/owner/bookings/${selected.id}`} className={`w-full ${actionClass}`}>
                    View booking details
                  </Link>
                )}
              </div>
            ) : (
              <p className="px-6 py-10 text-center text-[12px] leading-[1.45] text-muted-foreground">
                Select a session in the calendar to see its client, time and booking link.
              </p>
            )}
          </Panel>
          <section className={`p-5 ${cardClassName}`}>
            <h3 className="text-[12px] font-semibold text-foreground">Professional calendar</h3>
            <p className="mt-1 text-[11px] leading-[1.45] text-muted-foreground">
              Shows bookings and time blocks for {record.name} only. Changes made on the Platform Calendar appear here immediately.
            </p>
          </section>
        </aside>
      </div>

      <Panel title="Availability & calendar sync" aside={{ label: sync ? "Synced" : "Not synced" }}>
        <div className="grid md:grid-cols-2">
          <FieldRows
            rows={[
              { label: "Working hours", value: "Mon – Fri · 9:00 AM – 5:00 PM" },
              { label: "Timezone", value: record.timezone },
            ]}
          />
          <FieldRows
            rows={[
              { label: "Synced calendar", value: sync ? `${sync.provider} · ${sync.account}` : "No calendar connected" },
              { label: "Last sync", value: sync?.lastSyncAt ? `${formatDateTime(sync.lastSyncAt)} ET` : "—" },
            ]}
          />
        </div>
      </Panel>
    </div>
  );
}
