import type { ReactNode } from "react";
import { Info } from "lucide-react";

export function InfoNote({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="flex items-start gap-3 px-1 text-sm">
      <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      <div className="space-y-0.5">
        <p className="font-medium text-foreground">{title}</p>
        <p className="text-muted-foreground">{children}</p>
      </div>
    </aside>
  );
}