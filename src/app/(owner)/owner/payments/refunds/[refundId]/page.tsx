import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/owner/payments/payment-ui";
import { RefundDetail } from "@/components/owner/payments/RefundDetail";

export const metadata: Metadata = { title: "Refund details" };

/** Figma "33 · Refund details" (57:8526). The route param resolves inside Suspense. */
export default function RefundDetailsPage() {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <RefundDetail />
    </Suspense>
  );
}
