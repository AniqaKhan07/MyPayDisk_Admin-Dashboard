"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, NotebookPen } from "lucide-react";
import { useClient } from "@/components/owner/clients/ClientDetail";
import { TabHeading, TimelineIcon, toCsv } from "@/components/owner/clients/client-ui";
import { useClientDetailFilters } from "@/components/owner/clients/use-clients";
import { downloadCsv } from "@/components/owner/dashboard/export-report";
import { EmptyRows, Pagination, SearchInput, actionClass, formatClock, formatDate, formatDateTime } from "@/components/owner/professionals/ui";
import { Panel } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";

const PAGE_SIZE = 10;

/** Figma "Client Details — Activity Timeline" (57:2249). */
export function ClientActivityTab() {
  const { record, stats, openDialog } = useClient();
  const { filters, patch } = useClientDetailFilters();
  const [page, setPage] = useState(1);

  const needle = filters.activityQuery.trim().toLowerCase();
  const rows = stats.timeline.filter((item) => !needle || [item.title, item.detail, item.actor, item.status].join(" ").toLowerCase().includes(needle));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);

  const exportCsv = () => {
    downloadCsv(
      `${record.slug}-timeline.csv`,
      toCsv(
        ["Timestamp (ET)", "Event", "Detail", "Actor", "Status"],
        stats.timeline.map((item) => [formatDateTime(item.at), item.title, item.detail, item.actor, item.status]),
      ),
    );
    showToast(`Exported ${stats.timeline.length} timeline events`);
  };

  return (
    <div className="space-y-5">
      <TabHeading title="Activity timeline" description={`Bookings, payments, account changes and owner notes for ${record.name}, newest first.`}>
        <SearchInput
          label="Search activity"
          value={filters.activityQuery}
          onChange={(activityQuery) => {
            patch({ activityQuery });
            setPage(1);
          }}
          placeholder="Search events, IDs or people"
        />
        <button type="button" onClick={() => openDialog({ type: "note" })} className={actionClass}>
          <NotebookPen className="size-4" aria-hidden />
          Add note
        </button>
      </TabHeading>

      <Panel title="Activity log" aside={{ label: `${rows.length} of ${stats.timeline.length} events` }}>
        {rows.length === 0 ? (
          <EmptyRows title="No activity matches" description="Try a booking ID, a payment ID or a name." />
        ) : (
          <ol className="relative px-5 py-2">
            {rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((item, index) => (
              <li key={`${item.at}-${item.title}-${index}`} className="relative flex gap-3 py-3 sm:gap-4">
                <div className="w-[76px] shrink-0 pt-1 text-right sm:w-[92px]">
                  <p className="text-[12px] font-semibold text-foreground">{formatDate(item.at)}</p>
                  <p className="text-[11px] text-muted-foreground">{formatClock(item.at)} ET</p>
                </div>
                <div className="relative flex flex-col items-center">
                  <TimelineIcon icon={item.icon} />
                  <span aria-hidden className="w-px flex-1 bg-border" />
                </div>
                <div className="min-w-0 flex-1 pb-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-foreground">{item.title}</p>
                      <p className="text-[12px] leading-[1.45] break-words text-[#4b5468]">
                        {item.href ? (
                          <Link href={item.href} className="hover:text-primary hover:underline">
                            {item.detail}
                          </Link>
                        ) : (
                          item.detail
                        )}
                      </p>
                      <p className="text-[11px] text-muted-foreground">by {item.actor}</p>
                    </div>
                    <StatusPill tone={item.tone}>{item.status}</StatusPill>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
        {rows.length > 0 && <Pagination page={current} pageSize={PAGE_SIZE} total={rows.length} noun="events" onPage={setPage} />}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3">
          <p className="text-[11px] text-muted-foreground">Owner actions and notes are kept permanently · times in ET</p>
          <button type="button" onClick={exportCsv} className={actionClass}>
            <Download className="size-4" aria-hidden />
            Export timeline
          </button>
        </div>
      </Panel>
    </div>
  );
}
