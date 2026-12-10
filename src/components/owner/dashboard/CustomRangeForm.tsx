"use client";

import { useState } from "react";
import { isIsoDate, type IsoDate } from "@/lib/date-range";

interface CustomRangeFormProps {
  initialFrom: IsoDate;
  initialTo: IsoDate;
  max: IsoDate;
  onApply: (from: IsoDate, to: IsoDate) => void;
  onCancel: () => void;
}

const inputClass =
  "mt-1 h-8 w-full rounded-md border border-border bg-background px-2 text-xs text-foreground outline-none focus:border-primary";

/** Start / end date picker used by "Custom Range" and the heading date filter. */
export function CustomRangeForm({ initialFrom, initialTo, max, onApply, onCancel }: CustomRangeFormProps) {
  const [from, setFrom] = useState<string>(initialFrom);
  const [to, setTo] = useState<string>(initialTo);

  const error = !isIsoDate(from) || !isIsoDate(to)
    ? "Choose both dates."
    : from > to
      ? "Start date must be on or before the end date."
      : null;

  return (
    <form
      className="w-64 space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!error && isIsoDate(from) && isIsoDate(to)) onApply(from, to);
      }}
    >
      <p className="text-xs font-semibold text-foreground">Custom range</p>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-[11px] font-medium text-muted-foreground">
          From
          <input type="date" value={from} max={max} onChange={(event) => setFrom(event.target.value)} className={inputClass} />
        </label>
        <label className="text-[11px] font-medium text-muted-foreground">
          To
          <input type="date" value={to} max={max} onChange={(event) => setTo(event.target.value)} className={inputClass} />
        </label>
      </div>
      {error && (
        <p role="alert" className="text-[11px] text-danger">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-border px-2.5 py-1.5 text-[11px] font-medium text-foreground hover:bg-muted"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={error !== null}
          className="rounded-md bg-primary px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-primary/90 disabled:opacity-50"
        >
          Apply
        </button>
      </div>
    </form>
  );
}
