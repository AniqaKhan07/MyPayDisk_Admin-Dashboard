import type { LinkCard } from "@/components/owner/shared/LinkCardGrid";

export const analyticsReports: readonly LinkCard[] = [
  { title: "User Growth", description: "New professionals and clients over time", href: "/owner/analytics/user-growth" },
  { title: "Bookings", description: "Volume, completion and cancellation rates", href: "/owner/analytics/bookings" },
  { title: "Professional Performance", description: "Bookings, revenue and ratings per professional", href: "/owner/analytics/professionals" },
  { title: "Client Activity", description: "Engagement and repeat-booking behaviour", href: "/owner/analytics/clients" },
  { title: "Payments & Refunds", description: "Collected revenue, refunds and disputes", href: "/owner/analytics/payments" },
  { title: "Subscriptions", description: "Plan adoption, churn and MRR", href: "/owner/analytics/subscriptions" },
];
