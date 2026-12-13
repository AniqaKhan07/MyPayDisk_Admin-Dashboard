"use client";

import { CALENDAR_TODAY, type CalendarEvent } from "@/components/owner/calendar/calendar-data";
import {
  dayOfMonth,
  formatTime,
  monthGrid,
  sameMonth,
  statusStyles,
} from "@/components/owner/calendar/calendar-utils";
import type { IsoDate } from "@/lib/date-range";

const weekdayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const MAX_CHIPS = 3;

interface MonthGridProps {
  anchor: IsoDate;
  events: readonly CalendarEvent[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onPickDay: (date: IsoDate) => void;
}

/** Month view (not in Figma): 6 × 7 grid reusing the week view's status colours. */
export function MonthGrid({ anchor, events, selectedId, onSelect, onPickDay }: MonthGridProps) {
  const days = monthGrid(anchor);

  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[560px] grid-cols-7 border-b border-border">
        {weekdayNames.map((name) => (
          <div key={name} className="py-2.5 text-center text-[9px] leading-[1.45] font-semibold tracking-wider text-muted-foreground uppercase">
            {name}
          </div>
        ))}
      </div>
     <div className="grid min-w-[560px] grid-cols-7">
        {days.map((date) => {
          const dayEvents = events.filter((event) => event.date === date).sort((a, b) => a.start - b.start);
          const inMonth = sameMonth(date, anchor);
          const hidden = dayEvents.length - MAX_CHIPS;
          return (
            <div
              key={date}
              className={`min-h-[118px] border-r border-b border-border p-1.5 [&:nth-child(7n)]:border-r-0 ${
                inMonth ? "" : "bg-surface"
              } ${date === CALENDAR_TODAY ? "bg-primary-soft/30" : ""}`}
            >
              <button
                type="button"
                onClick={() => onPickDay(date)}
                aria-label={`Open ${date} in day view`}
                className={`mb-1 flex size-6 items-center justify-center rounded-full text-[11px] font-semibold hover:bg-primary-soft ${
                  date === CALENDAR_TODAY ? "bg-primary text-white hover:bg-primary-strong" : inMonth ? "text-foreground" : "text-muted-foreground/70"
                }`}
              >
                {dayOfMonth(date)}
              </button>
              <ul className="space-y-1">
                {dayEvents.slice(0, MAX_CHIPS).map((event) => {
                  const mark = event.kind === "block" ? "bg-[#8a93a6]" : statusStyles[event.status].mark;
                  return (
                    <li key={event.id}>
                      <button
                        type="button"
                        onClick={() => onSelect(event.id)}
                        aria-pressed={event.id === selectedId}
                        className={`flex w-full items-center gap-1.5 truncate rounded-md px-1.5 py-0.5 text-left text-[10px] leading-[1.45] hover:bg-primary-soft ${
                          event.id === selectedId ? "bg-primary-soft font-semibold text-primary-strong" : "text-[#4b5468]"
                        } ${event.status === "Cancelled" ? "line-through" : ""}`}
                      >
                        <span className={`size-[5px] shrink-0 rounded-full ${mark}`} aria-hidden />
                        <span className="truncate">
                          {formatTime(event.start).replace(":00", "")} {event.kind === "block" ? "Blocked" : event.service}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {hidden > 0 && (
                <button
                  type="button"
                  onClick={() => onPickDay(date)}
                  className="mt-1 px-1.5 text-[10px] font-semibold text-primary hover:underline"
                >
                  +{hidden} more
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
