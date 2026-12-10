"use client";

import { useCallback, useMemo } from "react";
import { CALENDAR_TODAY, type CalendarEvent } from "@/components/owner/calendar/calendar-data";
import {
  DIRECTORY_TODAY,
  integrationProviders,
  planNames,
  professionalStatuses,
  seedProfessionals,
  sessionModes,
  specialties,
  type PlanName,
  type ProfessionalActivity,
  type ProfessionalRecord,
  type ProfessionalService,
  type ProfessionalStatus,
  type Specialty,
} from "@/components/owner/professionals/professionals-data";
import type { OwnerRefund } from "@/components/owner/payments/payments-data";
import { ownerRefundsByBooking, refundedTotal, usePaymentRecords } from "@/components/owner/payments/use-payment-records";
import { EMAIL_PATTERN } from "@/lib/owner-accounts";
import { isIsoDate } from "@/lib/date-range";
import { storageKeys, usePersistentState } from "@/lib/owner-storage";
import { toSlug } from "@/lib/slug";

/* ---------- Records (`mypaydesk:owner:professionals.records`) ---------- */

const isString = (value: unknown): value is string => typeof value === "string";

function isService(value: unknown): value is ProfessionalService {
  if (typeof value !== "object" || value === null) return false;
  const service = value as ProfessionalService;
  return (
    isString(service.name) &&
    Number.isFinite(service.duration) &&
    Number.isFinite(service.price) &&
    (sessionModes as readonly string[]).includes(service.mode) &&
    typeof service.active === "boolean"
  );
}

function isRecord(value: unknown): value is ProfessionalRecord {
  if (typeof value !== "object" || value === null) return false;
  const record = value as ProfessionalRecord;
  return (
    [record.id, record.slug, record.name, record.email, record.phone, record.businessName, record.location, record.timezone, record.lastActiveAt].every(isString) &&
    (professionalStatuses as readonly string[]).includes(record.status) &&
    (planNames as readonly string[]).includes(record.plan) &&
    (specialties as readonly string[]).includes(record.specialty) &&
    isIsoDate(record.joinedAt) &&
    Number.isFinite(record.pastBookings) &&
    (record.rating === null || Number.isFinite(record.rating)) &&
    Array.isArray(record.services) &&
    record.services.every(isService) &&
    Array.isArray(record.integrations) &&
    record.integrations.every((item) => (integrationProviders as readonly string[]).includes(item?.provider) && typeof item.connected === "boolean") &&
    Array.isArray(record.activity) &&
    record.activity.every((item) => isString(item?.at) && isString(item.title) && isString(item.detail) && isString(item.actor) && ["Completed", "Updated", "Flagged"].includes(item.result))
  );
}

function isRecordList(value: unknown): value is ProfessionalRecord[] {
  return Array.isArray(value) && value.every(isRecord);
}

const OWNER = "Alex Morgan";

function entry(title: string, detail: string, result: ProfessionalActivity["result"] = "Updated", actor = OWNER): ProfessionalActivity {
  return { at: new Date().toISOString(), title, detail, actor, result };
}

export interface InviteDraft {
  name: string;
  email: string;
  businessName: string;
  specialty: Specialty | "";
  plan: PlanName;
  phone: string;
  location: string;
}

export interface ProfileDraft {
  email: string;
  phone: string;
  businessName: string;
  specialty: Specialty | "";
  location: string;
  services: ProfessionalService[];
}

export type FieldErrors = Record<string, string>;

const PHONE_PATTERN = /^\+?[\d\s().-]{7,20}$/;

