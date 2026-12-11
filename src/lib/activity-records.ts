export type Status = "Refunded" | "Cancelled" | "Rescheduled" | "Successful" | "Created" | "Active" | "Completed" | "—";

export type Activity = {
  at: string; // UTC, ISO format
  description: string;
  category: string;
  user: string;
  record: string;
  href: string;
  type: string;
  status: Status;
};

/* Apne project ke routes ke mutabiq badlein */
const booking = "/owner/bookings/BK-7719";
const payment = "/owner/payments/TX-4402";
const professional = "/owner/professionals/PR-1042";

const log = (at: string, description: string, category: string, user: string, record: string, href: string, type: string, status: Status): Activity =>
  ({ at, description, category, user, record, href, type, status });

export const activities: Activity[] = [
  log("2026-05-14T14:20", "Refund completed for payment TX-4402.", "Payments & refunds", "Jordan Lee", "RF-1187 · TX-4402", payment, "Refund", "Refunded"),
  log("2026-05-14T14:10", "Booking BK-7719 cancelled.", "Bookings", "Jordan Lee", "BK-7719", booking, "Cancellation", "Cancelled"),
  log("2026-05-14T13:30", "Booking moved from 16 May to 18 May.", "Bookings", "Jordan Lee", "BK-7719", booking, "Reschedule", "Rescheduled"),
  log("2026-05-14T13:05", "Payment successful for booking BK-7719.", "Payments & refunds", "Jordan Lee", "TX-4402", payment, "Payment", "Successful"),
  log("2026-05-14T13:00", "Booking created for 16 May 2026.", "Bookings", "Jordan Lee", "BK-7719", booking, "Creation", "Created"),
  log("2026-05-14T12:45", "Professional status: Inactive → Active.", "Professionals", "Maya Chen", "PR-1042", professional, "Status change", "Active"),
  log("2026-05-14T12:40", "Professional account registered.", "Professionals", "Maya Chen", "PR-1042", professional, "Registration", "Completed"),
  log("2026-05-14T12:30", "Client account registered.", "Clients", "Jordan Lee", "CL-8821", "/owner/clients/CL-8821", "Registration", "Completed"),
  log("2026-05-13T17:04", "Subscription plan change recorded.", "Subscriptions & plans", "Maya Chen", "SP-3301", "/owner/subscriptions", "Plan change", "—"),
  log("2026-05-13T16:58", "Platform settings updated.", "Platform settings", "Alex Morgan", "Platform settings", "/owner/settings", "Update", "—"),
];

export const categories = [...new Set(activities.map((a) => a.category))];
export const statuses = [...new Set(activities.map((a) => a.status))].filter((s) => s !== "—");

export const formatDay = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
