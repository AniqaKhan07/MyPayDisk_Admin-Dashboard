export type Period = "day" | "week" | "month";

export interface StatItem {
  id: string;
  label: string;
  value: string;
  hint: string;
   highlight?: boolean;
}

export interface ChartSeries {
  key: string;
  label: string;
  color: string;
  values: number[];
}

export interface BarDatum {
  label: string;
  value: number;
  color: string;
}

export type AccountStatus = "active" | "inactive" | "suspended";
export type AccountRole = "professional" | "client";

export interface Registration {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
  date: string;
  status: AccountStatus;
}

export interface StatusBreakdownItem {
  status: AccountStatus;
  label: string;
  value: number;
}
export type BookingStatus = "completed" | "pending" | "cancelled";

export interface Person {
  name: string;
  handle: string;
}

export interface BookingRow {
  id: string;
  date: string;
  professional: Person;
  client: Person;
  status: BookingStatus;
}

export interface BreakdownRow {
  label: string;
  tag: string;
  value: number;
}
export interface GroupedBar {
  label: string;
  value: number;
  color: string;
  /** Text shown above the bar. */
  display: string;
  /** Purple, medium-weight value label. */
  emphasis?: boolean;
  /** Bar width in px. */
  width?: number;
}

export interface BarGroup {
  label: string;
  bars: GroupedBar[];
}

export type TransactionStatus = "succeeded" | "pending" | "failed";

export interface Transaction {
  id: string;
  date: string;
  professional: { id: string; name: string };
  booking: { ref: string; client: string };
  gross: number;
  status: TransactionStatus;
  /** null when the payment did not succeed. */
  refunded: number | null;
}

export interface StatusProgressRow {
  label: string;
  count: number;
  color: string;
}
export type PlanId = "starter" | "pro" | "business";

export interface PlanRow {
  id: PlanId;
  name: string;
  color: string;
  active: number;
  /** Monthly price in USD. */
  price: number;
  gross: number;
  refunds: number;
}

export type ChangeKind = "new" | "reactivated" | "upgrade" | "downgrade" | "cancelled";

export interface ChangeEvent {
  id: string;
  professional: { id: string; name: string };
  plan: PlanId;
  kind: ChangeKind;
  /** Second line under the pill, e.g. "Active" or "Pro → Business". */
  detail: string;
  date: string;
  price: number;
  /** null when the subscription was cancelled. */
  renewal: string | null;
}

export interface WaterfallStep {
  label: string;
  /** "total": absolute level. "delta": signed change from the running level. */
  value: number;
  kind: "total" | "delta";
  color: string;
}

export interface RankedBar {
  label: string;
  value: number;
  color: string;
  display: string;
}
export interface ProfessionalRow {
  id: string;
  name: string;
 title: string;
  bookings: number;
  completed: number;
  cancelled: number;
  rescheduled: number;
  lastActivity: string;
}
export interface ClientRow {
  id: string;
  name: string;
  email: string;
  registered: string;
  bookings: number;
  completed: number;
  cancelled: number;
  pending: number;
  rescheduled: number;
  lastActivity: string;
}