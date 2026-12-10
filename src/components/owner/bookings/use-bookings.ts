"use client";

import { useCallback, useMemo } from "react";
import {
  BOOKINGS_TODAY,
  bookingStatus,
  bookingStatuses,
  isReadOnly,
  type BookingCancellation,
  type BookingChange,
  type BookingMeta,
  type BookingSlot,
  type BookingStatus,
  type CancellationCategory,
  type ChangeRole,
  formatSlot,
  formatSlotDate,
} from "@/components/owner/bookings/bookings-data";
import { metaFor, nextRecordId, useBookingMeta } from "@/components/owner/bookings/use-booking-meta";
import { seedCalendarEvents, type CalendarEvent, type SessionMode } from "@/components/owner/calendar/calendar-data";
import { eventsOverlap, startOfWeek } from "@/components/owner/calendar/calendar-utils";
import { useCalendarEvents, validateDraft, type EventDraft } from "@/components/owner/calendar/use-calendar-state";
import type { ClientRecord } from "@/components/owner/clients/clients-data";
import { OWNER_NAME, sessionInstant, useClients } from "@/components/owner/clients/use-clients";
import type { OwnerRefund } from "@/components/owner/payments/payments-data";
import { ownerRefundsByBooking, refundedTotal, usePaymentRecords } from "@/components/owner/payments/use-payment-records";
import type { ProfessionalRecord } from "@/components/owner/professionals/professionals-data";
import {
  paymentIdFor,
  paymentRowFor,
  servicePrice,
  useProfessionals,
  type PaymentRow,
} from "@/components/owner/professionals/use-professionals";
import { addDays, isIsoDate, type IsoDate } from "@/lib/date-range";
import { storageKeys, usePersistentState } from "@/lib/owner-storage";

/* ---------- Formatting ---------- */

export { formatSlot, formatSlotDate };
export const durationLabel = (minutes: number) => `${minutes} min`;

/* ---------- Booking view (calendar event + people + payment + change records) ---------- */

export interface ResolvedCancellation extends BookingCancellation {
  /** Minutes between the cancellation and the appointment start. */
  noticeMinutes: number;
  /** False when the calendar shows a cancellation with no Bookings record (older demo data). */
  recorded: boolean;
}

export interface AuditItem {
  at: string;
  icon: "created" | "payment" | "refund" | "reschedule" | "confirmed" | "cancelled" | "mail" | "note" | "edit";
  title: string;
  detail: string;
  actor: string;
}

export interface BookingView {
  id: string;
  event: CalendarEvent;
  status: BookingStatus;
  /** Figma second line under the booking ID: "Upcoming", "Rescheduled once", "Cancelled by client" … */
  stage: string;
  readOnly: boolean;
  professional: ProfessionalRecord | undefined;
  client: ClientRecord | undefined;
  service: string;
  price: number;
  /** The row Professionals/Clients payment tabs show (a refund row once cancelled). */
  payment: PaymentRow;
  /** The original card charge (also for refunded bookings). */
  chargeId: string;
  method: string;
  location: string;
  createdAt: string;
  meta: BookingMeta;
  changes: BookingChange[];
  cancellation: ResolvedCancellation | null;
  /**
   * The cancellation refund (platform policy: cancellations refund in full). If the owner already
   * refunded part of the payment from Payments & Refunds, only the remaining balance is refunded.
   */
  refund: { id: string; amount: number; at: string } | null;
  /** Refunds issued by the owner from Payments & Refunds (oldest first). */
  ownerRefunds: readonly OwnerRefund[];
  audit: AuditItem[];
}

const ordinal = ["", "once", "twice"];
const roleWord = (role: ChangeRole) => role.toLowerCase();

