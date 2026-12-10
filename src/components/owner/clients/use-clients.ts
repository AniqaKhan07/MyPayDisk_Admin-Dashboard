"use client";

import { useCallback, useMemo } from "react";
import { formatSlot, type BookingMetaMap } from "@/components/owner/bookings/bookings-data";
import { metaFor, useBookingMeta } from "@/components/owner/bookings/use-booking-meta";
import type { CalendarEvent } from "@/components/owner/calendar/calendar-data";
import { formatLongDate, formatTimeRange } from "@/components/owner/calendar/calendar-utils";
import {
  CLIENTS_TODAY,
  clientSegments,
  clientStatuses,
  seedClients,
  type ClientActivity,
  type ClientRecord,
  type ClientSegment,
  type ClientStatus,
} from "@/components/owner/clients/clients-data";
import type { OwnerRefund } from "@/components/owner/payments/payments-data";
import { ownerRefundsByBooking, usePaymentRecords } from "@/components/owner/payments/use-payment-records";
import type { ProfessionalRecord } from "@/components/owner/professionals/professionals-data";
import { paymentRowFor, servicePrice, type PaymentRow } from "@/components/owner/professionals/use-professionals";
import { addDays, isIsoDate, type IsoDate } from "@/lib/date-range";
import { EMAIL_PATTERN } from "@/lib/owner-accounts";
import { storageKeys, usePersistentState } from "@/lib/owner-storage";
import { toSlug } from "@/lib/slug";

/* ---------- Records (`mypaydesk:owner:clients.records`) ---------- */

const isString = (value: unknown): value is string => typeof value === "string";
const activityKinds = ["account", "note", "payment", "intake"];
const activityResults = ["Completed", "Updated", "Flagged", "Note"];

function isActivity(value: unknown): value is ClientActivity {
  if (typeof value !== "object" || value === null) return false;
  const item = value as ClientActivity;
  return (
    [item.at, item.title, item.detail, item.actor].every(isString) && activityKinds.includes(item.kind) && activityResults.includes(item.result)
  );
}

function isClient(value: unknown): value is ClientRecord {
  if (typeof value !== "object" || value === null) return false;
  const record = value as ClientRecord;
  return (
    [record.id, record.slug, record.name, record.email, record.phone, record.location, record.timezone, record.lastActiveAt, record.paymentMethod].every(
      isString,
    ) &&
    (clientStatuses as readonly string[]).includes(record.status) &&
    Array.isArray(record.segments) &&
    record.segments.every((segment) => (clientSegments as readonly string[]).includes(segment)) &&
    isIsoDate(record.joinedAt) &&
    Number.isFinite(record.pastBookings) &&
    Number.isFinite(record.pastSpend) &&
    typeof record.intakeRequest === "object" &&
    record.intakeRequest !== null &&
    (record.intakeRequest.status === "none" || record.intakeRequest.status === "requested") &&
    Array.isArray(record.activity) &&
    record.activity.every(isActivity)
  );
}

function isClientList(value: unknown): value is ClientRecord[] {
  return Array.isArray(value) && value.every(isClient);
}

export const OWNER_NAME = "Alex Morgan";

function entry(kind: ClientActivity["kind"], title: string, detail: string, result: ClientActivity["result"] = "Updated"): ClientActivity {
  return { at: new Date().toISOString(), kind, title, detail, actor: OWNER_NAME, result };
}

export type FieldErrors = Record<string, string>;

export interface ClientDraft {
  name: string;
  email: string;
  phone: string;
  location: string;
  segment: ClientSegment | "";
}

export interface ClientProfileDraft {
  email: string;
  phone: string;
  location: string;
  timezone: string;
  segments: ClientSegment[];
}

const PHONE_PATTERN = /^\+?[\d\s().-]{7,20}$/;

function emailError(raw: string, records: readonly ClientRecord[], selfId?: string) {
  const email = raw.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) return "Enter a valid email address.";
  const owner = records.find((record) => record.id !== selfId && record.email.toLowerCase() === email);
  return owner ? `This email already belongs to ${owner.name} (${owner.id}).` : undefined;
}

