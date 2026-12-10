import { Suspense, type ReactNode } from "react";
import { ClientDetailHeader, ClientHeaderSkeleton, ClientUiProvider } from "@/components/owner/clients/ClientDetail";

/**
 * Shared header, tabs and owner actions for every "Client Details — …" frame.
 * `{children}` always renders (never behind the header's Suspense or a hydration check), so
 * Next.js can validate each tab segment for instant navigation. The header and each tab read the
 * route param inside their own <Suspense> boundary.
 */
export default function ClientDetailLayout({ children }: { children: ReactNode }) {
  return (
    <ClientUiProvider>
      <div className="space-y-6">
        <Suspense fallback={<ClientHeaderSkeleton />}>
          <ClientDetailHeader />
        </Suspense>
        {children}
      </div>
    </ClientUiProvider>
  );
}
