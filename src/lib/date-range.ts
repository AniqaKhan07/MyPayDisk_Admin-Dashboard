/**
 * Date-range helpers for the dashboard filters. Dates are ISO `yyyy-mm-dd` strings handled
 * in UTC so a range never shifts with the viewer's timezone.
 */

export type IsoDate = `${number}-${number}-${number}`;

const ISO_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: unknown): value is IsoDate {
  return typeof value === "string" && ISO_PATTERN.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

function toDate(iso: IsoDate) {
  return new Date(`${iso}T00:00:00Z`);
}

export function toIso(date: Date): IsoDate {
  return date.toISOString().slice(0, 10) as IsoDate;
}

export function addDays(iso: IsoDate, days: number): IsoDate {
  const date = toDate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return toIso(date);
}

export function startOfMonth(iso: IsoDate): IsoDate {
  return `${iso.slice(0, 7)}-01` as IsoDate;
}

const monthDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const day = new Intl.DateTimeFormat("en-US", { day: "numeric", timeZone: "UTC" });
const full = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** "Oct 11, 2026" · "Oct 1 – 11, 2026" · "Sep 12 – Oct 11, 2026" · "Dec 20, 2025 – Jan 4, 2026" */
export function formatRange(from: IsoDate, to: IsoDate): string {
  const start = toDate(from);
  const end = toDate(to);
  if (from === to) return full.format(end);
  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  if (!sameYear) return `${full.format(start)} – ${full.format(end)}`;
  const sameMonth = start.getUTCMonth() === end.getUTCMonth();
  return sameMonth
    ? `${monthDay.format(start)} – ${day.format(end)}, ${end.getUTCFullYear()}`
    : `${monthDay.format(start)} – ${monthDay.format(end)}, ${end.getUTCFullYear()}`;
}
