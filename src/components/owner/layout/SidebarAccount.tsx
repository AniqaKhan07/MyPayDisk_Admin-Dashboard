"use client";

import { LogOut } from "lucide-react";
import { ownerProfile } from "@/config/owner-nav";
import { useOwnerSession, useSignOut } from "@/lib/owner-session";

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

/** Figma "Owner account" (67:68): system health line and the signed-in owner. */
export function SidebarAccount() {
  const session = useOwnerSession();
  const handleSignOut = useSignOut();

  return (
    <div className="space-y-4 px-4 pt-3 pb-6">
      <p className="flex h-10 items-center gap-1.75 rounded-lg bg-sidebar-item px-3 text-[11px] leading-[1.45] text-sidebar-muted">
        <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden />
        All systems operational
      </p>

      <div className="flex items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-[11px] font-bold text-primary">
          {session?.name ? initialsOf(session.name) : ownerProfile.initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs leading-[1.45] font-semibold">{session?.name ?? ownerProfile.name}</p>
          <p className="truncate text-[10px] leading-[1.45] text-sidebar-muted" title={session?.email}>
            {session?.email ?? ownerProfile.role}
          </p>
        </div>
        <button
          type="button"
          aria-label="Sign out"
          title="Sign out"
          onClick={handleSignOut}
          className="relative z-10 shrink-0 cursor-pointer rounded-md p-1 text-sidebar-muted transition-colors hover:bg-sidebar-hover hover:text-sidebar-foreground"
        >
          <LogOut className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
