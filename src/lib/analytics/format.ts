import type { ChartSeries, Period } from "@/types/analytics";

const int = new Intl.NumberFormat("en-US");
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export const formatNumber = (n: number) => int.format(n);
export const formatUsd = (n: number) => usd.format(n);
export const formatCompact = (n: number) => compact.format(n);
export const formatCompactUsd = (n: number) => `$${compact.format(n)}`;

export const periodLabel: Record<Period, string> = { day: "Daily", week: "Weekly", month: "Monthly" };

/** Sum daily values into week buckets (7 days) or a single month bucket. */
export function aggregate(values: number[], period: Period): number[] {
  if (period === "day") return values;
  const size = period === "week" ? 7 : values.length;
  const out: number[] = [];
  for (let i = 0; i < values.length; i += size) {
    out.push(values.slice(i, i + size).reduce((a, b) => a + b, 0));
  }
  return out;
}

export function aggregateSeries(series: ChartSeries[], period: Period): ChartSeries[] {
  return series.map((s) => ({ ...s, values: aggregate(s.values, period) }));
}

export function periodLabels(dayLabels: string[], period: Period, monthName: string): string[] {
  if (period === "day") return dayLabels;
  if (period === "month") return [monthName];
  return Array.from({ length: Math.ceil(dayLabels.length / 7) }, (_, i) => `Wk ${i + 1}`);
}

export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
/** 0 → "0k", 2000 → "2k", 1500 → "1.5k" */
export const formatThousands = (n: number) => `${+(n / 1000).toFixed(1)}k`;
/** 0.8 → "80%", 0.06667 → "6.7%" */
export const formatPercent = (ratio: number) => `${+(ratio * 100).toFixed(1)}%`;
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatUsd2 = (n: number) => usd2.format(n);

/** 0 → "$0", 700 → "$700", 26000 → "$26k" */
export const formatUsdShort = (n: number) => (n >= 1000 ? `$${+(n / 1000).toFixed(1)}k` : `$${n}`);
/** Always one decimal: 0.577 → "57.7%", 1 → "100.0%" */
export const formatPercentFixed = (ratio: number) => `${(ratio * 100).toFixed(1)}%`;
