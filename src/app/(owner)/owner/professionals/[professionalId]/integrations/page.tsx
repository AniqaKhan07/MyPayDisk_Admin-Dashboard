import type { Metadata } from "next";
import { ProfessionalTabFrame } from "@/components/owner/professionals/ProfessionalTabFrame";
import { IntegrationsTab } from "@/components/owner/professionals/tabs/IntegrationsTab";

export const metadata: Metadata = { title: "Integrations" };

/** Figma "Professional Details — Integrations (57:5276)". */
export default function Page() {
  return (
    <ProfessionalTabFrame>
      <IntegrationsTab />
    </ProfessionalTabFrame>
  );
}
