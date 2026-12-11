import Link from "next/link";
import { ArrowDown, ArrowUp } from "lucide-react";
import { formatDay, type Activity, type Status } from "@/lib/activity-records";

const tones: Record<Status, string> = {
  Refunded: "bg-success-soft text-success",
  Successful: "bg-success-soft text-success",
  Created: "bg-success-soft text-success",
  Active: "bg-success-soft text-success",
  Completed: "bg-success-soft text-success",
  Cancelled: "bg-danger-soft text-danger",
  Rescheduled: "bg-warning-soft text-warning",
  "—": "bg-muted text-muted-foreground",
};

const cell = "px-4 py-3 align-middle max-lg:block max-lg:py-1 max-lg:before:block max-lg:before:text-xs max-lg:before:text-muted-foreground max-lg:before:content-[attr(data-label)]";
const headers = ["Activity description", "Category", "User / account", "Related record", "Event type", "Event status"];

export function ActivityTable({ rows, newestFirst, onSort }: { rows: Activity[]; newestFirst: boolean; onSort: () => void }) {
  const Arrow = newestFirst ? ArrowDown : ArrowUp;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm max-lg:block">
        <thead className="bg-surface text-xs text-muted-foreground max-lg:hidden">
          <tr>
            <th className="px-4 py-3 font-medium" aria-sort={newestFirst ? "descending" : "ascending"}>
              <button type="button" onClick={onSort} className="flex items-center gap-1">Date / time <Arrow className="size-3" /></button>
            </th>
            {headers.map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}
          </tr>
        </thead>
        <tbody className="max-lg:block">
          {rows.map((a) => (
            <tr key={a.at + a.type} className="border-t border-border hover:bg-primary-soft/50 max-lg:grid max-lg:grid-cols-2 max-lg:py-3">
              <td data-label="Date / time" className={`${cell} whitespace-nowrap text-xs text-muted-foreground`}>
                <time dateTime={`${a.at}Z`}>{formatDay(a.at)}<br />{a.at.slice(11)} UTC</time>
              </td>
              <td data-label="Activity" className={`${cell} max-lg:col-span-2 max-lg:row-start-1`}>{a.description}</td>
              <td data-label="Category" className={`${cell} text-muted-foreground`}>{a.category}</td>
              <td data-label="User / account" className={cell}>{a.user}</td>
              <td data-label="Related record" className={cell}><Link href={a.href} className="font-medium text-primary underline underline-offset-2">{a.record}</Link></td>
              <td data-label="Event type" className={cell}>{a.type}</td>
              <td data-label="Event status" className={cell}>
                <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${tones[a.status]}`}>{a.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="p-8 text-center text-sm text-muted-foreground">No activity matches. Change the search, filters or date range.</p>}
    </div>
  );
}
