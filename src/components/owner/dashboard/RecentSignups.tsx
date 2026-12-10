import Link from "next/link";
import { recentSignups } from "@/components/owner/dashboard/dashboard-data";
import { clientHref, professionalHref } from "@/components/owner/layout/search-index";
import { Panel } from "@/components/owner/shared/Panel";

/** Figma "Recent signups" (67:378). */
export function RecentSignups() {
  return (
    <Panel title="Recent sign-ups" aside={{ label: "View users →", href: "/owner/clients" }}>
      <p className="px-5 pt-3 text-[11px] leading-[1.45] text-muted-foreground">
        Today, Oct 11 · New platform accounts
      </p>

      <ul className="flex-1 divide-y divide-border px-5 py-1.5">
        {recentSignups.map((user) => (
          <li key={user.email}>
            <Link
              href={user.role === "Professional" ? professionalHref(user.name) : clientHref(user.name)}
              className="group flex h-[58px] items-center gap-3"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-[10px] leading-[1.45] font-semibold text-primary">
                {user.initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs leading-[1.45] font-semibold text-foreground group-hover:text-primary">{user.name}</p>
                <p className="truncate text-[10px] leading-[1.45] text-muted-foreground">{user.email}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[10px] leading-[1.45] font-medium text-foreground">{user.role}</p>
                <p className="text-[9px] leading-[1.45] text-muted-foreground">{user.time}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <p className="border-t border-border px-5 py-3.5 text-[10px] leading-[1.45] text-muted-foreground">
        386 new users this month · +14% vs. prior period
      </p>
    </Panel>
  );
}
