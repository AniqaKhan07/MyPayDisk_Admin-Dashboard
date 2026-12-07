import type { ReactNode } from "react";
import { DetailShell } from "@/components/owner/shared/DetailShell";
import { clientTabs } from "@/config/owner-nav";

export default function ClientDetailLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ clientId: string }>;
}) {
  return (
    <DetailShell
      title="Client details"
      recordId={params.then((p) => p.clientId)}
      rootPath="/owner/clients"
      tabs={clientTabs}
    >
      {children}
    </DetailShell>
  );
}