/** When the client booked: six days before the session (never after the snapshot), 10:00 AM ET. */
function bookedAt(event: CalendarEvent, meta: BookingMeta) {
  const created = event.history?.find((item) => item.action.startsWith("Session created"));
  if (created) return created.at;
  // Based on the original slot, so a reschedule doesn't move the booking date.
  const original = meta.changes.reduce((earliest, change) => (change.at < earliest.at ? change : earliest), meta.changes[0])?.from.date ?? event.date;
  const day = addDays(original, -6) < BOOKINGS_TODAY ? addDays(original, -6) : BOOKINGS_TODAY;
  return sessionInstant(day, 10 * 60);
}

function resolveCancellation(event: CalendarEvent, meta: BookingMeta): ResolvedCancellation | null {
  if (event.status !== "Cancelled") return null;
  const startsAt = new Date(sessionInstant(event.date, event.start)).getTime();
  const record: BookingCancellation = meta.cancellation ?? {
    id: "Not recorded",
    at: [...(event.history ?? [])].reverse().find((item) => /cancel/i.test(item.action))?.at ?? sessionInstant(event.date, Math.max(event.start - 120, 0)),
    role: "Owner",
    actor: OWNER_NAME,
    source: "Platform Calendar",
    category: "Other",
    reason: "Cancelled from the Platform Calendar before cancellation details were recorded.",
    refundedAt: sessionInstant(event.date, Math.max(event.start - 60, 0)),
  };
  // Owner actions are stamped with the real clock; notice is measured on the demo clock (see demoNow).
  const noticeFrom = Math.min(new Date(record.at).getTime(), demoNow(new Date(record.at).getTime()));
  return { ...record, noticeMinutes: Math.round((startsAt - noticeFrom) / 60000), recorded: Boolean(meta.cancellation) };
}

function buildAudit(view: Omit<BookingView, "audit">): AuditItem[] {
  const { event, payment, cancellation, refund, meta } = view;
  const clientName = event.client ?? "Client";
  const items: AuditItem[] = [
    { at: view.createdAt, icon: "created", title: `Booked by ${clientName} · Client`, detail: `${view.service} with ${event.professional} · ${durationLabel(event.duration)}`, actor: clientName },
  ];
  if (payment.status === "Failed") {
    items.push({ at: addMinutes(view.createdAt, 1), icon: "payment", title: "Payment failed · Platform", detail: `${view.chargeId} · ${usd(view.price)} declined on ${view.method}`, actor: "Payment processor" });
  } else if (payment.status === "Pending") {
    items.push({ at: addMinutes(view.createdAt, 1), icon: "payment", title: "Payment pending · Platform", detail: `${view.chargeId} · ${usd(view.price)} authorised, captured on confirmation`, actor: "Payment processor" });
  } else {
    items.push({ at: addMinutes(view.createdAt, 1), icon: "payment", title: "Payment captured · Platform", detail: `${clientName} paid ${usd(view.price)} using ${view.method} · ${view.chargeId}`, actor: "Platform" });
  }
  view.changes.forEach((change) => {
    items.push({
      at: change.at,
      icon: "reschedule",
      title: `Rescheduled by ${change.actor} · ${change.role}`,
      detail: `${change.id} · ${formatSlot(change.from)} → ${formatSlot(change.to)}`,
      actor: change.actor,
    });
    items.push({ at: addMinutes(change.at, 0.5), icon: "mail", title: "Confirmation sent", detail: `Appointment update emailed to ${clientName} and ${event.professional}.`, actor: "Platform" });
  });
  (event.history ?? [])
    .filter((item) => item.action.startsWith("Confirmed by owner") || item.action === "Marked confirmed by owner")
    .forEach((item) => items.push({ at: item.at, icon: "confirmed", title: "Booking confirmed · Owner", detail: `${OWNER_NAME} confirmed the pending request.`, actor: OWNER_NAME }));
  meta.edits.forEach((edit) => items.push({ at: edit.at, icon: "edit", title: "Booking details edited · Owner", detail: `${edit.summary} · ${edit.reason}`, actor: edit.actor }));
  if (cancellation) {
    items.push({
      at: cancellation.at,
      icon: "cancelled",
      title: `Cancelled by ${cancellation.actor} · ${cancellation.role}`,
      detail: `${cancellation.category} · ${cancellation.reason}`,
      actor: cancellation.actor,
    });
    items.push({ at: addMinutes(cancellation.at, 0.5), icon: "mail", title: "Cancellation confirmation sent", detail: `${clientName} and ${event.professional} notified.`, actor: "Platform" });
  }
  let refundedSoFar = 0;
  view.ownerRefunds.forEach((item) => {
    refundedSoFar += item.amount;
    items.push({
      at: item.completedAt,
      icon: "refund",
      title: `${refundedSoFar >= view.price ? "Full" : "Partial"} refund completed · Owner`,
      detail: `${usd(item.amount)} returned to ${view.method} · ${item.id} · ${item.category}`,
      actor: item.actor,
    });
  });
  if (refund) {
    const title = refund.amount < view.price ? "Remaining balance refunded · Platform" : "Full refund completed · Platform";
    items.push({ at: refund.at, icon: "refund", title, detail: `${usd(refund.amount)} returned to ${view.method} · ${refund.id}`, actor: "Payment processor" });
  }
  meta.notes.forEach((note) => items.push({ at: note.at, icon: "note", title: "Internal owner note", detail: note.text, actor: note.actor }));
  return items.sort((a, b) => b.at.localeCompare(a.at));
}

