"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ChevronRight, Download, LoaderCircle, RotateCcw, ShieldAlert, UserCheck, UserPlus, Users } from "lucide-react";
import { formatLongDate } from "@/components/owner/calendar/calendar-utils";
import { useCalendarEvents } from "@/components/owner/calendar/use-calendar-state";
import { AddClientDialog } from "@/components/owner/clients/ClientDialogs";
import { TableHead, toCsv } from "@/components/owner/clients/client-ui";
import { PLATFORM_CLIENT_TOTAL, clientSegments, clientStatusTone, clientStatuses, seedClients } from "@/components/owner/clients/clients-data";
import {
  ALL,
  applyClientFilters,
  clientSortOptions,
  useClientFilters,
  useClientSummaries,
  useClients,
  type ClientSortKey,
} from "@/components/owner/clients/use-clients";
import { downloadCsv } from "@/components/owner/dashboard/export-report";
import { Avatar, EmptyRows, FilterSelect, MetricTile, Pagination, SearchInput, actionClass, formatDateTime, primaryClass } from "@/components/owner/professionals/ui";
import { useProfessionals } from "@/components/owner/professionals/use-professionals";
import { Panel } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";
import { formatUsd } from "@/lib/currency";
import { useHydrated } from "@/lib/owner-storage";

const PAGE_SIZE = 8;
const number = new Intl.NumberFormat("en-US");

