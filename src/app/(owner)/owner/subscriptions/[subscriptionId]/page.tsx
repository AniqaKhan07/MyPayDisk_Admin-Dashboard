import type { Metadata } from "next";
import { Suspense } from "react";
import { Shell } from "@/components/owner/subscriptionplans/Shared";
import { SubscriptionDetails } from "@/components/owner/subscriptionplans/SubscriptionDetails";

export const metadata: Metadata = { title: "Subscription details" };

export default function SubscriptionDetailsPage({ params }: { params: Promise<{ subscriptionId: string }> }) {
  return (
    <Shell tab="list" title="Subscription details" description="Professional information and the associated subscription record.">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading record…</p>}>
        <SubscriptionDetails params={params} />
      </Suspense>
    </Shell>
  );
}
