import type { LinkCard } from "@/components/owner/shared/LinkCardGrid";

export interface AnalyticsReport extends LinkCard {
  
  tab: string;
  
  hint: string;
}

export const analyticsReports: readonly AnalyticsReport[] = [
  { title: "User Growth", tab: "User growth", hint: "Registrations & status", description: "New professionals and clients over time", href: "/owner/analytics/user-growth" },
  { title: "Bookings", tab: "Bookings", hint: "Volume & outcomes", description: "Volume, completion and cancellation rates", href: "/owner/analytics/bookings" },
  { title: "Payments & Refunds", tab: "Payments & refunds", hint: "Professional service volume", description: "Collected revenue, refunds and disputes", href: "/owner/analytics/payments" },
  { title: "Subscriptions", tab: "Subscriptions", hint: "Plan mix & collections", description: "Plan adoption, churn and MRR", href: "/owner/analytics/subscriptions" },
  { title: "Professional Performance", tab: "Professionals", hint: "Bookings & activity", description: "Bookings, revenue and ratings per professional", href: "/owner/analytics/professionals" },
  { title: "Client Activity", tab: "Clients", hint: "Engagement & bookings", description: "Engagement and repeat-booking behaviour", href: "/owner/analytics/clients" },
];

export const ANALYTICS_ROOT = "/owner/analytics";