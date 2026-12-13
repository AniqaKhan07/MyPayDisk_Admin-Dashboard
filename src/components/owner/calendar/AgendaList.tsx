"use client";

import { Ban } from "lucide-react";
import { CALENDAR_TODAY, type CalendarEvent } from "@/components/owner/calendar/calendar-data";
import { formatLongDate, formatTimeRange, statusStyles } from "@/components/owner/calendar/calendar-utils";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import type { IsoDate } from "@/lib/date-range";

interface AgendaListProps {
  events: readonly CalendarEvent[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** "List" view (Figma view switcher, 4th option): the visible week grouped by day. */
export function AgendaList({ events, selectedId, onSelect }: AgendaListProps) {
  const byDay = new Map<IsoDate, CalendarEvent[]>();
  [...events]
    .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)
    .forEach((event) => byDay.set(event.date, [...(byDay.get(event.date) ?? []), event]));

  return (
    <div className="divide-y divide-border/80">
      {[...byDay].map(([date, dayEvents]) => (
        <section key={date} aria-label={formatLongDate(date)}>
          <h3 className="flex items-center gap-2 bg-surface px-5 py-2 text-[11px] leading-[1.45] font-semibold text-muted-foreground">
            {formatLongDate(date)}
            {date === CALENDAR_TODAY && <span className="rounded bg-primary px-1.5 py-px text-[9px] text-white">Today</span>}
            <span className="ml-auto font-medium">{dayEvents.length} scheduled</span>
          </h3>
          <ul>
            {dayEvents.map((event) => (
              <li key={event.id}>
                <button
                  type="button"
                  onClick={() => onSelect(event.id)}
                  aria-pressed={event.id === selectedId}
                  className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[150px_minmax(0,1fr)_auto] px-5 py-3 text-left transition hover:bg-primary-soft/40 ${
                    event.id === selectedId ? "bg-primary-soft/60" : ""
                  }`}
                >
                 <span className="col-span-2 text-xs leading-[1.45] font-semibold text-foreground sm:col-span-1">{formatTimeRange(event)}</span>
                  <span className="min-w-0">
                    <span className={`block truncate text-[13px] leading-[1.45] font-semibold text-foreground ${event.status === "Cancelled" ? "line-through opacity-70" : ""}`}>
                      {event.kind === "block" ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Ban className="size-3.5" aria-hidden />
                          {event.note || "Time blocked"}
                        </span>
                      ) : (
                        event.service
                      )}
                    </span>
                    <span className="block truncate text-[11px] leading-[1.45] text-muted-foreground">
                      {event.id} · {event.professional}
                      {event.client ? ` with ${event.client}` : ""}
                      {event.mode ? ` · ${event.mode}` : ""}
                    </span>
                  </span>
                  {event.kind === "block" ? (
                    <StatusPill tone="neutral">Blocked</StatusPill>
                  ) : (
                    <StatusPill tone={statusStyles[event.status].pill}>{event.status}</StatusPill>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
