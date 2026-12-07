"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, Suspense } from "react";
import { ChevronRight } from "lucide-react";
import { segmentLabels } from "@/config/owner-nav";

interface Crumb {
  label: string;
  href: string;
}

function toCrumbs(pathname: string): Crumb[] {
  const segments = pathname.split("/").filter(Boolean);
  return segments.map((segment, index) => ({
    // Unknown segments are record IDs from dynamic routes.
    label: segmentLabels[segment] ?? decodeURIComponent(segment),
    href: `/${segments.slice(0, index + 1).join("/")}`,
  }));
}

function CrumbList({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <ol className="flex items-center gap-1 text-sm">
      {crumbs.map((crumb, index) => {
        const last = index === crumbs.length - 1;
        return (
          <Fragment key={crumb.href}>
            {index > 0 && <ChevronRight className="size-4 text-muted-foreground" aria-hidden />}
            <li>
              {last ? (
                <span aria-current="page" className="font-medium text-foreground">
                  {crumb.label}
                </span>
              ) : (
                <Link href={crumb.href} className="text-muted-foreground hover:text-foreground">
                  {crumb.label}
                </Link>
              )}
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}

function ActiveCrumbs() {
  // "/owner" alone has no page, so it is not shown as a crumb.
  return <CrumbList crumbs={toCrumbs(usePathname()).slice(1)} />;
}

export function Breadcrumbs() {
  return (
    <nav aria-label="Breadcrumb">
      <Suspense fallback={<CrumbList crumbs={[]} />}>
        <ActiveCrumbs />
      </Suspense>
    </nav>
  );
}
