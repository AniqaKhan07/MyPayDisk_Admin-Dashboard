import Link from "next/link";
import { Building2, ChevronsUpDown, LogOut } from "lucide-react";
import { SidebarNav } from "@/components/owner/layout/SidebarNav";
import { BRAND_NAME } from "@/config/owner-nav";

export function OwnerSidebar() {
  return (
    <aside className="sticky top-0 flex h-dvh w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground">
      {/* Brand and workspace */}
      <div className="space-y-4 px-4 pt-5">
        <Link href="/owner/dashboard" className="flex items-center gap-2 px-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
            M
          </span>
          <span className="text-base font-semibold">{BRAND_NAME}</span>
        </Link>
        <button
          type="button"
          className="flex w-full items-center gap-2 rounded-lg border border-sidebar-border px-3 py-2 text-left text-sm"
        >
          <Building2 className="size-4 text-sidebar-muted" aria-hidden />
          <span className="flex-1 truncate">Platform owner</span>
          <ChevronsUpDown className="size-4 text-sidebar-muted" aria-hidden />
        </button>
      </div>

      {/* Navigation links */}
      <div className="mt-6 flex-1 overflow-y-auto px-4">
        <SidebarNav />
      </div>

      {/* Owner account */}
      <div className="space-y-3 border-t border-sidebar-border px-4 py-4">
        <p className="flex items-center gap-2 px-2 text-xs text-sidebar-muted">
          <span className="size-2 rounded-full bg-success" aria-hidden />
          All systems healthy
        </p>
        <div className="flex items-center gap-3 px-2">
          <span className="size-8 rounded-full bg-sidebar-hover" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">Owner</p>
            <p className="truncate text-xs text-sidebar-muted">Super admin</p>
          </div>
          <Link
            href="/owner/login"
            aria-label="Log out"
            className="rounded-md p-1 text-sidebar-muted hover:text-sidebar-foreground"
          >
            <LogOut className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </aside>
  );
}
