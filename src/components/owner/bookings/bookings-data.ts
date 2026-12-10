import { CALENDAR_TODAY, type CalendarEvent } from "@/components/owner/calendar/calendar-data";
import { formatTimeRange } from "@/components/owner/calendar/calendar-utils";
import { isIsoDate, type IsoDate } from "@/lib/date-range";

/**
 * Owner "Booking & Calendar" section (Figma 161:1218: All Bookings 57:8125, Owner Booking Details
 * 57:7880, Reschedule History 57:7637, Cancellation Details 57:7360, Refund Outcome 57:7100).
 *
 * Bookings themselves live in the Platform Calendar store (`calendar.events`), so Calendar,
 * Professionals, Clients and Bookings always show the same IDs, times and statuses. This file only
 * adds what the calendar does not keep: who changed a booking, from which slot, why, and the
 * cancellation record (`mypaydesk:owner:booking-calendar.records`).
 */

export const BOOKINGS_TODAY: IsoDate = CALENDAR_TODAY;

/** Platform totals from the Dashboard "Total Bookings" card (snapshot Oct 11, 2026). */
export const PLATFORM_BOOKINGS = { total: 2846, upcoming: 486, cancelled: 180 } as const;

export const changeRoles = ["Client", "Professional", "Owner"] as const;
export type ChangeRole = (typeof changeRoles)[number];

export interface BookingSlot {
  date: IsoDate;
  /** Minutes after midnight, America/New_York. */
  start: number;
  duration: number;
}

export interface BookingChange {
  /** "RS-0087". */
  id: string;
  /** ISO timestamp. */
  at: string;
  role: ChangeRole;
  actor: string;
  source: string;
  from: BookingSlot;
  to: BookingSlot;
  reason: string;
}

export const cancellationCategories = [
  "Client requested cancellation",
  "Professional unavailable",
  "Duplicate booking",
  "Payment issue",
  "Policy violation",
  "Other",
] as const;
export type CancellationCategory = (typeof cancellationCategories)[number];

export interface BookingCancellation {
  /** "CAN-0041". */
  id: string;
  at: string;
  role: ChangeRole;
  actor: string;
  source: string;
  category: CancellationCategory;
  reason: string;
  /** When the refund reached the client (the refund row itself comes from `paymentRowFor`). */
  refundedAt: string;
}

export interface BookingNote {
  at: string;
  actor: string;
  text: string;
}

export interface BookingEdit {
  at: string;
  actor: string;
  summary: string;
  reason: string;
}

export interface BookingMeta {
  changes: BookingChange[];
  cancellation?: BookingCancellation;
  notes: BookingNote[];
  edits: BookingEdit[];
}

export type BookingMetaMap = Record<string, BookingMeta>;

export const EMPTY_META: BookingMeta = { changes: [], notes: [], edits: [] };

const slot = (date: IsoDate, time: string, duration = 60): BookingSlot => {
  const [hours, minutes] = time.split(":").map(Number);
  return { date, start: hours * 60 + minutes, duration };
};

/**
 * Seeded history for the calendar's rescheduled and cancelled bookings. Times are UTC; ET is UTC−4.
 * BK-10480 matches the Dashboard activity feed ("Booking rescheduled · Updated by Liam Martin",
 * 10:32 AM today) and BK-10479 its refund (REF-0218, $60 to Grace Kim, 10:20 AM today).
 */
export const seedBookingMeta: BookingMetaMap = {
  "BK-10480": {
    ...EMPTY_META,
    changes: [
      {
        id: "RS-0085",
        at: "2026-10-11T14:32:00.000Z",
        role: "Client",
        actor: "Liam Martin",
        source: "Client self-service",
        from: slot("2026-10-08", "14:00"),
        to: slot("2026-10-10", "10:00"),
        reason: "Work travel moved; asked for a later slot",
      },
    ],
  },
  "BK-10489": {
    ...EMPTY_META,
    changes: [
      {
        id: "RS-0086",
        at: "2026-10-09T13:10:00.000Z",
        role: "Professional",
        actor: "Noah Patel",
        source: "Professional dashboard",
        from: slot("2026-10-12", "16:00"),
        to: slot("2026-10-13", "11:00"),
        reason: "Treatment room double-booked",
      },
    ],
  },
  "BK-10497": {
    ...EMPTY_META,
    changes: [
      {
        id: "RS-0087",
        at: "2026-10-10T13:14:00.000Z",
        role: "Client",
        actor: "Grace Kim",
        source: "Client self-service",
        from: slot("2026-10-15", "10:00"),
        to: slot("2026-10-16", "14:00"),
        reason: "Family commitment on the original day",
      },
    ],
  },
  "BK-10479": {
    ...EMPTY_META,
    cancellation: {
      id: "CAN-0040",
      at: "2026-10-08T13:30:00.000Z",
      role: "Client",
      actor: "Grace Kim",
      source: "Client self-service",
      category: "Client requested cancellation",
      reason: "Feeling unwell; cancelled inside the free window",
      refundedAt: "2026-10-11T14:20:00.000Z",
    },
  },
  "BK-10492": {
    ...EMPTY_META,
    cancellation: {
      id: "CAN-0041",
      at: "2026-10-10T16:00:00.000Z",
      role: "Professional",
      actor: "Ethan Cole",
      source: "Professional dashboard",
      category: "Professional unavailable",
      reason: "Professional unavailable; full refund issued",
      refundedAt: "2026-10-10T17:15:00.000Z",
    },
    notes: [
      { at: "2026-10-10T16:20:00.000Z", actor: "Alex Morgan", text: "Checked with Ethan Cole: clinic closure, not a no-show. Offered Maya Chen a priority slot." },
    ],
  },
};