export function validateInvite(draft: InviteDraft, records: readonly ProfessionalRecord[]): FieldErrors {
  const errors: FieldErrors = {};
  const name = draft.name.trim();
  if (name.length < 2) errors.name = "Enter the professional's full name.";
  else if (records.some((record) => record.slug === toSlug(name))) errors.name = "A professional with this name already exists.";
  const email = draft.email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) errors.email = "Enter a valid email address.";
  else if (records.some((record) => record.email.toLowerCase() === email)) errors.email = "This email is already registered.";
  if (!draft.businessName.trim()) errors.businessName = "Enter a business or practice name.";
  if (!draft.specialty) errors.specialty = "Choose a specialty.";
  if (draft.phone.trim() && !PHONE_PATTERN.test(draft.phone.trim())) errors.phone = "Enter a valid phone number.";
  return errors;
}

export function validateProfile(draft: ProfileDraft, records: readonly ProfessionalRecord[], selfId: string): FieldErrors {
  const errors: FieldErrors = {};
  const email = draft.email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) errors.email = "Enter a valid email address.";
  else if (records.some((record) => record.id !== selfId && record.email.toLowerCase() === email)) errors.email = "Another professional uses this email.";
  if (!PHONE_PATTERN.test(draft.phone.trim())) errors.phone = "Enter a valid phone number.";
  if (!draft.businessName.trim()) errors.businessName = "Enter a business or practice name.";
  if (!draft.specialty) errors.specialty = "Choose a specialty.";
  if (!draft.location.trim()) errors.location = "Enter a location.";
  if (draft.services.length === 0) errors.services = "Keep at least one service.";
  const names = new Set<string>();
  draft.services.forEach((service, index) => {
    const name = service.name.trim();
    if (!name) errors[`service-${index}-name`] = "Name the service.";
    else if (names.has(name.toLowerCase())) errors[`service-${index}-name`] = "Service names must be unique.";
    names.add(name.toLowerCase());
    if (!Number.isFinite(service.price) || service.price < 0 || service.price > 5000) errors[`service-${index}-price`] = "Price must be $0 – $5,000.";
    if (!Number.isInteger(service.duration) || service.duration < 15 || service.duration > 240) errors[`service-${index}-duration`] = "15 – 240 min.";
  });
  return errors;
}

