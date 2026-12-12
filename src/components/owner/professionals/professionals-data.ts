import type { PillTone } from "@/components/owner/shared/StatusPill";
import type { IsoDate } from "@/lib/date-range";
import { toSlug } from "@/lib/slug";

/**
 * Seed directory for the Owner "Professionals" section (Figma 161:1216). The six professionals
 * who appear on the Dashboard and Platform Calendar are here with the same names and services,
 * so bookings and payments on their detail pages come straight from the calendar store.
 */

export const professionalStatuses = ["Active", "Pending verification", "Suspended", "Inactive"] as const;
export type ProfessionalStatus = (typeof professionalStatuses)[number];

export const planNames = ["Starter", "Pro", "Business"] as const;
export type PlanName = (typeof planNames)[number];

export const specialties = [
  "Business advisory",
  "Physiotherapy",
  "Career coaching",
  "Wellness",
  "Design",
  "Strategy consulting",
  "Nutrition",
  "Legal advisory",
  "Fitness training",
  "Mental health",
] as const;
export type Specialty = (typeof specialties)[number];

export const sessionModes = ["Video call", "In person"] as const;
export type ServiceMode = (typeof sessionModes)[number];

export interface ProfessionalService {
  name: string;
  /** Minutes. */
  duration: number;
  /** USD per session. */
  price: number;
  mode: ServiceMode;
  active: boolean;
}

export const integrationProviders = ["Zoom", "Google Meet", "Google Calendar", "Microsoft Outlook"] as const;
export type IntegrationProvider = (typeof integrationProviders)[number];

export interface ProfessionalIntegration {
  provider: IntegrationProvider;
  connected: boolean;
  account?: string;
  connectedAt?: IsoDate;
  /** ISO timestamp. */
  lastSyncAt?: string;
}

export interface ProfessionalActivity {
  /** ISO timestamp. */
  at: string;
  title: string;
  detail: string;
  actor: string;
  result: "Completed" | "Updated" | "Flagged";
}

export interface ProfessionalRecord {
  id: string;
  slug: string;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  specialty: Specialty;
  location: string;
  timezone: string;
  status: ProfessionalStatus;
  plan: PlanName;
  joinedAt: IsoDate;
  lastActiveAt: string;
  /** Bookings before the seeded calendar window (shown in lifetime totals). */
  pastBookings: number;
  rating: number | null;
  services: ProfessionalService[];
  integrations: ProfessionalIntegration[];
  activity: ProfessionalActivity[];
}

export const plans: Record<PlanName, { price: number; eventTypes: number; bookings: number | null; features: readonly string[] }> = {
  Starter: { price: 19, eventTypes: 2, bookings: 40, features: ["2 event types", "40 bookings / month", "Email reminders", "Stripe payouts"] },
  Pro: { price: 49, eventTypes: 6, bookings: 200, features: ["6 event types", "200 bookings / month", "Video meeting integrations", "Calendar two-way sync"] },
  Business: { price: 99, eventTypes: 20, bookings: null, features: ["20 event types", "Unlimited bookings", "Team calendars & routing", "Priority support"] },
};

export const statusTone: Record<ProfessionalStatus, PillTone> = {
  Active: "lavender",
  "Pending verification": "neutral",
  Suspended: "danger",
  Inactive: "neutral",
};

/** Directory snapshot date, aligned with the Dashboard (Oct 11, 2026). */
export const DIRECTORY_TODAY: IsoDate = "2026-10-11";

const OWNER = "Alex Morgan";

const svc = (name: string, duration: number, price: number, mode: ServiceMode, active = true): ProfessionalService => ({
  name,
  duration,
  price,
  mode,
  active,
});

function integrations(
  zoom: string | null,
  meet: string | null,
  google: string | null,
  outlook: string | null,
  connectedAt: IsoDate = "2026-03-02",
): ProfessionalIntegration[] {
  const make = (provider: IntegrationProvider, account: string | null): ProfessionalIntegration =>
    account ? { provider, connected: true, account, connectedAt, lastSyncAt: "2026-10-11T09:40:00.000Z" } : { provider, connected: false };
  return [make("Zoom", zoom), make("Google Meet", meet), make("Google Calendar", google), make("Microsoft Outlook", outlook)];
}

