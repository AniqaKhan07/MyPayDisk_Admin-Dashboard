import { Suspense, type ReactNode } from "react";
import { ClientRecordGate, ClientTabSkeleton } from "@/components/owner/clients/ClientDetail";

/** Server wrapper for a client tab page: the record (route param + localStorage) resolves inside Suspense. */
export function ClientTabFrame({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<ClientTabSkeleton />}>
      <ClientRecordGate>{children}</ClientRecordGate>
    </Suspense>
  );
}