export function useProfessionals() {
  const [records, setRecords] = usePersistentState<ProfessionalRecord[]>(storageKeys.professionalsRecords, seedProfessionals, isRecordList);

  const patchRecord = useCallback(
    (id: string, change: (record: ProfessionalRecord) => Partial<ProfessionalRecord>, log: ProfessionalActivity) =>
      setRecords((previous) =>
        previous.map((record) => (record.id === id ? { ...record, ...change(record), activity: [log, ...record.activity] } : record)),
      ),
    [setRecords],
  );

  const changeStatus = useCallback(
    (id: string, next: ProfessionalStatus, reason: string) =>
      patchRecord(
        id,
        () => ({ status: next }),
        entry(
          next === "Active" ? "Account activated" : next === "Suspended" ? "Account suspended" : next === "Inactive" ? "Account deactivated" : "Verification reopened",
          reason ? `Status set to ${next} · ${reason}` : `Status set to ${next}`,
          next === "Suspended" ? "Flagged" : "Updated",
        ),
      ),
    [patchRecord],
  );

  const verify = useCallback(
    (id: string, note: string) =>
      patchRecord(id, () => ({ status: "Active" }), entry("Professional verified", note ? `Approved by ${OWNER} · ${note}` : `Approved by ${OWNER}`, "Completed")),
    [patchRecord],
  );

  const updateProfile = useCallback(
    (id: string, draft: ProfileDraft) =>
      patchRecord(
        id,
        () => ({
          email: draft.email.trim(),
          phone: draft.phone.trim(),
          businessName: draft.businessName.trim(),
          specialty: draft.specialty as Specialty,
          location: draft.location.trim(),
          services: draft.services.map((service) => ({ ...service, name: service.name.trim() })),
        }),
        entry("Profile updated", "Contact details, services or rates edited by owner"),
      ),
    [patchRecord],
  );

  const toggleService = useCallback(
    (id: string, serviceName: string) =>
      patchRecord(
        id,
        (record) => ({
          services: record.services.map((service) => (service.name === serviceName ? { ...service, active: !service.active } : service)),
        }),
        entry("Event type updated", `${serviceName} ${records.find((r) => r.id === id)?.services.find((s) => s.name === serviceName)?.active ? "paused" : "resumed"} by owner`),
      ),
    [patchRecord, records],
  );

  const changePlan = useCallback(
    (id: string, plan: PlanName, from: PlanName) =>
      patchRecord(id, () => ({ plan }), entry("Subscription changed", `${from} → ${plan} by owner`, "Updated")),
    [patchRecord],
  );

  const syncIntegration = useCallback(
    (id: string, provider: string) =>
      patchRecord(
        id,
        (record) => ({
          integrations: record.integrations.map((item) => (item.provider === provider ? { ...item, lastSyncAt: new Date().toISOString() } : item)),
        }),
        entry("Integration synced", `${provider} sync triggered by owner`, "Completed"),
      ),
    [patchRecord],
  );

  const disconnectIntegration = useCallback(
    (id: string, provider: string) =>
      patchRecord(
        id,
        (record) => ({
          integrations: record.integrations.map((item) => (item.provider === provider ? { provider: item.provider, connected: false } : item)),
        }),
        entry("Integration disconnected", `${provider} disconnected by owner`, "Flagged"),
      ),
    [patchRecord],
  );

  const invite = useCallback(
    (draft: InviteDraft) => {
      const number = Math.max(1000, ...records.map((record) => Number(record.id.replace("PRO-", "")) || 0)) + 1;
      const name = draft.name.trim().replace(/\s+/g, " ");
      const created: ProfessionalRecord = {
        id: `PRO-${number}`,
        slug: toSlug(name),
        name,
        email: draft.email.trim().toLowerCase(),
        phone: draft.phone.trim() || "Not provided",
        businessName: draft.businessName.trim(),
        specialty: draft.specialty as Specialty,
        location: draft.location.trim() || "Not provided",
        timezone: "America/New_York",
        status: "Pending verification",
        plan: draft.plan,
        joinedAt: DIRECTORY_TODAY,
        lastActiveAt: new Date().toISOString(),
        pastBookings: 0,
        rating: null,
        services: [],
        integrations: integrationProviders.map((provider) => ({ provider, connected: false })),
        activity: [entry("Invitation sent", `Invited by ${OWNER} to join on the ${draft.plan} plan`, "Completed")],
      };
      setRecords((previous) => [created, ...previous]);
      return created;
    },
    [records, setRecords],
  );

  return { records, changeStatus, verify, updateProfile, toggleService, changePlan, syncIntegration, disconnectIntegration, invite };
}

/* ---------- Directory filters (`mypaydesk:owner:professionals.filters`) ---------- */

export const ALL = "all";
export const sortOptions = {
  newest: "Newest first",
  oldest: "Oldest first",
  name: "Name A–Z",
  bookings: "Most bookings",
} as const;
export type SortKey = keyof typeof sortOptions;

export interface DirectoryFilters {
  query: string;
  status: string;
  specialty: string;
  plan: string;
  sort: SortKey;
}

const SEED_FILTERS: DirectoryFilters = { query: "", status: ALL, specialty: ALL, plan: ALL, sort: "newest" };

function isFilters(value: unknown): value is DirectoryFilters {
  if (typeof value !== "object" || value === null) return false;
  const filters = value as DirectoryFilters;
  return [filters.query, filters.status, filters.specialty, filters.plan].every(isString) && filters.sort in sortOptions;
}

export function useDirectoryFilters() {
  const [filters, setFilters, reset] = usePersistentState(storageKeys.professionalsFilters, SEED_FILTERS, isFilters);
  const patch = useCallback((next: Partial<DirectoryFilters>) => setFilters((previous) => ({ ...previous, ...next })), [setFilters]);
  const active = filters.query.trim() !== "" || filters.status !== ALL || filters.specialty !== ALL || filters.plan !== ALL;
  return { filters, patch, reset, active };
}

