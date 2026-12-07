import type { LucideIcon } from "lucide-react";

/** Any route inside the Owner area. */
export type OwnerHref = "/owner" | `/owner/${string}`;

export interface NavItem {
  label: string;
  href: OwnerHref;
  icon: LucideIcon;
}

export interface NavSection {
  label: string;
  items: readonly NavItem[];
}

/** A tab on a detail page. `segment: null` is the index (overview) tab. */
export interface TabItem {
  label: string;
  segment: string | null;
}

/** Reference to the Figma frame a screen is built from. */
export interface FigmaFrameRef {
  name: string;
  nodeId: string;
}

/** A labelled block inside a placeholder screen. */
export interface PlaceholderSection {
  title: string;
  description?: string;
}

export type PageState = "ready" | "loading" | "empty" | "error";

/** Route-param identifiers (plain strings until a data layer exists). */
export type ProfessionalId = string;
export type ClientId = string;
export type BookingId = string;
export type TransactionId = string;
export type RefundId = string;
export type SubscriptionId = string;
export type NotificationId = string;
