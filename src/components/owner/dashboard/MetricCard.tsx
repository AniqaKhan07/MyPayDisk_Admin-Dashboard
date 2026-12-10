import {
  BriefcaseBusiness,
  CalendarCheck,
  RotateCcw,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import type { MetricCardData, MetricIcon } from "@/components/owner/dashboard/dashboard-data";

const icons: Record<MetricIcon, LucideIcon> = {
  users: Users,
  "user-plus": UserPlus,
  briefcase: BriefcaseBusiness,
  "calendar-check": CalendarCheck,
  wallet: Wallet,
  "rotate-ccw": RotateCcw,
};

/** Figma "Metric card" (67:129 / 67:234): heading, large value, badge, breakdown rows, caption. */
export function MetricCard({ metric }: { metric: MetricCardData }) {
  const Icon = icons[metric.icon];
  const badge = <StatusPill tone={metric.badge.tone}>{metric.badge.label}</StatusPill>;

  return (
    <article className={`flex min-w-0 flex-col gap-3 p-5 ${cardClassName}`}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="truncate text-xs leading-[1.45] font-medium text-muted-foreground">{metric.title}</h3>
        <Icon className="size-4 shrink-0 text-primary" aria-hidden />
      </div>

      <div
        className={
          metric.badgeInline
            ? "flex flex-wrap items-center justify-between gap-1.5"
            : "flex flex-col items-start gap-1.5"
        }
      >
        <p className="text-[29px] leading-[1.45] font-normal text-foreground">{metric.value}</p>
        {badge}
      </div>

      {metric.rows && (
        <dl className="flex flex-col gap-1.5 text-[11px] leading-[1.45]">
          {metric.rows.map((row) => (
            <div
              key={row.label}
              className={row.stacked ? "flex flex-col gap-[3px]" : "flex items-center justify-between gap-2"}
            >
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className={`font-semibold ${row.muted ? "text-muted-foreground" : "text-foreground"}`}>
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <p className="mt-auto text-[10px] leading-[1.45] text-muted-foreground">{metric.caption}</p>
    </article>
  );
}