export function applyDirectoryFilters(
  records: readonly ProfessionalRecord[],
  filters: DirectoryFilters,
  bookingCount: (record: ProfessionalRecord) => number,
) {
  const needle = filters.query.trim().toLowerCase();
  const list = records.filter((record) => {
    if (filters.status !== ALL && record.status !== filters.status) return false;
    if (filters.specialty !== ALL && record.specialty !== filters.specialty) return false;
    if (filters.plan !== ALL && record.plan !== filters.plan) return false;
    if (!needle) return true;
    return [record.name, record.email, record.id, record.specialty, record.businessName, ...record.services.map((service) => service.name)]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });
  const sorters: Record<SortKey, (a: ProfessionalRecord, b: ProfessionalRecord) => number> = {
    newest: (a, b) => b.joinedAt.localeCompare(a.joinedAt) || b.id.localeCompare(a.id),
    oldest: (a, b) => a.joinedAt.localeCompare(b.joinedAt) || a.id.localeCompare(b.id),
    name: (a, b) => a.name.localeCompare(b.name),
    bookings: (a, b) => bookingCount(b) - bookingCount(a),
  };
  return [...list].sort(sorters[filters.sort]);
}

/* ---------- Detail tab filters (`mypaydesk:owner:professionals.detailFilters`) ---------- */

export interface DetailFilters {
  bookingsQuery: string;
  bookingsStatus: string;
  paymentsQuery: string;
  paymentsStatus: string;
  activityQuery: string;
}

const SEED_DETAIL_FILTERS: DetailFilters = { bookingsQuery: "", bookingsStatus: ALL, paymentsQuery: "", paymentsStatus: ALL, activityQuery: "" };

function isDetailFilters(value: unknown): value is DetailFilters {
  if (typeof value !== "object" || value === null) return false;
  const filters = value as DetailFilters;
  return [filters.bookingsQuery, filters.bookingsStatus, filters.paymentsQuery, filters.paymentsStatus, filters.activityQuery].every(isString);
}

/** Search/filter text on the Bookings, Payments and Activity tabs (shared across professionals). */
export function useDetailFilters() {
  const [filters, setFilters] = usePersistentState(storageKeys.professionalsDetailFilters, SEED_DETAIL_FILTERS, isDetailFilters);
  const patch = useCallback((next: Partial<DetailFilters>) => setFilters((previous) => ({ ...previous, ...next })), [setFilters]);
  return { filters, patch };
}

/* ---------- Bookings & payments derived from the Platform Calendar store ---------- */

export function professionalSessions(events: readonly CalendarEvent[], record: ProfessionalRecord) {
  return events
    .filter((event) => event.kind === "session" && event.professional === record.name)
    .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
}

export function servicePrice(record: ProfessionalRecord, service: string | undefined) {
  return record.services.find((item) => item.name === service)?.price ?? 0;
}

export type PaymentStatus = "Paid" | "Refunded" | "Pending" | "Failed";

export interface PaymentRow {
  id: string;
  bookingId: string;
  client: string;
  service: string;
  date: CalendarEvent["date"];
  amount: number;
  fee: number;
  status: PaymentStatus;
  kind: "payment" | "refund";
}

/** Matches the Dashboard's Recent transactions where the same booking appears there. */
const knownPayments: Record<string, string> = {
  "BK-10482": "PAY-8024",
  "BK-10483": "PAY-8023",
  "BK-10485": "PAY-8022",
  "BK-10472": "PAY-8019",
  "BK-10479": "REF-0218",
};

/** Card charges that failed at checkout (Dashboard "Recent transactions": PAY-8019 Failed). */
const failedPayments = new Set(["BK-10472"]);

export const PLATFORM_FEE_RATE = 0.05;

