import type { ChartSeries, Period, ProfessionalRow, StatItem } from "@/types/analytics";
import { bookingTotals } from "./booking-data";
import { formatNumber, formatPercent } from "./format";
import { userGrowthTotals } from "./user-growth-data";;

export const professionalTotals = {
  withBookings: 240,
  linkedBookings: bookingTotals.total,
  distinctActive: 268,
};
export const professionalStats: StatItem[] = [
  { id: "new", label: "New professionals", value: formatNumber(userGrowthTotals.professionals), hint: "Sep 1–30 2026" },
  { id: "with-bookings", label: "Professionals with bookings", value: formatNumber(professionalTotals.withBookings), hint: "Distinct professionals" },
  { id: "bookings", label: "Professional bookings", value: formatNumber(bookingTotals.total), hint: "Completed + cancelled + pending" },
  {
    id: "completed",
    label: "Completed bookings",
    value: formatNumber(bookingTotals.completed),
    hint: `${formatPercent(bookingTotals.completed / bookingTotals.total)} of total bookings`,
  },
];

const DAYS = 30;

function saw(lo: number, hi: number, period: number, shift: number): number[] {
  return Array.from({ length: DAYS }, (_, i) => {
    const phase = ((i + shift) % period) / (period - 1);
    return Math.round(lo + (hi - lo) * phase + 3 * Math.sin(i * 1.7));
  });
}


const activity: Record<Period, { active: number[]; management: number[] }> = {
  day: { active: saw(56, 96, 5, 0), management: saw(20, 50, 5, 1) },
  week: { active: [168, 181, 194, 207, 112], management: [96, 104, 112, 121, 60] },
  month: { active: [professionalTotals.distinctActive], management: [152] },
};

export function activitySeries(period: Period): ChartSeries[] {
  return [
    { key: "active", label: "Active professionals", color: "var(--chart-1)", values: activity[period].active },
    { key: "management", label: "Booking management", color: "var(--chart-2)", values: activity[period].management },
  ];
}

export const bookingChartFooter = `${formatNumber(professionalTotals.linkedBookings)} bookings linked to ${professionalTotals.withBookings} professionals`;
export const activityChartFooter = `${professionalTotals.distinctActive} distinct active professionals in period · Daily users are not additive`;

/* ---------- professional detail rows ---------- */
export const professionalRows: ProfessionalRow[] = [
  { id: "PRO-0001", name: "Maya Chen", title: "Therapist", bookings: 42, completed: 34, cancelled: 4, rescheduled: 3, lastActivity: "Sep 30" },
  { id: "PRO-0002", name: "James Wilson", title: "Attorney", bookings: 31, completed: 26, cancelled: 3, rescheduled: 2, lastActivity: "Sep 29" },
  { id: "PRO-0003", name: "Sofia Patel", title: "Accountant", bookings: 28, completed: 23, cancelled: 2, rescheduled: 1, lastActivity: "Sep 28" },
  { id: "PRO-0004", name: "Noah Davis", title: "Consultant", bookings: 25, completed: 20, cancelled: 3, rescheduled: 2, lastActivity: "Sep 27" },
  { id: "PRO-0005", name: "Emma Thompson", title: "Coach", bookings: 22, completed: 18, cancelled: 2, rescheduled: 1, lastActivity: "Sep 26" },
];

export const professionalTableNote = "No ratings, earnings, conversion rates or rankings are shown without the records needed to support them.";