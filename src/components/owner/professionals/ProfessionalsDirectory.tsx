"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { BadgeCheck, Ban, BriefcaseBusiness, ChevronRight, Clock3, LoaderCircle, RotateCcw, UserPlus } from "lucide-react";
import { useCalendarEvents } from "@/components/owner/calendar/use-calendar-state";
import { AccountActionDialog, accountActions, type AccountAction } from "@/components/owner/professionals/AccountActionDialog";
import { InviteProfessionalDialog } from "@/components/owner/professionals/ProfessionalFormDialogs";
import {
  planNames,
  professionalStatuses,
  specialties,
  statusTone,
  type ProfessionalRecord,
} from "@/components/owner/professionals/professionals-data";
import {
  Avatar,
  EmptyRows,
  FilterSelect,
  MetricTile,
  Pagination,
  PermissionNotice,
  SearchInput,
  formatDate,
  primaryClass,
} from "@/components/owner/professionals/ui";
import {
  ALL,
  applyDirectoryFilters,
  bookingTotal,
  sortOptions,
  useDirectoryFilters,
  useProfessionals,
  type SortKey,
} from "@/components/owner/professionals/use-professionals";
import { Panel } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";
import { useHydrated } from "@/lib/owner-storage";

const PAGE_SIZE = 8;
const number = new Intl.NumberFormat("en-US");