export function validateClient(draft: ClientDraft, records: readonly ClientRecord[]): FieldErrors {
  const errors: FieldErrors = {};
  const name = draft.name.trim().replace(/\s+/g, " ");
  if (name.length < 2 || !/[a-z]/i.test(name)) errors.name = "Enter the client's full name.";
  else if (records.some((record) => record.slug === toSlug(name))) errors.name = "A client with this name already exists. Add a middle initial to tell them apart.";
  const email = emailError(draft.email, records);
  if (email) errors.email = email;
  if (draft.phone.trim() && !PHONE_PATTERN.test(draft.phone.trim())) errors.phone = "Enter a valid phone number, e.g. +1 (555) 010-0100.";
  if (draft.location.trim().length > 60) errors.location = "Keep the location under 60 characters.";
  return errors;
}

export function validateClientProfile(draft: ClientProfileDraft, records: readonly ClientRecord[], selfId: string): FieldErrors {
  const errors: FieldErrors = {};
  const email = emailError(draft.email, records, selfId);
  if (email) errors.email = email;
  if (!PHONE_PATTERN.test(draft.phone.trim())) errors.phone = "Enter a valid phone number.";
  if (!draft.location.trim()) errors.location = "Enter a location.";
  else if (draft.location.trim().length > 60) errors.location = "Keep the location under 60 characters.";
  return errors;
}

/** Owner account actions on a client. All need a reason (10+ characters) and are logged. */
export type ClientAction = "restrict" | "suspend" | "reactivate";

export const clientActions: Record<ClientAction, { label: string; target: ClientStatus; title: string; description: string; destructive: boolean }> = {
  restrict: {
    label: "Restrict account",
    target: "Restricted",
    title: "Restrict client account",
    description: "The client keeps existing bookings but must pay upfront for new ones and cannot request reschedules without professional approval.",
    destructive: true,
  },
  suspend: {
    label: "Suspend account",
    target: "Suspended",
    title: "Suspend client account",
    description: "Signs the client out and blocks new bookings and payments until the account is reactivated. Booking history is kept.",
    destructive: true,
  },
  reactivate: {
    label: "Reactivate account",
    target: "Active",
    title: "Reactivate client account",
    description: "Lifts every restriction. The client can book, pay and reschedule normally again.",
    destructive: false,
  },
};

export function availableClientActions(status: ClientStatus): ClientAction[] {
  switch (status) {
    case "Active":
      return ["restrict", "suspend"];
    case "Restricted":
      return ["reactivate", "suspend"];
    default:
      return ["reactivate"];
  }
}