/**
 * The demo data is a snapshot of Oct 11, 2026. When the real clock is past that day, measure
 * "notice before appointment" from the snapshot (noon ET) instead, so policies read sensibly.
 */
function demoNow(real: number) {
  const snapshot = Date.parse(sessionInstant(BOOKINGS_TODAY, 12 * 60));
  return real > snapshot + 24 * 60 * 60 * 1000 ? snapshot : real;
}

const addMinutes = (iso: string, minutes: number) => new Date(new Date(iso).getTime() + minutes * 60000).toISOString();
const usd = (amount: number) => amount.toLocaleString("en-US", { style: "currency", currency: "USD" });

export function buildBookingView(
  event: CalendarEvent,
  meta: BookingMeta,
  professionals: readonly ProfessionalRecord[],
  clients: readonly ClientRecord[],
  ownerRefunds: readonly OwnerRefund[] = [],
): BookingView {
  const professional = professionals.find((item) => item.name === event.professional);
  const client = clients.find((item) => item.name === event.client);
  const price = professional ? servicePrice(professional, event.service) : 0;
  const payment = paymentRowFor(event, price, ownerRefunds);
  const balance = Math.round((price - refundedTotal(ownerRefunds)) * 100) / 100;
  const status = bookingStatus(event);
  const cancellation = resolveCancellation(event, meta);
  const changes = [...meta.changes].sort((a, b) => a.at.localeCompare(b.at));
  const stage =
    status === "Cancelled"
      ? `Cancelled by ${roleWord(cancellation?.role ?? "Owner")}`
      : changes.length > 0
        ? `Rescheduled ${ordinal[changes.length] ?? `${changes.length} times`}`
        : status === "Completed"
          ? "Completed"
          : status === "Pending"
            ? "Awaiting confirmation"
            : "Upcoming";
  const base = {
    id: event.id,
    event,
    status,
    stage,
    readOnly: isReadOnly(status),
    professional,
    client,
    service: event.service ?? "Session",
    price,
    payment,
    chargeId: paymentIdFor(event.id),
    method: client?.paymentMethod ?? "Card on file",
    location: event.mode === "In person" ? `${professional?.businessName ?? event.professional} · ${professional?.location ?? "Studio"}` : "Video call · link sent on confirmation",
    createdAt: bookedAt(event, meta),
    meta,
    changes,
    cancellation,
    refund: cancellation && payment.kind === "refund" && balance > 0 ? { id: payment.id, amount: balance, at: cancellation.refundedAt } : null,
    ownerRefunds,
  } satisfies Omit<BookingView, "audit">;
  return { ...base, audit: buildAudit(base) };
}

