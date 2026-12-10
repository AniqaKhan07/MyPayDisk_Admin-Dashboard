import type { Metadata } from "next";
import { PaymentsOverview } from "@/components/owner/payments/PaymentsOverview";

export const metadata: Metadata = { title: "Payments & Refunds" };

/** Figma "31 · Payments overview" (57:9070). */
export default function PaymentsPage() {
  return <PaymentsOverview />;
}
