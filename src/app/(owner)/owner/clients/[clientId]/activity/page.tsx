import type { Metadata } from "next";
import { ClientTabFrame } from "@/components/owner/clients/ClientTabFrame";
import { ClientActivityTab } from "@/components/owner/clients/tabs/ClientActivityTab";

export const metadata: Metadata = { title: "Client activity timeline" };

/** Figma "Client Details — Activity Timeline (57:2249)". */
export default function Page() {
  return (
    <ClientTabFrame>
      <ClientActivityTab />
    </ClientTabFrame>
  );
}
