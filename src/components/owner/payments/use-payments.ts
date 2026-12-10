"use client";

import { useCallback, useMemo } from "react";
import { useBookings, type BookingView } from "@/components/owner/bookings/use-bookings";
import { OWNER_NAME } from "@/components/owner/clients/use-clients";
import {
  PAYMENTS_TODAY,
  methodInfo,
  nextOwnerRefundId,
  nextReminderId,
  processorRef,
  type OwnerRefund,
  type PaymentExport,
  type PaymentNote,
  type PaymentReminder,
  type RefundCategory,
  type ReminderChannel,
} from "@/components/owner/payments/payments-data";
import { usePaymentRecords } from "@/components/owner/payments/use-payment-records";
import { PLATFORM_FEE_RATE } from "@/components/owner/professionals/use-professionals";
import { addDays, isIsoDate, type IsoDate } from "@/lib/date-range";
import { storageKeys, usePersistentState } from "@/lib/owner-storage";

/* ---------- Ledger types ---------- */

export const paymentStatuses = ["Paid", "Pending", "Failed", "Partially refunded", "Refunded"] as const;
export type TxStatus = (typeof paymentStatuses)[number];

export const refundStates = ["Not refunded", "Partial", "Full", "Not applicable"] as const;
export type RefundState = (typeof refundStates)[number];

export const refundTypes = ["Full refund", "Partial refund"] as const;
export type RefundType = (typeof refundTypes)[number];

export const refundSources = ["Booking cancellation", "Owner refund"] as const;
export type RefundSource = (typeof refundSources)[number];

export interface RefundView {
  id: string;
  paymentId: string;
  bookingId: string;
  booking: BookingView;
  amount: number;
  /** Share of the original payment, 0–100. */
  percent: number;
  type: RefundType;
  source: RefundSource;
  category: string;
  reason: string;
  requestedAt: string;
  submittedAt: string;
  completedAt: string;
  actor: string;
  processorRef: string;
}

export interface TxEvent {
  at: string;
  title: string;
  detail: string;
  tone: "primary" | "neutral" | "danger";
}

export interface TransactionView {
  id: string;
  bookingId: string;
  booking: BookingView;
  client: string;
  professional: string;
  service: string;
  amount: number;
  /** MyPayDesk's 5% platform fee on the captured amount (0 when nothing is retained). */
  fee: number;
  methodRaw: string;
  methodLabel: string;
  methodBrand: string;
  methodKind: string;
  processorRef: string;
  createdAt: string;
  /** Captured (Paid) or declined (Failed) time; null while Pending. */
  settledAt: string | null;
  baseStatus: "Paid" | "Pending" | "Failed";
  status: TxStatus;
  refunds: RefundView[];
  refunded: number;
  /** What can still be refunded. */
  refundable: number;
  net: number;
  refundState: RefundState;
  notes: readonly PaymentNote[];
  reminders: readonly PaymentReminder[];
  canRefund: boolean;
  canRemind: boolean;
}

const addMinutes = (iso: string, minutes: number) => new Date(new Date(iso).getTime() + minutes * 60000).toISOString();
const round = (value: number) => Math.round(value * 100) / 100;
const usd = (amount: number) => amount.toLocaleString("en-US", { style: "currency", currency: "USD" });

const etDay = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" });
/** Calendar day (America/New_York) of an ISO instant. */
export const dayOf = (iso: string) => etDay.format(new Date(iso)) as IsoDate;

