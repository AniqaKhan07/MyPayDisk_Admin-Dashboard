import { Info } from "lucide-react";
import type { ReactNode } from "react";

export function InfoNote({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="flex gap-3 rounded-xl border border-border/70 bg-surface/70 px-4 py-3.5">
      <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      <div>
        <p className="text-xs font-semibold">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{children}</p>
      </div>
    </aside>
  );
}