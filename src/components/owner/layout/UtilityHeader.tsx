import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/owner/layout/Breadcrumbs";
import { GlobalSearch } from "@/components/owner/layout/GlobalSearch";
import { HelpMenu } from "@/components/owner/layout/HelpMenu";
import { MobileNavButton } from "@/components/owner/layout/MobileNavButton";

/** Figma: Utility header */
export function UtilityHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-border bg-white/30 px-4 backdrop-blur-md sm:gap-4 sm:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <MobileNavButton />
        <Breadcrumbs />
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <GlobalSearch />
        <HelpMenu />

        <Link href="/owner/notifications" aria-label="Notifications, unread" className="rounded-md hover:opacity-80">
          <Image src="/figma/dashboard/notifications.svg" alt="" width={22} height={24} unoptimized />
        </Link>

        <span className="flex items-center gap-[5px] rounded-[5px] bg-primary-soft px-2 py-1 text-[11px] leading-[1.45] font-semibold text-primary">
          <span className="size-[5px] rounded-full bg-primary" aria-hidden />
          Owner
        </span>
      </div>
    </header>
  );
}
