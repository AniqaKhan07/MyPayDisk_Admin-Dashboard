import { Database, Info } from "lucide-react";

export function SampleDataBadge() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 px-3 py-1.5 text-xs text-muted-foreground">
      <Database className="size-3.5" aria-hidden />
      Sample data · Not connected to live records
    </span>
  );
}

interface BannerProps {
  rangeLabel: string;
  currency: string;
 
  shownBelow?: boolean;
}

export function SampleDataBanner({ rangeLabel, currency, shownBelow = true }: BannerProps) {
  return (
    <div role="status" className="flex items-start gap-3 rounded-xl border border-primary/15 bg-primary-soft px-4 py-3 text-sm text-primary">
     <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
      Sample data · Not connected to live records. Illustrative {rangeLabel} {currency} dataset{shownBelow ? " shown below" : ""}.
    </div>
  );
}