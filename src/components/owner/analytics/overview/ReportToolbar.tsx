"use client";

import type { Period } from "@/types/analytics";
import { useDateRange } from "../DateRangeContext";
import { DateRangePicker } from "../filters/DateRangePicker";

const periods: { value: Period; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

interface Props {
  /** Ignored: the label now comes from the shared date range. */
  rangeLabel?: string;
  currency: string;
  dataset: string;
  period: Period;
  onPeriodChange: (period: Period) => void;
  /**
   * "overview": picker, then "Date range · … USD · dataset".
   * "report": "Date range", picker, then meta.
   * "inline": "Date range · …", picker, then meta.
   */
  variant?: "overview" | "report" | "inline";
  /** Replaces the "USD · dataset" text, e.g. "Static preview". */
  note?: string;
}

export function ReportToolbar({ currency, dataset, period, onPeriodChange, variant = "overview", note }: Props) {
  const { label } = useDateRange();
  const meta = note ?? `${currency} · ${dataset}`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        {variant === "report" && (
          <>
            <span className="text-sm text-muted-foreground">Date range</span>
            <DateRangePicker />
            <span className="text-xs text-muted-foreground">{meta}</span>
          </>
        )}

        {variant === "inline" && (
          <>
            <span className="text-sm text-muted-foreground">Date range · {label}</span>
            <DateRangePicker />
            <span className="text-xs text-muted-foreground">{meta}</span>
          </>
        )}

        {variant === "overview" && (
          <>
            <DateRangePicker />
            <p className="text-xs text-muted-foreground">
              Date range · {label} <span className="ml-2">{meta}</span>
            </p>
          </>
        )}
      </div>

     <div role="group" aria-label="Group by" className="flex w-full rounded-xl border border-border bg-card-from p-1 shadow-card sm:w-auto">
        {periods.map((p) => (
          <button
            key={p.value}
            type="button"
            aria-pressed={period === p.value}
            onClick={() => onPeriodChange(p.value)}
          className={`flex-1 rounded-lg px-3 py-1.5 text-sm transition-colors sm:flex-none sm:px-4 ${
              period === p.value ? "bg-primary-soft font-medium text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}