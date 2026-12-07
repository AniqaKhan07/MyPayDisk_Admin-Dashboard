import type { ReactNode } from "react";
import { OwnerSidebar } from "@/components/owner/layout/OwnerSidebar";
import { UtilityHeader } from "@/components/owner/layout/UtilityHeader";

export default function OwnerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <OwnerSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <UtilityHeader />
        <main className="flex-1 px-8 py-8">{children}</main>
      </div>
    </div>
  );
}
