import Link from "next/link";
import { Layers } from "lucide-react";
import { SidebarAccount } from "@/components/owner/layout/SidebarAccount";
import { SidebarNav } from "@/components/owner/layout/SidebarNav";
import { WorkspaceMenu } from "@/components/owner/layout/WorkspaceMenu";
import { BRAND_NAME } from "@/config/owner-nav";

/**
 * Figma "Owner navigation" (67:3): 236px wide, 16px gutters, brand + workspace header,
 * navigation links, system health and account pinned to the bottom.
 */
export function OwnerSidebar() {
  return (
    <aside className="sticky top-0 flex h-dvh` w-[236px]` shrink-0 flex-col bg-linear-to-b from-sidebar-from via-sidebar-via to-sidebar-to text-sidebar-foreground">
      {/* Brand and workspace */}
      <div className="space-y-4 px-4 pt-5">
        <Link href="/owner/dashboard" className="flex items-center gap-2.5 px-2">
          <span className="grid size-8 place-items-center rounded-lg bg-linear-to-br from-violet-400 to-purple-600 shadow-md shadow-violet-950/40 ring-1 ring-white/25">
            <Layers className="size-5" aria-hidden />
          </span>
          <span className="text-[20px] leading-[1.45] font-semibold tracking-tight">{BRAND_NAME}</span>
        </Link>
        <WorkspaceMenu />
      </div>

      {/* Navigation links */}
      <div className="mt-5 min-h-0 flex-1 overflow-y-auto px-4 `[scrollbar-width:thin] `[scrollbar-color:rgb(255_255_255/0.25)_transparent]">
        <SidebarNav />
      </div>

      {/* Owner account */}
      <SidebarAccount />
    </aside>
  );
}
