"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Check, ChevronsUpDown, LogOut } from "lucide-react";
import { ownerWorkspace } from "@/config/owner-nav";
import { signOut } from "@/lib/owner-session";
import { useDismiss } from "@/lib/use-dismiss";

/** Figma "Workspace" (67:10): "Owner Portal / Platform-wide access" with a switcher menu. */
export function WorkspaceMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  return (
    <div ref={ref} className="relative px-2">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex h-12 w-full items-center gap-2 rounded-[10px] border border-sidebar-border bg-white/10 px-2.5 text-left transition-colors hover:bg-white/15"
      >
        <Building2 className="size-4 shrink-0 text-sidebar-muted" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs leading-[1.45] font-semibold">{ownerWorkspace.name}</span>
          <span className="block truncate text-[10px] leading-[1.45] text-sidebar-muted">{ownerWorkspace.scope}</span>
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-sidebar-muted" aria-hidden />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute inset-x-2 top-full z-30 mt-1.5 rounded-lg border border-border bg-background p-1 text-foreground shadow-lg"
        >
          <p className="px-2.5 pt-1.5 pb-1 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            Workspace
          </p>
          <button
            type="button"
            role="menuitemradio"
            aria-checked="true"
            onClick={close}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs hover:bg-muted"
          >
            <span className="flex-1">
              <span className="block font-medium">{ownerWorkspace.name}</span>
              <span className="block text-[10px] text-muted-foreground">{ownerWorkspace.scope}</span>
            </span>
            <Check className="size-3.5 text-primary" aria-hidden />
          </button>
          <div className="my-1 h-px bg-border" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              signOut();
              router.push("/owner/login");
            }}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs text-danger hover:bg-danger-soft"
          >
            <LogOut className="size-3.5" aria-hidden />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
