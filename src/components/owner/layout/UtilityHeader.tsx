
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/owner/layout/Breadcrumbs";
import { GlobalSearch } from "@/components/owner/layout/GlobalSearch";
import { HelpMenu } from "@/components/owner/layout/HelpMenu";

/** Figma: Utility header */
export function UtilityHeader() {
  return (
    <header className="sticky top-0 z-20 flex `h-[72px]` shrink-0 items-center justify-between gap-4 border-b border-border bg-canvas-from/80 px-8 backdrop-blur">
      <Breadcrumbs />

      <div className="flex items-center gap-5">
        <GlobalSearch />
        <HelpMenu />

        <Link
          href="/owner/notifications"
          aria-label="Notifications, unread"
          className="rounded-md hover:opacity-80"
        >
          <Image
            src="/figma/dashboard/notifications.svg"
            alt=""
            width={22}
            height={24}
            unoptimized
          />
        </Link>

        <span className="flex items-center `gap-[5px]` rounded-[5px] bg-primary-soft px-2 py-1 text-[11px] leading-[1.45] font-semibold text-primary">
          <span className="`size-[5px]` rounded-full bg-primary" aria-hidden />
          Owner
        </span>
      </div>
    </header>
  );
}
