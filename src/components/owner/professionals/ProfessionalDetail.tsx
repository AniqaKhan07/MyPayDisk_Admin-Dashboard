"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, CheckCircle2, LoaderCircle, PencilLine, SearchX, ShieldAlert, X } from "lucide-react";
import { useCalendarEvents } from "@/components/owner/calendar/use-calendar-state";
import type { CalendarEvent } from "@/components/owner/calendar/calendar-data";
import {
  AccountActionDialog,
  accountActions,
  availableActions,
  type AccountChange,
  type AccountDialogMode,
} from "@/components/owner/professionals/AccountActionDialog";
import { EditProfileDialog } from "@/components/owner/professionals/ProfessionalFormDialogs";
import { matchesRouteId, statusTone, type ProfessionalRecord } from "@/components/owner/professionals/professionals-data";
import { Avatar, PermissionNotice, actionClass, dangerClass, formatDate, formatDateTime, primaryClass } from "@/components/owner/professionals/ui";
import { useProfessionals, useProfessionalStats } from "@/components/owner/professionals/use-professionals";
import { cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";
import { professionalTabs } from "@/config/owner-nav";
import { useHydrated } from "@/lib/owner-storage";

type Store = ReturnType<typeof useProfessionals>;
type Stats = NonNullable<ReturnType<typeof useProfessionalStats>>;

interface ResultState extends AccountChange {
  at: string;
}

/* ---------- UI state shared by the header and the tab pages ---------- */

interface ProfessionalUi {
  dialog: AccountDialogMode | null;
  editing: boolean;
  result: ResultState | null;
  openAccountDialog: (mode: AccountDialogMode | null) => void;
  setEditing: (editing: boolean) => void;
  setResult: (result: ResultState | null) => void;
}

const UiContext = createContext<ProfessionalUi | null>(null);

/**
 * Layout-level provider. It does not read the route param, so it never suspends and always
 * renders `{children}` — the tab segment stays in the render tree for instant-navigation
 * validation (docs: messages/instant-unrendered-segment).
 */
export function ProfessionalUiProvider({ children }: { children: ReactNode }) {
  const [dialog, openAccountDialog] = useState<AccountDialogMode | null>(null);
  const [editing, setEditing] = useState(false);
  const [result, setResult] = useState<ResultState | null>(null);
  const value = useMemo(() => ({ dialog, editing, result, openAccountDialog, setEditing, setResult }), [dialog, editing, result]);
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

function useUi() {
  const value = useContext(UiContext);
  if (!value) throw new Error("Professional detail components must be inside <ProfessionalUiProvider>");
  return value;
}

/* ---------- Selected professional (resolved from the route param) ---------- */

interface ProfessionalContextValue extends Store {
  record: ProfessionalRecord;
  stats: Stats;
  events: CalendarEvent[];
  base: string;
  openAccountDialog: (mode: AccountDialogMode) => void;
  openEdit: () => void;
}

const ProfessionalContext = createContext<ProfessionalContextValue | null>(null);

/** Tab pages read the selected professional from here (provided by <ProfessionalRecordGate>). */
export function useProfessional() {
  const value = useContext(ProfessionalContext);
  if (!value) throw new Error("useProfessional must be used inside <ProfessionalRecordGate>");
  return value;
}

/** Route param + localStorage records → the selected professional. Use inside <Suspense>. */
function useSelectedProfessional() {
  const params = useParams<{ professionalId: string }>();
  const hydrated = useHydrated();
  const store = useProfessionals();
  const { events } = useCalendarEvents();
  const ui = useUi();
  const record = store.records.find((item) => matchesRouteId(item, params.professionalId)) ?? null;
  const stats = useProfessionalStats(record, events);
  const { openAccountDialog, setEditing } = ui;

  const value = useMemo<ProfessionalContextValue | null>(
    () =>
      record && stats
        ? {
            ...store,
            record,
            stats,
            events,
            base: `/owner/professionals/${record.slug}`,
            openAccountDialog,
            openEdit: () => setEditing(true),
          }
        : null,
    [store, record, stats, events, openAccountDialog, setEditing],
  );

  return { hydrated, routeId: params.professionalId, value, store, ui };
}

/** Wraps each tab page's content. The header shows the loading / not-found states. */
export function ProfessionalRecordGate({ children }: { children: ReactNode }) {
  const { hydrated, value } = useSelectedProfessional();
  if (!hydrated) return <TabSkeleton />;
  if (!value) return null;
  return <ProfessionalContext.Provider value={value}>{children}</ProfessionalContext.Provider>;
}

export function TabSkeleton() {
  return (
    <div className={`flex h-64 items-center justify-center gap-2 text-sm text-muted-foreground ${cardClassName}`}>
      <LoaderCircle className="size-5 animate-spin" aria-hidden />
      Loading…
    </div>
  );
}

export function HeaderSkeleton() {
  return (
    <div aria-hidden className="space-y-5">
      <div className="h-4 w-32 rounded bg-white/60" />
      <div className="flex items-center gap-4">
        <div className="size-[62px] rounded-full bg-white/70" />
        <div className="space-y-2">
          <div className="h-6 w-56 rounded bg-white/70" />
          <div className="h-3 w-72 rounded bg-white/60" />
        </div>
      </div>
      <div className="h-[42px] border-b border-border" />
    </div>
  );
}

/** Figma "Professional header" + permission notice + action result + account dialogs. */
export function ProfessionalDetailHeader() {
  const { hydrated, routeId, value, store, ui } = useSelectedProfessional();

  if (!hydrated) return <HeaderSkeleton />;

  if (!value) {
    return (
      <div className={`flex flex-col items-center px-6 py-16 text-center ${cardClassName}`}>
        <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          <SearchX className="size-6" aria-hidden />
        </span>
        <h1 className="mt-4 text-lg font-semibold text-foreground">Professional not found</h1>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          No professional matches “{decodeURIComponent(routeId)}”. It may have been removed, or the demo data was reset.
        </p>
        <Link href="/owner/professionals" className={`mt-5 ${primaryClass}`}>
          <ArrowLeft className="size-4" aria-hidden />
          Back to all professionals
        </Link>
      </div>
    );
  }

  const { record } = value;
  const confirmChange = (change: AccountChange) => {
    if (change.action === "verify") store.verify(record.id, change.reason);
    else store.changeStatus(record.id, change.to, change.reason);
    ui.openAccountDialog(null);
    ui.setResult({ ...change, at: new Date().toISOString() });
    showToast(`${record.name} · ${change.from} → ${change.to}`);
  };

  return (
    <ProfessionalContext.Provider value={value}>
      <div className="space-y-6">
        <ProfessionalHeader />
        <PermissionNotice>
          Owner access: you can view every booking, payment and integration for this professional and change account status. Changes are
          logged in Activity History.
        </PermissionNotice>
        {ui.result && <ActionResult result={ui.result} onDismiss={() => ui.setResult(null)} />}
      </div>

      {ui.dialog && (
        <AccountActionDialog
          record={record}
          mode={ui.dialog}
          upcomingBookings={value.stats.upcoming.length}
          onClose={() => ui.openAccountDialog(null)}
          onConfirm={confirmChange}
        />
      )}
      {ui.editing && (
        <EditProfileDialog
          record={record}
          records={store.records}
          onClose={() => ui.setEditing(false)}
          onSave={(draft) => {
            store.updateProfile(record.id, draft);
            ui.setEditing(false);
            showToast(`${record.name}'s profile, services and rates were updated`);
          }}
        />
      )}
    </ProfessionalContext.Provider>
  );
}

/** Figma "Professional header" (217px): back link, profile summary, account actions, detail tabs. */
function ProfessionalHeader() {
  const { record, base, openAccountDialog, openEdit } = useProfessional();
  const pathname = usePathname();
  const current = pathname.slice(base.length + 1).split("/")[0] || null;
  const [primary, ...secondary] = availableActions(record.status);
  const primaryAction = accountActions[primary];

  return (
    <header className="space-y-5">
      <Link href="/owner/professionals" className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary hover:underline">
        <ArrowLeft className="size-3.5" aria-hidden />
        All professionals
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={record.name} size={62} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl leading-[1.45] font-semibold tracking-tight text-foreground sm:text-[24px]">{record.name}</h1>
              <StatusPill tone={statusTone[record.status]}>{record.status}</StatusPill>
              <StatusPill tone="primary">{record.plan} plan</StatusPill>
            </div>
           <p className="text-[12px] leading-[1.45] break-words text-[#4b5468]">
              {record.email} · {record.specialty}
            </p>
            <p className="text-[11px] leading-[1.45] text-muted-foreground">
              {record.id} · Joined {formatDate(record.joinedAt)} · Last active {formatDateTime(record.lastActiveAt)} ET
            </p>
          </div>
        </div>

      <div className="flex flex-col items-start gap-1.5 sm:items-end">
        <div className="flex flex-wrap justify-start gap-2 sm:justify-end">
            <button type="button" onClick={openEdit} className={actionClass}>
              <PencilLine className="size-4" aria-hidden />
              Edit profile
            </button>
            {secondary.length > 0 && (
              <button type="button" onClick={() => openAccountDialog({ type: "status" })} className={actionClass}>
                Change status
              </button>
            )}
            <button
              type="button"
              onClick={() => openAccountDialog({ type: "action", action: primary })}
              className={primaryAction.destructive ? dangerClass : primaryClass}
            >
              {primaryAction.label}
            </button>
          </div>
          <p className="text-[10px] leading-[1.45] text-muted-foreground">Platform owner · full account access</p>
        </div>
      </div>

      <nav aria-label="Professional sections" className="flex gap-6 overflow-x-auto border-b border-border">
        {professionalTabs.map((tab) => {
          const active = tab.segment === current;
          return (
            <Link
              key={tab.label}
              href={tab.segment ? `${base}/${tab.segment}` : base}
              aria-current={active ? "page" : undefined}
              className={`-mb-px border-b-2 py-3 text-[13px] leading-[1.45] font-semibold whitespace-nowrap transition ${
                active ? "border-primary text-primary-strong" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

/** Figma "Professional Action Result State" (57:4144), shown as a success result after a change. */
function ActionResult({ result, onDismiss }: { result: ResultState; onDismiss: () => void }) {
  const { record, base } = useProfessional();
  const restrictive = result.to === "Suspended" || result.to === "Inactive";
  const title =
    result.action === "verify"
      ? "Professional approved"
      : result.to === "Suspended"
        ? "Account suspended"
        : result.to === "Inactive"
          ? "Account deactivated"
          : result.to === "Active"
            ? "Account reactivated"
            : "Status updated";
  const Icon = restrictive ? ShieldAlert : CheckCircle2;

  return (
    <section aria-live="polite" className={`space-y-5 p-5 sm:p-8 ${cardClassName}`}>
      <div className="flex flex-wrap items-start gap-4">
        <span className={`flex size-15.5 shrink-0 items-center justify-center rounded-2xl ${restrictive ? "bg-danger-soft text-danger" : "bg-primary-soft text-primary"}`}>
          <Icon className="size-7" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[24px] leading-[1.45] font-semibold text-foreground">{title}</h2>
          <p className="text-[12px] leading-[1.45] text-muted-foreground">
            {record.name} is now {result.to.toLowerCase()}. The professional has been notified by email.
          </p>
        </div>
        <StatusPill tone={statusTone[result.to]}>{result.to}</StatusPill>
        <button type="button" onClick={onDismiss} aria-label="Dismiss result" className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
          <X className="size-4" aria-hidden />
        </button>
      </div>

      <dl className="space-y-2 rounded-xl bg-surface p-4 text-[12px] leading-[1.45]">
        {[
          ["Professional", `${record.name} · ${record.id}`],
          ["Status change", `${result.from} → ${result.to}`],
          ["Reason", result.reason || "No note added"],
          ["Recorded", `${formatDateTime(result.at)} ET · by Alex Morgan`],
        ].map(([label, text]) => (
          <div key={label} className="flex gap-4">
         <dt className="w-[110px] shrink-0 text-muted-foreground sm:w-[180px]">{label}</dt>
            <dd className="font-medium text-foreground">{text}</dd>
          </div>
        ))}
      </dl>

      <div>
        <p className="text-[15px] font-semibold text-foreground">Nothing else on the account changed</p>
        <p className="text-[12px] leading-[1.45] text-muted-foreground">
          Booking history, payments, the {record.plan} subscription and connected integrations are unchanged.
        </p>
      </div>
      <div className="rounded-xl border border-border p-4">
        <p className="text-[12px] font-semibold text-foreground">Next steps</p>
        <p className="mt-0.5 text-[11px] leading-[1.45] text-muted-foreground">
          {restrictive
            ? "Review upcoming bookings on the Platform Calendar and contact affected clients if sessions should be moved or cancelled."
            : "The booking page is live. Check that services, rates and calendar sync are set up so clients can book."}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href="/owner/professionals" className={actionClass}>
          Back to directory
        </Link>
        <Link href={restrictive ? "/owner/calendar" : `${base}/activity`} className={primaryClass} onClick={onDismiss}>
          {restrictive ? "Review platform calendar" : "View activity history"}
        </Link>
      </div>
    </section>
  );
}
