"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ANALYTICS_ROOT, analyticsReports } from "./reports";

const tabs = [{ label: "Overview", href: ANALYTICS_ROOT }, ...analyticsReports.map((r) => ({ label: r.tab, href: r.href }))];

export function AnalyticsTabs() {
  const pathname = usePathname();

  return (

    <nav aria-label="Report sections" className="overflow-x-auto overflow-y-hidden pb-px">
      <ul className="flex min-w-max gap-6 px-1 text-sm">
        {tabs.map((tab) => {
          const active = tab.href === ANALYTICS_ROOT ? pathname === tab.href : pathname.startsWith(tab.href);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`relative block py-2 transition-colors ${
                  active ? "font-medium text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
                {active && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-primary" aria-hidden />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}