/* ---------- Validation ---------- */

export type BookingErrors = Partial<Record<"professional" | "client" | "service" | "date" | "start" | "duration" | "reason" | "acknowledge" | "role" | "category" | "note", string>>;

export const MIN_REASON = 10;

export function reasonError(reason: string, what = "reason") {
  const length = reason.trim().length;
  if (length === 0) return `Add a ${what}.`;
  if (length < MIN_REASON) return `Use at least ${MIN_REASON} characters (${length}/${MIN_REASON}).`;
  return undefined;
}

/** Professional overlap (calendar rule), client overlap, 9–5 ET hours, and no past dates. */
export function validateSlot(draft: EventDraft, events: readonly CalendarEvent[], ignoreId?: string): BookingErrors {
  const errors: BookingErrors = { ...validateDraft(draft, events, ignoreId) };
  if (!errors.date && isIsoDate(draft.date) && draft.date < BOOKINGS_TODAY) errors.date = "Pick today (Oct 11, 2026) or a later date.";
  if (!errors.start && Number.isFinite(draft.start) && draft.start % 15 !== 0) errors.start = "Start on a quarter hour (e.g. 10:00, 10:15).";
  if (Object.keys(errors).length === 0 && draft.client) {
    const clash = events.find(
      (event) => event.id !== ignoreId && event.kind === "session" && event.status !== "Cancelled" && event.client === draft.client && eventsOverlap(event, draft),
    );
    if (clash) errors.start = `${draft.client} already has ${clash.id} with ${clash.professional} at that time.`;
  }
  return errors;
}

/* ---------- Store ---------- */

export interface RescheduleInput {
  slot: BookingSlot;
  role: ChangeRole;
  reason: string;
}

export interface CancelInput {
  role: ChangeRole;
  category: CancellationCategory;
  reason: string;
}

export interface EditInput {
  service: string;
  mode: SessionMode;
  reason: string;
}

