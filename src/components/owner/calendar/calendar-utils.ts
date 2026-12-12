import { addDays, toIso, type IsoDate } from "@/lib/date-range";
import {
  DAY_END_HOUR,
  DAY_START_HOUR,
  type CalendarEvent,
  type CalendarStatus,
} from "@/components/owner/calendar/calendar-data";

/** Calendar date maths. Dates are ISO strings handled in UTC, like `lib/date-range`. */

export const calendarViews = ["Day", "Week", "Month", "List"] as const;
export type CalendarView = (typeof calendarViews)[number];

const toDate = (iso: IsoDate) => new Date(`${iso}T00:00:00Z`);

/** Monday-first weekday index: Mon 0 … Sun 6. */
export function weekdayIndex(iso: IsoDate) {
  return (toDate(iso).getUTCDay() + 6) % 7;
}

export function startOfWeek(iso: IsoDate): IsoDate {
  return addDays(iso, -weekdayIndex(iso));
}

export function weekDays(iso: IsoDate): IsoDate[] {
  const start = startOfWeek(iso);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function addMonths(iso: IsoDate, months: number): IsoDate {
  const date = toDate(iso);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return toIso(date);
}

/** 6 × 7 Monday-first grid covering the month of `iso`. */
export function monthGrid(iso: IsoDate): IsoDate[] {
  const first = `${iso.slice(0, 7)}-01` as IsoDate;
  const start = startOfWeek(first);
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

export const sameMonth = (a: IsoDate, b: IsoDate) => a.slice(0, 7) === b.slice(0, 7);

/** Date span a view shows, inclusive. */
export function visibleRange(view: CalendarView, anchor: IsoDate): { from: IsoDate; to: IsoDate } {
  switch (view) {
    case "Day":
      return { from: anchor, to: anchor };
    case "Month": {
      const grid = monthGrid(anchor);
      return { from: grid[0], to: grid[grid.length - 1] };
    }
    default: {
      const days = weekDays(anchor);
      return { from: days[0], to: days[6] };
    }
  }
}

export function shiftAnchor(view: CalendarView, anchor: IsoDate, direction: 1 | -1): IsoDate {
  if (view === "Day") return addDays(anchor, direction);
  if (view === "Month") return addMonths(anchor, direction);
  return addDays(anchor, 7 * direction);
}

const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" });
const weekdayShort = fmt({ weekday: "short" });
const weekdayLong = fmt({ weekday: "long" });
const monthDay = fmt({ month: "short", day: "numeric" });
const monthYear = fmt({ month: "long", year: "numeric" });
const longDate = fmt({ weekday: "long", month: "short", day: "numeric", year: "numeric" });

export const formatWeekdayShort = (iso: IsoDate) => weekdayShort.format(toDate(iso));
export const formatWeekday = (iso: IsoDate) => weekdayLong.format(toDate(iso));
export const formatMonthDay = (iso: IsoDate) => monthDay.format(toDate(iso));
export const formatLongDate = (iso: IsoDate) => longDate.format(toDate(iso));
export const dayOfMonth = (iso: IsoDate) => toDate(iso).getUTCDate();

/** Header label: "Oct 12 – 18, 2026" · "October 2026" · "Monday, Oct 12, 2026". */
export function rangeLabel(view: CalendarView, anchor: IsoDate) {
  if (view === "Day") return formatLongDate(anchor);
  if (view === "Month") return monthYear.format(toDate(anchor));
  const days = weekDays(anchor);
  const start = toDate(days[0]);
  const end = toDate(days[6]);
  const year = end.getUTCFullYear();
  if (start.getUTCFullYear() !== year) return `${monthDay.format(start)}, ${start.getUTCFullYear()} – ${monthDay.format(end)}, ${year}`;
  if (start.getUTCMonth() === end.getUTCMonth()) return `${monthDay.format(start)} – ${end.getUTCDate()}, ${year}`;
  return `${monthDay.format(start)} – ${monthDay.format(end)}, ${year}`;
}

/** 540 → "9:00 AM". */
export function formatTime(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const suffix = hours >= 12 ? "PM" : "AM";
  const display = hours % 12 === 0 ? 12 : hours % 12;
  return `${display}:${String(mins).padStart(2, "0")} ${suffix}`;
}

/** 540 → "9 AM", for the hour gutter. */
export function formatHour(hour: number) {
  const suffix = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 === 0 ? 12 : hour % 12} ${suffix}`;
}

export function formatTimeRange(event: Pick<CalendarEvent, "start" | "duration">) {
  return `${formatTime(event.start)} – ${formatTime(event.start + event.duration)}`;
}

/** "09:30" (input[type=time]) ⇄ minutes. */
export function parseTimeInput(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export const toTimeInput = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export const DAY_START = DAY_START_HOUR * 60;
export const DAY_END = DAY_END_HOUR * 60;

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Visual treatment per status — Figma "Platform appointment" cards and legend (57:704, 57:770–57:800):
 * Confirmed / Rescheduled = #ede9fe fill, #7c3aed edge + text; Pending = #f5f7fa fill, #68738a edge + text;
 * Cancelled = #e4e9f2 fill, #68738a edge + text.
 */
export const statusStyles: Record<CalendarStatus, { card: string; mark: string; pill: "lavender" | "info" | "neutral" }> = {
  Confirmed: { card: "border-primary bg-primary-soft text-primary", mark: "bg-primary", pill: "lavender" },
  Pending: { card: "border-muted-foreground bg-surface text-muted-foreground", mark: "bg-muted-foreground", pill: "neutral" },
  Rescheduled: { card: "border-primary bg-primary-soft text-primary", mark: "bg-primary", pill: "info" },
  Cancelled: { card: "border-muted-foreground bg-divider text-muted-foreground", mark: "bg-muted-foreground", pill: "neutral" },
};

export const blockStyle =
  "border-[#8a93a6] text-[#4b5468] bg-[repeating-linear-gradient(135deg,#f1f3f8_0,#f1f3f8_6px,#e6e9f1_6px,#e6e9f1_12px)]";

/** Side-by-side lanes for overlapping events within one day column. */
export function layoutDay(events: readonly CalendarEvent[]) {
  const sorted = [...events].sort((a, b) => a.start - b.start || b.duration - a.duration);
  const placed: { event: CalendarEvent; lane: number; lanes: number }[] = [];
  let cluster: typeof placed = [];
  let clusterEnd = -1;
  let laneEnds: number[] = [];

  const closeCluster = () => {
    const lanes = Math.max(1, laneEnds.length);
    cluster.forEach((item) => (item.lanes = lanes));
    cluster = [];
    laneEnds = [];
  };

  for (const event of sorted) {
    if (event.start >= clusterEnd) closeCluster();
    let lane = laneEnds.findIndex((end) => end <= event.start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(0);
    }
    laneEnds[lane] = event.start + event.duration;
    const item = { event, lane, lanes: 1 };
    cluster.push(item);
    placed.push(item);
    clusterEnd = Math.max(clusterEnd, event.start + event.duration);
  }
  closeCluster();
  return placed;
}

export function eventsOverlap(a: Pick<CalendarEvent, "date" | "start" | "duration">, b: Pick<CalendarEvent, "date" | "start" | "duration">) {
  return a.date === b.date && a.start < b.start + b.duration && b.start < a.start + a.duration;
}

/** CSV of the given events, for "Export schedule". */
export function buildCalendarCsv(events: readonly CalendarEvent[]) {
  const escape = (value: string) => (/[",\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value);
  const header = ["ID", "Type", "Date", "Start", "End", "Professional", "Client", "Service", "Mode", "Status", "Note"];
  const rows = events.map((event) => [
    event.id,
    event.kind === "block" ? "Time block" : "Session",
    event.date,
    formatTime(event.start),
    formatTime(event.start + event.duration),
    event.professional,
    event.client ?? "",
    event.service ?? "",
    event.mode ?? "",
    event.kind === "block" ? "Blocked" : event.status,
    event.note ?? "",
  ]);
  return [header, ...rows].map((row) => row.map(escape).join(",")).join("\n");
}
