import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = { page: number; size: number; total: number; onPage: (p: number) => void; onSize: (s: number) => void };

export function ActivityPagination({ page, size, total, onPage, onSize }: Props) {
  const pages = Math.max(1, Math.ceil(total / size));
  const button = "flex items-center gap-1 disabled:opacity-40";
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4 text-xs text-muted-foreground">
      <span>{total ? (page - 1) * size + 1 : 0}–{Math.min(page * size, total)} of {total} sample events</span>
      <div className="flex flex-wrap items-center gap-4">
        <label>
          Rows:{" "}
          <select className="bg-transparent" value={size} onChange={(e) => onSize(Number(e.target.value))}>
            {[5, 10, 25].map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        <button type="button" className={button} disabled={page === 1} onClick={() => onPage(page - 1)}><ChevronLeft className="size-3" /> Previous</button>
        <span className="rounded border border-border px-2 py-1 text-foreground">{page} / {pages}</span>
        <button type="button" className={button} disabled={page === pages} onClick={() => onPage(page + 1)}>Next <ChevronRight className="size-3" /></button>
      </div>
    </div>
  );
}