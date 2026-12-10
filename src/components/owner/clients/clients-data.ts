import type { PillTone } from "@/components/owner/shared/StatusPill";
import type { IsoDate } from "@/lib/date-range";
import { toSlug } from "@/lib/slug";

/**
 * Seed directory for the Owner "Clients" section (Figma 161:1217). The ten clients who appear on
 * the Dashboard and Platform Calendar keep the same names and emails, so their bookings, payments,
 * reschedules and cancellations are read straight from the calendar store.
 */

export const clientStatuses = ["Active", "Inactive", "Restricted", "Suspended"] as const;
export type ClientStatus = (typeof clientStatuses)[number];

export const clientSegments = ["VIP", "Frequent", "New", "Corporate", "At risk"] as const;
export type ClientSegment = (typeof clientSegments)[number];

export const clientStatusTone: Record<ClientStatus, PillTone> = {
  Active: "lavender",
  Inactive: "neutral",
  Restricted: "warning",
  Suspended: "danger",
};

export interface ClientActivity {
  /** ISO timestamp. */
  at: string;
  kind: "account" | "note" | "payment" | "intake";
  title: string;
  detail: string;
  actor: string;
  result: "Completed" | "Updated" | "Flagged" | "Note";
}

export interface ClientRecord {
  id: string;
  slug: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  timezone: string;
  status: ClientStatus;
  segments: ClientSegment[];
  joinedAt: IsoDate;
  lastActiveAt: string;
  /** Bookings and spend before the seeded calendar window (lifetime totals). */
  pastBookings: number;
  pastSpend: number;
  paymentMethod: string;
  /** Owner's request to see professional-held intake answers. */
  intakeRequest: { status: "none" | "requested"; at?: string; reason?: string };
  activity: ClientActivity[];
}

/** Directory snapshot (Dashboard: "Registered clients 10,232"). The seed is a sample of them. */
export const PLATFORM_CLIENT_TOTAL = 10232;
export const CLIENTS_TODAY: IsoDate = "2026-10-11";

const OWNER = "Alex Morgan";

function client(
  id: string,
  name: string,
  details: Omit<ClientRecord, "id" | "slug" | "name" | "intakeRequest" | "activity" | "lastActiveAt" | "timezone"> & {
    timezone?: string;
    lastActiveAt?: string;
    activity?: ClientActivity[];
  },
): ClientRecord {
  return {
    id,
    slug: toSlug(name),
    name,
    timezone: details.timezone ?? "America/New_York",
    lastActiveAt: details.lastActiveAt ?? "2026-10-10T18:20:00.000Z",
    intakeRequest: { status: "none" },
    activity: details.activity ?? [
      { at: `${details.joinedAt}T16:00:00.000Z`, kind: "account", title: "Account created", detail: `${name} signed up as a client`, actor: name, result: "Completed" },
    ],
    ...details,
  };
}