function buildTransaction(view: BookingView, records: ReturnType<typeof usePaymentRecords>["state"]): TransactionView {
  const method = methodInfo(view.method);
  // Cancelled bookings were captured before they were refunded (see paymentRowFor).
  const baseStatus = view.payment.status === "Failed" ? "Failed" : view.payment.status === "Pending" ? "Pending" : "Paid";
  const id = view.chargeId;

  const refunds: RefundView[] = [];
  const base = { paymentId: id, bookingId: view.id, booking: view };
  const percent = (amount: number) => (view.price > 0 ? Math.round((amount / view.price) * 100) : 0);
  let running = 0;
  view.ownerRefunds.forEach((refund: OwnerRefund) => {
    running += refund.amount;
    refunds.push({
      ...base,
      id: refund.id,
      amount: refund.amount,
      percent: percent(refund.amount),
      type: refund.amount >= view.price ? "Full refund" : "Partial refund",
      source: "Owner refund",
      category: refund.category,
      reason: refund.reason,
      requestedAt: refund.requestedAt,
      submittedAt: refund.submittedAt,
      completedAt: refund.completedAt,
      actor: refund.actor,
      processorRef: processorRef("re", refund.id),
    });
  });
  if (view.refund && view.cancellation) {
    const requestedAt = view.cancellation.at;
    const completedAt = view.refund.at > requestedAt ? view.refund.at : addMinutes(requestedAt, 2);
    refunds.push({
      ...base,
      id: view.refund.id,
      amount: view.refund.amount,
      percent: percent(view.refund.amount),
      type: running === 0 ? "Full refund" : "Partial refund",
      source: "Booking cancellation",
      category: view.cancellation.category,
      reason: `${view.cancellation.reason} (${view.cancellation.id === "Not recorded" ? "cancellation" : view.cancellation.id} by ${view.cancellation.actor} · ${view.cancellation.role})`,
      requestedAt,
      submittedAt: addMinutes(requestedAt, 1) < completedAt ? addMinutes(requestedAt, 1) : completedAt,
      completedAt,
      actor: "Platform · automatic policy",
      processorRef: processorRef("re", view.refund.id),
    });
  }
  refunds.sort((a, b) => a.requestedAt.localeCompare(b.requestedAt));

  const refunded = round(refunds.reduce((sum, refund) => sum + refund.amount, 0));
  const status: TxStatus =
    baseStatus !== "Paid" ? baseStatus : refunded >= view.price && view.price > 0 ? "Refunded" : refunded > 0 ? "Partially refunded" : "Paid";
  const refundState: RefundState = baseStatus !== "Paid" ? "Not applicable" : refunded === 0 ? "Not refunded" : refunded >= view.price ? "Full" : "Partial";
  const net = baseStatus === "Paid" ? round(view.price - refunded) : 0;

  return {
    id,
    bookingId: view.id,
    booking: view,
    client: view.event.client ?? "",
    professional: view.event.professional,
    service: view.service,
    amount: view.price,
    fee: round(net * PLATFORM_FEE_RATE),
    methodRaw: view.method,
    methodLabel: method.label,
    methodBrand: method.brand,
    methodKind: method.kind,
    processorRef: processorRef("pi", id),
    createdAt: view.createdAt,
    settledAt: baseStatus === "Pending" ? null : addMinutes(view.createdAt, 1),
    baseStatus,
    status,
    refunds,
    refunded,
    refundable: baseStatus === "Paid" ? Math.max(0, round(view.price - refunded)) : 0,
    net,
    refundState,
    notes: records.notes[id] ?? [],
    reminders: records.reminders[id] ?? [],
    canRefund: baseStatus === "Paid" && view.price - refunded > 0,
    canRemind: baseStatus !== "Paid",
  };
}

