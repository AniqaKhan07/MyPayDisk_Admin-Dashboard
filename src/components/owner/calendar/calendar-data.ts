import type { IsoDate } from "@/lib/date-range";

/**
 * Seed data for the Owner "Platform Calendar" (Figma 57:543). The Figma week is Mon Oct 12 –
 * Sun Oct 18, 2026, the day after the dashboard snapshot (Oct 11). Monday's bookings match the
 * dashboard's "Upcoming appointments" (BK-10482 … BK-10486) so both screens tell one story.
 */

export const calendarStatuses = ["Confirmed", "Pending", "Rescheduled", "Cancelled"] as const;
export type CalendarStatus = (typeof calendarStatuses)[number];

export const sessionModes = ["Video call", "In person"] as const;
export type SessionMode = (typeof sessionModes)[number];

export type CalendarEventKind = "session" | "block";

export interface CalendarHistoryEntry {
  /** ISO timestamp. */
  at: string;
  action: string;
}

export interface CalendarEvent {
  id: string;
  kind: CalendarEventKind;
  date: IsoDate;
  /** Minutes after midnight, platform timezone. */
  start: number;
  /** Minutes. */
  duration: number;
  professional: string;
  /** Sessions only. */
  client?: string;
  service?: string;
  mode?: SessionMode;
  /** Blocks are always "Confirmed". */
  status: CalendarStatus;
  /** Block reason or owner note. */
  note?: string;
  history?: CalendarHistoryEntry[];
}

/** "Today" for the calendar: the dashboard snapshot date. */
export const CALENDAR_TODAY: IsoDate = "2026-10-11";
/** The week Figma 57:543 shows (first upcoming booking day). */
export const CALENDAR_DEFAULT_DATE: IsoDate = "2026-10-12";
export const CALENDAR_TIMEZONE = "America/New_York";
export const CALENDAR_TIMEZONE_SHORT = "ET";

/** Visible hours in the time grid: Figma shows 8 rows of 92px, 9 AM – 5 PM. */
export const DAY_START_HOUR = 9;
export const DAY_END_HOUR = 17;
export const HOUR_HEIGHT = 92;

export const durationOptions = [30, 45, 60, 90, 120] as const;

export interface DirectoryEntry {
  name: string;
  email: string;
  role: "Professional" | "Client";
  /** Professionals only. */
  services?: readonly string[];
}

export const professionals: readonly DirectoryEntry[] = [
  { name: "Amelia Hart", email: "amelia@hartadvisory.com", role: "Professional", services: ["Consultation", "Financial planning"] },
  { name: "Noah Patel", email: "noah@patelphysio.com", role: "Professional", services: ["Physiotherapy"] },
  { name: "Olivia Reed", email: "olivia@reedcareers.com", role: "Professional", services: ["Career coaching"] },
  { name: "Ethan Cole", email: "ethan@colewellness.com", role: "Professional", services: ["Wellness session"] },
  { name: "Jordan Ellis", email: "jordan@ellis.studio", role: "Professional", services: ["Design review"] },
  { name: "Daniel Brooks", email: "daniel@brooks.co", role: "Professional", services: ["Strategy session"] },
];

export const clients: readonly DirectoryEntry[] = [
  { name: "Maya Chen", email: "maya.chen@email.com", role: "Client" },
  { name: "Emma Wilson", email: "emma.w@email.com", role: "Client" },
  { name: "Lucas Brown", email: "lucas.brown@email.com", role: "Client" },
  { name: "Ava Davis", email: "ava.davis@email.com", role: "Client" },
  { name: "Sofia Garcia", email: "sofia.g@email.com", role: "Client" },
  { name: "Grace Kim", email: "grace.kim@email.com", role: "Client" },
  { name: "Oliver Scott", email: "oliver.scott@email.com", role: "Client" },
  { name: "Liam Martin", email: "liam.martin@email.com", role: "Client" },
  { name: "Chloe Nguyen", email: "chloe.nguyen@email.com", role: "Client" },
  { name: "Henry Walker", email: "henry.walker@email.com", role: "Client" },
];

export const services: readonly string[] = [...new Set(professionals.flatMap((pro) => pro.services ?? []))];

export function findPerson(name: string | undefined): DirectoryEntry | undefined {
  if (!name) return undefined;
  return professionals.find((entry) => entry.name === name) ?? clients.find((entry) => entry.name === name);
}

const at = (hhmm: string) => {
  const [hours, minutes] = hhmm.split(":").map(Number);
  return hours * 60 + minutes;
};

function session(
  id: string,
  date: IsoDate,
  time: string,
  duration: number,
  professional: string,
  client: string,
  service: string,
  mode: SessionMode,
  status: CalendarStatus = "Confirmed",
): CalendarEvent {
  return { id, kind: "session", date, start: at(time), duration, professional, client, service, mode, status };
}

