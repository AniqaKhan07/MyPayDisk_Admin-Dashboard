import type { BarDatum, ChartSeries, StatItem } from "@/types/analytics";
import { formatNumber, formatUsd, sum } from "./format";

/* ---------- deterministic sample-data helpers (SSR/CSR safe) ---------- */
const DAYS = 30;

function wave(base: number, amp: number, trend: number, seed: number): number[] {
  return Array.from({ length: DAYS }, (_, i) => {
    const weekly = i % 7 >= 5 ? 0.82 : 1;
    const v = (base + trend * i + amp * Math.sin(i * 0.9 + seed)) * weekly;
    return Math.max(0, v);
  });
}

/** Scale a shape so it sums to exactly `total` (integers). */
function fit(shape: number[], total: number): number[] {
  const s = sum(shape) || 1;
  const out = shape.map((v) => Math.round((v * total) / s));
  out[out.length - 1] += total - sum(out);
  return out;
}

export const analyticsMeta = {
  rangeLabel: "Sep 1–30 2026",
  monthName: "Sep",
  currency: "USD",
  dataset: "Sample dataset",
  lastUpdated: "Sep 30 2026",
  dayLabels: Array.from({ length: DAYS }, (_, i) => `Sep ${i + 1}`),
};

/* ---------- raw figures (daily shapes traced from the design) ---------- */
const professionals = fit([1, 1, 2, 2, 4, 1, 2, 2, 2, 5, 2, 2, 2, 3, 5, 2, 2, 2, 3, 5, 2, 2, 3, 3, 6, 2, 3, 3, 3, 7], 84);
const clients = fit([9, 10, 12, 13, 18, 10, 12, 13, 15, 20, 12, 13, 15, 17, 20, 13, 15, 17, 18, 23, 14, 16, 18, 20, 26, 15, 18, 20, 23, 27], 516);
const completed = fit([33, 37, 41, 45, 50, 34, 38, 42, 47, 52, 36, 40, 44, 49, 55, 38, 42, 47, 52, 60, 41, 45, 50, 55, 65, 44, 50, 56, 62, 69], 1488);
const cancelled = fit([4, 4, 5, 5, 8, 4, 5, 5, 6, 9, 4, 5, 6, 6, 9, 4, 5, 6, 7, 10, 4, 5, 6, 7, 10, 4, 5, 6, 7, 11], 186);
const pending = fit([3, 4, 4, 5, 7, 3, 5, 5, 6, 8, 4, 4, 6, 6, 8, 4, 5, 5, 7, 9, 3, 5, 6, 6, 9, 4, 5, 5, 7, 10], 186);
const payments = fit(wave(5200, 900, 90, 0.7), 186000);
const refunds = fit(wave(10, 6, 0, 5), 6200); 


const subscriptionsGross = 10800;
const subscriptionRefunds = 300;
const totalBookings = sum(completed) + sum(cancelled) + sum(pending);

export const overviewStats: StatItem[] = [
  { id: "users", label: "Total users", value: formatNumber(12480), hint: "Professionals + clients" },
  { id: "pros", label: "New professionals", value: formatNumber(sum(professionals)), hint: "Sep 1–30 2026" },
  { id: "clients", label: "New clients", value: formatNumber(sum(clients)), hint: "Sep 1–30 2026" },
  { id: "active", label: "Active accounts", value: formatNumber(8940), hint: "Professionals + clients" },
  { id: "bookings", label: "Total bookings", value: formatNumber(totalBookings), hint: "Completed + cancelled + pending" },
  {
    id: "net",
    label: "Platform net collections",
    value: formatUsd(subscriptionsGross - subscriptionRefunds),
    hint: `Subscriptions · ${formatUsd(subscriptionsGross)} less ${formatUsd(subscriptionRefunds)} refunds`,
  },
  { id: "volume", label: "Service payment volume", value: formatUsd(sum(payments)), hint: "Gross · Not platform earnings" },
  { id: "subs", label: "Active subscriptions", value: formatNumber(312), hint: "Snapshot · Sep 30" },
];

/* ---------- chart series (daily) ---------- */
export const userGrowthSeries: ChartSeries[] = [
  { key: "pros", label: "Professionals", color: "var(--chart-1)", values: professionals },
  { key: "clients", label: "Clients", color: "var(--chart-2)", values: clients },
];

export const bookingSeries: ChartSeries[] = [
  { key: "completed", label: "Completed", color: "var(--chart-1)", values: completed },
  { key: "cancelled", label: "Cancelled", color: "var(--chart-2)", values: cancelled },
  { key: "pending", label: "Pending", color: "var(--chart-3)", values: pending },
];

export const paymentSeries: ChartSeries[] = [
  { key: "payments", label: "Payments", color: "var(--chart-1)", values: payments },
  { key: "refunds", label: "Refunds", color: "var(--chart-2)", values: refunds },
];

export const subscriptionPlans: BarDatum[] = [
  { label: "Starter", value: 180, color: "var(--chart-1)" },
  { label: "Pro", value: 108, color: "var(--chart-2)" },
  { label: "Business", value: 24, color: "var(--chart-neutral)" },
];