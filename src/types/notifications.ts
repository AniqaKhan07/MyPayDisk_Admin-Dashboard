export type RelatedRecordType = "professional" | "client" | "booking" | "transaction";

export interface NotificationRecord {
  id: string;
  description: string;
  /** ISO date string */
  createdAt: string;
  relatedRecord?: {
    type: RelatedRecordType;
    reference: string;
    href: string;
  };
}

export const RECORD_TYPE_LABELS: Record<RelatedRecordType, string> = {
  professional: "Professional",
  client: "Client",
  booking: "Booking",
  transaction: "Transaction",
};

export type DateRangeValue = "any" | "today" | "7d" | "30d";

export const DATE_RANGE_OPTIONS: ReadonlyArray<{ value: DateRangeValue; label: string }> = [
  { value: "any", label: "Any time" },
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
];
