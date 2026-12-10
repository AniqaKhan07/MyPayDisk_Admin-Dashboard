import type { PillTone } from "@/components/owner/shared/StatusPill";
import type { OwnerHref } from "@/types/owner";

/**
 * Static snapshot copied from Figma "Owner Dashboard" (67:2).
 * Replace with the data layer once the owner API exists; components only read these shapes.
 */

export const snapshot = {
  range: "Oct 1 – 11, 2026",
  caption: "Snapshot: Oct 1 – 11, 2026 · Last updated Oct 11, 2026 at 10:45 AM · America/New_York",
} as const;

export const datePresets = ["Today", "Last 7 Days", "Last 30 Days", "This Month", "Custom Range"] as const;
export type DatePreset = (typeof datePresets)[number];

/* ── Key platform metrics (67:128) ─────────────────────────────── */

export type MetricIcon = "users" | "user-plus" | "briefcase" | "calendar-check" | "wallet" | "rotate-ccw";

export interface MetricRow {
  label: string;
  value: string;
  /** Muted rows render label and value in the secondary colour (unavailable data). */
  muted?: boolean;
  /** Label and value stacked instead of side by side. */
  stacked?: boolean;
}

export interface MetricCardData {
  title: string;
  icon: MetricIcon;
  value: string;
  badge: { label: string; tone: PillTone };
  /** Badge sits beside the value instead of below it. */
  badgeInline?: boolean;
  rows?: readonly MetricRow[];
  caption: string;
}

export const keyMetrics: readonly MetricCardData[] = [
  {
    title: "Total Users",
    icon: "users",
    value: "12,480",
    badge: { label: "+8.2%", tone: "positive" },
    rows: [
      { label: "Professionals", value: "2,248" },
      { label: "Clients", value: "10,232" },
    ],
    caption: "Registered users across the platform",
  },
  {
    title: "New Users",
    icon: "user-plus",
    value: "386",
    badge: { label: "+14.2%", tone: "positive" },
    rows: [
      { label: "Professionals", value: "74" },
      { label: "Clients", value: "312" },
    ],
    caption: "New registrations in the selected period",
  },
  {
    title: "Active Professionals",
    icon: "briefcase",
    value: "Unavailable",
    badge: { label: "118 pending verification", tone: "positive" },
    rows: [
      { label: "Pending verification", value: "118" },
      { label: "Active / Suspended / Inactive", value: "Unavailable", muted: true, stacked: true },
    ],
    caption: "2,248 registered professionals",
  },
  {
    title: "Total Clients",
    icon: "users",
    value: "10,232",
    badge: { label: "312 new this period", tone: "positive" },
    rows: [
      { label: "New this period", value: "312" },
      { label: "Active / Inactive", value: "Unavailable", muted: true },
    ],
    caption: "Registered clients",
  },
  {
    title: "Total Bookings",
    icon: "calendar-check",
    value: "2,846",
    badge: { label: "486 upcoming", tone: "primary" },
    badgeInline: true,
    rows: [
      { label: "Upcoming", value: "486" },
      { label: "Completed", value: "Unavailable", muted: true },
      { label: "Cancelled", value: "180" },
      { label: "Rescheduled", value: "Unavailable", muted: true },
    ],
    caption: "Platform-wide bookings",
  },
];

/* ── Financial overview (67:225) ───────────────────────────────── */

export const financialSummary =
  "Platform-earned revenue, gross payment volume, and subscription revenue are unavailable until fee structures, refund rules, and revenue attribution are defined.";

