"use client";

import { useCallback, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { CALENDAR_TODAY, calendarStatuses, professionals, services } from "@/components/owner/calendar/calendar-data";
import { calendarViews, rangeLabel, statusStyles, type CalendarView } from "@/components/owner/calendar/calendar-utils";
import { ALL, type CalendarFilters } from "@/components/owner/calendar/use-calendar-state";
import { isIsoDate, type IsoDate } from "@/lib/date-range";
import { useDismiss } from "@/lib/use-dismiss";

const actionClass =
  "flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-3.5 text-[13px] leading-[1.45] font-semibold text-foreground shadow-card transition hover:border-primary/40 hover:text-primary-strong";

interface NavigationProps {
  view: CalendarView;
  anchor: IsoDate;
  onToday: () => void;
  onStep: (direction: 1 | -1) => void;
  onJump: (date: IsoDate) => void;
  onView: (view: CalendarView) => void;
}

/** Figma "Date navigation and view" (57:665): Today, ‹ ›, range label/date picker, view switcher. */
export function CalendarNavigation({ view, anchor, onToday, onStep, onJump, onView }: NavigationProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [draft, setDraft] = useState<string>(anchor);
  const pickerRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setPickerOpen(false), []);
  useDismiss(pickerRef, pickerOpen, close);
  const unit = view === "Day" ? "day" : view === "Month" ? "month" : "week";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onToday} className={actionClass} title={`Jump to today (${CALENDAR_TODAY})`}>
          Today
        </button>
        <button
          type="button"
          onClick={() => onStep(-1)}
          aria-label={`Previous ${unit}`}
          className="flex size-8 items-center justify-center rounded-lg text-foreground transition hover:bg-background hover:shadow-card"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => onStep(1)}
          aria-label={`Next ${unit}`}
          className="flex size-8 items-center justify-center rounded-lg text-foreground transition hover:bg-background hover:shadow-card"
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
        <div ref={pickerRef} className="relative">
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={pickerOpen}
            onClick={() => {
              setDraft(anchor);
              setPickerOpen((open) => !open);
            }}
            className="flex items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-[19px] leading-[1.45] font-semibold text-foreground transition hover:bg-background/70"
          >
            {rangeLabel(view, anchor)}
            <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
          </button>
          {pickerOpen && (
            <form
              role="dialog"
              aria-label="Go to date"
              onSubmit={(event) => {
                event.preventDefault();
                if (!isIsoDate(draft)) return;
                onJump(draft);
                close();
              }}
            className="fixed inset-x-4 top-40 z-30 rounded-xl border border-border bg-background p-3 shadow-lg sm:absolute sm:inset-x-auto sm:top-auto sm:left-0 sm:mt-2 sm:w-64"
            >
              <label htmlFor="calendar-jump" className="text-xs font-semibold text-foreground">
                Go to date
              </label>
              <input
                id="calendar-jump"
                type="date"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-border px-3 text-[13px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              {!isIsoDate(draft) && <p className="mt-1 text-[11px] text-danger">Enter a complete date.</p>}
              <div className="mt-3 flex justify-end gap-2">
                <button type="button" onClick={close} className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!isIsoDate(draft)}
                  className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-strong disabled:opacity-50"
                >
                  Go
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <div role="group" aria-label="Calendar view" className="flex gap-0.5 rounded-lg bg-divider p-1">
        {calendarViews.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={view === option}
            onClick={() => onView(option)}
            className={`h-[30px] rounded-[5px] px-4 text-[11px] leading-[1.45] transition ${
              view === option
                ? "bg-linear-to-r from-card-from to-card-to font-semibold text-primary"
                : "font-normal text-muted-foreground hover:text-foreground"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

interface FilterBarProps {
  filters: CalendarFilters;
  active: boolean;
  onChange: (patch: Partial<CalendarFilters>) => void;
  onReset: () => void;
}

/** Figma "Appointment filters" (57:685): four dropdowns + status legend; search and reset added. */
export function CalendarFilterBar({ filters, active, onChange, onReset }: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <SlidersHorizontal className="size-[17px] text-muted-foreground" aria-hidden />
      <FilterSelect label="Professional" value={filters.professional} onChange={(value) => onChange({ professional: value })} allLabel="All professionals" options={professionals.map((p) => p.name)} />
      <FilterSelect label="Service" value={filters.service} onChange={(value) => onChange({ service: value })} allLabel="All services" options={services} />
      <FilterSelect label="Status" value={filters.status} onChange={(value) => onChange({ status: value })} allLabel="All statuses" options={calendarStatuses} />
      <FilterSelect
        label="Entry type"
        value={filters.type}
        onChange={(value) => onChange({ type: value })}
        allLabel="All entries"
        options={["session", "block"]}
        format={(value) => (value === "session" ? "Sessions" : "Time blocks")}
      />
      <label className="relative w-full sm:w-auto">
        <span className="sr-only">Search appointments</span>
        <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          type="search"
          value={filters.query}
          onChange={(event) => onChange({ query: event.target.value })}
          placeholder="Search ID, client, service…"
          className="h-10 w-full rounded-lg sm:w-56 border border-border bg-background pr-3 pl-8 text-[12px] text-foreground shadow-card outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </label>
      {active && (
        <button type="button" onClick={onReset} className="flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-semibold text-primary hover:bg-primary-soft">
          <RotateCcw className="size-3.5" aria-hidden />
          Reset filters
        </button>
      )}

      <ul aria-label="Status legend" className="flex w-full flex-wrap items-center gap-x-3.5 gap-y-1 sm:ml-auto sm:w-auto">
        {calendarStatuses.map((status) => (
          <li key={status} className="flex items-center gap-1 text-[9px] leading-[1.35] font-medium text-muted-foreground">
            <span className={`size-[5px] rounded-[1px] ${statusStyles[status].mark}`} aria-hidden />
            {status}
          </li>
        ))}
        <li className="flex items-center gap-1 text-[9px] leading-[1.35] font-medium text-muted-foreground">
          <span className="size-[5px] rounded-[1px] bg-[#8a93a6]" aria-hidden />
          Blocked
        </li>
      </ul>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  allLabel,
  options,
  format = (option) => option,
  onChange,
}: {
  label: string;
  value: string;
  allLabel: string;
  options: readonly string[];
  format?: (option: string) => string;
  onChange: (value: string) => void;
}) {
  const isActive = value !== ALL;
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`h-10 appearance-none rounded-lg border bg-background pr-9 pl-3.5 text-[13px] leading-[1.45] font-semibold shadow-card outline-none transition focus:ring-2 focus:ring-primary/20 ${
          isActive ? "border-primary/40 text-primary-strong" : "border-border text-foreground hover:border-primary/40"
        }`}
      >
        <option value={ALL}>{allLabel}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {format(option)}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
    </label>
  );
}
