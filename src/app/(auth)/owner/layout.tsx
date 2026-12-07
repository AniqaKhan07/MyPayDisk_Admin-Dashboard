import type { ReactNode } from "react";
import { AuthBrandPanel } from "@/components/owner/auth/AuthBrandPanel";

/** Split layout from the Figma "Welcome back screen": brand panel left, form right. */
export default function OwnerAuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <AuthBrandPanel />
      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
