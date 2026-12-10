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
      className={`flex h-9 items-center gap-2.5 rounded-[10px] border px-3 text-xs leading-[1.45] transition-colors ${
        active
          ? "border-sidebar-active-border bg-sidebar-active font-semibold text-sidebar-active-foreground shadow-[0_0_18px_-4px_rgb(196_181_253/0.45)] backdrop-blur-sm"
          : "border-transparent bg-sidebar-item font-medium text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground"
      }`}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}
