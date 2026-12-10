import {
  Bell,
  BriefcaseBusiness,
  CalendarCheck,
  CalendarDays,
  ChartNoAxesCombined,
  CreditCard,
  History,
  Layers,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { NavSection, OwnerHref, TabItem } from "@/types/owner";

export const BRAND_NAME = "MyPayDesk";

/** Sidebar workspace header and account block (Figma 67:10 / 67:72). */
export const ownerWorkspace = { name: "Owner Portal", scope: "Platform-wide access" } as const;
export const ownerProfile = { name: "Alex Morgan", initials: "AM", role: "Platform owner" } as const;

/** Sidebar navigation — order and icons follow the Figma "Owner navigation" frame. */
export const ownerNav: NavSection = {
  label: "Workspace",
  items: [
    { label: "Dashboard", href: "/owner/dashboard", icon: LayoutDashboard },
    { label: "Calendar", href: "/owner/calendar", icon: CalendarDays },
    { label: "Professionals", href: "/owner/professionals", icon: BriefcaseBusiness },
    { label: "Clients", href: "/owner/clients", icon: Users },
    { label: "Booking & Calendar", href: "/owner/bookings", icon: CalendarCheck },
    { label: "Payments & Refunds", href: "/owner/payments", icon: CreditCard },
    { label: "Analytics & Reports", href: "/owner/analytics", icon: ChartNoAxesCombined },
    { label: "Subscriptions & Plans", href: "/owner/subscriptions", icon: Layers },
    { label: "Activity Logs", href: "/owner/activity-logs", icon: History },
    { label: "Notifications", href: "/owner/notifications", icon: Bell },
    { label: "Platform Settings", href: "/owner/settings", icon: Settings },
    { label: "Admin & Access", href: "/owner/admin-access", icon: ShieldCheck },
  ],
};

/** Intermediate paths that have no page of their own: breadcrumbs show them as plain text. */
export const pathsWithoutPage: ReadonlySet<OwnerHref> = new Set<OwnerHref>([
  "/owner/payments/transactions",
  "/owner/payments/refunds",
]);

/** Human labels for static URL segments, used by the breadcrumbs. */
export const segmentLabels: Readonly<Record<string, string>> = {
  owner: "Owner Portal",
  dashboard: "Dashboard",
  calendar: "Calendar",
  professionals: "Professionals",
  clients: "Clients",
  bookings: "Bookings",
  payments: "Payments & Refunds",
  transactions: "Transactions",
  refunds: "Refunds",
  analytics: "Analytics & Reports",
  "user-growth": "User Growth",
  subscriptions: "Subscriptions & Plans",
  plans: "Plans",
  "activity-logs": "Activity Logs",
  notifications: "Notifications",
  settings: "Platform Settings",
  general: "General",
  policies: "Policies",
  integrations: "Integrations",
  "admin-access": "Admin & Access",
  "access-denied": "Access Denied",
  overview: "Overview",
  events: "Events",
  subscription: "Subscription",
  activity: "Activity",
  reschedules: "Reschedules",
  cancellation: "Cancellation",
  refund: "Refund",
  intake: "Intake",
};

export const professionalTabs: readonly TabItem[] = [
  { label: "Overview", segment: null },
  { label: "Events", segment: "events" },
  { label: "Bookings", segment: "bookings" },
  { label: "Calendar", segment: "calendar" },
  { label: "Payments", segment: "payments" },
  { label: "Integrations", segment: "integrations" },
  { label: "Subscription", segment: "subscription" },
  { label: "Activity History", segment: "activity" },
];

export const clientTabs: readonly TabItem[] = [
  { label: "Overview", segment: null },
  { label: "Booking History", segment: "bookings" },
  { label: "Payments", segment: "payments" },
  { label: "Reschedules & Cancellations", segment: "reschedules" },
  { label: "Intake Information", segment: "intake" },
  { label: "Activity Timeline", segment: "activity" },
];

export const bookingTabs: readonly TabItem[] = [
  { label: "Overview", segment: null },
  { label: "Reschedule history", segment: "reschedules" },
  { label: "Cancellation details", segment: "cancellation" },
  { label: "Refund outcome", segment: "refund" },
];
