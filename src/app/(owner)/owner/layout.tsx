import type { ReactNode } from "react";
import { OwnerSidebar } from "@/components/owner/layout/OwnerSidebar";
import { UtilityHeader } from "@/components/owner/layout/UtilityHeader";
import { WorkspaceFooter } from "@/components/owner/layout/WorkspaceFooter";
import { ToastViewport } from "@/components/owner/shared/Toast";

export default function OwnerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <OwnerSidebar />
      <div className="flex min-w-0 flex-1 flex-col bg-linear-to-br from-canvas-from to-canvas-to">
        <UtilityHeader />
        <main className="flex-1 px-8 py-8">{children}</main>
        <WorkspaceFooter />
      </div>
      <ToastViewport />
    </div>
  );
}
