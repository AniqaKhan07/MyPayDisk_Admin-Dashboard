import type { BookingRow, BookingStatus, BreakdownRow, Person, StatItem } from "@/types/analytics";
import { formatNumber, formatPercent, sum } from "./format";
import { bookingSeries } from "./overview-data";

const totalOf = (key: string) => sum(bookingSeries.find((s) => s.key === key)?.values ?? []);

const completed = totalOf("completed");
const cancelled = totalOf("cancelled");
const pending = totalOf("pending");
const rescheduled = 124; // overlapping event metric, not part of the status total
const total = completed + cancelled + pending;

export const bookingTotals = { total, completed, cancelled, pending, rescheduled };

const share = (n: number) => formatPercent(n / total);

export const bookingStats: StatItem[] = [
  { id: "total", label: "Total bookings", value: formatNumber(total), hint: "Created Sep 1–30 2026" },
  { id: "completed", label: "Completed bookings", value: formatNumber(completed), hint: `${share(completed)} of total bookings` },
  { id: "cancelled", label: "Cancelled bookings", value: formatNumber(cancelled), hint: `${share(cancelled)} of total bookings` },
  { id: "rescheduled", label: "Rescheduled bookings", value: formatNumber(rescheduled), hint: "Overlapping event metric" },
  { id: "pending", label: "Pending bookings", value: formatNumber(pending), hint: "As of Sep 30 2026" },
  { id: "cancel-rate", label: "Cancellation rate", value: share(cancelled), hint: `${formatNumber(cancelled)} cancelled / ${formatNumber(total)} total` },
  { id: "complete-rate", label: "Completion rate", value: share(completed), hint: `${formatNumber(completed)} completed / ${formatNumber(total)} total` },
  { id: "resched-share", label: "Reschedule share", value: share(rescheduled), hint: `${formatNumber(rescheduled)} rescheduled / ${formatNumber(total)} total` },
];

export const bookingStatusRows: BreakdownRow[] = [
  { label: "Completed", tag: "Current status", value: completed },
  { label: "Cancelled", tag: "Current status", value: cancelled },
  { label: "Rescheduled", tag: "Overlapping event", value: rescheduled },
  { label: "Pending", tag: "Current status", value: pending },
];

export const bookingStatusFootnote = `Completed + cancelled + pending = ${formatNumber(total)}. Rescheduled counts bookings with an event and overlaps current statuses.`;

export const bookingChartFooter = `Created-date cohort · Status as of Sep 30 · ${formatNumber(total)} total`;

const person = (name: string): Person => ({ name, handle: `@${name.toLowerCase().replace(/\s+/g, ".")}` });

const featured: { professional: string; client: string; status: BookingStatus }[] = [
  { professional: "Maya Chen", client: "Olivia Reed", status: "completed" },
  { professional: "Jordan Lee", client: "Ava Patel", status: "pending" },
  { professional: "Priya Shah", client: "Noah Kim", status: "cancelled" },
  { professional: "Daniel Brooks", client: "Sophia Martin", status: "completed" },
  { professional: "Elena Torres", client: "Liam Bennett", status: "pending" },
  { professional: "Marcus Hall", client: "Chloe Walker", status: "cancelled" },
  { professional: "Sofia Alvarez", client: "Ethan Brooks", status: "completed" },
];

const firstNames = ["Liam", "Ava", "Noah", "Maya", "Omar", "Zara", "Ethan", "Layla", "Lucas", "Hana", "Ivan", "Priya"];
const lastNames = ["Walker", "Hassan", "Brooks", "Nguyen", "Silva", "Khan", "Foster", "Ito", "Bauer", "Rossi", "Cole", "Ali"];

const nameAt = (i: number, shift: number) =>
  `${firstNames[(i + shift) % firstNames.length]} ${lastNames[(i * 5 + shift) % lastNames.length]}`;

function buildBookings(count: number): BookingRow[] {
  return Array.from({ length: count }, (_, i) => {
    const f = featured[i];
    const status: BookingStatus = f?.status ?? (i % 10 === 4 ? "cancelled" : i % 10 === 7 ? "pending" : "completed");

    return {
      id: `BK-${10234 + i}`,
      date: `Sep ${String((i % 30) + 1).padStart(2, "0")}`,
      professional: person(f?.professional ?? nameAt(i, 0)),
      client: person(f?.client ?? nameAt(i, 7)),
      status,
    };
  });
}

export const bookingRows: BookingRow[] = buildBookings(total);
