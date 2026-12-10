"use client";

import { useCallback } from "react";
import { EMPTY_META, isMetaMap, seedBookingMeta, type BookingMeta, type BookingMetaMap } from "@/components/owner/bookings/bookings-data";
import { storageKeys, usePersistentState } from "@/lib/owner-storage";

/**
 * Booking change records (`mypaydesk:owner:booking-calendar.records`): reschedule slots, cancellation
 * records, owner notes and edits. Shared by Bookings, the Platform Calendar and the Client tabs.
 */
export function useBookingMeta() {
  const [meta, setMeta, reset] = usePersistentState<BookingMetaMap>(storageKeys.bookingsRecords, seedBookingMeta, isMetaMap);

  const patchMeta = useCallback(
    (id: string, change: (current: BookingMeta) => BookingMeta) =>
      setMeta((previous) => ({ ...previous, [id]: change(previous[id] ?? EMPTY_META) })),
    [setMeta],
  );

  return { meta, patchMeta, reset };
}

export const metaFor = (meta: BookingMetaMap, id: string): BookingMeta => meta[id] ?? EMPTY_META;

/** Next "RS-0088" / "CAN-0042" across every booking. */
export function nextRecordId(meta: BookingMetaMap, prefix: "RS" | "CAN") {
  const ids = Object.values(meta).flatMap((item) => (prefix === "RS" ? item.changes.map((change) => change.id) : item.cancellation ? [item.cancellation.id] : []));
  const numbers = ids.map((id) => Number(id.slice(prefix.length + 1))).filter(Number.isFinite);
  return `${prefix}-${String(Math.max(prefix === "RS" ? 84 : 39, ...numbers) + 1).padStart(4, "0")}`;
}
