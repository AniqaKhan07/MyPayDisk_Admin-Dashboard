"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import {
  MAX_ISO,
  MIN_ISO,
  dayFromIso,
  isoDay,
  rangePresets,
  sameRange,
  type DateRange,
} from "@/lib/analytics/date-range";
import { useDateRange } from "../DateRangeContext";

const input = "h-9 w-full rounded-lg border border-border bg-card-from px-2 text-sm outline-none focus:border-primary";

export function DateRangePicker() {
  const { range, setRange, label } = useDateRange();
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(isoDay(range.start));
  const [to, setTo] = useState(isoDay(range.end));
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open) {
      setFrom(isoDay(range.start));
      setTo(isoDay(range.end));
    }
    setOpen((o) => !o);
  };

  const apply = (next: DateRange) => {
    setRange(next);
    setOpen(false);
  };

  const customValid = Boolean(from && to) && dayFromIso(from) <= dayFromIso(to);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex h-10 items-center gap-2 rounded-xl border border-border bg-card-from px-3 text-sm font-medium shadow-card"
      >
        <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
        {label}
        <ChevronDown className={`size-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Choose date range"
          className="fixed inset-x-4 z-30 mt-2 rounded-xl border border-border bg-card-from p-3 shadow-card sm:absolute sm:inset-x-auto sm:top-full sm:left-0 sm:w-72"
        >
          <ul className="space-y-1">
            {rangePresets.map((p) => {
              const active = sameRange(range, p.range);
              return (
                <li key={p.label}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => apply(p.range)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      active ? "bg-primary-soft font-medium text-primary" : "hover:bg-muted"
                    }`}
                  >
                    {p.label}
                    <span className="text-xs text-muted-foreground">
                      Sep {p.range.start}–{p.range.end}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 border-t border-border pt-3">
            <p className="mb-2 text-xs font-medium text-muted-foreground">Custom range</p>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-[11px] text-muted-foreground">
                From
                <input type="date" value={from} min={MIN_ISO} max={MAX_ISO} onChange={(e) => setFrom(e.target.value)} className={input} />
              </label>
              <label className="text-[11px] text-muted-foreground">
                To
                <input type="date" value={to} min={MIN_ISO} max={MAX_ISO} onChange={(e) => setTo(e.target.value)} className={input} />
              </label>
            </div>
            {!customValid && <p className="mt-2 text-[11px] text-danger">Pick a start date on or before the end date.</p>}
            <button
              type="button"
              disabled={!customValid}
              onClick={() => apply({ start: dayFromIso(from), end: dayFromIso(to) })}
              className="mt-3 h-9 w-full rounded-lg bg-primary text-sm font-medium text-white transition-colors hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-50"
            >
              Apply range
            </button>
          </div>
        </div>
      )}
    </div>
  );
}