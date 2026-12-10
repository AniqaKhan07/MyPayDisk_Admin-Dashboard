import { CALENDAR_TODAY } from "@/components/owner/calendar/calendar-data";
import type { IsoDate } from "@/lib/date-range";

/**
 * Owner "Payments & Refunds" records (Figma 161:1219 → 57:9070 / 57:8793 / 57:8526).
 *
 * Payments themselves are derived from bookings (calendar sessions × professional prices), so
 * they never drift from Bookings, Professionals and Clients. This store only keeps what the owner
 * adds on top: refunds issued from this section, payment reminders, internal notes and exports.
 * Persisted under `mypaydesk:owner:payments-refunds.records`.
 */

export const PAYMENTS_TODAY: IsoDate = CALENDAR_TODAY;

export const refundCategories = ["Service issue", "Session shortened", "Duplicate charge", "Goodwill gesture", "Client request", "Other"] as const;
export type RefundCategory = (typeof refundCategories)[number];

export const reminderChannels = ["Email", "Email & SMS"] as const;
export type ReminderChannel = (typeof reminderChannels)[number];

/** A refund the owner issued from Payments & Refunds (cancellation refunds come from Bookings). */
export interface OwnerRefund {
  id: string;
  paymentId: string;
  bookingId: string;
  amount: number;
  category: RefundCategory;
  reason: string;
  /** ISO timestamps: requested by the owner → submitted to the processor → confirmed. */
  requestedAt: string;
  submittedAt: string;
  completedAt: string;
  actor: string;
}

export interface PaymentNote {
  at: string;
  actor: string;
  text: string;
}

export interface PaymentReminder {
  id: string;
  at: string;
  actor: string;
  to: string;
  channel: ReminderChannel;
  message: string;
}

export interface PaymentExport {
  at: string;
  file: string;
  scope: string;
  rows: number;
}

export interface PaymentsState {
  refunds: OwnerRefund[];
  /** Keyed by payment or refund ID. */
  notes: Record<string, PaymentNote[]>;
  /** Keyed by payment ID. */
  reminders: Record<string, PaymentReminder[]>;
  exports: PaymentExport[];
}

/**
 * Seed: one partial refund (Figma "Partial · $60.00 · Completed" pattern) on a completed session,
 * and the reminder + note behind the Dashboard's failed PAY-8019 (BK-10472, Oliver Scott).
 */
export const SEED_PAYMENTS: PaymentsState = {
  refunds: [
    {
      id: "REF-0301",
      paymentId: "PAY-8077",
      bookingId: "BK-10477",
      amount: 25,
      category: "Session shortened",
      reason: "Session ended 15 minutes early because the clinic room was double-booked. Client and professional agreed to a $25.00 partial refund.",
      requestedAt: "2026-10-08T17:20:00.000Z",
      submittedAt: "2026-10-08T17:22:00.000Z",
      completedAt: "2026-10-09T13:05:00.000Z",
      actor: "Alex Morgan",
    },
  ],
  notes: {
    "PAY-8019": [
      {
        at: "2026-10-10T15:04:00.000Z",
        actor: "Alex Morgan",
        text: "Card ending 0341 was declined twice. Client says a replacement card is on the way; retry once it is added.",
      },
    ],
  },
  reminders: {
    "PAY-8019": [
      {
        id: "RMD-0012",
        at: "2026-10-10T15:00:00.000Z",
        actor: "Alex Morgan",
        to: "Oliver Scott",
        channel: "Email",
        message: "Your payment of $180.00 for BK-10472 (Strategy session) could not be processed. Please update your card to keep the booking.",
      },
    ],
  },
  exports: [],
};

/* ---------- Validation ---------- */

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isString = (value: unknown): value is string => typeof value === "string";
const isAmount = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value > 0;
const isInstant = (value: unknown): value is string => isString(value) && !Number.isNaN(Date.parse(value));

