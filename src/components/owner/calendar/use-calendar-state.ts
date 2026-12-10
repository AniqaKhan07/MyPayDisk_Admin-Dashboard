"use client";

import { useCallback, useMemo } from "react";
import {
  CALENDAR_DEFAULT_DATE,
  calendarStatuses,
  seedCalendarEvents,
  sessionModes,
  type CalendarEvent,
  type CalendarStatus,
} from "@/components/owner/calendar/calendar-data";
import {
  calendarViews,
  DAY_END,
  DAY_START,
  eventsOverlap,
  visibleRange,
  type CalendarView,
} from "@/components/owner/calendar/calendar-utils";
import { isIsoDate, type IsoDate } from "@/lib/date-range";
import { storageKeys, usePersistentState } from "@/lib/owner-storage";

/* ---------- Events (`mypaydesk:owner:calendar.events`) ---------- */

function isCalendarEvent(value: unknown): value is CalendarEvent {
  if (typeof value !== "object" || value === null) return false;
  const event = value as CalendarEvent;
  return (
    typeof event.id === "string" &&
    (event.kind === "session" || event.kind === "block") &&
    isIsoDate(event.date) &&
    Number.isInteger(event.start) &&
    Number.isInteger(event.duration) &&
    event.duration > 0 &&
    typeof event.professional === "string" &&
    (calendarStatuses as readonly string[]).includes(event.status) &&
    (event.mode === undefined || (sessionModes as readonly string[]).includes(event.mode))
  );
}

function isEventList(value: unknown): value is CalendarEvent[] {
  return Array.isArray(value) && value.every(isCalendarEvent);
}

export type EventDraft = Omit<CalendarEvent, "id" | "history">;

export type ValidationErrors = Partial<Record<"professional" | "client" | "service" | "date" | "start" | "duration" | "note", string>>;

/** Shared create/reschedule checks: required fields, business hours, no double booking. */
export function validateDraft(draft: EventDraft, events: readonly CalendarEvent[], ignoreId?: string): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!draft.professional) errors.professional = "Choose a professional.";
  if (draft.kind === "session") {
    if (!draft.client) errors.client = "Choose a client.";
    if (!draft.service) errors.service = "Choose a service.";
  } else if (!draft.note?.trim()) {
    errors.note = "Add a short reason for the block.";
  }
  if (!isIsoDate(draft.date)) errors.date = "Pick a valid date.";
  if (!Number.isFinite(draft.start)) {
    errors.start = "Pick a start time.";
  } else if (draft.start < DAY_START || draft.start + draft.duration > DAY_END) {
    errors.start = "Sessions must fit between 9:00 AM and 5:00 PM ET.";
  }
  if (Object.keys(errors).length === 0) {
    const clash = events.find(
      (event) =>
        event.id !== ignoreId &&
        event.status !== "Cancelled" &&
        event.professional === draft.professional &&
        eventsOverlap(event, draft),
    );
    if (clash) {
      errors.start = `${draft.professional} is already booked then (${clash.kind === "block" ? "time block" : clash.id}).`;
    }
  }
  return errors;
}

function nextId(events: readonly CalendarEvent[], kind: CalendarEvent["kind"]) {
  const prefix = kind === "block" ? "BLK-" : "BK-";
  const numbers = events
    .filter((event) => event.id.startsWith(prefix))
    .map((event) => Number(event.id.slice(prefix.length)))
    .filter(Number.isFinite);
  const next = Math.max(kind === "block" ? 0 : 10000, ...numbers) + 1;
  return `${prefix}${String(next).padStart(4, "0")}`;
}

const stamp = (action: string) => ({ at: new Date().toISOString(), action });