export function useClients() {
  const [records, setRecords] = usePersistentState<ClientRecord[]>(storageKeys.clientsRecords, seedClients, isClientList);

  const patchRecord = useCallback(
    (id: string, change: (record: ClientRecord) => Partial<ClientRecord>, log: ClientActivity) =>
      setRecords((previous) => previous.map((record) => (record.id === id ? { ...record, ...change(record), activity: [log, ...record.activity] } : record))),
    [setRecords],
  );

  const changeStatus = useCallback(
    (id: string, action: ClientAction, from: ClientStatus, reason: string) => {
      const target = clientActions[action].target;
      patchRecord(
        id,
        () => ({ status: target }),
        entry(
          "account",
          action === "reactivate" ? "Account reactivated" : action === "suspend" ? "Account suspended" : "Account restricted",
          `${from} → ${target} · ${reason}`,
          action === "reactivate" ? "Completed" : "Flagged",
        ),
      );
    },
    [patchRecord],
  );

  const updateProfile = useCallback(
    (id: string, draft: ClientProfileDraft, changed: string[]) =>
      patchRecord(
        id,
        () => ({
          email: draft.email.trim().toLowerCase(),
          phone: draft.phone.trim(),
          location: draft.location.trim(),
          timezone: draft.timezone,
          segments: draft.segments,
        }),
        entry("account", "Profile updated", changed.length ? `Owner edited ${changed.join(", ")}` : "Owner saved the profile without changes"),
      ),
    [patchRecord],
  );

  const addNote = useCallback(
    (id: string, note: string) => patchRecord(id, () => ({}), entry("note", "Internal owner note", note.trim(), "Note")),
    [patchRecord],
  );

  const requestIntakeAccess = useCallback(
    (id: string, professional: string, reason: string) =>
      patchRecord(
        id,
        () => ({ intakeRequest: { status: "requested", at: new Date().toISOString(), reason: reason.trim() } }),
        entry("intake", "Intake access requested", `Sent to ${professional} · ${reason.trim()}`, "Completed"),
      ),
    [patchRecord],
  );

  const sendPaymentReminder = useCallback(
    (id: string, detail: string) => patchRecord(id, () => ({}), entry("payment", "Payment reminder sent", detail, "Completed")),
    [patchRecord],
  );

  const addClient = useCallback(
    (draft: ClientDraft) => {
      const number = Math.max(20000, ...records.map((record) => Number(record.id.replace("CL-", "")) || 0)) + 1;
      const name = draft.name.trim().replace(/\s+/g, " ");
      const created: ClientRecord = {
        id: `CL-${number}`,
        slug: toSlug(name),
        name,
        email: draft.email.trim().toLowerCase(),
        phone: draft.phone.trim() || "Not provided",
        location: draft.location.trim() || "Not provided",
        timezone: "America/New_York",
        status: "Active",
        segments: draft.segment ? [draft.segment] : ["New"],
        joinedAt: CLIENTS_TODAY,
        lastActiveAt: new Date().toISOString(),
        pastBookings: 0,
        pastSpend: 0,
        paymentMethod: "No saved card",
        intakeRequest: { status: "none" },
        activity: [entry("account", "Client added by owner", `Account created by ${OWNER_NAME} · invite email sent to set a password`, "Completed")],
      };
      setRecords((previous) => [created, ...previous]);
      return created;
    },
    [records, setRecords],
  );

  return { records, changeStatus, updateProfile, addNote, requestIntakeAccess, sendPaymentReminder, addClient };
}

/* ---------- Directory filters (`mypaydesk:owner:clients.filters`) ---------- */

export const ALL = "all";
export const clientSortOptions = {
  recent: "Recently active",
  newest: "Newest first",
  name: "Name A–Z",
  bookings: "Most bookings",
  spend: "Highest spend",
} as const;
export type ClientSortKey = keyof typeof clientSortOptions;

export interface ClientFilters {
  query: string;
  status: string;
  segment: string;
  sort: ClientSortKey;
}

const SEED_FILTERS: ClientFilters = { query: "", status: ALL, segment: ALL, sort: "recent" };

function isFilters(value: unknown): value is ClientFilters {
  if (typeof value !== "object" || value === null) return false;
  const filters = value as ClientFilters;
  return [filters.query, filters.status, filters.segment].every(isString) && filters.sort in clientSortOptions;
}

export function useClientFilters() {
  const [filters, setFilters, reset] = usePersistentState(storageKeys.clientsFilters, SEED_FILTERS, isFilters);
  const patch = useCallback((next: Partial<ClientFilters>) => setFilters((previous) => ({ ...previous, ...next })), [setFilters]);
  const active = filters.query.trim() !== "" || filters.status !== ALL || filters.segment !== ALL;
  return { filters, patch, reset, active };
}

export interface ClientSummary {
  bookings: number;
  spend: number;
  next: CalendarEvent | undefined;
}

export function applyClientFilters(records: readonly ClientRecord[], filters: ClientFilters, summary: (record: ClientRecord) => ClientSummary) {
  const needle = filters.query.trim().toLowerCase();
  const digits = needle.replace(/\D/g, "");
  const list = records.filter((record) => {
    if (filters.status !== ALL && record.status !== filters.status) return false;
    if (filters.segment !== ALL && !record.segments.includes(filters.segment as ClientSegment)) return false;
    if (!needle) return true;
    if (digits.length >= 3 && record.phone.replace(/\D/g, "").includes(digits)) return true;
    return [record.name, record.email, record.id, record.location, ...record.segments].join(" ").toLowerCase().includes(needle);
  });
  const sorters: Record<ClientSortKey, (a: ClientRecord, b: ClientRecord) => number> = {
    recent: (a, b) => b.lastActiveAt.localeCompare(a.lastActiveAt),
    newest: (a, b) => b.joinedAt.localeCompare(a.joinedAt) || b.id.localeCompare(a.id),
    name: (a, b) => a.name.localeCompare(b.name),
    bookings: (a, b) => summary(b).bookings - summary(a).bookings,
    spend: (a, b) => summary(b).spend - summary(a).spend,
  };
  return [...list].sort(sorters[filters.sort]);
}

