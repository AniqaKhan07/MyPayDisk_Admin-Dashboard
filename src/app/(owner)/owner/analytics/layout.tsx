import type { ReactNode } from "react";
import { DateRangeProvider } from "@/components/owner/analytics/DateRangeContext";

export default function AnalyticsLayout({ children }: { children: ReactNode }) {
  return <DateRangeProvider>{children}</DateRangeProvider>;
}