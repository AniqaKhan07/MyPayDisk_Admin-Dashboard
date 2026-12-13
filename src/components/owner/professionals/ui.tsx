"use client";

import { useEffect, useId, type FormEvent, type ReactNode } from "react";
import { ChevronDown, Search, ShieldCheck, X } from "lucide-react";
import { cardClassName } from "@/components/owner/shared/Panel";

/** Building blocks repeated across the Professionals frames (Figma 57:6808 … 57:4144). */

export const actionClass =
  "inline-flex h-[38px] items-center justify-center gap-2 rounded-lg border border-border bg-background px-3.5 text-[13px] leading-[1.45] font-semibold text-foreground shadow-card transition hover:border-primary/40 hover:text-primary-strong disabled:cursor-not-allowed disabled:opacity-50";
export const primaryClass =
  "inline-flex h-[38px] items-center justify-center gap-2 rounded-lg bg-primary px-3.5 text-[13px] leading-[1.45] font-semibold text-white shadow-card transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-50";
export const dangerClass =
  "inline-flex h-[38px] items-center justify-center gap-2 rounded-lg bg-danger px-3.5 text-[13px] leading-[1.45] font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";
export const inputClass =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-[13px] text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger";

/** Figma "Metric card": 273×122, label, 26px value, context line. */
export function MetricTile({ label, value, context, icon }: { label: string; value: ReactNode; context: string; icon?: ReactNode }) {
  return (
    <article className={`flex min-w-0 flex-col justify-between gap-2 p-5 ${cardClassName}`}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="truncate text-xs leading-[1.45] font-medium text-muted-foreground">{label}</h3>
        {icon && <span className="text-primary">{icon}</span>}
      </div>
      <p className="text-[26px] leading-[1.45] font-semibold tracking-tight text-foreground">{value}</p>
      <p className="truncate text-[10px] leading-[1.45] text-muted-foreground">{context}</p>
    </article>
  );
}

/** Figma "Permission notice": one-line explanation + access level on the right. */
export function PermissionNotice({ children, level = "Full access" }: { children: ReactNode; level?: string }) {
  return (
    <div className="flex min-h-[38px] flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl border border-primary/15 bg-primary-soft/60 px-4 py-2">
      <p className="flex items-center gap-2 text-[11px] leading-[1.45] text-[#4b5468]">
        <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden />
        {children}
      </p>
      <span className="shrink-0 text-[10px] leading-[1.45] font-semibold text-primary-strong">{level}</span>
    </div>
  );
}

/** Figma "Account fields": label / value rows. */
export function FieldRows({ rows }: { rows: readonly { label: string; value: ReactNode }[] }) {
  return (
    <dl className="divide-y divide-border/70 px-5">
      {rows.map((row) => (
        <div key={row.label} className="flex items-start justify-between gap-6 py-[11px] text-[12px] leading-[1.45]">
          <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
          <dd className="min-w-0 text-right font-medium break-words text-foreground">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Avatar({ name, size = 34 }: { name: string; size?: number }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      className="flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-semibold text-primary-strong ring-2 ring-white"
    >
      {initials}
    </span>
  );
}

export function SearchInput({ value, onChange, placeholder, label }: { value: string; onChange: (value: string) => void; placeholder: string; label: string }) {
  return (
    <label className="relative min-w-60 flex-1">
      <span className="sr-only">{label}</span>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-[38px] w-full rounded-lg border border-border bg-background pr-3 pl-10 text-[13px] text-foreground shadow-card outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}

export function FilterSelect({
  label,
  value,
  options,
  onChange,
  highlight,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
  highlight?: boolean;
}) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`h-[38px] appearance-none rounded-lg border bg-background pr-9 pl-3.5 text-[13px] leading-[1.45] font-semibold shadow-card outline-none transition focus:ring-2 focus:ring-primary/20 ${
          highlight ? "border-primary/40 text-primary-strong" : "border-border text-foreground hover:border-primary/40"
        }`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
    </label>
  );
}

/** Figma "Table pagination": "Showing x–y of n", Previous, current page, "of N", Next. */
export function Pagination({
  page,
  pageSize,
  total,
  noun,
  onPage,
}: {
  page: number;
  pageSize: number;
  total: number;
  noun: string;
  onPage: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3.5">
      <p className="text-[11px] leading-[1.45] text-muted-foreground">
        Showing {from}–{to} of {total} {noun}
      </p>
      <div className="flex items-center gap-2">
        <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className={actionClass}>
          Previous
        </button>
        <span aria-current="page" className="flex size-[30px] items-center justify-center rounded-lg bg-primary-soft text-[12px] font-semibold text-primary-strong">
          {page}
        </span>
        <span className="text-[12px] text-muted-foreground">of {pages}</span>
        <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} className={actionClass}>
          Next
        </button>
      </div>
    </div>
  );
}

export function EmptyRows({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Search className="size-[22px]" aria-hidden />
      </span>
      <p className="mt-4 text-[15px] leading-[1.45] font-semibold text-foreground">{title}</p>
      <p className="mt-1 max-w-md text-[12px] leading-[1.45] text-muted-foreground">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Figma "Modal overlay" + 568px "Confirmation dialog": heading, scrollable body, action row. */
export function DialogShell({
  title,
  description,
  onClose,
  onSubmit,
  actions,
  children,
  width = 568,
}: {
  title: string;
  description?: ReactNode;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  actions: ReactNode;
  children: ReactNode;
  width?: number;
}) {
  const titleId = useId();
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f1238]/45 p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(event);
        }}
        style={{ maxWidth: width }}
        className="flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-2xl bg-background shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border p-4 sm:p-6">
          <div>
            <h2 id={titleId} className="text-[20px] leading-[1.45] font-semibold text-foreground">
              {title}
            </h2>
            {description && <p className="mt-1 text-[12px] leading-[1.45] text-muted-foreground">{description}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
            <X className="size-4" aria-hidden />
          </button>
        </div>
       <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">{children}</div>
    <div className="flex flex-wrap justify-end gap-2 border-t border-border px-4 py-4 sm:px-6 sm:py-[18px]">{actions}</div>
      </form>
    </div>
  );
}

export function FormField({
  label,
  error,
  hint,
  className = "",
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: (props: { id: string; "aria-describedby"?: string; "aria-invalid": boolean }) => ReactNode;
}) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-foreground">
        {label}
      </label>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": Boolean(error) })}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-[11px] text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1 text-[11px] text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

const dateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const dateTimeFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" });
const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" });

export const formatDate = (iso: string) => dateFmt.format(new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso));
export const formatDateTime = (iso: string) => dateTimeFmt.format(new Date(iso));
export const formatClock = (iso: string) => timeFmt.format(new Date(iso));
