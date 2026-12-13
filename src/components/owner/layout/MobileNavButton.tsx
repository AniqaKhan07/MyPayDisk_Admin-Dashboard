"use client";

import { Menu } from "lucide-react";
import { toggleMobileNav, useMobileNavOpen } from "@/lib/mobile-nav";

export function MobileNavButton() {
  const open = useMobileNavOpen();
  return (
    <button
      type="button"
      aria-label="Open menu"
      aria-controls="owner-sidebar"
      aria-expanded={open}
      onClick={toggleMobileNav}
      className="-ml-1 grid shrink-0 rounded-md p-1.5 text-foreground hover:bg-muted lg:hidden"
    >
      <Menu className="size-5" aria-hidden />
    </button>
  );
}
