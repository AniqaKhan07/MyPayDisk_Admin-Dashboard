import Link from "next/link";
import type { NavItem } from "@/types/owner";

interface SidebarNavItemProps {
  item: NavItem;
  active: boolean;
}

export function SidebarNavItem({ item, active }: SidebarNavItemProps) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`flex h-10 items-center gap-2.5 rounded-[7px] px-3 text-xs leading-[1.45] transition-colors ${
        active
          ? "bg-linear-to-b from-sidebar-active-from to-sidebar-active-to font-semibold text-sidebar-active-foreground"
          : "bg-sidebar-item font-normal text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground"
      }`}
    >
      <Icon className="size-[17px] shrink-0" aria-hidden />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}
