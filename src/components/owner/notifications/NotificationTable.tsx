import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { RECORD_TYPE_LABELS, type NotificationRecord } from "@/types/notifications";

const formatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

const GRID = "md:grid md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_5rem] md:items-center md:gap-4";

export function NotificationTable({ items }: { items: readonly NotificationRecord[] }) {
  return (
    <div role="table" aria-label="Notifications">
      <div role="row" className={`hidden border-y border-border bg-surface px-6 py-3 text-xs font-medium text-muted-foreground ${GRID}`}>
        <span role="columnheader">Notification description</span>
        <span role="columnheader">Related record</span>
        <span role="columnheader">Date and time</span>
        <span role="columnheader">Details</span>
      </div>

      <ul className="divide-y divide-border">
        {items.map((n) => (
          <li key={n.id} role="row" className={`flex flex-col gap-1.5 px-5 py-4 sm:px-6 ${GRID}`}>
            <p role="cell" className="text-sm font-medium text-foreground">
              {n.description}
            </p>
            <p role="cell" className="text-sm text-muted-foreground">
              {n.relatedRecord ? (
                <>
                  <span className="text-foreground">{RECORD_TYPE_LABELS[n.relatedRecord.type]}</span>
                  <span className="mx-1.5" aria-hidden>
                    ·
                  </span>
                  {n.relatedRecord.reference}
                </>
              ) : (
                "Not available"
              )}
            </p>
            <time role="cell" dateTime={n.createdAt} className="text-sm text-muted-foreground">
              {formatter.format(new Date(n.createdAt))}
            </time>
            <div role="cell">
              <Link
                href={`/notifications/${n.id}`}
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-strong"
              >
                View
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
