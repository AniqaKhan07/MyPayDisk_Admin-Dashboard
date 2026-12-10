import type { Metadata } from "next";
import { ClientTabFrame } from "@/components/owner/clients/ClientTabFrame";
import { ClientPaymentsTab } from "@/components/owner/clients/tabs/ClientPaymentsTab";

export const metadata: Metadata = { title: "Client payments" };

/** Figma "Client Details — Payments (57:2944)". */
export default function Page() {
  return (
    <ClientTabFrame>
      <ClientPaymentsTab />
    </ClientTabFrame>
  );
}
