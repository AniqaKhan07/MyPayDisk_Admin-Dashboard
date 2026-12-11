import { formatNumber } from "@/lib/analytics/format";

interface Props {
  page: number;
  pageSize: number;
  total: number;
  /** Plural noun, e.g. "attempts". */
  noun: string;
  onPageChange: (page: number) => void;
}

const btn = "grid h-8 place-items-center rounded-lg px-3.5 text-xs font-medium transition-colors";

function pageWindow(page: number, last: number) {
  const size = Math.min(3, last);
  const start = Math.min(Math.max(1, page - 1), last - size + 1);
  return { pages: Array.from({ length: size }, (_, i) => start + i), more: start + size - 1 < last };
}

export function NumberedPagination({ page, pageSize, total, noun, onPageChange }: Props) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const last = Math.max(1, Math.ceil(total / pageSize));
  const { pages, more } = pageWindow(page, last);

  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-chart-panel-border px-6 py-4">
      <p className="text-xs text-muted-foreground">
        Showing {formatNumber(from)}–{formatNumber(to)} of {formatNumber(total)} {noun} · {pageSize} rows per page
      </p>

      <nav aria-label="Pagination" className="flex items-center gap-2">
        <span className="mr-2 text-xs text-muted-foreground">
          Page {formatNumber(page)} of {formatNumber(last)}
        </span>

        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={`${btn} border border-border bg-surface text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50`}
        >
          Previous
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            aria-current={p === page ? "page" : undefined}
            onClick={() => onPageChange(p)}
            className={`${btn} min-w-8 ${
              p === page ? "bg-primary-soft font-semibold text-primary" : "border border-border bg-surface text-foreground hover:bg-muted"
            }`}
          >
            {p}
          </button>
        ))}

        {more && <span className={`${btn} min-w-9 border border-border text-muted-foreground`}>…</span>}

        <button
          type="button"
          disabled={page >= last}
          onClick={() => onPageChange(page + 1)}
          className={`${btn} bg-primary-soft text-primary hover:bg-primary-soft/70 disabled:cursor-not-allowed disabled:opacity-50`}
        >
          Next
        </button>
      </nav>
    </footer>
  );
}