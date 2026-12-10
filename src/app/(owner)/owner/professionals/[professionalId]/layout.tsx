import { Suspense, type ReactNode } from "react";
import {
  HeaderSkeleton,
  ProfessionalDetailHeader,
  ProfessionalUiProvider,
} from "@/components/owner/professionals/ProfessionalDetail";

/**
 * Shared header, tabs and account actions for every "Professional Details — …" frame.
 * `{children}` is always rendered (never behind the header's Suspense or a hydration check),
 * so Next.js can validate each tab segment for instant navigation. The header and each tab
 * read the route param inside their own <Suspense> boundary.
 */
export default function ProfessionalDetailLayout({ children }: { children: ReactNode }) {
  return (
    <ProfessionalUiProvider>
      <div className="space-y-6">
        <Suspense fallback={<HeaderSkeleton />}>
          <ProfessionalDetailHeader />
        </Suspense>
        {children}
      </div>
    </ProfessionalUiProvider>
  );
}
