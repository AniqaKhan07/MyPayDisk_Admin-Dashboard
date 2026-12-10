import type { Metadata } from "next";
import { ClientTabFrame } from "@/components/owner/clients/ClientTabFrame";
import { ClientIntakeTab } from "@/components/owner/clients/tabs/ClientIntakeTab";

export const metadata: Metadata = { title: "Client intake information" };

/** Figma "Client Details — Intake Information (57:2527)". */
export default function Page() {
  return (
    <ClientTabFrame>
      <ClientIntakeTab />
    </ClientTabFrame>
  );
}
