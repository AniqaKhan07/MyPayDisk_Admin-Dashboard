import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { OwnerHref } from "@/types/owner";

export interface LinkCard {
  title: string;
  description: string;
  href: OwnerHref;
}

/** Grid of links to sub-pages (report list, settings overview). */
export function LinkCardGrid({ cards }: { cards: readonly LinkCard[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => (
        <Link
          key={card.href}
          href={card.href}
          className="group flex items-start justify-between gap-3 rounded-xl border border-border bg-surface p-4 hover:border-primary"
        >
          <div>
            <p className="text-sm font-medium text-foreground">{card.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{card.description}</p>
          </div>
          <ChevronRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden />
        </Link>
      ))}
    </div>
  );
}
