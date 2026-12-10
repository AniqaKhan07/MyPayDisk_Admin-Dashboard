import type { Metadata } from "next";
import { ClientTabFrame } from "@/components/owner/clients/ClientTabFrame";
import { ClientReschedulesTab } from "@/components/owner/clients/tabs/ClientReschedulesTab";

export const metadata: Metadata = { title: "Client reschedules & cancellations" };

/** Figma "Client Details — Reschedule & Cancellation History (57:2703)". */
export default function Page() {
  return (
    <ClientTabFrame>
      <ClientReschedulesTab />
    </ClientTabFrame>
  );
}