/** Newest first: "Transaction activity" (Figma 57:9020). */
export function transactionActivity(tx: TransactionView): TxEvent[] {
  const items: TxEvent[] = [{ at: tx.createdAt, title: "Transaction created", detail: `Payment initiated for ${tx.bookingId}.`, tone: "neutral" }];
  if (tx.baseStatus === "Paid" && tx.settledAt) items.push({ at: tx.settledAt, title: "Payment succeeded", detail: `${usd(tx.amount)} captured successfully.`, tone: "neutral" });
  if (tx.baseStatus === "Failed" && tx.settledAt) items.push({ at: tx.settledAt, title: "Payment failed", detail: `${usd(tx.amount)} declined on ${tx.methodLabel}.`, tone: "danger" });
  if (tx.baseStatus === "Pending") items.push({ at: addMinutes(tx.createdAt, 1), title: "Payment pending", detail: `${usd(tx.amount)} authorised · captured when the booking is confirmed.`, tone: "neutral" });
  tx.refunds.forEach((refund) => {
    items.push({ at: refund.requestedAt, title: "Refund requested", detail: `${refund.category} · ${refund.id}.`, tone: "neutral" });
    items.push({ at: refund.completedAt, title: `${refund.type} completed`, detail: `${usd(refund.amount)} returned to ${tx.methodLabel}.`, tone: "primary" });
  });
  tx.reminders.forEach((reminder) =>
    items.push({ at: reminder.at, title: "Payment reminder sent", detail: `${reminder.channel} to ${reminder.to} · ${reminder.id} · by ${reminder.actor}.`, tone: "neutral" }),
  );
  tx.notes.forEach((note) => items.push({ at: note.at, title: "Owner note added", detail: `${note.actor}: ${note.text}`, tone: "neutral" }));
  return items.sort((a, b) => b.at.localeCompare(a.at));
}

/** Newest first: "Refund status history" (Figma 57:8752). */
export function refundHistory(refund: RefundView): TxEvent[] {
  return [
    { at: refund.completedAt, title: "Completed", detail: `Processor confirmed ${usd(refund.amount)} refunded.`, tone: "primary" as const },
    { at: refund.submittedAt, title: "Processing", detail: "Submitted to the original payment method.", tone: "neutral" as const },
    {
      at: refund.requestedAt,
      title: "Requested",
      detail: `${refund.type} recorded · ${refund.source === "Booking cancellation" ? "automatic cancellation policy" : `issued by ${refund.actor}`}.`,
      tone: "neutral" as const,
    },
  ];
}

/* ---------- Filters (`mypaydesk:owner:payments-refunds.filters`) ---------- */

export const ALL = "all";

export const dateOptions = {
  all: "All dates",
  today: "Today",
  last7: "Last 7 days",
  month: "October 2026",
  custom: "Custom range",
} as const;
export type DateOption = keyof typeof dateOptions;

export const sortOptions = {
  newest: "Newest first",
  oldest: "Oldest first",
  "amount-desc": "Amount: high to low",
  "amount-asc": "Amount: low to high",
  client: "Client A–Z",
} as const;
export type SortKey = keyof typeof sortOptions;

export type RecordTab = "transactions" | "refunds";

export interface PaymentsFilters {
  tab: RecordTab;
  query: string;
  date: DateOption;
  from: string;
  to: string;
  payment: string;
  refundState: string;
  refundType: string;
  source: string;
  professional: string;
  client: string;
  method: string;
  sort: SortKey;
  /** The record opened last: highlighted in the list (Figma "Selected record"). */
  selected: string;
}

export const SEED_FILTERS: PaymentsFilters = {
  tab: "transactions",
  query: "",
  date: "all",
  from: "2026-10-01",
  to: "2026-10-15",
  payment: ALL,
  refundState: ALL,
  refundType: ALL,
  source: ALL,
  professional: ALL,
  client: ALL,
  method: ALL,
  sort: "newest",
  selected: "",
};

const isString = (value: unknown): value is string => typeof value === "string";

function isFilters(value: unknown): value is PaymentsFilters {
  if (typeof value !== "object" || value === null) return false;
  const filters = value as Record<keyof PaymentsFilters, unknown>;
  return (
    (filters.tab === "transactions" || filters.tab === "refunds") &&
    isString(filters.date) &&
    filters.date in dateOptions &&
    isString(filters.sort) &&
    filters.sort in sortOptions &&
    [filters.query, filters.from, filters.to, filters.payment, filters.refundState, filters.refundType, filters.source, filters.professional, filters.client, filters.method, filters.selected].every(isString) &&
    (filters.payment === ALL || (paymentStatuses as readonly unknown[]).includes(filters.payment)) &&
    (filters.refundState === ALL || (refundStates as readonly unknown[]).includes(filters.refundState)) &&
    (filters.refundType === ALL || (refundTypes as readonly unknown[]).includes(filters.refundType)) &&
    (filters.source === ALL || (refundSources as readonly unknown[]).includes(filters.source))
  );
}

