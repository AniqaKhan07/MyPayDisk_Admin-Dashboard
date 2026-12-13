import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { categories, statuses } from "@/lib/activity-records";

export type Filters = { q: string; category: string; status: string; from: string; to: string };
export const emptyFilters: Filters = { q: "", category: "all", status: "all", from: "2026-05-01", to: "2026-05-14" };

const control = "h-10 w-full min-w-0 rounded-lg border border-border bg-background px-3 text-sm";

const Field = ({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) => (
  <fieldset className={`min-w-0 ${className}`}>
    <legend className="mb-1.5 text-xs font-medium">{label}</legend>
    {children}
  </fieldset>
);

export function ActivityFilters({ value, onChange }: { value: Filters; onChange: (next: Filters) => void }) {
  const set = (key: keyof Filters, v: string) => onChange({ ...value, [key]: v });
  return (
    <div className="grid gap-3 border-y border-border p-4 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1.6fr_1fr]">
      <Field label="Search">
        <label className={`${control} flex items-center gap-2`}>
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input className="w-full min-w-0 bg-transparent" aria-label="Search" placeholder="Search activity, user or record ID" value={value.q} onChange={(e) => set("q", e.target.value)} />
        </label>
      </Field>
      <Field label="Activity category">
        <select className={control} aria-label="Activity category" value={value.category} onChange={(e) => set("category", e.target.value)}>
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Date range" className="sm:col-span-2 xl:col-span-1">
        <div className="grid grid-cols-1 items-center gap-1.5 min-[420px]:grid-cols-[1fr_auto_1fr]">
          <input type="date" aria-label="From date" className={control} max={value.to} value={value.from} onChange={(e) => set("from", e.target.value)} />
          <span className="hidden text-center text-muted-foreground min-[420px]:block">–</span>
          <input type="date" aria-label="To date" className={control} min={value.from} value={value.to} onChange={(e) => set("to", e.target.value)} />
        </div>
      </Field>
      <Field label="Status">
        <select className={control} aria-label="Status" value={value.status} onChange={(e) => set("status", e.target.value)}>
          <option value="all">All statuses</option>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
      </Field>
    </div>
  );
}