/* ---------- Detail tab filters (`mypaydesk:owner:clients.detailFilters`) ---------- */

export interface ClientDetailFilters {
  bookingsQuery: string;
  bookingsStatus: string;
  paymentsQuery: string;
  reschedulesQuery: string;
  activityQuery: string;
}

const SEED_DETAIL_FILTERS: ClientDetailFilters = { bookingsQuery: "", bookingsStatus: ALL, paymentsQuery: "", reschedulesQuery: "", activityQuery: "" };

function isDetailFilters(value: unknown): value is ClientDetailFilters {
  if (typeof value !== "object" || value === null) return false;
  const filters = value as ClientDetailFilters;
  return [filters.bookingsQuery, filters.bookingsStatus, filters.paymentsQuery, filters.reschedulesQuery, filters.activityQuery].every(isString);
}

/** Search text on the Booking History, Payments, Reschedules and Activity tabs (shared across clients). */
export function useClientDetailFilters() {
  const [filters, setFilters] = usePersistentState(storageKeys.clientsDetailFilters, SEED_DETAIL_FILTERS, isDetailFilters);
  const patch = useCallback((next: Partial<ClientDetailFilters>) => setFilters((previous) => ({ ...previous, ...next })), [setFilters]);
  return { filters, patch };
}

/* ---------- Bookings, payments & reschedules from the Platform Calendar store ---------- */

export function clientSessions(events: readonly CalendarEvent[], record: Pick<ClientRecord, "name">) {
  return events
    .filter((event) => event.kind === "session" && event.client === record.name)
    .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
}

export function sessionPrice(event: CalendarEvent, professionals: readonly ProfessionalRecord[]) {
  const professional = professionals.find((item) => item.name === event.professional);
  return professional ? servicePrice(professional, event.service) : 0;
}

export interface ClientPaymentRow extends PaymentRow {
  professional: string;
  method: string;
}

export function clientPayments(
  events: readonly CalendarEvent[],
  record: ClientRecord,
  professionals: readonly ProfessionalRecord[],
  refunds: ReadonlyMap<string, readonly OwnerRefund[]> = new Map(),
): ClientPaymentRow[] {
  return clientSessions(events, record)
    .map((event) => ({ ...paymentRowFor(event, sessionPrice(event, professionals), refunds.get(event.id)), professional: event.professional, method: record.paymentMethod }))
    .reverse();
}

export interface RescheduleRow {
  bookingId: string;
  date: IsoDate;
  service: string;
  professional: string;
  type: "Rescheduled" | "Cancelled";
  outcome: string;
  changedBy: string;
  original: string;
  next: string;
  reason: string;
}

/** Who changed a booking and why: the Booking & Calendar change records (`booking-calendar.records`). */
function changeInfo(meta: BookingMetaMap, id: string) {
  const item = metaFor(meta, id);
  const last = item.changes.at(-1);
  if (item.cancellation) return { changedBy: `${item.cancellation.actor} (${item.cancellation.role.toLowerCase()})`, reason: item.cancellation.reason, original: undefined };
  if (last) return { changedBy: `${last.actor} (${last.role.toLowerCase()})`, reason: last.reason, original: formatSlot(last.from) };
  return undefined;
}

