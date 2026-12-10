import type { Metadata } from "next";
import { ClientTabFrame } from "@/components/owner/clients/ClientTabFrame";
import { ClientOverviewTab } from "@/components/owner/clients/tabs/ClientOverviewTab";

export const metadata: Metadata = { title: "Client overview" };

/** Figma "Client Details — Overview (57:3559)". */
export default function Page() {
  return (
    <ClientTabFrame>
      <ClientOverviewTab />
    </ClientTabFrame>
  );
}
