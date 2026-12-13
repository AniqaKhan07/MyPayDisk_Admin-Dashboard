"use client";

import type { MouseEvent, ReactNode } from "react";
import {
  CALENDAR_TIMEZONE_SHORT,
  CALENDAR_TODAY,
  DAY_END_HOUR,
  DAY_START_HOUR,
  HOUR_HEIGHT,
  type CalendarEvent,
} from "@/components/owner/calendar/calendar-data";
import {
  DAY_END,
  DAY_START,
  dayOfMonth,
  formatHour,
  formatWeekdayShort,
  layoutDay,
} from "@/components/owner/calendar/calendar-utils";
import { EventCard } from "@/components/owner/calendar/EventCard";
import type { IsoDate } from "@/lib/date-range";

const hours = Array.from({ length: DAY_END_HOUR - DAY_START_HOUR }, (_, index) => DAY_START_HOUR + index);
const GRID_HEIGHT = hours.length * HOUR_HEIGHT;

interface TimeGridProps {
  days: readonly IsoDate[];
  events: readonly CalendarEvent[];
  focusDate: IsoDate;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onPickDay: (date: IsoDate) => void;
  /** Click on an empty slot: date + start minute rounded to 30 minutes. */
  onCreateAt?: (date: IsoDate, start: number) => void;
  /** Rendered over the grid (Figma 57:512 "Empty calendar message"). */
  overlay?: ReactNode;
}

/**
 * Figma "Platform week calendar" (57:718): 48px time gutter, day columns, 92px hour rows
 * (9 AM – 5 PM). Used for the Week view (7 days) and the Day view (1 day).
 */
export function TimeGrid({ days, events, focusDate, selectedId, onSelect, onPickDay, onCreateAt, overlay }: TimeGridProps) {
  const columns = `48px repeat(${days.length}, minmax(0, 1fr))`;
  const roomy = days.length === 1;

  const handleSlotClick = (date: IsoDate) => (mouse: MouseEvent<HTMLDivElement>) => {
    if (!onCreateAt || mouse.target !== mouse.currentTarget) return;
    const offset = mouse.nativeEvent.offsetY;
    const minute = DAY_START + Math.floor(offset / (HOUR_HEIGHT / 2)) * 30;
    onCreateAt(date, Math.min(Math.max(minute, DAY_START), DAY_END - 30));
  };

  return (
    <div className="relative overflow-x-auto">
      <div className="grid border-b border-border" style={{ gridTemplateColumns: columns, minWidth: days.length > 1 ? 720 : undefined }}>
        <div className="flex h-[58px] items-end justify-center pb-2 text-[10px] leading-[1.2] font-medium text-muted-foreground">
          {CALENDAR_TIMEZONE_SHORT}
        </div>
        {days.map((date) => {
          const isToday = date === CALENDAR_TODAY;
          const isFocus = date === focusDate;
          return (
            <button
              key={date}
              type="button"
              onClick={() => onPickDay(date)}
              aria-label={`Open ${date} in day view`}
              className={`flex h-[58px] flex-col items-center justify-center gap-0.5 border-l border-border transition hover:bg-primary-soft/50 ${
                isFocus && !roomy ? "bg-primary-soft/60" : ""
              }`}
            >
              <span className="text-[9px] leading-[1.45] font-semibold tracking-wider text-muted-foreground uppercase">
                {formatWeekdayShort(date)}
              </span>
              <span
                className={`flex size-[25px] items-center justify-center rounded-full text-[15px] leading-none font-semibold ${
                  isToday ? "bg-primary text-white" : "text-foreground"
                }`}
              >
                {dayOfMonth(date)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative grid" style={{ gridTemplateColumns: columns, height: GRID_HEIGHT, minWidth: days.length > 1 ? 720 : undefined }}>
        <div aria-hidden>
          {hours.map((hour) => (
            <div key={hour} className="relative" style={{ height: HOUR_HEIGHT }}>
              <span className="absolute top-1.5 right-2 text-[9px] leading-[1.35] font-medium text-muted-foreground">
                {formatHour(hour)}
              </span>
            </div>
          ))}
        </div>

        {days.map((date) => {
          const dayEvents = events.filter((event) => event.date === date && event.start < DAY_END && event.start + event.duration > DAY_START);
          return (
            <div
              key={date}
              onClick={handleSlotClick(date)}
              title={onCreateAt ? "Click an empty slot to schedule" : undefined}
              className={`relative border-l ${onCreateAt ? "cursor-cell" : ""} border-border ${date === CALENDAR_TODAY ? "bg-primary-soft/25" : ""}`}
              style={{
                backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${HOUR_HEIGHT - 1}px, var(--border) ${HOUR_HEIGHT - 1}px, var(--border) ${HOUR_HEIGHT}px)`,
              }}
            >
              {layoutDay(dayEvents).map(({ event, lane, lanes }) => {
                const start = Math.max(event.start, DAY_START);
                const end = Math.min(event.start + event.duration, DAY_END);
                const top = ((start - DAY_START) / 60) * HOUR_HEIGHT + 4;
                const height = Math.max(((end - start) / 60) * HOUR_HEIGHT - 8, 26);
                const width = 100 / lanes;
                return (
                  <EventCard
                    key={event.id}
                    event={event}
                    roomy={roomy}
                    selected={event.id === selectedId}
                    onSelect={onSelect}
                    style={{
                      top,
                      height,
                      left: `calc(${lane * width}% + 3px)`,
                      width: `calc(${width}% - 6px)`,
                    }}
                  />
                );
              })}
            </div>
          );
        })}

        {overlay && <div className="pointer-events-none absolute inset-0 left-12 flex items-center justify-center p-6">{overlay}</div>}
      </div>
    </div>
  );
}
