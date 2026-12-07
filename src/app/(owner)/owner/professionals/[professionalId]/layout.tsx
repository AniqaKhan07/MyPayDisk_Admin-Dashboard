import type { ReactNode } from "react";
import { DetailShell } from "@/components/owner/shared/DetailShell";
import { professionalTabs } from "@/config/owner-nav";

export default function ProfessionalDetailLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ professionalId: string }>;
}) {
  return (
    <DetailShell
      title="Professional details"
      recordId={params.then((p) => p.professionalId)}
      rootPath="/owner/professionals"
      tabs={professionalTabs}
    >
      {children}
    </DetailShell>
  );
}