function block(id: string, date: IsoDate, time: string, duration: number, professional: string, note: string): CalendarEvent {
  return { id, kind: "block", date, start: at(time), duration, professional, status: "Confirmed", note };
}

export const seedCalendarEvents: readonly CalendarEvent[] = [
  // Week of Oct 5 (past week, includes the dashboard's activity feed bookings).
  session("BK-10472", "2026-10-06", "10:00", 60, "Daniel Brooks", "Oliver Scott", "Strategy session", "Video call"),
  session("BK-10475", "2026-10-07", "13:00", 60, "Olivia Reed", "Chloe Nguyen", "Career coaching", "Video call"),
  session("BK-10477", "2026-10-08", "11:00", 45, "Noah Patel", "Henry Walker", "Physiotherapy", "In person"),
  session("BK-10479", "2026-10-09", "15:00", 60, "Ethan Cole", "Grace Kim", "Wellness session", "In person", "Cancelled"),
  session("BK-10480", "2026-10-10", "10:00", 60, "Amelia Hart", "Liam Martin", "Consultation", "Video call", "Rescheduled"),

  // Week of Oct 12 — Figma 57:543 (Mon 6 · Tue 3 · Wed 3 · Thu 3 · Fri 2 · Sat 1 · Sun 1).
  session("BK-10482", "2026-10-12", "09:00", 60, "Amelia Hart", "Maya Chen", "Consultation", "Video call"),
  session("BK-10483", "2026-10-12", "10:00", 60, "Noah Patel", "Emma Wilson", "Physiotherapy", "In person"),
  session("BK-10484", "2026-10-12", "11:00", 60, "Olivia Reed", "Lucas Brown", "Career coaching", "Video call"),
  session("BK-10485", "2026-10-12", "13:00", 60, "Ethan Cole", "Ava Davis", "Wellness session", "In person", "Pending"),
  session("BK-10486", "2026-10-12", "14:00", 60, "Amelia Hart", "Sofia Garcia", "Financial planning", "Video call"),
  session("BK-10487", "2026-10-12", "15:00", 60, "Jordan Ellis", "Grace Kim", "Design review", "Video call"),
  session("BK-10488", "2026-10-13", "09:00", 60, "Daniel Brooks", "Liam Martin", "Strategy session", "Video call"),
  session("BK-10489", "2026-10-13", "11:00", 60, "Noah Patel", "Henry Walker", "Physiotherapy", "In person", "Rescheduled"),
  session("BK-10490", "2026-10-13", "14:00", 60, "Olivia Reed", "Chloe Nguyen", "Career coaching", "Video call", "Pending"),
  session("BK-10491", "2026-10-14", "10:00", 60, "Amelia Hart", "Oliver Scott", "Consultation", "Video call"),
  session("BK-10492", "2026-10-14", "13:00", 60, "Ethan Cole", "Maya Chen", "Wellness session", "In person", "Cancelled"),
  block("BLK-0031", "2026-10-14", "15:00", 60, "Noah Patel", "Clinic maintenance"),
  session("BK-10493", "2026-10-15", "09:00", 60, "Jordan Ellis", "Emma Wilson", "Design review", "Video call"),
  session("BK-10494", "2026-10-15", "12:00", 60, "Daniel Brooks", "Ava Davis", "Strategy session", "Video call", "Pending"),
  session("BK-10495", "2026-10-15", "15:00", 60, "Noah Patel", "Lucas Brown", "Physiotherapy", "In person"),
  session("BK-10496", "2026-10-16", "10:00", 60, "Olivia Reed", "Sofia Garcia", "Career coaching", "Video call"),
  session("BK-10497", "2026-10-16", "14:00", 60, "Amelia Hart", "Grace Kim", "Financial planning", "Video call", "Rescheduled"),
  session("BK-10498", "2026-10-17", "11:00", 60, "Ethan Cole", "Liam Martin", "Wellness session", "In person"),
  session("BK-10499", "2026-10-18", "13:00", 60, "Noah Patel", "Chloe Nguyen", "Physiotherapy", "In person", "Pending"),

  // Week of Oct 19.
  session("BK-10501", "2026-10-19", "09:00", 60, "Amelia Hart", "Henry Walker", "Consultation", "Video call", "Pending"),
  session("BK-10502", "2026-10-20", "11:00", 90, "Daniel Brooks", "Maya Chen", "Strategy session", "Video call"),
  block("BLK-0032", "2026-10-21", "09:00", 120, "Olivia Reed", "Conference travel"),
  session("BK-10503", "2026-10-22", "14:00", 60, "Jordan Ellis", "Oliver Scott", "Design review", "Video call"),
  session("BK-10504", "2026-10-23", "10:00", 45, "Noah Patel", "Ava Davis", "Physiotherapy", "In person"),
];
