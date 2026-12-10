import type { FigmaFrameRef } from "@/types/owner";

/** Figma file "Owner" page — every screen points back to its source frame. */
export const FIGMA_FILE_KEY = "DRHe9qfgP5CIUwxc9jsXjj";

export const figmaFrames = {
  // Login / Signup
  loginSection: { name: "Login/Singnup", nodeId: "159:1213" },
  login: { name: "Welcome back screen — Owner / Admin login", nodeId: "57:2" },
  forgotPassword: { name: "Welcome back screen — Forgot your password?", nodeId: "57:56" },
  resetLinkSent: { name: "Reset link sent screen — Check your inbox", nodeId: "57:148" },
  setNewPassword: { name: "Welcome back screen — Set a new password", nodeId: "57:97" },
  passwordUpdated: { name: "Reset link sent screen — You're all set", nodeId: "57:190" },

  // Dashboard
  dashboard: { name: "Owner Dashboard", nodeId: "67:2" },
  dashboardLoading: { name: "Owner Dashboard — Loading", nodeId: "57:1200" },
  dashboardEmpty: { name: "Owner Dashboard — Empty Platform", nodeId: "57:1407" },
  dashboardError: { name: "Owner Dashboard — Data Error", nodeId: "57:994" },

  // Calendar
  calendar: { name: "Platform Calendar", nodeId: "57:543" },
  calendarEmpty: { name: "Platform Calendar — Empty Week", nodeId: "57:231" },

  // Professional
  professionalsList: { name: "Professionals List", nodeId: "57:6808" },
  professionalOverview: { name: "Professional Details — Overview", nodeId: "57:6590" },
  professionalBookings: { name: "Professional Details — Bookings", nodeId: "57:6079" },
  professionalEvents: { name: "Professional Details — Events", nodeId: "57:6346" },
  professionalCalendar: { name: "Professional Details — Calendar", nodeId: "57:5786" },
  professionalPayments: { name: "Professional Details — Payments", nodeId: "57:5520" },
  professionalIntegrations: { name: "Professional Details — Integrations", nodeId: "57:5276" },
  professionalSubscription: { name: "Professional Details — Subscription", nodeId: "57:5042" },
  professionalActivity: { name: "Professional Details — Activity History", nodeId: "57:4780" },
  professionalStatusModal: { name: "Professional Status Change Modal", nodeId: "57:4337" },
  professionalActionModal: { name: "Professional Account Action Confirmation Modal", nodeId: "57:4565" },
  professionalActionResult: { name: "Professional Action Result State", nodeId: "57:4144" },

  // Client
  clientsList: { name: "Clients List", nodeId: "57:3796" },
  clientOverview: { name: "Client Details — Overview", nodeId: "57:3559" },
  clientBookings: { name: "Client Details — Booking History", nodeId: "57:3247" },
  clientPayments: { name: "Client Details — Payments", nodeId: "57:2944" },
  clientReschedules: { name: "Client Details — Reschedule & Cancellation History", nodeId: "57:2703" },
  clientIntake: { name: "Client Details — Intake Information", nodeId: "57:2527" },
  clientActivity: { name: "Client Details — Activity Timeline", nodeId: "57:2249" },

  // Booking & Calendar
  bookingsList: { name: "All Bookings", nodeId: "57:8125" },
  bookingDetails: { name: "Owner Booking Details", nodeId: "57:7880" },
  bookingReschedules: { name: "Booking Reschedule History", nodeId: "57:7637" },
  bookingCancellation: { name: "Booking Cancellation Details", nodeId: "57:7360" },
  bookingRefund: { name: "Booking Refund Outcome Details", nodeId: "57:7100" },

  // Payment & Refund
  paymentsOverview: { name: "31 — Payments overview", nodeId: "57:9070" },
  transactionDetails: { name: "32 — Transaction details", nodeId: "57:8793" },
  refundDetails: { name: "33 — Refund details", nodeId: "57:8526" },

  // Analytics & Reports
  analyticsOverview: { name: "34. Analytics & Reports Overview", nodeId: "69:3577" },
  userGrowthReport: { name: "35. User Growth Report", nodeId: "69:3223" },
  bookingsReport: { name: "36. Bookings Report", nodeId: "69:2846" },
  professionalPerformanceReport: { name: "38. Professional Performance Report", nodeId: "69:2146" },
  clientActivityReport: { name: "39. Client Activity Report", nodeId: "69:1759" },
  paymentsRefundsReport: { name: "40. Payments & Refunds Report", nodeId: "69:1360" },
  subscriptionReport: { name: "41. Subscription Report", nodeId: "69:933" },

  // Subscription & Plans
  subscriptionsOverview: { name: "40. Subscriptions Overview", nodeId: "57:11223" },
  subscriptionDetails: { name: "41. Subscription Details", nodeId: "57:11005" },
  plansList: { name: "42. Plans List", nodeId: "57:10781" },

  // Activity Logs
  activityLogs: { name: "45. Activity Logs", nodeId: "67:671" },

  // Notifications
  notificationsOverview: { name: "46. Notifications Overview", nodeId: "57:11927" },
  notificationDetails: { name: "47. Notification Details / Related Record Navigation", nodeId: "57:11766" },

  // Platform Settings
  settingsOverview: { name: "48. Platform Settings Overview", nodeId: "57:12573" },
  generalSettings: { name: "49. General Platform Settings", nodeId: "57:12410" },
  policySettings: { name: "50. Platform Policy Settings", nodeId: "57:12247" },
  integrationSettings: { name: "51. Platform Integration Settings", nodeId: "57:12084" },

  // Admin & Access
  adminAccess: { name: "52. Admin Access", nodeId: "57:12882" },
  accessDenied: { name: "53. Access Denied", nodeId: "57:12756" },
} as const satisfies Record<string, FigmaFrameRef>;

export type FigmaFrameKey = keyof typeof figmaFrames;

export function figmaFrameUrl(frame: FigmaFrameRef): string {
  return `https://www.figma.com/design/${FIGMA_FILE_KEY}/?node-id=${frame.nodeId.replace(":", "-")}`;
}
