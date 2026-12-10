"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Tiny localStorage-backed store for the Owner portal while there is no backend.
 *
 * - Every key is namespaced under `mypaydesk:owner:` so `resetOwnerStorage()` can clear them all.
 * - Reads never throw: missing, corrupt or invalid values fall back to the seed passed in.
 * - Built on useSyncExternalStore: the server render (and first hydration pass) uses the seed,
 *   so there are no hydration mismatches; components re-render once stored values are read.
 * - Writes notify every subscriber in this tab, and the `storage` event syncs other tabs.
 */

const PREFIX = "mypaydesk:owner:";

type Validator<T> = (value: unknown) => value is T;

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    // Access can throw (privacy mode, disabled storage).
    return null;
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith(PREFIX)) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Returns a referentially stable value per stored string (required by useSyncExternalStore). */
export function readStored<T>(key: string, fallback: T, isValid?: Validator<T>): T {
  let raw: string | null = null;
  try {
    raw = storage()?.getItem(PREFIX + key) ?? null;
  } catch {
    raw = null;
  }

  const hit = cache.get(key);
  if (hit && hit.raw === raw) return (hit.value as T | undefined) ?? fallback;

  let value: T = fallback;
  if (raw !== null) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!isValid || isValid(parsed)) value = parsed as T;
    } catch {
      // Corrupt JSON: keep the seed.
    }
  }
  // A fallback is never cached so different seeds for the same key stay independent.
  cache.set(key, { raw, value: raw === null ? undefined : value });
  return value;
}

export function writeStored<T>(key: string, value: T) {
  try {
    storage()?.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Quota exceeded or storage unavailable: the UI keeps working for this session only.
  }
  notify();
}

export function removeStored(key: string) {
  try {
    storage()?.removeItem(PREFIX + key);
  } catch {
    // Ignore: nothing to remove.
  }
  notify();
}

/** Clears every Owner portal key (filters, session, search history, export log …). */
export function resetOwnerStorage() {
  const store = storage();
  if (store) {
    const keys: string[] = [];
    for (let index = 0; index < store.length; index += 1) {
      const key = store.key(index);
      if (key?.startsWith(PREFIX)) keys.push(key);
    }
    keys.forEach((key) => store.removeItem(key));
  }
  cache.clear();
  notify();
}

/**
 * `useState`, persisted. `fallback` must be referentially stable (a module-level constant).
 * Returns `[value, setValue, reset]`; `reset` removes the key so the seed applies again.
 */
export function usePersistentState<T>(key: string, fallback: T, isValid?: Validator<T>) {
  const value = useSyncExternalStore(
    subscribe,
    () => readStored(key, fallback, isValid),
    () => fallback,
  );

  const setValue = useCallback(
    (next: T | ((previous: T) => T)) => {
      const previous = readStored(key, fallback, isValid);
      const resolved = typeof next === "function" ? (next as (previous: T) => T)(previous) : next;
      writeStored(key, resolved);
    },
    [key, fallback, isValid],
  );

  const reset = useCallback(() => removeStored(key), [key]);

  return [value, setValue, reset] as const;
}

const subscribeNever = () => () => {};

/** False during the server render and hydration pass, true once stored values can be read. */
export function useHydrated() {
  return useSyncExternalStore(subscribeNever, () => true, () => false);
}

/** Storage keys in one place, so it is easy to see what the portal persists. */
export const storageKeys = {
  session: "session",
  dashboardDateRange: "dashboard.dateRange",
  dashboardExports: "dashboard.exports",
  searchRecent: "search.recent",
  authAccounts: "auth.accounts",
  authRememberedEmail: "auth.rememberedEmail",
  authPasswordReset: "auth.passwordReset",
  calendarEvents: "calendar.events",
  calendarView: "calendar.view",
  calendarFilters: "calendar.filters",
  professionalsRecords: "professionals.records",
  professionalsFilters: "professionals.filters",
  professionalsDetailFilters: "professionals.detailFilters",
  clientsRecords: "clients.records",
  clientsFilters: "clients.filters",
  clientsDetailFilters: "clients.detailFilters",
  bookingsRecords: "booking-calendar.records",
  bookingsFilters: "booking-calendar.filters",
  paymentsRecords: "payments-refunds.records",
  paymentsFilters: "payments-refunds.filters",
} as const;
