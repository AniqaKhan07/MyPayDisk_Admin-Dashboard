"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import type { OwnerHref, TabItem } from "@/types/owner";

interface DetailTabsProps {
  /** List route the detail page lives under, e.g. "/owner/professionals". */
  rootPath: OwnerHref;
  tabs: readonly TabItem[];
}

const tabClass = (active: boolean) =>
  `whitespace-nowrap border-b-2 px-1 pb-3 text-sm font-medium ${
    active
      ? "border-primary text-foreground"
      : "border-transparent text-muted-foreground hover:text-foreground"
  }`;

function TabsNav({ children }: { children: React.ReactNode }) {
  return (
    <nav aria-label="Detail sections" className="flex gap-6 overflow-x-auto border-b border-border">
      {children}
    </nav>
  );
}

function ActiveTabs({ rootPath, tabs }: DetailTabsProps) {
  const pathname = usePathname();
  // "/owner/professionals/abc/bookings" -> id "abc", current segment "bookings"
  const [id = "", current = null] = pathname.slice(rootPath.length + 1).split("/");
  const base = `${rootPath}/${id}`;

  return (
    <TabsNav>
      {tabs.map((tab) => {
        const active = tab.segment === current;
        return (
          <Link
            key={tab.label}
            href={tab.segment ? `${base}/${tab.segment}` : base}
            aria-current={active ? "page" : undefined}
            className={tabClass(active)}
          >
            {tab.label}
          </Link>
        );
      })}
    </TabsNav>
  );
}

/** Route-driven tabs for detail pages. The pathname is runtime data, so it is read inside Suspense. */
export function DetailTabs(props: DetailTabsProps) {
  return (
    <Suspense
      fallback={
        <TabsNav>
          {props.tabs.map((tab) => (
            <span key={tab.label} className={tabClass(false)}>
              {tab.label}
            </span>
          ))}
        </TabsNav>
      }
    >
      <ActiveTabs {...props} />
    </Suspense>
  );
}