export const financialMetrics: readonly MetricCardData[] = [
  {
    title: "Platform Revenue",
    icon: "wallet",
    value: "Unavailable",
    badge: { label: "Fee rules needed", tone: "neutral" },
    caption: "MyPayDesk-earned revenue only, excluding professional service payments",
  },
  {
    title: "Gross Payment Volume",
    icon: "wallet",
    value: "Unavailable",
    badge: { label: "Payment totals needed", tone: "neutral" },
    caption: "Total payments processed through the platform",
  },
  {
    title: "Refunds",
    icon: "rotate-ccw",
    value: "Unavailable",
    badge: { label: "Refund rules needed", tone: "neutral" },
    rows: [
      { label: "Recent completed", value: "1" },
      { label: "Pending", value: "Unavailable", muted: true },
      { label: "Failed", value: "Unavailable", muted: true },
    ],
    caption: "Refund totals and counts unavailable until refund rules are defined",
  },
  {
    title: "Net Platform Revenue",
    icon: "wallet",
    value: "Unavailable",
    badge: { label: "Business rules needed", tone: "neutral" },
    caption: "Requires fee rules, refund rules, and cost attribution",
  },
];

export const subscriptionRevenueNote =
  "Subscription-attributed revenue is not yet available. Legacy collected revenue: $48,620 (unclassified; not confirmed as platform earnings).";

/* ── Active subscriptions (67:297) ─────────────────────────────── */

export const activeSubscriptions = {
  total: "1,842",
  plans: ["Solo", "Growth", "Scale"] as const,
  /** Legacy counts drive the donut until plans are mapped to Solo / Growth / Scale. */
  legacy: [
    { label: "Starter", count: 1014 },
    { label: "Pro", count: 644 },
    { label: "Scale", count: 184 },
  ],
  note: "Legacy plan counts: Starter 1,014, Pro 644, Scale 184. These counts are preserved but not mapped to the requested Solo / Growth / Scale taxonomy.",
} as const;

/* ── Booking trend (67:326) ────────────────────────────────────── */

export const bookingTrend = {
  total: "1,846",
  change: "+18%",
  max: 350,
  ticks: [350, 175, 0],
  days: [
    { label: "Oct 5", value: 210 },
    { label: "Oct 6", value: 238 },
    { label: "Oct 7", value: 224 },
    { label: "Oct 8", value: 271 },
    { label: "Oct 9", value: 286 },
    { label: "Oct 10", value: 315 },
    { label: "Oct 11", value: 302 },
  ],
  legend: "All professionals · All booking statuses",
} as const;

/* ── Recent sign-ups (67:378) ──────────────────────────────────── */

export interface Signup {
  initials: string;
  name: string;
  email: string;
  role: "Client" | "Professional";
  time: string;
}

export const recentSignups: readonly Signup[] = [
  { initials: "MC", name: "Maya Chen", email: "maya.chen@email.com", role: "Client", time: "9:42 AM" },
  { initials: "JE", name: "Jordan Ellis", email: "jordan@ellis.studio", role: "Professional", time: "9:28 AM" },
  { initials: "EW", name: "Emma Wilson", email: "emma.w@email.com", role: "Client", time: "9:16 AM" },
  { initials: "SG", name: "Sofia Garcia", email: "sofia.g@email.com", role: "Client", time: "8:54 AM" },
  { initials: "DB", name: "Daniel Brooks", email: "daniel@brooks.co", role: "Professional", time: "8:31 AM" },
];

/* ── Recent activity (67:432) ──────────────────────────────────── */

export type ActivityIcon = "shield-check" | "layers" | "calendar-clock" | "rotate-ccw";

export interface ActivityItem {
  icon: ActivityIcon;
  title: string;
  detail: string;
  time: string;
  /** Record the event is about. */
  href: OwnerHref;
}

export const recentActivity: readonly ActivityItem[] = [
  { icon: "shield-check", title: "Professional verified", detail: "Jordan Ellis · Approved by Alex Morgan", time: "10:40 AM · Today", href: "/owner/professionals/jordan-ellis" },
  { icon: "layers", title: "Subscription upgraded", detail: "Amelia Hart · Subscription upgraded", time: "10:36 AM · Today", href: "/owner/professionals/amelia-hart/subscription" },
  { icon: "calendar-clock", title: "Booking rescheduled", detail: "BK-10480 · Updated by Liam Martin", time: "10:32 AM · Today", href: "/owner/bookings/BK-10480/reschedules" },
  { icon: "rotate-ccw", title: "Refund completed", detail: "REF-0218 · $60 returned to Grace Kim", time: "10:20 AM · Today", href: "/owner/payments/refunds/REF-0218" },
];

