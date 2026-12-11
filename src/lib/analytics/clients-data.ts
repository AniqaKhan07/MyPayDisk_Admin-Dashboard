import type { ChartSeries, ClientRow, StatItem } from "@/types/analytics";
import { bookingTotals } from "./booking-data";
import { formatNumber, formatPercent } from "./format";
import { userGrowthSeries } from "./overview-data";
import { userGrowthTotals } from "./user-growth-data";

export const clientTotals = {
  newClients: userGrowthTotals.clients,
  withBookings: 1120,
  returning: 420,
  rescheduleEvents: bookingTotals.rescheduled,
};

const t = bookingTotals;
const share = (n: number) => `${formatPercent(n / t.total)} of total bookings`;

export const clientStats: StatItem[] = [
  { id: "new", label: "New clients", value: formatNumber(clientTotals.newClients), hint: "Sep 1–30 2026" },
  { id: "with-bookings", label: "Clients with bookings", value: formatNumber(clientTotals.withBookings), hint: "Distinct clients" },
  { id: "bookings", label: "Client bookings", value: formatNumber(t.total), hint: "Completed + cancelled + pending" },
  { id: "returning", label: "Returning clients", value: formatNumber(clientTotals.returning), hint: "Booked before Sep 1 and in Sep" },
  { id: "completed", label: "Completed bookings", value: formatNumber(t.completed), hint: share(t.completed) },
  { id: "cancelled", label: "Cancelled bookings", value: formatNumber(t.cancelled), hint: share(t.cancelled) },
  { id: "pending", label: "Pending bookings", value: formatNumber(t.pending), hint: share(t.pending) },
  { id: "rescheduled", label: "Reschedule events", value: formatNumber(clientTotals.rescheduleEvents), hint: "Overlap with current status" },
];

/** New-client registrations only (the Clients line of the user-growth series). */
export const registrationSeries: ChartSeries[] = userGrowthSeries
  .filter((s) => s.key === "clients")
  .map((s) => ({ ...s, label: "New clients", color: "var(--chart-1)" }));

export const registrationFooter = `${formatNumber(clientTotals.newClients)} new client registrations`;
export const bookingFooter = `${formatNumber(t.total)} bookings linked to ${formatNumber(clientTotals.withBookings)} distinct clients`;

/* ---------- client rows (deterministic sample data) ---------- */
const featured: Omit<ClientRow, "id">[] = [
  { name: "Olivia Martin", email: "olivia.martin@example.com", registered: "Sep 02", bookings: 4, completed: 3, cancelled: 0, pending: 1, rescheduled: 1, lastActivity: "Sep 28" },
  { name: "Liam Brown", email: "liam.brown@example.com", registered: "Sep 05", bookings: 3, completed: 2, cancelled: 1, pending: 0, rescheduled: 0, lastActivity: "Sep 26" },
  { name: "Ava Garcia", email: "ava.garcia@example.com", registered: "Sep 11", bookings: 5, completed: 4, cancelled: 0, pending: 1, rescheduled: 2, lastActivity: "Sep 29" },
  { name: "Ethan Lee", email: "ethan.lee@example.com", registered: "Sep 18", bookings: 2, completed: 1, cancelled: 1, pending: 0, rescheduled: 0, lastActivity: "Sep 27" },
  { name: "Isabella Clark", email: "isabella.clark@example.com", registered: "Sep 24", bookings: 1, completed: 1, cancelled: 0, pending: 0, rescheduled: 0, lastActivity: "Sep 30" },
];

const firstNames = ["Mia", "Noah", "Zoe", "Lucas", "Hana", "Omar", "Layla", "Ivan", "Chloe", "Oliver", "Maya", "Ryan"];
const lastNames = ["Walker", "Hassan", "Brooks", "Nguyen", "Silva", "Khan", "Foster", "Ito", "Bauer", "Rossi", "Cole", "Ali"];
const day = (n: number) => `Sep ${String(n).padStart(2, "0")}`;

function buildClients(total: number): ClientRow[] {
  return Array.from({ length: total }, (_, i) => {
    const f = featured[i];
    if (f) return { id: `CLI-${1000 + i}`, ...f };

    const completed = (i * 3) % 4;
    const cancelled = i % 5 === 0 ? 1 : 0;
    const pending = i % 7 === 0 ? 1 : 0;
    const done = completed === 0 && cancelled === 0 && pending === 0 ? 1 : completed;
    const bookings = done + cancelled + pending;
    const registeredDay = ((i * 7) % 30) + 1;
    const first = firstNames[i % firstNames.length];
    const last = lastNames[(i * 5) % lastNames.length];

    return {
      id: `CLI-${1000 + i}`,
      name: `${first} ${last}`,
      email: `${first}.${last}${i}@example.com`.toLowerCase(),
      registered: day(registeredDay),
      bookings,
      completed: done,
      cancelled,
      pending,
      rescheduled: i % 9 === 0 ? 1 : 0,
      lastActivity: day(Math.min(30, registeredDay + 1 + (i % 12))),
    };
  });
}

export const clientRows: ClientRow[] = buildClients(clientTotals.withBookings);