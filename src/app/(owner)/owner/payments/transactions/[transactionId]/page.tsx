import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/owner/payments/payment-ui";
import { TransactionDetail } from "@/components/owner/payments/TransactionDetail";

export const metadata: Metadata = { title: "Transaction details" };

/** Figma "32 · Transaction details" (57:8793). The route param resolves inside Suspense. */
export default function TransactionDetailsPage() {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <TransactionDetail />
    </Suspense>
  );
}
