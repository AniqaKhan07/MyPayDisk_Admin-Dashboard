"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, Suspense } from "react";
import { ChevronRight } from "lucide-react";
import { pathsWithoutPage, segmentLabels } from "@/config/owner-nav";
import type { OwnerHref } from "@/types/owner";

interface Crumb {
  label: string;
  href: string;
  /** False for intermediate paths with no page (they would 404). */
  linkable: boolean;
}

function toCrumbs(pathname: string): Crumb[] {
  const segments = pathname.split("/").filter(Boolean);
  return segments.map((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join("/")}`;
    return {
      // Unknown segments are record IDs from dynamic routes.
      label: segmentLabels[segment] ?? decodeURIComponent(segment),
      href,
      linkable: !pathsWithoutPage.has(href as OwnerHref),
    };
  });
}

function CrumbList({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <ol className="flex items-center gap-[10px] text-xs leading-[1.45]">
      {crumbs.map((crumb, index) => {
        const last = index === crumbs.length - 1;
        return (
          <Fragment key={crumb.href}>
            {index > 0 && <ChevronRight className="size-[13px] text-muted-foreground" aria-hidden />}
            <li>
              {last ? (
                <span aria-current="page" className="font-medium text-foreground">
                  {crumb.label}
                </span>
              ) : !crumb.linkable ? (
                <span className="text-muted-foreground">{crumb.label}</span>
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
  // "/owner" is the "Owner Portal" root crumb (it redirects to the dashboard).
  return <CrumbList crumbs={toCrumbs(usePathname())} />;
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