export const seedClients: ClientRecord[] = [
  client("CL-20481", "Maya Chen", {
    email: "maya.chen@email.com",
    phone: "+1 (917) 555-0142",
    location: "New York, NY",
    status: "Active",
    segments: ["Frequent", "VIP"],
    joinedAt: "2025-12-02",
    lastActiveAt: "2026-10-11T13:42:00.000Z",
    pastBookings: 9,
    pastSpend: 1080,
    paymentMethod: "Visa ending 4242",
    activity: [
      { at: "2026-10-11T13:42:00.000Z", kind: "account", title: "Profile updated", detail: "Phone number changed by the client", actor: "Maya Chen", result: "Updated" },
      { at: "2026-09-18T15:10:00.000Z", kind: "note", title: "Owner note", detail: "Prefers morning video sessions; flagged as high-value referral source.", actor: OWNER, result: "Note" },
      { at: "2025-12-02T16:00:00.000Z", kind: "account", title: "Account created", detail: "Maya Chen signed up as a client", actor: "Maya Chen", result: "Completed" },
    ],
  }),
  client("CL-20476", "Emma Wilson", {
    email: "emma.w@email.com",
    phone: "+1 (617) 555-0175",
    location: "Boston, MA",
    status: "Active",
    segments: ["Frequent"],
    joinedAt: "2026-01-20",
    lastActiveAt: "2026-10-11T13:16:00.000Z",
    pastBookings: 14,
    pastSpend: 1190,
    paymentMethod: "Mastercard ending 5100",
  }),
  client("CL-20463", "Lucas Brown", {
    email: "lucas.brown@email.com",
    phone: "+1 (312) 555-0168",
    location: "Chicago, IL",
    timezone: "America/Chicago",
    status: "Active",
    segments: [],
    joinedAt: "2026-03-05",
    pastBookings: 4,
    pastSpend: 440,
    paymentMethod: "Visa ending 1881",
  }),
  client("CL-20458", "Ava Davis", {
    email: "ava.davis@email.com",
    phone: "+1 (415) 555-0123",
    location: "San Francisco, CA",
    timezone: "America/Los_Angeles",
    status: "Active",
    segments: ["New"],
    joinedAt: "2026-09-28",
    pastBookings: 0,
    pastSpend: 0,
    paymentMethod: "Apple Pay",
  }),
  client("CL-20479", "Sofia Garcia", {
    email: "sofia.g@email.com",
    phone: "+1 (305) 555-0190",
    location: "Miami, FL",
    status: "Active",
    segments: ["VIP"],
    joinedAt: "2026-10-11",
    lastActiveAt: "2026-10-11T12:54:00.000Z",
    pastBookings: 0,
    pastSpend: 0,
    paymentMethod: "Visa ending 7710",
  }),
  client("CL-20412", "Grace Kim", {
    email: "grace.kim@email.com",
    phone: "+1 (206) 555-0137",
    location: "Seattle, WA",
    timezone: "America/Los_Angeles",
    status: "Active",
    segments: ["Frequent"],
    joinedAt: "2025-11-14",
    pastBookings: 11,
    pastSpend: 960,
    paymentMethod: "Amex ending 0005",
    activity: [
      { at: "2026-10-11T14:20:00.000Z", kind: "payment", title: "Refund completed", detail: "REF-0218 · $60.00 returned for cancelled BK-10479", actor: "System", result: "Completed" },
      { at: "2025-11-14T16:00:00.000Z", kind: "account", title: "Account created", detail: "Grace Kim signed up as a client", actor: "Grace Kim", result: "Completed" },
    ],
  }),
  client("CL-20398", "Oliver Scott", {
    email: "oliver.scott@email.com",
    phone: "+1 (646) 555-0181",
    location: "Brooklyn, NY",
    status: "Restricted",
    segments: ["At risk"],
    joinedAt: "2026-02-11",
    lastActiveAt: "2026-10-09T20:05:00.000Z",
    pastBookings: 6,
    pastSpend: 610,
    paymentMethod: "Visa ending 0341 (declined)",
    activity: [
      { at: "2026-10-09T20:10:00.000Z", kind: "account", title: "Account restricted", detail: "PAY-8019 failed · new bookings need upfront payment", actor: "System", result: "Flagged" },
      { at: "2026-10-09T20:05:00.000Z", kind: "payment", title: "Payment failed", detail: "PAY-8019 · $180.00 card declined", actor: "System", result: "Flagged" },
      { at: "2026-02-11T16:00:00.000Z", kind: "account", title: "Account created", detail: "Oliver Scott signed up as a client", actor: "Oliver Scott", result: "Completed" },
    ],
  }),
  client("CL-20441", "Liam Martin", {
    email: "liam.martin@email.com",
    phone: "+1 (202) 555-0156",
    location: "Washington, DC",
    status: "Active",
    segments: ["Corporate"],
    joinedAt: "2026-04-07",
    pastBookings: 5,
    pastSpend: 720,
    paymentMethod: "Corporate card ending 9921",
  }),
  client("CL-20433", "Chloe Nguyen", {
    email: "chloe.nguyen@email.com",
    phone: "+1 (512) 555-0114",
    location: "Austin, TX",
    timezone: "America/Chicago",
    status: "Active",
    segments: [],
    joinedAt: "2026-05-19",
    pastBookings: 3,
    pastSpend: 255,
    paymentMethod: "Google Pay",
  }),
  client("CL-20427", "Henry Walker", {
    email: "henry.walker@email.com",
    phone: "+1 (720) 555-0172",
    location: "Denver, CO",
    timezone: "America/Denver",
    status: "Active",
    segments: ["Frequent"],
    joinedAt: "2026-02-25",
    pastBookings: 8,
    pastSpend: 640,
    paymentMethod: "Visa ending 3056",
  }),
  client("CL-20467", "Isla Turner", {
    email: "isla.turner@email.com",
    phone: "+1 (503) 555-0149",
    location: "Portland, OR",
    timezone: "America/Los_Angeles",
    status: "Active",
    segments: ["New"],
    joinedAt: "2026-10-06",
    pastBookings: 1,
    pastSpend: 95,
    paymentMethod: "Visa ending 6612",
  }),
  client("CL-20355", "Ryan Cooper", {
    email: "ryan.cooper@email.com",
    phone: "+1 (469) 555-0108",
    location: "Dallas, TX",
    timezone: "America/Chicago",
    status: "Suspended",
    segments: ["At risk"],
    joinedAt: "2025-12-29",
    lastActiveAt: "2026-08-30T14:00:00.000Z",
    pastBookings: 7,
    pastSpend: 520,
    paymentMethod: "Mastercard ending 8801",
    activity: [
      { at: "2026-09-02T15:00:00.000Z", kind: "account", title: "Account suspended", detail: "Three chargebacks in 60 days · under review with finance", actor: OWNER, result: "Flagged" },
      { at: "2025-12-29T16:00:00.000Z", kind: "account", title: "Account created", detail: "Ryan Cooper signed up as a client", actor: "Ryan Cooper", result: "Completed" },
    ],
  }),
  client("CL-20389", "Mia Rodriguez", {
    email: "mia.rodriguez@email.com",
    phone: "+1 (602) 555-0161",
    location: "Phoenix, AZ",
    timezone: "America/Phoenix",
    status: "Active",
    segments: ["Corporate", "Frequent"],
    joinedAt: "2026-01-08",
    pastBookings: 12,
    pastSpend: 1340,
    paymentMethod: "Corporate card ending 4410",
  }),
  client("CL-20302", "Daniel Park", {
    email: "daniel.park@email.com",
    phone: "+1 (408) 555-0119",
    location: "San Jose, CA",
    timezone: "America/Los_Angeles",
    status: "Inactive",
    segments: [],
    joinedAt: "2025-10-30",
    lastActiveAt: "2026-02-14T11:00:00.000Z",
    pastBookings: 2,
    pastSpend: 170,
    paymentMethod: "No saved card",
  }),
  client("CL-20470", "Zara Ahmed", {
    email: "zara.ahmed@email.com",
    phone: "+1 (215) 555-0133",
    location: "Philadelphia, PA",
    status: "Active",
    segments: ["New"],
    joinedAt: "2026-10-08",
    pastBookings: 0,
    pastSpend: 0,
    paymentMethod: "Visa ending 2208",
  }),
  client("CL-20418", "Leo Wright", {
    email: "leo.wright@email.com",
    phone: "+1 (404) 555-0186",
    location: "Atlanta, GA",
    status: "Active",
    segments: ["VIP"],
    joinedAt: "2026-03-17",
    pastBookings: 10,
    pastSpend: 1520,
    paymentMethod: "Amex ending 1009",
  }),
];

/** Lookup by route segment: slug (links across the portal) or client ID. */
export function matchesClientRoute(record: ClientRecord, routeId: string) {
  const id = decodeURIComponent(routeId).toLowerCase();
  return record.slug === id || record.id.toLowerCase() === id;
}