/* ---------- Validation (localStorage is user-editable) ---------- */

const isString = (value: unknown): value is string => typeof value === "string";
const isRole = (value: unknown): value is ChangeRole => (changeRoles as readonly unknown[]).includes(value);

function isSlot(value: unknown): value is BookingSlot {
  if (typeof value !== "object" || value === null) return false;
  const item = value as BookingSlot;
  return isIsoDate(item.date) && Number.isInteger(item.start) && Number.isInteger(item.duration) && item.duration > 0;
}

function isChange(value: unknown): value is BookingChange {
  if (typeof value !== "object" || value === null) return false;
  const item = value as BookingChange;
  return [item.id, item.at, item.actor, item.source, item.reason].every(isString) && isRole(item.role) && isSlot(item.from) && isSlot(item.to);
}

function isCancellation(value: unknown): value is BookingCancellation {
  if (typeof value !== "object" || value === null) return false;
  const item = value as BookingCancellation;
  return (
    [item.id, item.at, item.actor, item.source, item.reason, item.refundedAt].every(isString) &&
    isRole(item.role) &&
    (cancellationCategories as readonly string[]).includes(item.category)
  );
}

const isEntry = (keys: readonly string[]) => (value: unknown) =>
  typeof value === "object" && value !== null && keys.every((key) => isString((value as Record<string, unknown>)[key]));

function isMeta(value: unknown): value is BookingMeta {
  if (typeof value !== "object" || value === null) return false;
  const item = value as BookingMeta;
  return (
    Array.isArray(item.changes) &&
    item.changes.every(isChange) &&
    (item.cancellation === undefined || isCancellation(item.cancellation)) &&
    Array.isArray(item.notes) &&
    item.notes.every(isEntry(["at", "actor", "text"])) &&
    Array.isArray(item.edits) &&
    item.edits.every(isEntry(["at", "actor", "summary", "reason"]))
  );
}

export function isMetaMap(value: unknown): value is BookingMetaMap {
  return typeof value === "object" && value !== null && !Array.isArray(value) && Object.values(value).every(isMeta);
}

/* ---------- Display status ---------- */

export const bookingStatuses = ["Confirmed", "Pending", "Rescheduled", "Completed", "Cancelled"] as const;
export type BookingStatus = (typeof bookingStatuses)[number];

/** Calendar status + date → what the booking tables show ("Completed" once a kept session is past). */
export function bookingStatus(event: CalendarEvent): BookingStatus {
  if (event.status === "Cancelled") return "Cancelled";
  if (event.date < BOOKINGS_TODAY && event.status !== "Pending") return "Completed";
  return event.status;
}

/** Bookings whose time has passed, or that were cancelled, are kept as read-only records. */
export const isReadOnly = (status: BookingStatus) => status === "Completed" || status === "Cancelled";

export function routeMatchesBooking(id: string, routeId: string) {
  return id.toLowerCase() === decodeURIComponent(routeId).trim().toLowerCase();
}

/* ---------- Formatting ---------- */

const slotDateFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const shortDateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** "Mon, Oct 12, 2026" (Figma "Mon, 12 Oct 2026", in the portal's US date order). */
export const formatSlotDate = (date: IsoDate) => slotDateFmt.format(new Date(`${date}T00:00:00Z`));
/** "Oct 12, 2026 · 10:00 AM – 11:00 AM". */
export const formatSlot = (slot: BookingSlot) => `${shortDateFmt.format(new Date(`${slot.date}T00:00:00Z`))} · ${formatTimeRange(slot)}`;
