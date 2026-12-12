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
    <aside className="sticky top-0 flex h-dvh w-[236px] shrink-0 flex-col border-r border-sidebar-edge bg-linear-to-r from-sidebar-from via-sidebar-via to-sidebar-to text-sidebar-foreground">
      {/* Brand and workspace */}
      <div className="space-y-[18px] px-4 pt-[26px]">
        <Link href="/owner/dashboard" className="flex items-center gap-2.5 px-2">
          <span className="grid size-8 place-items-center rounded-[9px] bg-linear-to-b from-sidebar-active-from to-sidebar-active-to">
            <Layers className="size-5" aria-hidden />
          </span>
          <span className="text-[21px] leading-[1.45] font-bold">{BRAND_NAME}</span>
        </Link>
        <WorkspaceMenu />
      </div>

      {/* Navigation links */}
      <div className="mt-5 min-h-0 flex-1 overflow-y-auto px-4 [scrollbar-width:thin] [scrollbar-color:rgb(255_255_255/0.25)_transparent]">
        <SidebarNav />
      </div>

      {/* Owner account */}
      <SidebarAccount />
    </aside>
  );
}