export function clientReschedules(events: readonly CalendarEvent[], record: ClientRecord, payments: readonly ClientPaymentRow[], meta: BookingMetaMap): RescheduleRow[] {
  return clientSessions(events, record)
    .filter((event) => event.status === "Rescheduled" || event.status === "Cancelled" || event.history?.some((item) => item.action.startsWith("Moved to")))
    .map((event) => {
      const seeded = changeInfo(meta, event.id);
      const moves = (event.history ?? []).filter((item) => item.action.startsWith("Moved to"));
      const lastAction = [...(event.history ?? [])].reverse().find((item) => !item.action.startsWith("Session created"));
      const slot = `${formatLongDate(event.date)} · ${formatTimeRange(event)}`;
      const cancelled = event.status === "Cancelled";
      const refund = payments.find((row) => row.bookingId === event.id && row.kind === "refund");
      return {
        bookingId: event.id,
        date: event.date,
        service: event.service ?? "Session",
        professional: event.professional,
        type: cancelled ? "Cancelled" : "Rescheduled",
        outcome: cancelled ? (refund ? `Refund processed · ${refund.id}` : "Cancelled, no charge") : "New time confirmed",
        changedBy: seeded?.changedBy ?? `${OWNER_NAME} (owner)`,
        original: cancelled ? slot : (seeded?.original ?? (moves.length ? "Earlier slot (owner reschedule)" : "Not recorded")),
        next: cancelled ? "—" : slot,
        reason: seeded?.reason ?? lastAction?.action ?? "Changed from the Platform Calendar",
      } satisfies RescheduleRow;
    })
    .reverse();
}

/** Platform time is America/New_York (UTC−4 in October). */
export function sessionInstant(date: IsoDate, minutes: number) {
  const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
  const mm = String(minutes % 60).padStart(2, "0");
  return new Date(`${date}T${hh}:${mm}:00-04:00`).toISOString();
}

export interface TimelineItem {
  at: string;
  icon: "calendar-plus" | "calendar-check" | "calendar-clock" | "calendar-x" | "credit-card" | "user-plus" | "shield" | "note" | "lock";
  title: string;
  detail: string;
  actor: string;
  status: string;
  tone: "lavender" | "success" | "warning" | "danger" | "info" | "neutral" | "primary";
  href?: string;
}

