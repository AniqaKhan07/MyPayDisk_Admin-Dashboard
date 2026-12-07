import Link from "next/link";
import { Bell, CircleHelp, Search } from "lucide-react";
import { Breadcrumbs } from "@/components/owner/layout/Breadcrumbs";

export function UtilityHeader() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b border-border bg-background/95 px-8 backdrop-blur">
      <Breadcrumbs />

      <div className="flex items-center gap-2">
        <label className="relative hidden md:block">
          <span className="sr-only">Search the platform</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            placeholder="Search professionals, clients, bookings…"
            className="h-9 w-72 rounded-lg border border-border bg-surface pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </label>
        <button
          type="button"
          aria-label="Help"
          className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <CircleHelp className="size-5" aria-hidden />
        </button>
        <Link
          href="/owner/notifications"
          aria-label="Notifications"
          className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Bell className="size-5" aria-hidden />
        </Link>
        <span className="ml-2 flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
          <span className="size-1.5 rounded-full bg-success" aria-hidden />
          Live
        </span>
      </div>
    </header>
  );
}
