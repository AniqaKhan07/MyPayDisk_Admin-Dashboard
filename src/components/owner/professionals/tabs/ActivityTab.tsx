"use client";

import { useState } from "react";
import { Activity, BadgeCheck, CalendarCog, CreditCard, PlugZap, ShieldAlert, UserPlus } from "lucide-react";
import type { ProfessionalActivity } from "@/components/owner/professionals/professionals-data";
import { useProfessional } from "@/components/owner/professionals/ProfessionalDetail";
import { EmptyRows, Pagination, SearchInput, formatClock, formatDate } from "@/components/owner/professionals/ui";
import { useDetailFilters } from "@/components/owner/professionals/use-professionals";
import { Panel } from "@/components/owner/shared/Panel";
import { StatusPill, type PillTone } from "@/components/owner/shared/StatusPill";

const PAGE_SIZE = 7;
const resultTone: Record<ProfessionalActivity["result"], PillTone> = { Completed: "success", Updated: "lavender", Flagged: "danger" };

function iconFor(title: string) {
  if (/verif|approv/i.test(title)) return BadgeCheck;
  if (/suspend|deactivat|flag/i.test(title)) return ShieldAlert;
  if (/subscription|payment/i.test(title)) return CreditCard;
  if (/integration|sync/i.test(title)) return PlugZap;
  if (/event|calendar/i.test(title)) return CalendarCog;
  if (/created|invit/i.test(title)) return UserPlus;
  return Activity;
}

/** Figma "Professional Details — Activity History" (57:4780). */
export function ActivityTab() {
  const { record } = useProfessional();
  const { filters, patch } = useDetailFilters();
  const [page, setPage] = useState(1);
  const needle = filters.activityQuery.trim().toLowerCase();
  const rows = record.activity.filter((item) => !needle || [item.title, item.detail, item.actor].join(" ").toLowerCase().includes(needle));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[22px] leading-[1.45] font-semibold text-foreground">Account activity history</h2>
          <p className="text-xs leading-[1.45] text-muted-foreground">Status changes, profile edits, integrations and subscription events for {record.name}.</p>
        </div>
        <StatusPill tone="primary">{record.activity.length} events recorded</StatusPill>
      </div>

      <SearchInput
        label="Search activity"
        value={filters.activityQuery}
        onChange={(activityQuery) => {
          patch({ activityQuery });
          setPage(1);
        }}
        placeholder="Search activity, detail or actor"
      />

      <Panel title="Activity records" aside={{ label: "Newest first · times in America/New_York" }}>
        {rows.length === 0 ? (
          <EmptyRows title="No activity matches" description="Try a different word, such as “verified”, “suspended” or a provider name." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left">
                <thead>
                  <tr className="h-9 border-b border-border/80 bg-surface/60 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                    <th className="pl-5 font-semibold">Activity</th>
                    <th className="font-semibold">Performed by</th>
                    <th className="font-semibold">Date</th>
                    <th className="pr-5 font-semibold">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((item, index) => {
                    const Icon = iconFor(item.title);
                    return (
                      <tr key={`${item.at}-${index}`} className="h-[68px] border-b border-border/60 last:border-0">
                        <td className="pl-5">
                          <div className="flex items-center gap-3">
                            <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                              <Icon className="size-4" aria-hidden />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[13px] leading-[1.45] font-semibold text-foreground">{item.title}</p>
                              <p className="truncate text-[11px] leading-[1.45] text-muted-foreground">{item.detail}</p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <p className="text-[12px] font-medium text-foreground">{item.actor}</p>
                          <p className="text-[11px] text-muted-foreground">{item.actor === "Alex Morgan" ? "Platform owner" : item.actor === "System" ? "Automated" : "Professional"}</p>
                        </td>
                        <td>
                          <p className="text-[12px] text-foreground">{formatDate(item.at)}</p>
                          <p className="text-[11px] text-muted-foreground">{formatClock(item.at)}</p>
                        </td>
                        <td className="pr-5">
                          <StatusPill tone={resultTone[item.result]}>{item.result}</StatusPill>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={current} pageSize={PAGE_SIZE} total={rows.length} noun="activity records" onPage={setPage} />
          </>
        )}
      </Panel>
    </div>
  );
}
