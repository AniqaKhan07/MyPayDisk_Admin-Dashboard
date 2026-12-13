"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, CheckCircle2, LoaderCircle, NotebookPen, PencilLine, SearchX, ShieldAlert, X } from "lucide-react";
import { useCalendarEvents } from "@/components/owner/calendar/use-calendar-state";
import { ClientStatusDialog, EditClientDialog, IntakeRequestDialog, OwnerNoteDialog } from "@/components/owner/clients/ClientDialogs";
import { clientStatusTone, matchesClientRoute, type ClientRecord, type ClientStatus } from "@/components/owner/clients/clients-data";
import {
  OWNER_NAME,
  availableClientActions,
  clientActions,
  useClientStats,
  useClients,
  type ClientAction,
  type ClientStats,
} from "@/components/owner/clients/use-clients";
import { Avatar, PermissionNotice, actionClass, dangerClass, formatDate, formatDateTime, primaryClass } from "@/components/owner/professionals/ui";
import { useProfessionals } from "@/components/owner/professionals/use-professionals";
import { cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";
import { clientTabs } from "@/config/owner-nav";
import { useHydrated } from "@/lib/owner-storage";

type Store = ReturnType<typeof useClients>;

export type ClientDialog = { type: "status"; action: ClientAction } | { type: "edit" } | { type: "note" } | { type: "intake" };

interface ResultState {
  action: ClientAction;
  from: ClientStatus;
  to: ClientStatus;
  reason: string;
  at: string;
}

/* ---------- UI state shared by the header and the tab pages ---------- */

interface ClientUi {
  dialog: ClientDialog | null;
  result: ResultState | null;
  openDialog: (dialog: ClientDialog | null) => void;
  setResult: (result: ResultState | null) => void;
}

const UiContext = createContext<ClientUi | null>(null);

/**
 * Layout-level provider. It never reads the route param, so it never suspends and always renders
 * `{children}`: each tab segment stays in the tree for instant-navigation validation.
 */
export function ClientUiProvider({ children }: { children: ReactNode }) {
  const [dialog, openDialog] = useState<ClientDialog | null>(null);
  const [result, setResult] = useState<ResultState | null>(null);
  const value = useMemo(() => ({ dialog, result, openDialog, setResult }), [dialog, result]);
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

function useUi() {
  const value = useContext(UiContext);
  if (!value) throw new Error("Client detail components must be inside <ClientUiProvider>");
  return value;
}

/* ---------- Selected client (route param + localStorage) ---------- */

interface ClientContextValue extends Store {
  record: ClientRecord;
  stats: ClientStats;
  base: string;
  openDialog: (dialog: ClientDialog) => void;
}

const ClientContext = createContext<ClientContextValue | null>(null);

export function useClient() {
  const value = useContext(ClientContext);
  if (!value) throw new Error("useClient must be used inside <ClientRecordGate>");
  return value;
}

/** Use inside <Suspense>: reads the dynamic route param. */
function useSelectedClient() {
  const params = useParams<{ clientId: string }>();
  const hydrated = useHydrated();
  const store = useClients();
  const { records: professionals } = useProfessionals();
  const { events } = useCalendarEvents();
  const ui = useUi();
  const record = store.records.find((item) => matchesClientRoute(item, params.clientId)) ?? null;
  const stats = useClientStats(record, events, professionals);
  const { openDialog } = ui;

  const value = useMemo<ClientContextValue | null>(
    () => (record && stats ? { ...store, record, stats, base: `/owner/clients/${record.slug}`, openDialog } : null),
    [store, record, stats, openDialog],
  );
  return { hydrated, routeId: params.clientId, value, store, ui };
}

export function ClientRecordGate({ children }: { children: ReactNode }) {
  const { hydrated, value } = useSelectedClient();
  if (!hydrated) return <ClientTabSkeleton />;
  if (!value) return null;
  return <ClientContext.Provider value={value}>{children}</ClientContext.Provider>;
}

export function ClientTabSkeleton() {
  return (
    <div className={`flex h-64 items-center justify-center gap-2 text-sm text-muted-foreground ${cardClassName}`}>
      <LoaderCircle className="size-5 animate-spin" aria-hidden />
      Loading…
    </div>
  );
}

export function ClientHeaderSkeleton() {
  return (
    <div aria-hidden className="space-y-5">
      <div className="h-4 w-40 rounded bg-white/60" />
      <div className="flex items-center gap-4">
        <div className="size-16 rounded-full bg-white/70" />
        <div className="space-y-2">
          <div className="h-6 w-56 rounded bg-white/70" />
          <div className="h-3 w-80 rounded bg-white/60" />
        </div>
      </div>
      <div className="h-[42px] border-b border-border" />
    </div>
  );
}

/** Figma "Client profile header" + permission notice + result + every owner dialog. */
export function ClientDetailHeader() {
  const { hydrated, routeId, value, store, ui } = useSelectedClient();

  if (!hydrated) return <ClientHeaderSkeleton />;

  if (!value) {
    return (
      <div className={`flex flex-col items-center px-6 py-16 text-center ${cardClassName}`}>
        <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          <SearchX className="size-6" aria-hidden />
        </span>
        <h1 className="mt-4 text-lg font-semibold text-foreground">Client not found</h1>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          No client matches “{decodeURIComponent(routeId)}”. The link may be out of date, or the demo data was reset.
        </p>
        <Link href="/owner/clients" className={`mt-5 ${primaryClass}`}>
          <ArrowLeft className="size-4" aria-hidden />
          Back to all clients
        </Link>
      </div>
    );
  }

  const { record, stats } = value;
  const close = () => ui.openDialog(null);
  const dialog = ui.dialog;
  const bookedWith = [...new Set(stats.sessions.map((event) => event.professional))];

  return (
    <ClientContext.Provider value={value}>
      <div className="space-y-6">
        <ClientHeader />
        <PermissionNotice level="Owner access">
          You can see bookings, payments and account history for this client. Intake answers stay with their professionals unless access is
          granted.
        </PermissionNotice>
        {ui.result && <ActionResult result={ui.result} onDismiss={() => ui.setResult(null)} />}
      </div>

      {dialog?.type === "status" && (
        <ClientStatusDialog
          record={record}
          action={dialog.action}
          upcomingBookings={stats.upcoming.length}
          onClose={close}
          onConfirm={(reason) => {
            const to = clientActions[dialog.action].target;
            store.changeStatus(record.id, dialog.action, record.status, reason);
            ui.setResult({ action: dialog.action, from: record.status, to, reason, at: new Date().toISOString() });
            close();
            showToast(`${record.name} · ${record.status} → ${to}`, dialog.action === "reactivate" ? "success" : "info");
          }}
        />
      )}
      {dialog?.type === "edit" && (
        <EditClientDialog
          record={record}
          records={store.records}
          onClose={close}
          onSave={(draft, changed) => {
            store.updateProfile(record.id, draft, changed);
            close();
            showToast(changed.length ? `${record.name}'s profile updated · ${changed.join(", ")}` : "No changes to save", changed.length ? "success" : "info");
          }}
        />
      )}
      {dialog?.type === "note" && (
        <OwnerNoteDialog
          record={record}
          onClose={close}
          onSave={(note) => {
            store.addNote(record.id, note);
            close();
            showToast(`Internal note added to ${record.name}'s timeline`);
          }}
        />
      )}
      {dialog?.type === "intake" && (
        <IntakeRequestDialog
          record={record}
          professionals={bookedWith}
          onClose={close}
          onSend={(professional, reason) => {
            store.requestIntakeAccess(record.id, professional, reason);
            close();
            showToast(`Intake access request sent to ${professional}`);
          }}
        />
      )}
    </ClientContext.Provider>
  );
}

/** Figma "Back breadcrumb" + "Client profile" (64px avatar, name, status, meta) + owner actions + tabs. */
function ClientHeader() {
  const { record, base, openDialog } = useClient();
  const pathname = usePathname();
  const current = pathname.slice(base.length + 1).split("/")[0] || null;
  const [primary, ...secondary] = availableClientActions(record.status);

  return (
    <header className="space-y-5">
      <nav aria-label="Back" className="flex items-center gap-1.5 text-[12px] font-semibold">
        <Link href="/owner/clients" className="inline-flex items-center gap-1.5 text-primary hover:underline">
          <ArrowLeft className="size-3.5" aria-hidden />
          Clients
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-foreground">{record.name}</span>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={record.name} size={64} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
             <h1 className="text-xl leading-[1.45] font-semibold tracking-tight text-foreground sm:text-[24px]">{record.name}</h1>
              <StatusPill tone={clientStatusTone[record.status]}>{record.status}</StatusPill>
              {record.segments.map((segment) => (
                <StatusPill key={segment} tone="primary">
                  {segment}
                </StatusPill>
              ))}
            </div>
            <p className="text-[12px] leading-[1.45] break-words text-[#4b5468]">
              {record.email} · {record.phone}
            </p>
            <p className="text-[11px] leading-[1.45] text-muted-foreground">
              {record.id} · Client since {formatDate(record.joinedAt)} · Last active {formatDateTime(record.lastActiveAt)} ET
            </p>
          </div>
        </div>
<div className="flex flex-col items-start gap-1.5 sm:items-end">
       <div className="flex flex-wrap justify-start gap-2 sm:justify-end">
            <button type="button" onClick={() => openDialog({ type: "note" })} className={actionClass}>
              <NotebookPen className="size-4" aria-hidden />
              Add note
            </button>
            <button type="button" onClick={() => openDialog({ type: "edit" })} className={actionClass}>
              <PencilLine className="size-4" aria-hidden />
              Edit profile
            </button>
            {secondary.map((action) => (
              <button key={action} type="button" onClick={() => openDialog({ type: "status", action })} className={actionClass}>
                {clientActions[action].label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => openDialog({ type: "status", action: primary })}
              className={clientActions[primary].destructive ? dangerClass : primaryClass}
            >
              {clientActions[primary].label}
            </button>
          </div>
          <p className="text-[10px] leading-[1.45] text-muted-foreground">Platform owner · account actions are logged</p>
        </div>
      </div>

      <nav aria-label="Client sections" className="flex gap-6 overflow-x-auto border-b border-border">
        {clientTabs.map((tab) => {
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

function ActionResult({ result, onDismiss }: { result: ResultState; onDismiss: () => void }) {
  const { record, base } = useClient();
  const restrictive = result.to !== "Active";
  const title = result.action === "reactivate" ? "Account reactivated" : result.action === "suspend" ? "Account suspended" : "Account restricted";
  const Icon = restrictive ? ShieldAlert : CheckCircle2;

  return (
    <section aria-live="polite" className={`space-y-4 p-6 ${cardClassName}`}>
      <div className="flex flex-wrap items-start gap-4">
        <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${restrictive ? "bg-danger-soft text-danger" : "bg-primary-soft text-primary"}`}>
          <Icon className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[20px] leading-[1.45] font-semibold text-foreground">{title}</h2>
          <p className="text-[12px] leading-[1.45] text-muted-foreground">
            {record.name} is now {result.to.toLowerCase()}. The client has been notified by email.
          </p>
        </div>
        <StatusPill tone={clientStatusTone[result.to]}>{result.to}</StatusPill>
        <button type="button" onClick={onDismiss} aria-label="Dismiss result" className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <dl className="space-y-2 rounded-xl bg-surface p-4 text-[12px] leading-[1.45]">
        {[
          ["Client", `${record.name} · ${record.id}`],
          ["Status change", `${result.from} → ${result.to}`],
          ["Reason", result.reason],
          ["Recorded", `${formatDateTime(result.at)} ET · by ${OWNER_NAME}`],
        ].map(([label, text]) => (
          <div key={label} className="flex gap-4">
           <dt className="w-[100px] shrink-0 text-muted-foreground sm:w-[140px]">{label}</dt>
            <dd className="font-medium break-words text-foreground">{text}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-2">
        <Link href={`${base}/bookings`} className={actionClass} onClick={onDismiss}>
          Review bookings
        </Link>
        <Link href={`${base}/activity`} className={primaryClass} onClick={onDismiss}>
          View activity timeline
        </Link>
      </div>
    </section>
  );
}
