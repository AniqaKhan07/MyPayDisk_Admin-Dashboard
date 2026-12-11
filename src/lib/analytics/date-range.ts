import type { ChartSeries, Period } from "@/types/analytics";
import { aggregateSeries, periodLabels } from "./format";
import { analyticsMeta as meta } from "./overview-data";


export interface DateRange {
  start: number;
  end: number;
}

export const DAYS_IN_PERIOD = meta.dayLabels.length;
export const FULL_RANGE: DateRange = { start: 1, end: DAYS_IN_PERIOD };

export const rangePresets: { label: string; range: DateRange }[] = [
  { label: "Full month", range: FULL_RANGE },
  { label: "First half", range: { start: 1, end: 15 } },
  { label: "Second half", range: { start: 16, end: DAYS_IN_PERIOD } },
  { label: "Last 7 days", range: { start: DAYS_IN_PERIOD - 6, end: DAYS_IN_PERIOD } },
];

export const formatRange = (r: DateRange) => (r.start === r.end ? `Sep ${r.start} 2026` : `Sep ${r.start}–${r.end} 2026`);
export const sameRange = (a: DateRange, b: DateRange) => a.start === b.start && a.end === b.end;

export const isoDay = (day: number) => `2026-09-${String(day).padStart(2, "0")}`;
export const dayFromIso = (iso: string) => Number(iso.slice(8, 10));
export const MIN_ISO = isoDay(1);
export const MAX_ISO = isoDay(DAYS_IN_PERIOD);


export function rangedLabels(range: DateRange, period: Period): string[] {
  return periodLabels(meta.dayLabels.slice(range.start - 1, range.end), period, meta.monthName);
}

export function rangedSeries(series: ChartSeries[], range: DateRange, period: Period): ChartSeries[] {
  const cut = series.map((s) => ({ ...s, values: s.values.slice(range.start - 1, range.end) }));
  return aggregateSeries(cut, period);
}