/** Owner log + booking/payment events → the Figma "Activity log" list, newest first. */
export function clientTimeline(record: ClientRecord, sessions: readonly CalendarEvent[], payments: readonly ClientPaymentRow[], meta: BookingMetaMap): TimelineItem[] {
  const items: TimelineItem[] = record.activity.map((item) => ({
    at: item.at,
    icon:
      item.kind === "note"
        ? "note"
        : item.kind === "intake"
          ? "lock"
          : item.kind === "payment"
            ? "credit-card"
            : item.title.startsWith("Account created") || item.title.startsWith("Client added")
              ? "user-plus"
              : "shield",
    title: item.title,
    detail: item.detail,
    actor: item.actor,
    status: item.result,
    tone: item.result === "Flagged" ? "danger" : item.result === "Note" ? "primary" : item.result === "Completed" ? "success" : "lavender",
  }));

  sessions.forEach((event) => {
    const past = event.date < CLIENTS_TODAY;
    const label = `${event.id} · ${event.service} with ${event.professional}`;
    const href = `/owner/bookings/${event.id}`;
    const bookedOn = addDays(event.date, -6) < CLIENTS_TODAY ? addDays(event.date, -6) : CLIENTS_TODAY;
    items.push({ at: sessionInstant(bookedOn, 10 * 60), icon: "calendar-plus", title: "Booking created", detail: label, actor: record.name, status: "Booked", tone: "lavender", href });
    if (event.status === "Cancelled") {
      items.push({ at: sessionInstant(event.date, Math.max(event.start - 120, 0)), icon: "calendar-x", title: "Booking cancelled", detail: label, actor: changeInfo(meta, event.id)?.changedBy ?? OWNER_NAME, status: "Cancelled", tone: "danger", href });
    } else if (event.status === "Rescheduled") {
      items.push({ at: sessionInstant(bookedOn, 15 * 60), icon: "calendar-clock", title: "Booking rescheduled", detail: `${label} · now ${formatLongDate(event.date)}, ${formatTimeRange(event)}`, actor: changeInfo(meta, event.id)?.changedBy ?? OWNER_NAME, status: "Rescheduled", tone: "info", href });
    }
    if (past && event.status !== "Cancelled" && event.status !== "Pending") {
      items.push({ at: sessionInstant(event.date, event.start + event.duration), icon: "calendar-check", title: "Session completed", detail: label, actor: event.professional, status: "Completed", tone: "success", href });
    }
  });

  payments.forEach((row) => {
    if (row.status === "Pending") return;
    const event = sessions.find((item) => item.id === row.bookingId);
    const bookedOn = event ? (addDays(event.date, -6) < CLIENTS_TODAY ? addDays(event.date, -6) : CLIENTS_TODAY) : CLIENTS_TODAY;
    const refund = row.kind === "refund";
    items.push({
      at: refund && event ? sessionInstant(event.date, Math.max(event.start - 60, 0)) : sessionInstant(bookedOn, 10 * 60 + 1),
      icon: "credit-card",
      title: refund ? "Refund completed" : row.status === "Failed" ? "Payment failed" : "Payment received",
      detail: `${row.id} · ${row.bookingId} · ${Math.abs(row.amount).toLocaleString("en-US", { style: "currency", currency: "USD" })}`,
      actor: "System",
      status: refund ? "Refunded" : row.status,
      tone: refund ? "neutral" : row.status === "Failed" ? "danger" : "success",
      href: refund ? `/owner/payments/refunds/${row.id}` : `/owner/payments/transactions/${row.id}`,
    });
  });

  // Seeded owner log entries can duplicate a derived payment line (e.g. REF-0218); keep the first.
  const seen = new Set<string>();
  return items
    .sort((a, b) => b.at.localeCompare(a.at))
    .filter((item) => {
      const key = `${item.title}|${item.detail.split(" · ")[0]}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

export function useClientStats(record: ClientRecord | null, events: readonly CalendarEvent[], professionals: readonly ProfessionalRecord[]) {
  const { meta } = useBookingMeta();
  const { state: paymentRecords } = usePaymentRecords();
  return useMemo(() => {
    if (!record) return null;
    const sessions = clientSessions(events, record);
    const payments = clientPayments(events, record, professionals, ownerRefundsByBooking(paymentRecords));
    const live = sessions.filter((event) => event.status !== "Cancelled");
    const sum = (rows: readonly ClientPaymentRow[]) => rows.reduce((total, row) => total + row.amount, 0);
    const outstandingRows = payments.filter((row) => row.status === "Failed" || row.status === "Pending");
    return {
      sessions,
      payments,
      reschedules: clientReschedules(events, record, payments, meta),
      timeline: clientTimeline(record, sessions, payments, meta),
      upcoming: live.filter((event) => event.date >= CLIENTS_TODAY),
      totalBookings: record.pastBookings + live.length,
      totalPaid: record.pastSpend + sum(payments.filter((row) => row.status === "Paid")),
      refunded: Math.abs(sum(payments.filter((row) => row.status === "Refunded"))),
      outstandingRows,
      outstanding: sum(outstandingRows),
      failed: payments.filter((row) => row.status === "Failed"),
    };
  }, [record, events, professionals, meta, paymentRecords]);
}

export type ClientStats = NonNullable<ReturnType<typeof useClientStats>>;

/** Quick per-client numbers for the directory table and sorting. */
export function useClientSummaries(records: readonly ClientRecord[], events: readonly CalendarEvent[], professionals: readonly ProfessionalRecord[]) {
  const { state: paymentRecords } = usePaymentRecords();
  return useMemo(() => {
    const refunds = ownerRefundsByBooking(paymentRecords);
    const map = new Map<string, ClientSummary>();
    records.forEach((record) => {
      const sessions = clientSessions(events, record);
      const live = sessions.filter((event) => event.status !== "Cancelled");
      const paid = clientPayments(events, record, professionals, refunds)
        .filter((row) => row.status === "Paid")
        .reduce((total, row) => total + row.amount, 0);
      map.set(record.id, {
        bookings: record.pastBookings + live.length,
        spend: record.pastSpend + paid,
        next: live.find((event) => event.date >= CLIENTS_TODAY),
      });
    });
    return (record: ClientRecord) => map.get(record.id) ?? { bookings: 0, spend: 0, next: undefined };
  }, [records, events, professionals, paymentRecords]);
}