/** Keys that narrow the list (tab, sort and the pinned record don't). */
const narrowingKeys = ["query", "date", "payment", "refundState", "refundType", "source", "professional", "client", "method"] as const;

export function usePaymentsFilters() {
  const [filters, setFilters] = usePersistentState(storageKeys.paymentsFilters, SEED_FILTERS, isFilters);
  const patch = useCallback((next: Partial<PaymentsFilters>) => setFilters((previous) => ({ ...previous, ...next })), [setFilters]);
  const reset = useCallback(
    () => setFilters((previous) => ({ ...SEED_FILTERS, tab: previous.tab, sort: previous.sort, selected: previous.selected })),
    [setFilters],
  );
  const active = narrowingKeys.some((key) => filters[key] !== SEED_FILTERS[key]);
  return { filters, patch, reset, active };
}

export function customRangeError(filters: Pick<PaymentsFilters, "date" | "from" | "to">) {
  if (filters.date !== "custom") return undefined;
  if (!isIsoDate(filters.from) || !isIsoDate(filters.to)) return "Pick both a start and an end date.";
  if (filters.from > filters.to) return "The start date must be on or before the end date.";
  return undefined;
}

/** Inclusive [from, to] for a date option, or null for "All dates" / an invalid custom range. */
export function dateRange(filters: Pick<PaymentsFilters, "date" | "from" | "to">): { from: IsoDate; to: IsoDate } | null {
  switch (filters.date) {
    case "today":
      return { from: PAYMENTS_TODAY, to: PAYMENTS_TODAY };
    case "last7":
      return { from: addDays(PAYMENTS_TODAY, -6), to: PAYMENTS_TODAY };
    case "month":
      return { from: "2026-10-01", to: "2026-10-31" };
    case "custom":
      return customRangeError(filters) ? null : { from: filters.from as IsoDate, to: filters.to as IsoDate };
    default:
      return null;
  }
}

const shortDate = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
const fmtDay = (iso: IsoDate) => shortDate.format(new Date(`${iso}T00:00:00Z`));

/** "01–15 Oct 2026" (Figma summary context), "All dates". */
export function rangeLabel(filters: Pick<PaymentsFilters, "date" | "from" | "to">) {
  const range = dateRange(filters);
  if (!range) return "All dates";
  if (range.from === range.to) return fmtDay(range.from);
  const [fromDay, fromRest] = [fmtDay(range.from).slice(0, 2), fmtDay(range.from).slice(3)];
  const toLabel = fmtDay(range.to);
  return fromRest === toLabel.slice(3) ? `${fromDay}–${toLabel}` : `${fmtDay(range.from)} – ${toLabel}`;
}

const inRange = (iso: string, range: { from: IsoDate; to: IsoDate } | null) => {
  if (!range) return true;
  const day = dayOf(iso);
  return day >= range.from && day <= range.to;
};

const matches = (haystack: readonly (string | undefined)[], query: string) => {
  const needle = query.trim().toLowerCase();
  return !needle || haystack.some((value) => value?.toLowerCase().includes(needle));
};

function txHaystack(tx: TransactionView) {
  const { booking } = tx;
  return [
    tx.id,
    tx.bookingId,
    tx.client,
    tx.professional,
    tx.service,
    tx.methodLabel,
    tx.processorRef,
    tx.status,
    booking.client?.id,
    booking.client?.email,
    booking.professional?.id,
    booking.professional?.email,
    ...tx.refunds.map((refund) => refund.id),
  ];
}

function sortBy<T>(rows: T[], sort: SortKey, at: (row: T) => string, amount: (row: T) => number, client: (row: T) => string, id: (row: T) => string) {
  const compare: Record<SortKey, (a: T, b: T) => number> = {
    newest: (a, b) => at(b).localeCompare(at(a)) || id(b).localeCompare(id(a)),
    oldest: (a, b) => at(a).localeCompare(at(b)) || id(a).localeCompare(id(b)),
    "amount-desc": (a, b) => amount(b) - amount(a) || at(b).localeCompare(at(a)),
    "amount-asc": (a, b) => amount(a) - amount(b) || at(b).localeCompare(at(a)),
    client: (a, b) => client(a).localeCompare(client(b)) || at(b).localeCompare(at(a)),
  };
  return rows.sort(compare[sort]);
}