const bookingNumber = (bookingId: string) => Number(bookingId.replace(/^BK-/i, ""));

/**
 * The card charge for a booking. Dashboard IDs win; the rest are numbered from 8072 up (BK-10472 →
 * PAY-8072) so they never collide with the Dashboard's PAY-8019 … PAY-8024.
 */
export function paymentIdFor(bookingId: string) {
  const known = knownPayments[bookingId];
  return known?.startsWith("PAY-") ? known : `PAY-${bookingNumber(bookingId) - 2400}`;
}

/** The refund issued when a booking is cancelled (Dashboard: BK-10479 → REF-0218). */
export function refundIdFor(bookingId: string) {
  const known = knownPayments[bookingId];
  return known?.startsWith("REF-") ? known : `REF-${String(bookingNumber(bookingId) - 10260).padStart(4, "0")}`;
}

/**
 * One booking → its payment (or refund) row. Shared by the Professional and Client payment tabs.
 * `ownerRefunds` are refunds issued from Payments & Refunds: once they cover the whole payment the
 * row becomes a refund row (like a cancellation); a partial refund leaves the payment Paid.
 */
export function paymentRowFor(event: CalendarEvent, amount: number, ownerRefunds: readonly OwnerRefund[] = []): PaymentRow {
  const cancelled = event.status === "Cancelled";
  const last = ownerRefunds.at(-1);
  if (!cancelled && last && amount > 0 && refundedTotal(ownerRefunds) >= amount) {
    return { id: last.id, bookingId: event.id, client: event.client ?? "", service: event.service ?? "", date: event.date, amount: -amount, fee: 0, status: "Refunded", kind: "refund" };
  }
  // Clients pay at booking, so confirmed (and rescheduled) bookings are already paid.
  const failed = !cancelled && failedPayments.has(event.id);
  const status: PaymentStatus = cancelled ? "Refunded" : failed ? "Failed" : event.status === "Pending" ? "Pending" : "Paid";
  return {
    id: cancelled ? refundIdFor(event.id) : paymentIdFor(event.id),
    bookingId: event.id,
    client: event.client ?? "",
    service: event.service ?? "",
    date: event.date,
    amount: cancelled ? -amount : amount,
    fee: cancelled || failed ? 0 : Math.round(amount * PLATFORM_FEE_RATE * 100) / 100,
    status,
    kind: cancelled ? "refund" : "payment",
  };
}

export function professionalPayments(
  events: readonly CalendarEvent[],
  record: ProfessionalRecord,
  refunds: ReadonlyMap<string, readonly OwnerRefund[]> = new Map(),
): PaymentRow[] {
  return professionalSessions(events, record)
    .map((event) => paymentRowFor(event, servicePrice(record, event.service), refunds.get(event.id)))
    .reverse();
}

export function useProfessionalStats(record: ProfessionalRecord | null, events: readonly CalendarEvent[]) {
  const { state: paymentRecords } = usePaymentRecords();
  return useMemo(() => {
    if (!record) return null;
    const sessions = professionalSessions(events, record);
    const payments = professionalPayments(events, record, ownerRefundsByBooking(paymentRecords));
    const live = sessions.filter((event) => event.status !== "Cancelled");
    return {
      sessions,
      payments,
      totalBookings: record.pastBookings + live.length,
      upcoming: live.filter((event) => event.date >= CALENDAR_TODAY),
      processed: payments.filter((row) => row.status === "Paid").reduce((sum, row) => sum + row.amount, 0) + record.pastBookings * (record.services[0]?.price ?? 0),
    };
  }, [record, events, paymentRecords]);
}

/** Bookings this professional has in the calendar store + historical count (for sorting/table). */
export function bookingTotal(record: ProfessionalRecord, events: readonly CalendarEvent[]) {
  return record.pastBookings + events.filter((event) => event.kind === "session" && event.professional === record.name && event.status !== "Cancelled").length;
}
