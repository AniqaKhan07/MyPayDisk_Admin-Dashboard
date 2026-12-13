"use client";

import type { ReactNode } from "react";
import { Calendar, ChevronDown, Link2, Search } from "lucide-react";
import {
  DATE_RANGE_OPTIONS,
  RECORD_TYPE_LABELS,
  type DateRangeValue,
  type RelatedRecordType,
} from "@/types/notifications";

export interface NotificationFilterState {
  search: string;
  recordType: RelatedRecordType | "all";
  dateRange: DateRangeValue;
}

interface NotificationFiltersProps {
  value: NotificationFilterState;
  onChange: (next: NotificationFilterState) => void;
}

const fieldShell =
  "flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm text-foreground shadow-sm transition-colors focus-within:border-primary";

function Field({ label, htmlFor, className, children }: { label: string; htmlFor: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

export function NotificationFilters({ value, onChange }: NotificationFiltersProps) {
  const set = <K extends keyof NotificationFilterState>(key: K, v: NotificationFilterState[K]) =>
    onChange({ ...value, [key]: v });

  return (
    <div className="grid grid-cols-1 gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6 xl:grid-cols-[minmax(0,1fr)_14rem_14rem]">
      <Field label="Search" htmlFor="notif-search" className="sm:col-span-2 xl:col-span-1">
        <div className={fieldShell}>
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            id="notif-search"
            type="search"
            value={value.search}
            onChange={(e) => set("search", e.target.value)}
            placeholder="Search notifications"
            className="w-full bg-transparent outline-none placeholder:text-muted-foreground"
          />
        </div>
      </Field>

      <Field label="Related record" htmlFor="notif-record">
        <div className={`${fieldShell} relative`}>
          <Link2 className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <select
            id="notif-record"
            value={value.recordType}
            onChange={(e) => set("recordType", e.target.value as NotificationFilterState["recordType"])}
            className="w-full cursor-pointer appearance-none bg-transparent pr-6 outline-none"
          >
            <option value="all">All record types</option>
            {(Object.keys(RECORD_TYPE_LABELS) as RelatedRecordType[]).map((key) => (
              <option key={key} value={key}>
                {RECORD_TYPE_LABELS[key]}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 size-4 text-muted-foreground" aria-hidden />
        </div>
      </Field>

      <Field label="Date range" htmlFor="notif-date">
        <div className={`${fieldShell} relative`}>
          <Calendar className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <select
            id="notif-date"
            value={value.dateRange}
            onChange={(e) => set("dateRange", e.target.value as DateRangeValue)}
            className="w-full cursor-pointer appearance-none bg-transparent pr-6 outline-none"
          >
            {DATE_RANGE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 size-4 text-muted-foreground" aria-hidden />
        </div>
      </Field>
    </div>
  );
}
