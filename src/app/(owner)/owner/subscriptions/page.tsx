import type { Metadata } from "next";
import { Shell } from "@/components/owner/subscriptionplans/Shared";
import { SummaryCards } from "@/components/owner/subscriptionplans/SummaryCards";
import { SubscriptionsTable } from "@/components/owner/subscriptionplans/SubscriptionsTable";

export const metadata: Metadata = { title: "Subscriptions & Plans" };

export default function SubscriptionsPage() {
  return (
    <Shell tab="list" title="Subscriptions overview" description="A clear view of professional subscriptions, statuses and plans.">
      <SummaryCards />
      <SubscriptionsTable />
      <p className="text-xs text-muted-foreground">¹ Renewal dates are illustrative only. A dash indicates no example renewal date for an inactive record.</p>
    </Shell>
  );
}