/** Owner "Professionals List" (Figma 57:6808). */
export function ProfessionalsDirectory() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { records, invite, verify } = useProfessionals();
  const { events } = useCalendarEvents();
  const { filters, patch, reset, active } = useDirectoryFilters();
  const [page, setPage] = useState(1);
  const [inviting, setInviting] = useState(false);
  const [quickAction, setQuickAction] = useState<{ record: ProfessionalRecord; action: AccountAction } | null>(null);

  const bookingCount = useMemo(() => {
    const counts = new Map(records.map((record) => [record.id, bookingTotal(record, events)]));
    return (record: ProfessionalRecord) => counts.get(record.id) ?? 0;
  }, [records, events]);

  const filtered = useMemo(() => applyDirectoryFilters(records, filters, bookingCount), [records, filters, bookingCount]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const count = (status: ProfessionalRecord["status"]) => records.filter((record) => record.status === status).length;
  const restricted = count("Suspended") + count("Inactive");

  const update = (next: Parameters<typeof patch>[0]) => {
    patch(next);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Figma "Page heading" */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.45] font-semibold tracking-tight text-foreground">Professionals</h1>
          <p className="mt-1 text-xs leading-[1.45] text-muted-foreground">
            Review every professional on MyPayDesk, verify new sign-ups and manage account access, services and plans.
          </p>
        </div>
        <button type="button" onClick={() => setInviting(true)} className={primaryClass}>
          <UserPlus className="size-4" aria-hidden />
          Invite professional
        </button>
      </div>

      {/* Figma "Directory context" */}
      <div className="flex flex-wrap items-center gap-3">
        <StatusPill tone="primary">Platform-wide</StatusPill>
        <span className="text-xs leading-[1.45] text-[#4b5468]">
          All registered professionals · snapshot Oct 11, 2026 · America/New_York
        </span>
      </div>

      {/* Figma "Summary metrics" */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Total professionals"
          value={hydrated ? number.format(records.length) : "—"}
          context={`${number.format(records.filter((record) => record.joinedAt >= "2026-10-01").length)} joined this month`}
          icon={<BriefcaseBusiness className="size-4" aria-hidden />}
        />
        <MetricTile label="Active" value={hydrated ? count("Active") : "—"} context="Verified and accepting bookings" icon={<BadgeCheck className="size-4" aria-hidden />} />
        <MetricTile
          label="Pending verification"
          value={hydrated ? count("Pending verification") : "—"}
          context="Awaiting document review by an owner"
          icon={<Clock3 className="size-4" aria-hidden />}
        />
        <MetricTile
          label="Suspended / inactive"
          value={hydrated ? restricted : "—"}
          context={`${count("Suspended")} suspended · ${count("Inactive")} inactive`}
          icon={<Ban className="size-4" aria-hidden />}
        />
      </div>

      <PermissionNotice>
        As platform owner you can verify, suspend, reactivate and edit professional accounts. Every change is logged in the professional&apos;s
        Activity History.
      </PermissionNotice>

      {/* Figma "Search and filters" */}
      <div className="flex flex-wrap items-center gap-2.5">
        <SearchInput label="Search professionals" value={filters.query} onChange={(query) => update({ query })} placeholder="Search by name, email, ID or service" />
        <FilterSelect
          label="Status"
          value={filters.status}
          highlight={filters.status !== ALL}
          onChange={(status) => update({ status })}
          options={[{ value: ALL, label: "All statuses" }, ...professionalStatuses.map((status) => ({ value: status, label: status }))]}
        />
        <FilterSelect
          label="Specialty"
          value={filters.specialty}
          highlight={filters.specialty !== ALL}
          onChange={(specialty) => update({ specialty })}
          options={[{ value: ALL, label: "All specialties" }, ...specialties.map((specialty) => ({ value: specialty, label: specialty }))]}
        />
        <FilterSelect
          label="Plan"
          value={filters.plan}
          highlight={filters.plan !== ALL}
          onChange={(plan) => update({ plan })}
          options={[{ value: ALL, label: "All plans" }, ...planNames.map((plan) => ({ value: plan, label: plan }))]}
        />
        <FilterSelect
          label="Sort"
          value={filters.sort}
          onChange={(sort) => update({ sort: sort as SortKey })}
          options={Object.entries(sortOptions).map(([value, label]) => ({ value, label: `Sort: ${label}` }))}
        />
        {active && (
          <button
            type="button"
            onClick={() => {
              reset();
              setPage(1);
            }}
            className="inline-flex h-[38px] items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-semibold text-primary hover:bg-primary-soft"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            Reset filters
          </button>
        )}
      </div>

      {/* Figma "All professionals" panel */}
      <Panel title="All professionals" aside={{ label: hydrated ? `${filtered.length} of ${records.length} professionals${active ? " · filtered" : ""}` : "Loading…" }}>
        {!hydrated ? (
          <div className="flex h-[420px] items-center justify-center gap-2 text-sm text-muted-foreground">
            <LoaderCircle className="size-5 animate-spin" aria-hidden />
            Loading professionals…
          </div>
        ) : rows.length === 0 ? (
          <EmptyRows
            title="No professionals match these filters"
            description="Try a different name, email or ID, or clear the status, specialty and plan filters."
            action={
              <button type="button" onClick={reset} className={primaryClass}>
                <RotateCcw className="size-4" aria-hidden />
                Reset filters
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left">
              <thead>
                <tr className="h-[38px] border-b border-border/80 bg-surface/60 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                  <th className="w-[285px] pl-5 font-semibold">Professional</th>
                  <th className="w-[161px] font-semibold">Status</th>
                  <th className="font-semibold">Plan</th>
                  <th className="font-semibold">Joined</th>
                  <th className="font-semibold">Bookings</th>
                  <th className="w-[239px] font-semibold">Specialty &amp; services</th>
                  <th className="pr-5 text-right font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((record) => {
                  const href = `/owner/professionals/${record.slug}`;
                  return (
                    <tr
                      key={record.id}
                      onClick={(event) => {
                        if ((event.target as HTMLElement).closest("a,button")) return;
                        router.push(href);
                      }}
                      className="h-16 cursor-pointer border-b border-border/60 transition last:border-0 hover:bg-primary-soft/30"
                    >
                      <td className="pl-5">
                        <div className="flex items-center gap-3">
                          <Avatar name={record.name} />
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
                        <StatusPill tone={statusTone[record.status]}>{record.status}</StatusPill>
                      </td>
                      <td className="text-[13px] font-medium text-foreground">{record.plan}</td>
                      <td className="text-[12px] text-[#4b5468]">{formatDate(record.joinedAt)}</td>
                      <td className="text-[13px] font-medium text-foreground tabular-nums">{number.format(bookingCount(record))}</td>
                      <td className="max-w-[239px] pr-4">
                        <p className="truncate text-[12px] text-foreground">{record.specialty}</p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {record.services.length ? record.services.map((service) => service.name).join(", ") : "No services yet"}
                        </p>
                      </td>
                      <td className="pr-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {record.status === "Pending verification" && (
                            <button
                              type="button"
                              onClick={() => setQuickAction({ record, action: "verify" })}
                              className="rounded-md bg-primary-soft px-2.5 py-1.5 text-[11px] font-semibold text-primary-strong hover:bg-primary hover:text-white"
                            >
                              Review
                            </button>
                          )}
                          <Link
                            href={href}
                            aria-label={`View ${record.name}`}
                            className="inline-flex items-center gap-0.5 rounded-md px-2 py-1.5 text-[11px] font-semibold text-primary hover:bg-primary-soft"
                          >
                            View
                            <ChevronRight className="size-3.5" aria-hidden />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {hydrated && filtered.length > 0 && (
          <Pagination page={currentPage} pageSize={PAGE_SIZE} total={filtered.length} noun="professionals" onPage={setPage} />
        )}
      </Panel>

      {inviting && (
        <InviteProfessionalDialog
          records={records}
          onClose={() => setInviting(false)}
          onInvite={(draft) => {
            const created = invite(draft);
            setInviting(false);
            showToast(`Invite sent to ${created.email} · ${created.name} is pending verification`);
            router.push(`/owner/professionals/${created.slug}`);
          }}
        />
      )}

      {quickAction && (
        <AccountActionDialog
          record={quickAction.record}
          mode={{ type: "action", action: quickAction.action }}
          upcomingBookings={0}
          onClose={() => setQuickAction(null)}
          onConfirm={(change) => {
            verify(quickAction.record.id, change.reason);
            showToast(`${quickAction.record.name} approved · ${accountActions.verify.target}`);
            setQuickAction(null);
          }}
        />
      )}
    </div>
  );
}

