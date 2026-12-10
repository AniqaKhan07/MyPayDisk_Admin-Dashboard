"use client";

import { useCallback, useRef, useState } from "react";
import { CustomRangeForm } from "@/components/owner/dashboard/CustomRangeForm";
import { datePresets } from "@/components/owner/dashboard/dashboard-data";
import { SNAPSHOT_DATE, useDashboardRange } from "@/components/owner/dashboard/use-dashboard-state";
import { useDismiss } from "@/lib/use-dismiss";

/** Figma "Date filter presets" (67:117): pill toggles, selected = lavender fill. Persisted. */
export function DatePresets() {
  const { state, selectPreset, applyCustom } = useDashboardRange();
  const [customOpen, setCustomOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setCustomOpen(false), []);
  useDismiss(ref, customOpen, close);

  return (
    <div ref={ref} className="relative">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Date range presets">
        {datePresets.map((preset) => {
          const active = preset === state.preset;
          const isCustom = preset === "Custom Range";
          return (
            <button
              key={preset}
              type="button"
              aria-pressed={active}
              aria-haspopup={isCustom ? "dialog" : undefined}
              aria-expanded={isCustom ? customOpen : undefined}
              onClick={() => (isCustom ? setCustomOpen((open) => !open) : (selectPreset(preset), close()))}
              className={`rounded-full border px-2.5 py-1.5 text-[11px] leading-[1.45] whitespace-nowrap transition-colors ${
                active
                  ? "border-primary-soft bg-primary-soft font-semibold text-primary-strong"
                  : "border-border bg-background font-medium text-muted-foreground shadow-xs hover:border-primary/30 hover:bg-primary-soft/40 hover:text-primary-strong"
              }`}
            >
              {preset}
            </button>
          );
        })}
      </div>

      {customOpen && (
        <div role="dialog" aria-label="Custom date range" className="absolute left-0 z-20 mt-2 rounded-lg border border-border bg-background p-3 shadow-lg">
          <CustomRangeForm
            initialFrom={state.customFrom}
            initialTo={state.customTo}
            max={SNAPSHOT_DATE}
            onCancel={close}
            onApply={(from, to) => {
              applyCustom(from, to);
              close();
            }}
          />
        </div>
      )}
    </div>
  );
}
