"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { SidebarNavItem } from "@/components/owner/layout/SidebarNavItem";
import { ownerNav } from "@/config/owner-nav";

function NavList({ activeHref }: { activeHref: string | null }) {
  return (
    <ul className="space-y-[5px]">
      {ownerNav.items.map((item) => (
        <li key={item.href}>
          <SidebarNavItem item={item} active={item.href === activeHref} />
        </li>
      ))}
    </ul>
  );
}

function ActiveNavList() {
  const pathname = usePathname();
  const active = ownerNav.items.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  return <NavList activeHref={active?.href ?? null} />;
}

/**
 * Pathname is unknown while prerendering detail routes (Cache Components),
 * so the active state resolves inside Suspense and the plain list is the fallback.
 */
export function SidebarNav() {
  return (
    <nav aria-label={ownerNav.label}>
      <p className="pb-[5px] text-[10px] leading-[1.2] font-semibold text-sidebar-muted uppercase">
        {ownerNav.label}
      </p>
      <Suspense fallback={<NavList activeHref={null} />}>
        <ActiveNavList />
      </Suspense>
    </nav>
  );
}