/** Owner "Clients List" (Figma 57:3796). */
export function ClientsDirectory() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { records, addClient } = useClients();
  const { records: professionals } = useProfessionals();
  const { events } = useCalendarEvents();
  const { filters, patch, reset, active } = useClientFilters();
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);

  const summary = useClientSummaries(records, events, professionals);
  const filtered = useMemo(() => applyClientFilters(records, filters, summary), [records, filters, summary]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const count = (status: (typeof clientStatuses)[number]) => records.filter((record) => record.status === status).length;
  // Platform total from the Dashboard snapshot, plus any client added here.
  const total = PLATFORM_CLIENT_TOTAL + Math.max(0, records.length - seedClients.length);
  const newThisMonth = records.filter((record) => record.joinedAt >= "2026-10-01").length;

  const update = (next: Parameters<typeof patch>[0]) => {
    patch(next);
    setPage(1);
  };
  const clearFilters = () => {
    reset();
    setPage(1);
  };

  const exportCsv = () => {
    const csv = toCsv(
      ["Client ID", "Name", "Email", "Phone", "Location", "Status", "Segments", "Joined", "Bookings", "Total spend (USD)"],
      filtered.map((record) => [
        record.id,
        record.name,
        record.email,
        record.phone,
        record.location,
        record.status,
        record.segments.join("; "),
        record.joinedAt,
        summary(record).bookings,
        summary(record).spend.toFixed(2),
      ]),
    );
    downloadCsv("mypaydesk-clients.csv", csv);
    showToast(`Exported ${filtered.length} client${filtered.length === 1 ? "" : "s"}${active ? " (filtered)" : ""}`);
  };

  return (
    <div className="space-y-6">
      {/* Figma "Page heading" */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl leading-[1.45] sm:text-[28px] font-semibold tracking-tight text-foreground">Clients</h1>
          <p className="mt-1 text-xs leading-[1.45] text-muted-foreground">
            Everyone who books with professionals on MyPayDesk: account status, bookings, payments and history.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportCsv} disabled={!hydrated || filtered.length === 0} className={actionClass}>
            <Download className="size-4" aria-hidden />
            Export clients
          </button>
          <button type="button" onClick={() => setAdding(true)} className={primaryClass}>
            <UserPlus className="size-4" aria-hidden />
            Add client
          </button>
        </div>
      </div>

      {/* Figma "Summary metrics" */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Total clients"
          value={hydrated ? number.format(total) : "—"}
          context={`Registered on the platform · ${records.length} in this directory`}
          icon={<Users className="size-4" aria-hidden />}
        />
        <MetricTile label="Active" value={hydrated ? count("Active") : "—"} context={`${count("Inactive")} inactive · no bookings in 90 days`} icon={<UserCheck className="size-4" aria-hidden />} />
        <MetricTile
          label="Suspended / restricted"
          value={hydrated ? count("Suspended") + count("Restricted") : "—"}
          context={`${count("Suspended")} suspended · ${count("Restricted")} restricted`}
          icon={<ShieldAlert className="size-4" aria-hidden />}
        />
        <MetricTile label="New this month" value={hydrated ? newThisMonth : "—"} context="Joined since Oct 1, 2026" icon={<UserPlus className="size-4" aria-hidden />} />
      </div>

      {/* Figma "Search and filters" */}
      <div className="flex flex-wrap items-center gap-2.5">
        <SearchInput label="Search clients" value={filters.query} onChange={(query) => update({ query })} placeholder="Search name, email, client ID, phone or tag" />
        <FilterSelect
          label="Status"
          value={filters.status}
          highlight={filters.status !== ALL}
          onChange={(status) => update({ status })}
          options={[{ value: ALL, label: "All statuses" }, ...clientStatuses.map((status) => ({ value: status, label: status }))]}
        />
        <FilterSelect
          label="Segment"
          value={filters.segment}
          highlight={filters.segment !== ALL}
          onChange={(segment) => update({ segment })}
          options={[{ value: ALL, label: "All segments" }, ...clientSegments.map((segment) => ({ value: segment, label: segment }))]}
        />
        <FilterSelect
          label="Sort"
          value={filters.sort}
          onChange={(sort) => update({ sort: sort as ClientSortKey })}
          options={Object.entries(clientSortOptions).map(([value, label]) => ({ value, label: `Sort: ${label}` }))}
        />
        {active && (
          <button type="button" onClick={clearFilters} className="inline-flex h-[38px] items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-semibold text-primary hover:bg-primary-soft">
            <RotateCcw className="size-3.5" aria-hidden />
            Reset filters
          </button>
        )}
      </div>

      {/* Figma "Client directory" */}
      <Panel title="Client directory" aside={{ label: hydrated ? `${filtered.length} of ${records.length} clients${active ? " · filtered" : ""}` : "Loading…" }}>
        {!hydrated ? (
          <div className="flex h-[420px] items-center justify-center gap-2 text-sm text-muted-foreground">
            <LoaderCircle className="size-5 animate-spin" aria-hidden />
            Loading clients…
          </div>
        ) : rows.length === 0 ? (
          <EmptyRows
            title="No clients match these filters"
            description="Try another name, email, client ID or phone number, or clear the status and segment filters."
            action={
              <button type="button" onClick={clearFilters} className={primaryClass}>
                <RotateCcw className="size-4" aria-hidden />
                Reset filters
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">
              <TableHead
                columns={[
                  { label: "Client", className: "w-[280px]" },
                  { label: "Status", className: "w-[116px]" },
                  { label: "Bookings", className: "w-[165px]" },
                  { label: "Next appointment", className: "w-[200px]" },
                  { label: "Spend & segments", className: "w-[239px]" },
                  { label: <span className="sr-only">Open</span> },
                ]}
              />
              <tbody>
                {rows.map((record) => {
                  const href = `/owner/clients/${record.slug}`;
                  const info = summary(record);
                  return (
                    <tr
                      key={record.id}
                      onClick={(event) => {
                        if ((event.target as HTMLElement).closest("a,button")) return;
                        router.push(href);
                      }}
                      className="h-16 cursor-pointer border-b border-border transition last:border-0 hover:bg-primary-soft/30"
                    >
                      <td className="pl-5">
                        <div className="flex items-center gap-3">
                          <Avatar name={record.name} size={36} />
                          <div className="min-w-0">
                            <Link href={href} className="block truncate text-[13px] leading-[1.45] font-semibold text-foreground hover:text-primary">
                              {record.name}
                            </Link>
                            <p className="truncate text-[11px] leading-[1.45] text-muted-foreground">
                              {record.email} · {record.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <StatusPill tone={clientStatusTone[record.status]}>{record.status}</StatusPill>
                      </td>
                      <td>
                        <p className="text-[13px] font-medium text-foreground tabular-nums">{number.format(info.bookings)} total</p>
                        <p className="text-[11px] text-muted-foreground">Active {formatDateTime(record.lastActiveAt)}</p>
                      </td>
                      <td>
                        {info.next ? (
                          <>
                            <p className="text-[12px] font-medium text-foreground">{formatLongDate(info.next.date)}</p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {info.next.service} · {info.next.professional}
                            </p>
                          </>
                        ) : (
                          <p className="text-[12px] text-muted-foreground">None scheduled</p>
                        )}
                      </td>
                      <td className="max-w-[239px] pr-4">
                        <p className="text-[13px] font-medium text-foreground tabular-nums">{formatUsd(info.spend)}</p>
                        <p className="truncate text-[11px] text-muted-foreground">{record.segments.length ? record.segments.join(", ") : "No segment"}</p>
                      </td>
                      <td className="pr-5 text-right">
                        <Link href={href} aria-label={`View ${record.name}`} className="inline-flex items-center gap-0.5 rounded-md px-2 py-1.5 text-[11px] font-semibold text-primary hover:bg-primary-soft">
                          View
                          <ChevronRight className="size-3.5" aria-hidden />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {hydrated && filtered.length > 0 && <Pagination page={currentPage} pageSize={PAGE_SIZE} total={filtered.length} noun="clients" onPage={setPage} />}
      </Panel>

      <p className="flex flex-wrap justify-between gap-2 text-[11px] text-muted-foreground">
        <span>Directory sample of {number.format(PLATFORM_CLIENT_TOTAL)} registered clients · snapshot Oct 11, 2026</span>
        <span>Times shown in America/New_York</span>
      </p>

      {adding && (
        <AddClientDialog
          records={records}
          onClose={() => setAdding(false)}
          onCreate={(draft) => {
            const created = addClient(draft);
            setAdding(false);
            showToast(`${created.name} added · invite sent to ${created.email}`);
            router.push(`/owner/clients/${created.slug}`);
          }}
        />
      )}
    </div>
  );
}