export function useCalendarEvents() {
  const [events, setEvents, resetEvents] = usePersistentState<CalendarEvent[]>(
    storageKeys.calendarEvents,
    seedCalendarEvents as CalendarEvent[],
    isEventList,
  );

  const create = useCallback(
    (draft: EventDraft) => {
      const id = nextId(events, draft.kind);
      const event: CalendarEvent = {
        ...draft,
        id,
        history: [stamp(draft.kind === "block" ? "Time blocked by owner" : `Session created (${draft.status})`)],
      };
      setEvents((previous) => [...previous, event]);
      return event;
    },
    [events, setEvents],
  );

  const update = useCallback(
    (id: string, patch: Partial<EventDraft>, action: string) => {
      setEvents((previous) =>
        previous.map((event) =>
          event.id === id ? { ...event, ...patch, history: [...(event.history ?? []), stamp(action)] } : event,
        ),
      );
    },
    [setEvents],
  );

  const setStatus = useCallback(
    (id: string, status: CalendarStatus) => update(id, { status }, `Marked ${status.toLowerCase()} by owner`),
    [update],
  );

  const remove = useCallback(
    (id: string) => setEvents((previous) => previous.filter((event) => event.id !== id)),
    [setEvents],
  );

  return { events, create, update, setStatus, remove, resetEvents };
}

/* ---------- View prefs (`mypaydesk:owner:calendar.view`) ---------- */

export interface CalendarViewState {
  view: CalendarView;
  anchor: IsoDate;
  selectedId: string | null;
}

const SEED_VIEW: CalendarViewState = { view: "Week", anchor: CALENDAR_DEFAULT_DATE, selectedId: "BK-10482" };

function isViewState(value: unknown): value is CalendarViewState {
  if (typeof value !== "object" || value === null) return false;
  const state = value as CalendarViewState;
  return (
    (calendarViews as readonly string[]).includes(state.view) &&
    isIsoDate(state.anchor) &&
    (state.selectedId === null || typeof state.selectedId === "string")
  );
}

export function useCalendarView() {
  const [state, setState, reset] = usePersistentState(storageKeys.calendarView, SEED_VIEW, isViewState);
  const patch = useCallback(
    (next: Partial<CalendarViewState>) => setState((previous) => ({ ...previous, ...next })),
    [setState],
  );
  const range = useMemo(() => visibleRange(state.view, state.anchor), [state.view, state.anchor]);
  return { ...state, range, patch, reset };
}

/* ---------- Filters (`mypaydesk:owner:calendar.filters`) ---------- */

export const ALL = "all";
export const typeOptions = ["session", "block"] as const;

export interface CalendarFilters {
  professional: string;
  service: string;
  status: string;
  type: string;
  query: string;
}

export const SEED_FILTERS: CalendarFilters = { professional: ALL, service: ALL, status: ALL, type: ALL, query: "" };

function isFilters(value: unknown): value is CalendarFilters {
  if (typeof value !== "object" || value === null) return false;
  const filters = value as CalendarFilters;
  return (["professional", "service", "status", "type", "query"] as const).every(
    (key) => typeof filters[key] === "string",
  );
}

export function useCalendarFilters() {
  const [filters, setFilters, reset] = usePersistentState(storageKeys.calendarFilters, SEED_FILTERS, isFilters);
  const patch = useCallback(
    (next: Partial<CalendarFilters>) => setFilters((previous) => ({ ...previous, ...next })),
    [setFilters],
  );
  const active =
    filters.professional !== ALL ||
    filters.service !== ALL ||
    filters.status !== ALL ||
    filters.type !== ALL ||
    filters.query.trim() !== "";
  return { filters, patch, reset, active };
}

export function matchesFilters(event: CalendarEvent, filters: CalendarFilters) {
  if (filters.professional !== ALL && event.professional !== filters.professional) return false;
  if (filters.type !== ALL && event.kind !== filters.type) return false;
  // Service and status describe sessions; a block only passes when those filters are off.
  if (filters.service !== ALL && event.service !== filters.service) return false;
  if (filters.status !== ALL && (event.kind === "block" || event.status !== filters.status)) return false;
  const needle = filters.query.trim().toLowerCase();
  if (needle) {
    const haystack = [event.id, event.professional, event.client, event.service, event.note, event.mode]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(needle)) return false;
  }
  return true;
}
