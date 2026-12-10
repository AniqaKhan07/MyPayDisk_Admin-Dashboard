import { Suspense, type ReactNode } from "react";
import { ProfessionalRecordGate, TabSkeleton } from "@/components/owner/professionals/ProfessionalDetail";

/** Server wrapper for a tab page: the record (route param + localStorage) resolves inside Suspense. */
export function ProfessionalTabFrame({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<TabSkeleton />}>
      <ProfessionalRecordGate>{children}</ProfessionalRecordGate>
    </Suspense>
  );
}
