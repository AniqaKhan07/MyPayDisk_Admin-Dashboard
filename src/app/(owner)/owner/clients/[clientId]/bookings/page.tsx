import type { Metadata } from "next";
import { ClientTabFrame } from "@/components/owner/clients/ClientTabFrame";
import { ClientBookingsTab } from "@/components/owner/clients/tabs/ClientBookingsTab";

export const metadata: Metadata = { title: "Client booking history" };

/** Figma "Client Details — Booking History (57:3247)". */
export default function Page() {
  return (
    <ClientTabFrame>
      <ClientBookingsTab />
    </ClientTabFrame>
  );
}
