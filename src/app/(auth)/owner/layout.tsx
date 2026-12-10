import type { ReactNode } from "react";
import { AuthBrandPanel } from "@/components/owner/auth/AuthBrandPanel";

/**
 * Figma "Login/Singnup" (159:1213): 610px brand panel left, lavender "Form panel" right with the
 * 468px authentication card centred.
 */
export default function OwnerAuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <AuthBrandPanel />
      <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-linear-to-br from-[#f6f3fd] via-canvas-to to-canvas-from px-6 py-12">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <span className="absolute -right-24 -bottom-24 size-[420px] rounded-full bg-violet-300/40 blur-3xl" />
          <span className="absolute -top-16 right-1/4 size-[280px] rounded-full bg-fuchsia-200/40 blur-3xl" />
        </div>
        <div className="relative w-full max-w-[468px]">{children}</div>
      </main>
    </div>
  );
}
