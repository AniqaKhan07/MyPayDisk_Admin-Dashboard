"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  LoaderCircle,
  Lock,
  NotebookPen,
  PencilLine,
  SearchX,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import { AuthorityNotice, BookingStatusBadge } from "@/components/owner/bookings/booking-ui";
import { BookingNoteDialog, CancelBookingDialog, ConfirmBookingDialog, EditBookingDialog, RescheduleDialog } from "@/components/owner/bookings/BookingDialogs";
import { routeMatchesBooking } from "@/components/owner/bookings/bookings-data";
import { formatSlot, useBookings, type BookingView, type BookingsStore } from "@/components/owner/bookings/use-bookings";
import { useCalendarView } from "@/components/owner/calendar/use-calendar-state";
import { OWNER_NAME } from "@/components/owner/clients/use-clients";
import { actionClass, dangerClass, formatDate, formatDateTime, primaryClass } from "@/components/owner/professionals/ui";
import { cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";
import { bookingTabs } from "@/config/owner-nav";
import { formatUsd } from "@/lib/currency";
import { useHydrated } from "@/lib/owner-storage";

export type BookingDialog = "reschedule" | "cancel" | "edit" | "confirm" | "note";

interface ResultState {
  title: string;
  tone: "success" | "danger";
  rows: [string, string][];
  link: { href: string; label: string };
}

/* ---------- UI state shared by the header and the tab pages ---------- */

interface BookingUi {
  dialog: BookingDialog | null;
  result: ResultState | null;
  openDialog: (dialog: BookingDialog | null) => void;
  setResult: (result: ResultState | null) => void;
}

const UiContext = createContext<BookingUi | null>(null);

/**
 * Layout-level provider. It never reads the route param, so it never suspends and always renders
 * `{children}`: each tab segment stays in the tree for instant-navigation validation.
 */
export function BookingUiProvider({ children }: { children: ReactNode }) {
  const [dialog, openDialog] = useState<BookingDialog | null>(null);
  const [result, setResult] = useState<ResultState | null>(null);
  const value = useMemo(() => ({ dialog, result, openDialog, setResult }), [dialog, result]);
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

function useUi() {
  const value = useContext(UiContext);
  if (!value) throw new Error("Booking detail components must be inside <BookingUiProvider>");
  return value;
}

/* ---------- Selected booking (route param + localStorage) ---------- */

interface BookingContextValue {
  store: BookingsStore;
  view: BookingView;
  base: string;
  openDialog: (dialog: BookingDialog) => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function useBooking() {
  const value = useContext(BookingContext);
  if (!value) throw new Error("useBooking must be used inside <BookingRecordGate>");
  return value;
}

/** Use inside <Suspense>: reads the dynamic route param. */
function useSelectedBooking() {
  const params = useParams<{ bookingId: string }>();
  const hydrated = useHydrated();
  const store = useBookings();
  const ui = useUi();
  const view = store.views.find((item) => routeMatchesBooking(item.id, params.bookingId)) ?? null;
  const { openDialog } = ui;
  const value = useMemo<BookingContextValue | null>(
    () => (view ? { store, view, base: `/owner/bookings/${view.id}`, openDialog } : null),
    [store, view, openDialog],
  );
  return { hydrated, routeId: params.bookingId, value, ui };
}

export function BookingRecordGate({ children }: { children: ReactNode }) {
  const { hydrated, value } = useSelectedBooking();
  if (!hydrated) return <BookingTabSkeleton />;
  if (!value) return null;
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function BookingTabSkeleton() {
  return (
    <div className={`flex h-64 items-center justify-center gap-2 text-sm text-muted-foreground ${cardClassName}`}>
      <LoaderCircle className="size-5 animate-spin" aria-hidden />
      Loading…
    </div>
  );
}

export function BookingHeaderSkeleton() {
  return (
    <div aria-hidden className="space-y-5">
      <div className="h-4 w-48 rounded bg-white/60" />
      <div className="flex items-center gap-4">
        <div className="size-16 rounded-full bg-white/70" />
        <div className="space-y-2">
          <div className="h-7 w-64 rounded bg-white/70" />
          <div className="h-3 w-96 rounded bg-white/60" />
        </div>
      </div>
      <div className="h-[42px] border-b border-border" />
      <div className="h-[62px] rounded-xl bg-white/50" />
    </div>
  );
}

/** Figma booking header + authority notice + action result + every owner dialog. */
export function BookingDetailHeader() {
  const { hydrated, routeId, value, ui } = useSelectedBooking();

  if (!hydrated) return <BookingHeaderSkeleton />;

  if (!value) {
    return (
      <div className={`flex flex-col items-center px-6 py-16 text-center ${cardClassName}`}>
        <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          <SearchX className="size-6" aria-hidden />
        </span>
        <h1 className="mt-4 text-lg font-semibold text-foreground">Booking not found</h1>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          No booking matches “{decodeURIComponent(routeId)}”. The link may be out of date, or the demo data was reset.
        </p>
        <Link href="/owner/bookings" className={`mt-5 ${primaryClass}`}>
          <ArrowLeft className="size-4" aria-hidden />
          Back to all bookings
        </Link>
      </div>
    );
  }

  const { store, view } = value;
  const close = () => ui.openDialog(null);
  const dialog = ui.dialog;
  const people = `${view.event.client} and ${view.event.professional}`;

  return (
    <BookingContext.Provider value={value}>
      <div className="space-y-6">
        <BookingHeader />
        {view.status === "Cancelled" ? (
          <AuthorityNotice title="Read-only cancellation record" level="Read-only">
            {view.cancellation?.actor ?? "The booking"} cancelled this booking. Editing, rescheduling and cancellation are disabled; notes can still be added.
          </AuthorityNotice>
        ) : view.status === "Completed" ? (
          <AuthorityNotice title="Read-only booking record" level="Read-only">
            This appointment has already taken place. Editing, rescheduling and cancellation are disabled; notes can still be added.
          </AuthorityNotice>
        ) : (
          <AuthorityNotice title="Owner authority granted" level="Granted" icon={<ShieldCheck className="size-[18px] text-primary" aria-hidden />}>
            You can edit, reschedule and cancel this booking. Each change needs a reason, notifies {people}, and is logged in the audit.
          </AuthorityNotice>
        )}
        {ui.result && <ActionResult result={ui.result} onDismiss={() => ui.setResult(null)} />}
      </div>

      {dialog === "reschedule" && !view.readOnly && (
        <RescheduleDialog
          view={view}
          events={store.events}
          onClose={close}
          onConfirm={(input) => {
            const change = store.reschedule(view, input);
            close();
            ui.setResult({
              title: "Booking rescheduled",
              tone: "success",
              rows: [
                ["Booking", `${view.id} · ${view.service}`],
                ["Previous schedule", formatSlot(change.from)],
                ["Updated schedule", formatSlot(change.to)],
                ["Requested by", `${change.actor} · ${change.role}`],
                ["Reason", change.reason],
                ["Recorded", `${change.id} · ${formatDateTime(change.at)} ET · by ${OWNER_NAME}`],
              ],
              link: { href: `${value.base}/reschedules`, label: "View reschedule history" },
            });
            showToast(`${view.id} moved to ${formatSlot(change.to)} · ${people} notified`);
          }}
        />
      )}
      {dialog === "cancel" && !view.readOnly && (
        <CancelBookingDialog
          view={view}
          onClose={close}
          onConfirm={(input) => {
            const record = store.cancel(view, input);
            const balance = view.price - view.ownerRefunds.reduce((sum, item) => sum + item.amount, 0);
            const refunded = view.payment.status === "Paid" && balance > 0;
            close();
            ui.setResult({
              title: "Booking cancelled",
              tone: "danger",
              rows: [
                ["Booking", `${view.id} · ${formatSlot(view.event)}`],
                ["Cancelled by", `${record.actor} · ${record.role}`],
                ["Reason", `${record.category} · ${record.reason}`],
                ["Refund", refunded ? `${balance < view.price ? "Remaining balance" : "Full refund"} ${formatUsd(balance)} to ${view.method}` : "No refund due"],
                ["Recorded", `${record.id} · ${formatDateTime(record.at)} ET · by ${OWNER_NAME}`],
              ],
              link: { href: `${value.base}/cancellation`, label: "View cancellation details" },
            });
            showToast(`${view.id} cancelled · ${people} notified`, "info");
          }}
        />
      )}
      {dialog === "edit" && !view.readOnly && (
        <EditBookingDialog
          view={view}
          onClose={close}
          onSave={(input, summary) => {
            store.edit(view, input, summary);
            close();
            showToast(`${view.id} updated · ${summary}`);
          }}
        />
      )}
      {dialog === "confirm" && view.status === "Pending" && (
        <ConfirmBookingDialog
          view={view}
          onClose={close}
          onConfirm={() => {
            store.confirm(view);
            close();
            showToast(`${view.id} confirmed · ${people} notified`);
          }}
        />
      )}
      {dialog === "note" && (
        <BookingNoteDialog
          view={view}
          onClose={close}
          onSave={(text) => {
            store.addNote(view, text);
            close();
            showToast(`Internal note added to ${view.id}`);
          }}
        />
      )}
    </BookingContext.Provider>
  );
}

function tabTitle(view: BookingView, tab: string | null) {
  const pair = `${view.event.client} with ${view.event.professional}`;
  switch (tab) {
    case "reschedules":
      return { title: "Reschedule history", subtitle: `${view.id} · ${view.service} · ${pair}` };
    case "cancellation":
      return { title: "Cancellation details", subtitle: `${view.id} · ${view.service} · ${pair}` };
    case "refund":
      return { title: "Refund outcome", subtitle: `${view.refund ? view.refund.id : "No refund"} · Booking ${view.id} · ${pair}` };
    default:
      return { title: `Booking ${view.id}`, subtitle: `${view.service} · ${pair} · Created ${formatDate(view.createdAt)}` };
  }
}

/** Figma "Back breadcrumb" + booking heading + owner actions + tabs. */
function BookingHeader() {
  const { view, base, openDialog } = useBooking();
  const pathname = usePathname();
  const router = useRouter();
  const { patch: patchCalendar } = useCalendarView();
  const current = pathname.slice(base.length + 1).split("/")[0] || null;
  const tab = bookingTabs.find((item) => item.segment === current && item.segment !== null);
  const { title, subtitle } = tabTitle(view, current);
  const locked = view.readOnly;

  const openInCalendar = () => {
    patchCalendar({ view: "Week", anchor: view.event.date, selectedId: view.id });
    router.push("/owner/calendar");
  };

  return (
    <header className="space-y-5">
      <nav aria-label="Back" className="flex flex-wrap items-center gap-1.5 text-[12px] font-semibold">
        <Link href="/owner/bookings" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-3.5" aria-hidden />
          All bookings
        </Link>
        <span className="text-muted-foreground">/</span>
        {tab ? (
          <>
            <Link href={base} className="text-primary hover:underline">
              {view.id}
            </Link>
            <span className="text-muted-foreground">/</span>
            <span className="text-foreground">{tab.label}</span>
          </>
        ) : (
          <span className="text-primary">{view.id}</span>
        )}
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="flex min-w-0 items-center gap-4">
          <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary ring-2 ring-white">
            <CalendarCheck className="size-7" aria-hidden />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[22px] leading-[1.3] sm:text-[28px] font-semibold tracking-tight text-primary-strong">{title}</h1>
              {current === "refund" && view.refund ? <StatusPill tone="neutral">Refunded</StatusPill> : <BookingStatusBadge status={view.status} />}
            </div>
            <p className="mt-1 text-[13px] leading-[1.45] text-[#4b5468]">{subtitle}</p>
          </div>
        </div>

       <div className="flex flex-col items-start gap-1.5 sm:items-end">
         <div className="flex flex-wrap justify-start gap-2 sm:justify-end">
            <button type="button" onClick={openInCalendar} className={actionClass}>
              <CalendarDays className="size-4" aria-hidden />
              View in calendar
            </button>
            <button type="button" onClick={() => openDialog("note")} className={actionClass}>
              <NotebookPen className="size-4" aria-hidden />
              Add note
            </button>
            <button type="button" onClick={() => openDialog("edit")} disabled={locked} className={actionClass} title={locked ? "Read-only booking" : undefined}>
              {locked ? <Lock className="size-4" aria-hidden /> : <PencilLine className="size-4" aria-hidden />}
              Edit booking
            </button>
            <button type="button" onClick={() => openDialog("reschedule")} disabled={locked} className={actionClass} title={locked ? "Read-only booking" : undefined}>
              {locked ? <Lock className="size-4" aria-hidden /> : <CalendarClock className="size-4" aria-hidden />}
              Reschedule
            </button>
            {view.status === "Pending" && (
              <button type="button" onClick={() => openDialog("confirm")} className={primaryClass}>
                <CheckCircle2 className="size-4" aria-hidden />
                Confirm booking
              </button>
            )}
            <button type="button" onClick={() => openDialog("cancel")} disabled={locked} className={locked ? actionClass : dangerClass} title={locked ? "Read-only booking" : undefined}>
              {locked ? <Lock className="size-4" aria-hidden /> : <XCircle className="size-4" aria-hidden />}
              Cancel booking
            </button>
          </div>
          <p className="text-[10px] leading-[1.45] text-muted-foreground">Platform owner · booking changes are logged and both parties notified</p>
        </div>
      </div>

      <nav aria-label="Booking sections" className="flex gap-6 overflow-x-auto border-b border-border">
        {bookingTabs.map((item) => {
          const active = item.segment === current;
          return (
            <Link
              key={item.label}
              href={item.segment ? `${base}/${item.segment}` : base}
              aria-current={active ? "page" : undefined}
              className={`-mb-px border-b-2 py-3 text-[13px] leading-[1.45] font-semibold whitespace-nowrap transition ${
                active ? "border-primary text-primary-strong" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

function ActionResult({ result, onDismiss }: { result: ResultState; onDismiss: () => void }) {
  const Icon = result.tone === "danger" ? XCircle : CheckCircle2;
  return (
    <section aria-live="polite" className={`space-y-4 p-6 ${cardClassName}`}>
      <div className="flex items-start gap-4">
        <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${result.tone === "danger" ? "bg-danger-soft text-danger" : "bg-primary-soft text-primary"}`}>
          <Icon className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[20px] leading-[1.45] font-semibold text-foreground">{result.title}</h2>
          <p className="text-[12px] leading-[1.45] text-muted-foreground">The client and professional have been notified by email.</p>
        </div>
        <button type="button" onClick={onDismiss} aria-label="Dismiss result" className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <dl className="space-y-2 rounded-xl bg-surface p-4 text-[12px] leading-[1.45]">
        {result.rows.map(([label, text]) => (
          <div key={label} className="flex gap-4">
        <dt className="w-[100px] shrink-0 text-muted-foreground sm:w-[140px]">{label}</dt>
            <dd className="font-medium break-words text-foreground">{text}</dd>
          </div>
        ))}
      </dl>
      <Link href={result.link.href} onClick={onDismiss} className={primaryClass}>
        {result.link.label}
      </Link>
    </section>
  );
}