/** Bookings = calendar sessions + people + payments + change records, with every owner action. */
export function useBookings() {
  const { events, create, update } = useCalendarEvents();
  const { records: professionals } = useProfessionals();
  const { records: clients } = useClients();
  const { meta, patchMeta } = useBookingMeta();
  const { state: paymentRecords } = usePaymentRecords();

  const views = useMemo(() => {
    const refunds = ownerRefundsByBooking(paymentRecords);
    return events
      .filter((event) => event.kind === "session")
      .map((event) => buildBookingView(event, metaFor(meta, event.id), professionals, clients, refunds.get(event.id)));
  }, [events, meta, professionals, clients, paymentRecords]);

  const reschedule = useCallback(
    (view: BookingView, input: RescheduleInput) => {
      const from: BookingSlot = { date: view.event.date, start: view.event.start, duration: view.event.duration };
      const actor = input.role === "Owner" ? OWNER_NAME : input.role === "Client" ? (view.event.client ?? "Client") : view.event.professional;
      const change: BookingChange = {
        id: nextRecordId(meta, "RS"),
        at: new Date().toISOString(),
        role: input.role,
        actor,
        source: input.role === "Owner" ? "Owner portal" : `Owner portal · on ${roleWord(input.role)} request`,
        from,
        to: input.slot,
        reason: input.reason.trim(),
      };
      update(view.id, { ...input.slot, status: view.event.status === "Pending" ? "Pending" : "Rescheduled" }, `Moved to ${formatSlot(input.slot)} (from ${formatSlot(from)})`);
      patchMeta(view.id, (current) => ({ ...current, changes: [...current.changes, change] }));
      return change;
    },
    [meta, patchMeta, update],
  );

  const cancel = useCallback(
    (view: BookingView, input: CancelInput) => {
      const at = new Date().toISOString();
      const actor = input.role === "Owner" ? OWNER_NAME : input.role === "Client" ? (view.event.client ?? "Client") : view.event.professional;
      const record: BookingCancellation = {
        id: nextRecordId(meta, "CAN"),
        at,
        role: input.role,
        actor,
        source: input.role === "Owner" ? "Owner portal" : `Owner portal · on ${roleWord(input.role)} request`,
        category: input.category,
        reason: input.reason.trim(),
        refundedAt: addMinutes(at, 2),
      };
      update(view.id, { status: "Cancelled" }, `Cancelled by owner · ${input.category}`);
      patchMeta(view.id, (current) => ({ ...current, cancellation: record }));
      return record;
    },
    [meta, patchMeta, update],
  );

  const confirm = useCallback((view: BookingView) => update(view.id, { status: "Confirmed" }, "Confirmed by owner"), [update]);

  const edit = useCallback(
    (view: BookingView, input: EditInput, summary: string) => {
      update(view.id, { service: input.service, mode: input.mode }, `Details edited by owner: ${summary}`);
      patchMeta(view.id, (current) => ({ ...current, edits: [...current.edits, { at: new Date().toISOString(), actor: OWNER_NAME, summary, reason: input.reason.trim() }] }));
    },
    [patchMeta, update],
  );

  const addNote = useCallback(
    (view: BookingView, text: string) =>
      patchMeta(view.id, (current) => ({ ...current, notes: [...current.notes, { at: new Date().toISOString(), actor: OWNER_NAME, text: text.trim() }] })),
    [patchMeta],
  );

  const createBooking = useCallback((draft: EventDraft) => create(draft), [create]);

  return { views, events, professionals, clients, meta, reschedule, cancel, confirm, edit, addNote, createBooking };
}

export type BookingsStore = ReturnType<typeof useBookings>;

/* ---------- Directory filters (`mypaydesk:owner:booking-calendar.filters`) ---------- */

export const ALL = "all";

export const dateOptions = {
  all: "All dates",
  today: "Today",
  upcoming: "Upcoming",
  next7: "Next 7 days",
  week: "This week",
  month: "This month",
  past: "Past",
} as const;
export type DateOption = keyof typeof dateOptions;

export const bookingSortOptions = {
  newest: "Appointment date · Newest first",
  oldest: "Appointment date · Oldest first",
  amount: "Amount · Highest first",
  client: "Client · A–Z",
  professional: "Professional · A–Z",
} as const;
export type BookingSortKey = keyof typeof bookingSortOptions;

export interface BookingFilters {
  query: string;
  date: DateOption;
  professional: string;
  client: string;
  status: string;
  sort: BookingSortKey;
}

const SEED_FILTERS: BookingFilters = { query: "", date: "all", professional: ALL, client: ALL, status: ALL, sort: "newest" };

function isFilters(value: unknown): value is BookingFilters {
  if (typeof value !== "object" || value === null) return false;
  const filters = value as BookingFilters;
  return (
    [filters.query, filters.professional, filters.client, filters.status].every((item) => typeof item === "string") &&
    filters.date in dateOptions &&
    filters.sort in bookingSortOptions &&
    (filters.status === ALL || (bookingStatuses as readonly string[]).includes(filters.status))
  );
}

export function useBookingFilters() {
  const [filters, setFilters, reset] = usePersistentState(storageKeys.bookingsFilters, SEED_FILTERS, isFilters);
  const patch = useCallback((next: Partial<BookingFilters>) => setFilters((previous) => ({ ...previous, ...next })), [setFilters]);
  const active =
    filters.query.trim() !== "" || filters.date !== "all" || filters.professional !== ALL || filters.client !== ALL || filters.status !== ALL;
  return { filters, patch, reset, active };
}

