import { ChevronDown } from "lucide-react";
import { DateRangePicker } from "./DateRangePicker";

export interface FilterField {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

interface Props {
  
  rangeLabel?: string;
  currency: string;
  fields: FilterField[];
}

function FilterSelect({ field }: { field: FilterField }) {
  return (
    <span className="relative">
      <select
        id={field.id}
        value={field.value}
        onChange={(e) => field.onChange(e.target.value)}
        className="h-10 appearance-none rounded-xl border border-border bg-card-from pl-3 pr-9 text-sm font-medium shadow-card outline-none focus:border-primary"
      >
        {field.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
    </span>
  );
}

export function FilterBar({ currency, fields }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
    <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 sm:w-auto">
        <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-start">
  <span className="text-sm text-muted-foreground">Date range</span>
          <DateRangePicker />
        </div>

        {fields.map((f) => (
         <div key={f.id} className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-start">
            <label htmlFor={f.id} className="text-sm text-muted-foreground">
              {f.label}
            </label>
            <FilterSelect field={f} />
          </div>
        ))}
      </div>

      <span className="rounded-full bg-card-from px-3 py-1.5 text-xs text-muted-foreground">Currency · {currency}</span>
    </div>
  );
}