/** Shared by both tabs: date range, professional, client and payment method. */
function commonMatch(tx: TransactionView, filters: PaymentsFilters) {
  return (
    (filters.professional === ALL || tx.professional === filters.professional) &&
    (filters.client === ALL || tx.client === filters.client) &&
    (filters.method === ALL || tx.methodBrand === filters.method)
  );
}

export function filterTransactions(transactions: readonly TransactionView[], filters: PaymentsFilters) {
  const range = dateRange(filters);
  const rows = transactions.filter(
    (tx) =>
      commonMatch(tx, filters) &&
      inRange(tx.createdAt, range) &&
      (filters.payment === ALL || tx.status === filters.payment) &&
      (filters.refundState === ALL || tx.refundState === filters.refundState) &&
      matches(txHaystack(tx), filters.query),
  );
  return sortBy(rows, filters.sort, (tx) => tx.createdAt, (tx) => tx.amount, (tx) => tx.client, (tx) => tx.id);
}

export function filterRefunds(transactions: readonly TransactionView[], filters: PaymentsFilters) {
  const range = dateRange(filters);
  const rows = transactions
    .filter((tx) => commonMatch(tx, filters))
    .flatMap((tx) => tx.refunds.map((refund) => ({ refund, tx })))
    .filter(
      ({ refund, tx }) =>
        inRange(refund.completedAt, range) &&
        (filters.refundType === ALL || refund.type === filters.refundType) &&
        (filters.source === ALL || refund.source === filters.source) &&
        matches([refund.id, refund.processorRef, refund.category, refund.reason, refund.source, ...txHaystack(tx)], filters.query),
    );
  return sortBy(rows, filters.sort, (row) => row.refund.completedAt, (row) => row.refund.amount, (row) => row.tx.client, (row) => row.refund.id);
}

export type RefundRow = ReturnType<typeof filterRefunds>[number];

/** Figma "Payment summaries" for the selected date range (all other filters ignored). */
export function paymentSummary(transactions: readonly TransactionView[], filters: PaymentsFilters) {
  const range = dateRange(filters);
  const scoped = transactions.filter((tx) => inRange(tx.createdAt, range));
  const sum = (rows: readonly TransactionView[]) => round(rows.reduce((total, tx) => total + tx.amount, 0));
  const captured = scoped.filter((tx) => tx.baseStatus === "Paid");
  const pending = scoped.filter((tx) => tx.status === "Pending");
  const failed = scoped.filter((tx) => tx.status === "Failed");
  const refunds = transactions.flatMap((tx) => tx.refunds).filter((refund) => inRange(refund.completedAt, range));
  return {
    processed: { amount: sum(captured), count: captured.length },
    refunded: { amount: round(refunds.reduce((total, refund) => total + refund.amount, 0)), count: refunds.length },
    pending: { amount: sum(pending), count: pending.length },
    failed: { amount: sum(failed), count: failed.length },
  };
}

/* ---------- Validation ---------- */

export const MIN_TEXT = 10;

export function textError(text: string, what: string) {
  const length = text.trim().length;
  if (length === 0) return `Add ${what}.`;
  if (length < MIN_TEXT) return `Use at least ${MIN_TEXT} characters (${length}/${MIN_TEXT}).`;
  if (length > 500) return `Keep it under 500 characters (${length}/500).`;
  return undefined;
}

/** "60", "60.5", "60.50" → 60.5; anything else → NaN. */
export function parseAmount(raw: string) {
  const text = raw.trim().replace(/^\$/, "");
  return /^\d+(\.\d{1,2})?$/.test(text) ? Number(text) : Number.NaN;
}