function inDateRange(date: IsoDate, option: DateOption) {
  switch (option) {
    case "today":
      return date === BOOKINGS_TODAY;
    case "upcoming":
      return date >= BOOKINGS_TODAY;
    case "next7":
      return date >= BOOKINGS_TODAY && date <= addDays(BOOKINGS_TODAY, 6);
    case "week": {
      const start = startOfWeek(BOOKINGS_TODAY);
      return date >= start && date <= addDays(start, 6);
    }
    case "month":
      return date.slice(0, 7) === BOOKINGS_TODAY.slice(0, 7);
    case "past":
      return date < BOOKINGS_TODAY;
    default:
      return true;
  }
}

export function applyBookingFilters(views: readonly BookingView[], filters: BookingFilters) {
  const needle = filters.query.trim().toLowerCase();
  const list = views.filter((view) => {
    if (filters.status !== ALL && view.status !== filters.status) return false;
    if (filters.professional !== ALL && view.event.professional !== filters.professional) return false;
    if (filters.client !== ALL && view.event.client !== filters.client) return false;
    if (!inDateRange(view.event.date, filters.date)) return false;
    if (!needle) return true;
    return [
      view.id,
      view.event.professional,
      view.event.client,
      view.service,
      view.event.mode,
      view.payment.id,
      view.chargeId,
      view.client?.email,
      view.client?.id,
      view.professional?.id,
      view.cancellation?.id,
      ...view.changes.map((change) => change.id),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });
  const time = (view: BookingView) => `${view.event.date}-${String(view.event.start).padStart(4, "0")}`;
  const sorters: Record<BookingSortKey, (a: BookingView, b: BookingView) => number> = {
    newest: (a, b) => time(b).localeCompare(time(a)),
    oldest: (a, b) => time(a).localeCompare(time(b)),
    amount: (a, b) => b.price - a.price || time(b).localeCompare(time(a)),
    client: (a, b) => (a.event.client ?? "").localeCompare(b.event.client ?? "") || time(b).localeCompare(time(a)),
    professional: (a, b) => a.event.professional.localeCompare(b.event.professional) || time(b).localeCompare(time(a)),
  };
  return [...list].sort(sorters[filters.sort]);
}

/* ---------- Metrics (Dashboard platform totals + changes made in this browser) ---------- */

const seedSessions = seedCalendarEvents.filter((event) => event.kind === "session");
const countUpcoming = (events: readonly CalendarEvent[]) =>
  events.filter((event) => event.kind === "session" && event.status !== "Cancelled" && event.date >= BOOKINGS_TODAY).length;
const countCancelled = (events: readonly CalendarEvent[]) => events.filter((event) => event.kind === "session" && event.status === "Cancelled").length;

export function bookingMetrics(views: readonly BookingView[], events: readonly CalendarEvent[], totals: { total: number; upcoming: number; cancelled: number }) {
  const sessions = events.filter((event) => event.kind === "session");
  return {
    total: totals.total + Math.max(0, sessions.length - seedSessions.length),
    upcoming: totals.upcoming + countUpcoming(events) - countUpcoming(seedCalendarEvents),
    cancelled: totals.cancelled + countCancelled(events) - countCancelled(seedCalendarEvents),
    rescheduledThisMonth: views.reduce((sum, view) => sum + view.changes.filter((change) => change.at.slice(0, 7) === BOOKINGS_TODAY.slice(0, 7) || change.at > BOOKINGS_TODAY).length, 0),
    cancelledThisMonth: views.filter((view) => view.cancellation && (view.cancellation.at.slice(0, 7) === BOOKINGS_TODAY.slice(0, 7) || view.cancellation.at > BOOKINGS_TODAY)).length,
    pending: views.filter((view) => view.status === "Pending").length,
    sample: views.length,
  };
}

export const OPEN_HOURS_LABEL = "9:00 AM – 5:00 PM ET";
