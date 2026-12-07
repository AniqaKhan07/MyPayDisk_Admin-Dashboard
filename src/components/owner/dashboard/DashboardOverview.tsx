import { PlaceholderPanel } from "@/components/owner/shared/PlaceholderPanel";
import { StatCard } from "@/components/owner/shared/StatCard";
import { figmaFrames } from "@/config/figma-frames";
import type { PlaceholderSection } from "@/types/owner";

const datePresets = ["Today", "7 days", "30 days", "90 days", "Custom"] as const;

const keyMetrics = [
  "Active professionals",
  "Active clients",
  "Bookings",
  "Gross revenue",
] as const;

/** Remaining blocks of the "Dashboard overview" frame, in Figma order. */
const sections: readonly PlaceholderSection[] = [
  { title: "Financial overview", description: "Revenue, payouts and refunds for the selected range" },
  { title: "Subscriptions and bookings", description: "Plan mix and booking volume trend" },
  { title: "Recent activity and signups", description: "Latest platform events and new accounts" },
  { title: "Upcoming appointments and transactions", description: "Next sessions and latest payments" },
];

export function DashboardOverview() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Date range">
        {datePresets.map((preset, index) => (
          <button
            key={preset}
            type="button"
            aria-pressed={index === 2}
            className="rounded-lg border border-border px-3 py-1.5 text-sm text-muted-foreground aria-pressed:border-primary aria-pressed:text-foreground"
          >
            {preset}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {keyMetrics.map((label) => (
          <StatCard key={label} label={label} />
        ))}
      </div>

      <PlaceholderPanel frame={figmaFrames.dashboard} sections={sections} />
    </div>
  );
}
