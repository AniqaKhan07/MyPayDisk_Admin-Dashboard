"use client";

import { useMemo } from "react";
import { datePresets, type DatePreset } from "@/components/owner/dashboard/dashboard-data";
import { addDays, formatRange, isIsoDate, startOfMonth, type IsoDate } from "@/lib/date-range";
import { storageKeys, usePersistentState } from "@/lib/owner-storage";

/** "Today" for the seed data (Figma snapshot: Oct 11, 2026). Swap for the real date with the API. */
export const SNAPSHOT_DATE: IsoDate = "2026-10-11";

export interface DateRangeState {
  preset: DatePreset;
  /** Remembered custom range, used when `preset` is "Custom Range". */
  customFrom: IsoDate;
  customTo: IsoDate;
}

const SEED_RANGE: DateRangeState = { preset: "Today", customFrom: "2026-10-01", customTo: "2026-10-11" };

function isDateRangeState(value: unknown): value is DateRangeState {
  if (typeof value !== "object" || value === null) return false;
  const state = value as DateRangeState;
  return (
    (datePresets as readonly string[]).includes(state.preset) &&
    isIsoDate(state.customFrom) &&
    isIsoDate(state.customTo) &&
    state.customFrom <= state.customTo
  );
}

export function resolveRange(state: DateRangeState): { from: IsoDate; to: IsoDate } {
  switch (state.preset) {
    case "Today":
      return { from: SNAPSHOT_DATE, to: SNAPSHOT_DATE };
    case "Last 7 Days":
      return { from: addDays(SNAPSHOT_DATE, -6), to: SNAPSHOT_DATE };
    case "Last 30 Days":
      return { from: addDays(SNAPSHOT_DATE, -29), to: SNAPSHOT_DATE };
    case "This Month":
      return { from: startOfMonth(SNAPSHOT_DATE), to: SNAPSHOT_DATE };
    case "Custom Range":
      return { from: state.customFrom, to: state.customTo };
  }
}

/** Selected dashboard date range, persisted in localStorage and shared by every control. */
export function useDashboardRange() {
  const [state, setState, reset] = usePersistentState(storageKeys.dashboardDateRange, SEED_RANGE, isDateRangeState);
  const range = useMemo(() => resolveRange(state), [state]);
  const label = formatRange(range.from, range.to);

  return {
    state,
    range,
    label,
    selectPreset: (preset: DatePreset) => setState((previous) => ({ ...previous, preset })),
    applyCustom: (from: IsoDate, to: IsoDate) => setState({ preset: "Custom Range", customFrom: from, customTo: to }),
    reset,
  };
}

/* ── Export log ────────────────────────────────────────────────── */

export interface ExportRecord {
  at: string;
  range: string;
  fileName: string;
}

const NO_EXPORTS: readonly ExportRecord[] = [];

function isExportLog(value: unknown): value is readonly ExportRecord[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof item.at === "string" &&
        typeof item.range === "string" &&
        typeof item.fileName === "string",
    )
  );
}

export function useExportLog() {
  const [log, setLog] = usePersistentState(storageKeys.dashboardExports, NO_EXPORTS, isExportLog);
  return {
    log,
    record: (entry: ExportRecord) => setLog((previous) => [entry, ...previous].slice(0, 10)),
  };
}
