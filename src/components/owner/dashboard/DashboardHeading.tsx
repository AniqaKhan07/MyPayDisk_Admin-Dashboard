"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronsUpDown, Download } from "lucide-react";
import { CustomRangeForm } from "@/components/owner/dashboard/CustomRangeForm";
import { buildDashboardCsv, downloadCsv } from "@/components/owner/dashboard/export-report";
import {
  SNAPSHOT_DATE,
  useDashboardRange,
  useExportLog,
} from "@/components/owner/dashboard/use-dashboard-state";
import { useDismiss } from "@/lib/use-dismiss";

const exportTime = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

/** Figma "Page heading" (67:104): title + snapshot caption, date filter and export actions. */
export function DashboardHeading() {
  const { state, range, label, applyCustom } = useDashboardRange();
  const { log, record } = useExportLog();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const closePicker = useCallback(() => setPickerOpen(false), []);
  useDismiss(pickerRef, pickerOpen, closePicker);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const exportReport = () => {
    const fileName = `mypaydesk-dashboard_${range.from}_${range.to}.csv`;
    downloadCsv(fileName, buildDashboardCsv(label));
    record({ at: new Date().toISOString(), range: label, fileName });
    setToast(`Report exported · ${fileName}`);
  };

  const lastExport = log[0];

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
       <h1 className="text-2xl leading-[1.45] font-semibold tracking-tight text-foreground sm:text-[28px]">
          Business performance &amp; financial position
        </h1>
        <p className="mt-1.5 text-xs leading-[1.45] text-muted-foreground">
          Snapshot: {label} · Last updated Oct 11, 2026 at 10:45 AM · America/New_York
        </p>
      </div>

      <div className="flex w-full flex-col items-start gap-1 sm:w-auto sm:items-end">
        <div className="flex flex-wrap items-center gap-2.5">
          <div ref={pickerRef} className="relative">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={pickerOpen}
              onClick={() => setPickerOpen((open) => !open)}
              className="flex h-10 items-center gap-2 rounded-lg border border-white/80 bg-background px-3.5 text-[13px] leading-[1.45] font-semibold text-foreground shadow-card hover:border-primary/40"
            >
              {label}
              <ChevronsUpDown className="size-3.5 text-foreground" aria-hidden />
            </button>
            {pickerOpen && (
              <div role="dialog" aria-label="Choose date range" className="absolute left-0 z-20 mt-2 sm:left-auto sm:right-0 rounded-lg border border-border bg-background p-3 shadow-lg">
                <CustomRangeForm
                  initialFrom={state.preset === "Custom Range" ? state.customFrom : range.from}
                  initialTo={state.preset === "Custom Range" ? state.customTo : range.to}
                  max={SNAPSHOT_DATE}
                  onCancel={closePicker}
                  onApply={(from, to) => {
                    applyCustom(from, to);
                    closePicker();
                  }}
                />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={exportReport}
            className="flex h-10 items-center gap-2 rounded-lg border border-white/80 bg-background px-4 text-[13px] leading-[1.45] font-semibold text-foreground shadow-card hover:border-primary/40 hover:text-primary-strong"
          >
            <Download className="size-4" aria-hidden />
            Export report
          </button>
        </div>

        {lastExport && (
          <p className="text-[10px] leading-[1.45] text-muted-foreground">
            Last exported {exportTime.format(new Date(lastExport.at))} · {lastExport.range}
          </p>
        )}
      </div>

      {toast && (
        <div
          role="status"
          className="fixed right-4 bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-foreground px-4 py-3 text-xs text-white shadow-lg sm:left-auto sm:right-6 sm:bottom-6"
        >
          <CheckCircle2 className="size-4 text-emerald-400" aria-hidden />
          {toast}
        </div>
      )}
    </div>
  );
}