function record(
  id: string,
  name: string,
  details: Omit<ProfessionalRecord, "id" | "slug" | "name" | "activity" | "lastActiveAt"> & {
    lastActiveAt?: string;
    activity?: ProfessionalActivity[];
  },
): ProfessionalRecord {
  return {
    id,
    slug: toSlug(name),
    name,
    lastActiveAt: details.lastActiveAt ?? "2026-10-11T08:30:00.000Z",
    activity: details.activity ?? [
      { at: `${details.joinedAt}T15:00:00.000Z`, title: "Account created", detail: `${name} signed up on the ${details.plan} plan`, actor: name, result: "Completed" },
    ],
    ...details,
  };
}

export const seedProfessionals: ProfessionalRecord[] = [
  record("PRO-1001", "Amelia Hart", {
    email: "amelia@hartadvisory.com",
    phone: "+1 (212) 555-0148",
    businessName: "Hart Advisory",
    specialty: "Business advisory",
    location: "New York, NY",
    timezone: "America/New_York",
    status: "Active",
    plan: "Business",
    joinedAt: "2025-11-04",
    pastBookings: 214,
    rating: 4.9,
    services: [svc("Consultation", 60, 120, "Video call"), svc("Financial planning", 60, 150, "Video call"), svc("Quarterly review", 90, 210, "In person", false)],
    integrations: integrations("amelia@hartadvisory.com", null, "amelia@hartadvisory.com", null, "2025-11-06"),
    activity: [
      { at: "2026-10-11T14:36:00.000Z", title: "Subscription upgraded", detail: "Pro → Business, billed monthly", actor: "Amelia Hart", result: "Completed" },
      { at: "2026-10-09T16:12:00.000Z", title: "Event type updated", detail: "Financial planning price changed to $150.00", actor: "Amelia Hart", result: "Updated" },
      { at: "2026-10-02T13:05:00.000Z", title: "Calendar synced", detail: "Google Calendar two-way sync re-authorised", actor: "System", result: "Completed" },
      { at: "2025-11-05T10:20:00.000Z", title: "Professional verified", detail: "Identity and business documents approved", actor: OWNER, result: "Completed" },
      { at: "2025-11-04T15:00:00.000Z", title: "Account created", detail: "Amelia Hart signed up on the Pro plan", actor: "Amelia Hart", result: "Completed" },
    ],
  }),
  record("PRO-1002", "Noah Patel", {
    email: "noah@patelphysio.com",
    phone: "+1 (617) 555-0192",
    businessName: "Patel Physio",
    specialty: "Physiotherapy",
    location: "Boston, MA",
    timezone: "America/New_York",
    status: "Active",
    plan: "Pro",
    joinedAt: "2026-01-12",
    pastBookings: 168,
    rating: 4.8,
    services: [svc("Physiotherapy", 60, 85, "In person"), svc("Follow-up session", 45, 65, "In person")],
    integrations: integrations(null, "noah@patelphysio.com", "noah@patelphysio.com", null, "2026-01-13"),
  }),
  record("PRO-1003", "Olivia Reed", {
    email: "olivia@reedcareers.com",
    phone: "+1 (312) 555-0117",
    businessName: "Reed Careers",
    specialty: "Career coaching",
    location: "Chicago, IL",
    timezone: "America/Chicago",
    status: "Active",
    plan: "Pro",
    joinedAt: "2026-02-03",
    pastBookings: 97,
    rating: 4.7,
    services: [svc("Career coaching", 60, 110, "Video call"), svc("CV review", 30, 55, "Video call")],
    integrations: integrations("olivia@reedcareers.com", null, null, "olivia@reedcareers.com", "2026-02-04"),
  }),
  record("PRO-1004", "Ethan Cole", {
    email: "ethan@colewellness.com",
    phone: "+1 (415) 555-0163",
    businessName: "Cole Wellness",
    specialty: "Wellness",
    location: "San Francisco, CA",
    timezone: "America/Los_Angeles",
    status: "Active",
    plan: "Starter",
    joinedAt: "2026-03-21",
    pastBookings: 61,
    rating: 4.6,
    services: [svc("Wellness session", 60, 60, "In person")],
    integrations: integrations(null, "ethan@colewellness.com", "ethan@colewellness.com", null, "2026-03-22"),
  }),
  record("PRO-1005", "Jordan Ellis", {
    email: "jordan@ellis.studio",
    phone: "+1 (503) 555-0186",
    businessName: "Ellis Studio",
    specialty: "Design",
    location: "Portland, OR",
    timezone: "America/Los_Angeles",
    status: "Active",
    plan: "Pro",
    joinedAt: "2026-10-11",
    lastActiveAt: "2026-10-11T14:40:00.000Z",
    pastBookings: 0,
    rating: null,
    services: [svc("Design review", 60, 140, "Video call")],
    integrations: integrations("jordan@ellis.studio", null, "jordan@ellis.studio", null, "2026-10-11"),
    activity: [
      { at: "2026-10-11T14:40:00.000Z", title: "Professional verified", detail: "Approved by Alex Morgan", actor: OWNER, result: "Completed" },
      { at: "2026-10-11T13:28:00.000Z", title: "Account created", detail: "Jordan Ellis signed up on the Pro plan", actor: "Jordan Ellis", result: "Completed" },
    ],
  }),
  record("PRO-1006", "Daniel Brooks", {
    email: "daniel@brooks.co",
    phone: "+1 (646) 555-0139",
    businessName: "Brooks & Co.",
    specialty: "Strategy consulting",
    location: "New York, NY",
    timezone: "America/New_York",
    status: "Pending verification",
    plan: "Business",
    joinedAt: "2026-10-11",
    lastActiveAt: "2026-10-11T12:31:00.000Z",
    pastBookings: 12,
    rating: null,
    services: [svc("Strategy session", 60, 180, "Video call")],
    integrations: integrations("daniel@brooks.co", null, null, null, "2026-10-11"),
    activity: [
      { at: "2026-10-11T12:31:00.000Z", title: "Verification submitted", detail: "Business registration and ID uploaded for review", actor: "Daniel Brooks", result: "Updated" },
      { at: "2026-10-11T12:05:00.000Z", title: "Account created", detail: "Daniel Brooks signed up on the Business plan", actor: "Daniel Brooks", result: "Completed" },
    ],
  }),
  record("PRO-1007", "Priya Shah", {
    email: "priya@shahnutrition.com",
    phone: "+1 (408) 555-0175",
    businessName: "Shah Nutrition",
    specialty: "Nutrition",
    location: "San Jose, CA",
    timezone: "America/Los_Angeles",
    status: "Active",
    plan: "Pro",
    joinedAt: "2026-04-18",
    pastBookings: 132,
    rating: 4.9,
    services: [svc("Nutrition plan", 60, 95, "Video call"), svc("Check-in", 30, 45, "Video call")],
    integrations: integrations("priya@shahnutrition.com", null, "priya@shahnutrition.com", null, "2026-04-19"),
  }),
  record("PRO-1008", "Marcus Lee", {
    email: "marcus@leelegal.com",
    phone: "+1 (202) 555-0110",
    businessName: "Lee Legal",
    specialty: "Legal advisory",
    location: "Washington, DC",
    timezone: "America/New_York",
    status: "Suspended",
    plan: "Pro",
    joinedAt: "2026-02-27",
    lastActiveAt: "2026-09-28T17:10:00.000Z",
    pastBookings: 44,
    rating: 3.8,
    services: [svc("Legal consultation", 45, 130, "Video call")],
    integrations: integrations("marcus@leelegal.com", null, null, "marcus@leelegal.com", "2026-02-28"),
    activity: [
      { at: "2026-09-29T15:00:00.000Z", title: "Account suspended", detail: "Repeated client chargebacks under review", actor: OWNER, result: "Flagged" },
      { at: "2026-02-27T15:00:00.000Z", title: "Account created", detail: "Marcus Lee signed up on the Pro plan", actor: "Marcus Lee", result: "Completed" },
    ],
  }),
  record("PRO-1009", "Sara Kim", {
    email: "sara@kimfitness.com",
    phone: "+1 (206) 555-0158",
    businessName: "Kim Fitness",
    specialty: "Fitness training",
    location: "Seattle, WA",
    timezone: "America/Los_Angeles",
    status: "Active",
    plan: "Starter",
    joinedAt: "2026-05-09",
    pastBookings: 88,
    rating: 4.5,
    services: [svc("Personal training", 60, 70, "In person")],
    integrations: integrations(null, null, "sara@kimfitness.com", null, "2026-05-10"),
  }),
  record("PRO-1010", "Hannah Brooks", {
    email: "hannah@mindfulpath.com",
    phone: "+1 (720) 555-0124",
    businessName: "Mindful Path",
    specialty: "Mental health",
    location: "Denver, CO",
    timezone: "America/Denver",
    status: "Pending verification",
    plan: "Pro",
    joinedAt: "2026-10-09",
    lastActiveAt: "2026-10-10T19:22:00.000Z",
    pastBookings: 0,
    rating: null,
    services: [svc("Therapy session", 50, 120, "Video call")],
    integrations: integrations("hannah@mindfulpath.com", null, null, null, "2026-10-09"),
  }),
  record("PRO-1011", "Lucas Fernandez", {
    email: "lucas@fernandezfit.com",
    phone: "+1 (305) 555-0191",
    businessName: "Fernandez Fit",
    specialty: "Fitness training",
    location: "Miami, FL",
    timezone: "America/New_York",
    status: "Inactive",
    plan: "Starter",
    joinedAt: "2025-12-15",
    lastActiveAt: "2026-06-30T12:00:00.000Z",
    pastBookings: 23,
    rating: 4.2,
    services: [svc("Bootcamp session", 45, 35, "In person", false)],
    integrations: integrations(null, null, null, null),
    activity: [
      { at: "2026-07-01T12:00:00.000Z", title: "Account deactivated", detail: "Professional closed their practice", actor: "Lucas Fernandez", result: "Updated" },
      { at: "2025-12-15T15:00:00.000Z", title: "Account created", detail: "Lucas Fernandez signed up on the Starter plan", actor: "Lucas Fernandez", result: "Completed" },
    ],
  }),
  record("PRO-1012", "Isabella Rossi", {
    email: "isabella@rossidesign.com",
    phone: "+1 (718) 555-0133",
    businessName: "Rossi Design",
    specialty: "Design",
    location: "Brooklyn, NY",
    timezone: "America/New_York",
    status: "Active",
    plan: "Business",
    joinedAt: "2026-01-28",
    pastBookings: 156,
    rating: 4.8,
    services: [svc("Brand workshop", 120, 320, "Video call"), svc("Design review", 60, 130, "Video call")],
    integrations: integrations("isabella@rossidesign.com", "isabella@rossidesign.com", "isabella@rossidesign.com", null, "2026-01-29"),
  }),
  record("PRO-1013", "Omar Haddad", {
    email: "omar@haddadstrategy.com",
    phone: "+1 (469) 555-0102",
    businessName: "Haddad Strategy",
    specialty: "Strategy consulting",
    location: "Dallas, TX",
    timezone: "America/Chicago",
    status: "Pending verification",
    plan: "Starter",
    joinedAt: "2026-10-10",
    lastActiveAt: "2026-10-10T21:15:00.000Z",
    pastBookings: 0,
    rating: null,
    services: [svc("Discovery call", 30, 0, "Video call")],
    integrations: integrations(null, "omar@haddadstrategy.com", null, null, "2026-10-10"),
  }),
  record("PRO-1014", "Chloe Martin", {
    email: "chloe@martinwellness.com",
    phone: "+1 (512) 555-0147",
    businessName: "Martin Wellness",
    specialty: "Wellness",
    location: "Austin, TX",
    timezone: "America/Chicago",
    status: "Active",
    plan: "Pro",
    joinedAt: "2026-06-02",
    pastBookings: 74,
    rating: 4.7,
    services: [svc("Yoga therapy", 60, 75, "In person"), svc("Breathwork", 45, 50, "Video call")],
    integrations: integrations(null, "chloe@martinwellness.com", "chloe@martinwellness.com", null, "2026-06-03"),
  }),
  record("PRO-1015", "Benjamin Wright", {
    email: "ben@wrightcareers.com",
    phone: "+1 (404) 555-0166",
    businessName: "Wright Careers",
    specialty: "Career coaching",
    location: "Atlanta, GA",
    timezone: "America/New_York",
    status: "Suspended",
    plan: "Starter",
    joinedAt: "2026-03-08",
    lastActiveAt: "2026-08-14T10:30:00.000Z",
    pastBookings: 19,
    rating: 3.4,
    services: [svc("Interview prep", 60, 80, "Video call")],
    integrations: integrations("ben@wrightcareers.com", null, null, null, "2026-03-09"),
    activity: [
      { at: "2026-08-15T09:00:00.000Z", title: "Account suspended", detail: "Subscription payment failed three times", actor: "System", result: "Flagged" },
      { at: "2026-03-08T15:00:00.000Z", title: "Account created", detail: "Benjamin Wright signed up on the Starter plan", actor: "Benjamin Wright", result: "Completed" },
    ],
  }),
  record("PRO-1016", "Grace Thompson", {
    email: "grace@thompsonlaw.com",
    phone: "+1 (215) 555-0129",
    businessName: "Thompson Law",
    specialty: "Legal advisory",
    location: "Philadelphia, PA",
    timezone: "America/New_York",
    status: "Active",
    plan: "Business",
    joinedAt: "2025-10-20",
    pastBookings: 241,
    rating: 4.9,
    services: [svc("Contract review", 60, 180, "Video call"), svc("Legal consultation", 30, 90, "Video call")],
    integrations: integrations("grace@thompsonlaw.com", null, "grace@thompsonlaw.com", "grace@thompsonlaw.com", "2025-10-21"),
  }),
  record("PRO-1017", "Mateo Alvarez", {
    email: "mateo@alvareznutrition.com",
    phone: "+1 (602) 555-0181",
    businessName: "Alvarez Nutrition",
    specialty: "Nutrition",
    location: "Phoenix, AZ",
    timezone: "America/Phoenix",
    status: "Active",
    plan: "Starter",
    joinedAt: "2026-07-14",
    pastBookings: 38,
    rating: 4.6,
    services: [svc("Meal planning", 45, 60, "Video call")],
    integrations: integrations(null, "mateo@alvareznutrition.com", null, null, "2026-07-15"),
  }),
  record("PRO-1018", "Zoe Bennett", {
    email: "zoe@bennettcounseling.com",
    phone: "+1 (617) 555-0105",
    businessName: "Bennett Counseling",
    specialty: "Mental health",
    location: "Cambridge, MA",
    timezone: "America/New_York",
    status: "Active",
    plan: "Pro",
    joinedAt: "2026-05-25",
    pastBookings: 109,
    rating: 5,
    services: [svc("Counseling session", 50, 110, "Video call"), svc("Couples session", 80, 160, "In person")],
    integrations: integrations("zoe@bennettcounseling.com", null, "zoe@bennettcounseling.com", null, "2026-05-26"),
  }),
];

/** Lookup by route segment: slug (from links across the portal) or record ID. */
export function matchesRouteId(record: ProfessionalRecord, routeId: string) {
  const id = decodeURIComponent(routeId).toLowerCase();
  return record.slug === id || record.id.toLowerCase() === id;
}