export function refundAmountError(raw: string, tx: TransactionView) {
  if (!raw.trim()) return "Enter the amount to refund.";
  const amount = parseAmount(raw);
  if (Number.isNaN(amount)) return "Use a dollar amount with up to two decimals, e.g. 25 or 25.50.";
  if (amount < 1) return "The minimum refund is $1.00.";
  if (amount > tx.refundable) return `You can refund at most ${usd(tx.refundable)} (${usd(tx.refunded)} already refunded).`;
  return undefined;
}

/** One reminder per hour per payment. */
export function reminderCooldown(tx: TransactionView, now = Date.now()) {
  const last = tx.reminders.at(-1);
  if (!last) return undefined;
  const wait = new Date(last.at).getTime() + 60 * 60000 - now;
  return wait > 0 ? Math.ceil(wait / 60000) : undefined;
}

/* ---------- Store ---------- */

export interface RefundInput {
  amount: number;
  category: RefundCategory;
  reason: string;
}

export interface ReminderInput {
  channel: ReminderChannel;
  message: string;
}

/** Payments & refunds = bookings × prices + owner records, with every owner action. */
export function usePayments() {
  const bookings = useBookings();
  const { state, patch } = usePaymentRecords();

  const transactions = useMemo(() => bookings.views.filter((view) => view.price > 0).map((view) => buildTransaction(view, state)), [bookings.views, state]);
  const refunds = useMemo(() => transactions.flatMap((tx) => tx.refunds), [transactions]);

  const issueRefund = useCallback(
    (tx: TransactionView, input: RefundInput) => {
      const requestedAt = new Date().toISOString();
      const refund: OwnerRefund = {
        id: nextOwnerRefundId(state, refunds.map((item) => item.id)),
        paymentId: tx.id,
        bookingId: tx.bookingId,
        amount: round(input.amount),
        category: input.category,
        reason: input.reason.trim(),
        requestedAt,
        submittedAt: addMinutes(requestedAt, 0.5),
        completedAt: addMinutes(requestedAt, 1),
        actor: OWNER_NAME,
      };
      patch((previous) => ({ ...previous, refunds: [...previous.refunds, refund] }));
      return refund;
    },
    [patch, refunds, state],
  );

  const sendReminder = useCallback(
    (tx: TransactionView, input: ReminderInput) => {
      const reminder: PaymentReminder = {
        id: nextReminderId(state),
        at: new Date().toISOString(),
        actor: OWNER_NAME,
        to: tx.client,
        channel: input.channel,
        message: input.message.trim(),
      };
      patch((previous) => ({ ...previous, reminders: { ...previous.reminders, [tx.id]: [...(previous.reminders[tx.id] ?? []), reminder] } }));
      return reminder;
    },
    [patch, state],
  );

  const addNote = useCallback(
    (recordId: string, text: string) => {
      const note: PaymentNote = { at: new Date().toISOString(), actor: OWNER_NAME, text: text.trim() };
      patch((previous) => ({ ...previous, notes: { ...previous.notes, [recordId]: [...(previous.notes[recordId] ?? []), note] } }));
    },
    [patch],
  );

  const logExport = useCallback(
    (entry: Omit<PaymentExport, "at">) => patch((previous) => ({ ...previous, exports: [{ ...entry, at: new Date().toISOString() }, ...previous.exports].slice(0, 20) })),
    [patch],
  );

  return { transactions, refunds, records: state, issueRefund, sendReminder, addNote, logExport };
}

export type PaymentsStore = ReturnType<typeof usePayments>;

export const findTransaction = (transactions: readonly TransactionView[], routeId: string) =>
  transactions.find((tx) => tx.id.toLowerCase() === decodeURIComponent(routeId).trim().toLowerCase()) ?? null;

export function findRefund(transactions: readonly TransactionView[], routeId: string) {
  const id = decodeURIComponent(routeId).trim().toLowerCase();
  for (const tx of transactions) {
    const refund = tx.refunds.find((item) => item.id.toLowerCase() === id);
    if (refund) return { refund, tx };
  }
  return null;
}