/* ── Upcoming appointments (67:472) ────────────────────────────── */

export type BookingStatus = "Confirmed" | "Pending";

export interface Appointment {
  time: string;
  date: string;
  bookingId: string;
  service: string;
  professional: string;
  client: string;
  status: BookingStatus;
}

export const upcomingAppointments: {
  caption: string;
  scheduled: number;
  rows: readonly Appointment[];
} = {
  caption: "Tomorrow, Monday Oct 12 · Across all professionals",
  scheduled: 12,
  rows: [
    { time: "9:00 AM", date: "Oct 12, 2026", bookingId: "BK-10482", service: "Consultation", professional: "Amelia Hart", client: "Maya Chen", status: "Confirmed" },
    { time: "10:00 AM", date: "Oct 12, 2026", bookingId: "BK-10483", service: "Physiotherapy", professional: "Noah Patel", client: "Emma Wilson", status: "Confirmed" },
    { time: "11:00 AM", date: "Oct 12, 2026", bookingId: "BK-10484", service: "Career coaching", professional: "Olivia Reed", client: "Lucas Brown", status: "Confirmed" },
    { time: "1:00 PM", date: "Oct 12, 2026", bookingId: "BK-10485", service: "Wellness session", professional: "Ethan Cole", client: "Ava Davis", status: "Pending" },
    { time: "2:00 PM", date: "Oct 12, 2026", bookingId: "BK-10486", service: "Financial planning", professional: "Amelia Hart", client: "Sofia Garcia", status: "Confirmed" },
  ],
};

/* ── Recent transactions (67:564) ──────────────────────────────── */

export type TransactionStatus = "Paid" | "Pending" | "Refunded" | "Failed";

export interface Transaction {
  id: string;
  kind: "payment" | "refund";
  context: string;
  /** USD; refunds are negative. Format with `formatUsd`. */
  amount: number;
  status: TransactionStatus;
}

export const recentTransactions: readonly Transaction[] = [
  { id: "PAY-8024", kind: "payment", context: "BK-10482 · Maya Chen", amount: 120, status: "Paid" },
  { id: "PAY-8023", kind: "payment", context: "BK-10483 · Emma Wilson", amount: 85, status: "Paid" },
  { id: "PAY-8022", kind: "payment", context: "BK-10485 · Ava Davis", amount: 60, status: "Pending" },
  { id: "REF-0218", kind: "refund", context: "BK-10479 · Grace Kim", amount: -60, status: "Refunded" },
  { id: "PAY-8019", kind: "payment", context: "BK-10472 · Oliver Scott", amount: 180, status: "Failed" },
];

export const transactionsCaption = "Today · Oct 11, 2026 · All payment methods";

/* ── Quick links (67:616) ──────────────────────────────────────── */

export type QuickLinkIcon = "briefcase" | "users" | "calendar-check" | "credit-card" | "layers" | "history";

export interface QuickLink {
  label: string;
  description: string;
  href: OwnerHref;
  icon: QuickLinkIcon;
}

export const quickLinks: readonly QuickLink[] = [
  { label: "Professionals", description: "Manage professional accounts", href: "/owner/professionals", icon: "briefcase" },
  { label: "Clients", description: "Browse client accounts", href: "/owner/clients", icon: "users" },
  { label: "Bookings", description: "Review platform bookings", href: "/owner/bookings", icon: "calendar-check" },
  { label: "Payments", description: "Payments and refunds", href: "/owner/payments", icon: "credit-card" },
  { label: "Subscriptions", description: "Plans and renewals", href: "/owner/subscriptions", icon: "layers" },
  { label: "Activity Logs", description: "Explore the audit trail", href: "/owner/activity-logs", icon: "history" },
];
