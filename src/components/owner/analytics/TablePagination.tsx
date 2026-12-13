import { formatNumber } from "@/lib/analytics/format";

interface Props {
  page: number;
  pageSize: number;
  total: number;
  /** Plural noun for the summary, e.g. "bookings". */
  noun: string;
  onPageChange: (page: number) => void;
  /** Look of the Previous button when it is disabled. */
  previousStyle?: "muted" | "outline";
}

const base = "rounded-lg px-4 py-2 text-xs font-medium transition-colors";
const enabled = "bg-primary-soft text-primary hover:bg-primary-soft/70";
const mutedOff = "cursor-not-allowed border border-border bg-muted text-muted-foreground";
const outline = "border border-border bg-card-from font-semibold text-foreground hover:bg-muted disabled:cursor-not-allowed";

export function TablePagination({ page, pageSize, total, noun, onPageChange, previousStyle = "muted" }: Props) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const atStart = page <= 1;
  const atEnd = page >= lastPage;

  const previousClass = previousStyle === "outline" ? outline : atStart ? mutedOff : enabled;

  return (
   <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-chart-panel-border px-4 py-4 sm:px-6">
      <p className="text-xs text-muted-foreground">
        Showing {formatNumber(from)}–{formatNumber(to)} of {formatNumber(total)} {noun}
      </p>
      <div className="flex gap-2">
        <button type="button" disabled={atStart} onClick={() => onPageChange(page - 1)} className={`${base} ${previousClass}`}>
          Previous
        </button>
        <button
          type="button"
          disabled={atEnd}
          onClick={() => onPageChange(page + 1)}
          className={`${base} ${atEnd ? mutedOff : enabled}`}
        >
          Next
        </button>
      </div>
    </footer>
  );
}