function isRefund(value: unknown): value is OwnerRefund {
  if (!isObject(value)) return false;
  return (
    isString(value.id) &&
    /^REF-\d{4}$/.test(value.id) &&
    isString(value.paymentId) &&
    isString(value.bookingId) &&
    isAmount(value.amount) &&
    (refundCategories as readonly unknown[]).includes(value.category) &&
    isString(value.reason) &&
    isInstant(value.requestedAt) &&
    isInstant(value.submittedAt) &&
    isInstant(value.completedAt) &&
    isString(value.actor)
  );
}

const isNote = (value: unknown): value is PaymentNote => isObject(value) && isInstant(value.at) && isString(value.actor) && isString(value.text);

const isReminder = (value: unknown): value is PaymentReminder =>
  isObject(value) &&
  isString(value.id) &&
  isInstant(value.at) &&
  isString(value.actor) &&
  isString(value.to) &&
  (reminderChannels as readonly unknown[]).includes(value.channel) &&
  isString(value.message);

const isExport = (value: unknown): value is PaymentExport =>
  isObject(value) && isInstant(value.at) && isString(value.file) && isString(value.scope) && typeof value.rows === "number";

const isListMap = <T>(value: unknown, check: (item: unknown) => item is T): value is Record<string, T[]> =>
  isObject(value) && Object.values(value).every((list) => Array.isArray(list) && list.every(check));

export function isPaymentsState(value: unknown): value is PaymentsState {
  return (
    isObject(value) &&
    Array.isArray(value.refunds) &&
    value.refunds.every(isRefund) &&
    isListMap(value.notes, isNote) &&
    isListMap(value.reminders, isReminder) &&
    Array.isArray(value.exports) &&
    value.exports.every(isExport)
  );
}

/* ---------- IDs & references ---------- */

const numberOf = (id: string) => Number(id.replace(/^\D+-/, "")) || 0;

/**
 * Owner refunds are numbered from REF-0301 so they never collide with cancellation refunds
 * (BK-10479 → REF-0218 … one per booking, see `refundIdFor`).
 */
export function nextOwnerRefundId(state: PaymentsState, taken: Iterable<string>) {
  const highest = Math.max(300, ...state.refunds.map((refund) => numberOf(refund.id)), ...[...taken].map(numberOf));
  return `REF-${String(highest + 1).padStart(4, "0")}`;
}

export function nextReminderId(state: PaymentsState) {
  const all = Object.values(state.reminders).flat();
  const highest = Math.max(11, ...all.map((reminder) => numberOf(reminder.id)));
  return `RMD-${String(highest + 1).padStart(4, "0")}`;
}

const ALPHABET = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Stable Stripe-style processor reference ("pi_3Qm8K2L9aX7bR4cD") for a payment or refund. */
export function processorRef(prefix: "pi" | "re", seed: string) {
  let hash = 2166136261;
  let out = "";
  for (let index = 0; out.length < 16; index += 1) {
    hash ^= seed.charCodeAt(index % seed.length) + index;
    hash = Math.imul(hash, 16777619) >>> 0;
    out += ALPHABET[hash % ALPHABET.length];
  }
  return `${prefix}_3Q${out}`;
}

/* ---------- Payment methods ---------- */

export interface MethodInfo {
  /** Filter group: "Visa", "Mastercard", "Apple Pay" … */
  brand: string;
  /** "Visa •••• 4242". */
  label: string;
  /** "Card payment · Stripe". */
  kind: string;
}

/** Client records store "Visa ending 4242"; payments show "Visa •••• 4242". */
export function methodInfo(raw: string): MethodInfo {
  const card = raw.match(/^(.*?) ending (\d{4})/);
  if (card) return { brand: card[1], label: `${card[1]} •••• ${card[2]}`, kind: `${card[1] === "Corporate card" ? "Corporate card" : "Card payment"} · Stripe` };
  if (/apple pay|google pay/i.test(raw)) return { brand: raw, label: raw, kind: "Wallet payment · Stripe" };
  return { brand: "Payment link", label: "Payment link", kind: "Hosted checkout · Stripe" };
}
