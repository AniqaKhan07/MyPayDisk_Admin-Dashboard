"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { FULL_RANGE, formatRange, type DateRange } from "@/lib/analytics/date-range";

interface Value {
  range: DateRange;
  setRange: (range: DateRange) => void;
  label: string;
}

const DateRangeContext = createContext<Value | null>(null);

export function DateRangeProvider({ children }: { children: ReactNode }) {
  const [range, setRange] = useState<DateRange>(FULL_RANGE);
  const value = useMemo(() => ({ range, setRange, label: formatRange(range) }), [range]);
  return <DateRangeContext.Provider value={value}>{children}</DateRangeContext.Provider>;
}

export function useDateRange() {
  const value = useContext(DateRangeContext);
  if (!value) throw new Error("useDateRange must be used inside DateRangeProvider");
  return value;
}