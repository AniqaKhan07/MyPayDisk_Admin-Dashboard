"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { setMobileNav, useMobileNavOpen } from "@/lib/mobile-nav";

/** Desktop (lg+): sticky sidebar. Phone / tablet: slide-in drawer with a backdrop. */
export function SidebarFrame({ children }: { children: ReactNode }) {
  const open = useMobileNavOpen();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setMobileNav(false);
    const onResize = () => window.innerWidth >= 1024 && setMobileNav(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <div
        aria-hidden
        onClick={() => setMobileNav(false)}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-200 lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        id="owner-sidebar"
        onClick={(event) => (event.target as HTMLElement).closest("a") && setMobileNav(false)}
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[236px] max-w-[85vw] shrink-0 flex-col bg-linear-to-b from-sidebar-from via-sidebar-via to-sidebar-to text-sidebar-foreground transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileNav(false)}
          className="absolute top-4 right-3 z-10 rounded-md p-1 text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground lg:hidden"
        >
          <X className="size-4" aria-hidden />
        </button>
        {children}
      </aside>
    </>
  );
}
