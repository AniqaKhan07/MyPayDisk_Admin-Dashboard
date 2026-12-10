import { BookingTrendPanel } from "@/components/owner/dashboard/BookingTrendPanel";
import { DashboardHeading } from "@/components/owner/dashboard/DashboardHeading";
import { DatePresets } from "@/components/owner/dashboard/DatePresets";
import { FinancialOverview } from "@/components/owner/dashboard/FinancialOverview";
import { MetricCard } from "@/components/owner/dashboard/MetricCard";
import { QuickLinks } from "@/components/owner/dashboard/QuickLinks";
import { RecentActivity } from "@/components/owner/dashboard/RecentActivity";
import { RecentSignups } from "@/components/owner/dashboard/RecentSignups";
import { RecentTransactions } from "@/components/owner/dashboard/RecentTransactions";
import { SubscriptionsPanel } from "@/components/owner/dashboard/SubscriptionsPanel";
import { UpcomingAppointments } from "@/components/owner/dashboard/UpcomingAppointments";
import { keyMetrics } from "@/components/owner/dashboard/dashboard-data";

/**
 * Figma "Dashboard overview" (67:103). Sections are 24px apart; two-column rows keep
 * the Figma width ratios (420:704, 360:764, 764:360) and stack below the lg breakpoint.
 */
export function DashboardOverview() {
  return (
    <div className="space-y-7">
      <DashboardHeading />
      <DatePresets />

      <section aria-label="Key platform metrics" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {keyMetrics.map((metric) => (
          <MetricCard key={metric.title} metric={metric} />
        ))}
      </section>

      <FinancialOverview />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,420fr)_minmax(0,704fr)]">
        <SubscriptionsPanel />
        <BookingTrendPanel />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,360fr)_minmax(0,764fr)]">
        <RecentSignups />
        <RecentActivity />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,764fr)_minmax(0,360fr)]">
        <UpcomingAppointments />
        <RecentTransactions />
      </div>

      <QuickLinks />
    </div>
  );
}
