import type { Metadata } from "next";
import { Shell } from "@/components/owner/subscriptionplans/Shared";
import { PlanCatalogue } from "@/components/owner/subscriptionplans/PlanCatalogue";

export const metadata: Metadata = { title: "Plans" };

export default function PlansPage() {
  return (
    <Shell tab="plans" title="Plans" description="View monthly plan pricing and the associated sample subscriptions.">
      <PlanCatalogue />
    </Shell>
  );
}
