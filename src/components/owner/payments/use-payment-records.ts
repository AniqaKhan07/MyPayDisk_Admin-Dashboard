"use client";

import { useCallback } from "react";
import { SEED_PAYMENTS, isPaymentsState, type OwnerRefund, type PaymentsState } from "@/components/owner/payments/payments-data";
import { storageKeys, usePersistentState } from "@/lib/owner-storage";

/** Owner refunds, reminders, notes and exports (`mypaydesk:owner:payments-refunds.records`). */
export function usePaymentRecords() {
  const [state, setState, reset] = usePersistentState(storageKeys.paymentsRecords, SEED_PAYMENTS, isPaymentsState);
  const patch = useCallback((fn: (previous: PaymentsState) => PaymentsState) => setState(fn), [setState]);
  return { state, patch, reset };
}

/** Owner refunds per booking, oldest first. Shared with Bookings, Professionals and Clients. */
export function ownerRefundsByBooking(state: PaymentsState): ReadonlyMap<string, readonly OwnerRefund[]> {
  const map = new Map<string, OwnerRefund[]>();
  [...state.refunds]
    .sort((a, b) => a.requestedAt.localeCompare(b.requestedAt))
    .forEach((refund) => map.set(refund.bookingId, [...(map.get(refund.bookingId) ?? []), refund]));
  return map;
}

export const refundedTotal = (refunds: readonly OwnerRefund[] | undefined) => (refunds ?? []).reduce((sum, refund) => sum + refund.amount, 0);
