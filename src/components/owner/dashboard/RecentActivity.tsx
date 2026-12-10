import Link from "next/link";
import { CalendarClock, Layers, RotateCcw, ShieldCheck, type LucideIcon } from "lucide-react";
import { recentActivity, type ActivityIcon } from "@/components/owner/dashboard/dashboard-data";
import { Panel } from "@/components/owner/shared/Panel";

const icons: Record<ActivityIcon, LucideIcon> = {
  "shield-check": ShieldCheck,
  layers: Layers,
  "calendar-clock": CalendarClock,
  "rotate-ccw": RotateCcw,
};

/** Figma "Recent activity" (67:432). */
export function RecentActivity() {
  return (
    <Panel title="Recent activity" aside={{ label: "Activity logs →", href: "/owner/activity-logs" }}>
      <ul className="flex flex-1 flex-col gap-5 px-5 py-5">
        {recentActivity.map((item) => {
          const Icon = icons[item.icon];
          return (
            <li key={`${item.title}-${item.time}`}>
              <Link href={item.href} className="group flex gap-2.5 rounded-lg">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
                  <Icon className="size-3.5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] leading-[1.45] font-semibold text-foreground group-hover:text-primary">{item.title}</p>
                  <p className="truncate text-[9px] leading-[1.45] text-muted-foreground">{item.detail}</p>
                  <p className="text-[9px] leading-[1.45] text-muted-foreground">{item.time}</p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="flex h-12 items-center justify-center border-t border-border">
        <Link href="/owner/activity-logs" className="text-[11px] leading-[1.45] font-medium text-primary hover:underline">
          View all owner activity →
        </Link>
      </div>
    </Panel>
  );
}
