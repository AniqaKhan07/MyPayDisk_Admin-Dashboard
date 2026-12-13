"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, Suspense } from "react";
import { ChevronRight } from "lucide-react";
import { routeMatchesBooking } from "@/components/owner/bookings/bookings-data";
import { useCalendarEvents } from "@/components/owner/calendar/use-calendar-state";
import { matchesClientRoute } from "@/components/owner/clients/clients-data";
import { useClients } from "@/components/owner/clients/use-clients";
import { matchesRouteId } from "@/components/owner/professionals/professionals-data";
import { useProfessionals } from "@/components/owner/professionals/use-professionals";
import { bookingTabs, clientTabs, pathsWithoutPage, professionalTabs, segmentLabels } from "@/config/owner-nav";
import type { OwnerHref } from "@/types/owner";

interface Crumb {
  label: string;
  href: string;
  /** False for intermediate paths with no page (they would 404). */
  linkable: boolean;
}

/** Detail-page tab labels win over the global labels ("payments" is a tab, not the section). */
const detailTabs: Readonly<Record<string, readonly { label: string; segment: string | null }[]>> = {
  professionals: professionalTabs,
  clients: clientTabs,
  bookings: bookingTabs,
};

type NameLookup = (section: string | undefined, segment: string) => string | undefined;

/** Person records resolve to their full name; unknown slug-style IDs ("amelia-hart") are title-cased. */
function recordLabel(section: string | undefined, segment: string, lookup: NameLookup) {
  const id = decodeURIComponent(segment);
  const name = lookup(section, segment);
  if (name) return name;
  if ((section === "professionals" || section === "clients") && /^[a-z0-9]+(-[a-z0-9]+)+$/.test(id)) {
    return id.replace(/(^|-)([a-z])/g, (_, dash: string, letter: string) => `${dash ? " " : ""}${letter.toUpperCase()}`);
  }
  if (/^[a-z]+$/.test(id)) return id.charAt(0).toUpperCase() + id.slice(1);
  return id;
}

function toCrumbs(pathname: string, lookup: NameLookup): Crumb[] {
  const segments = pathname.split("/").filter(Boolean);
  return segments.map((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join("/")}`;
    const section = segments[1];
    const tabLabel = index === 3 ? detailTabs[section]?.find((tab) => tab.segment === segment)?.label : undefined;
    // Payment and refund IDs (".../transactions/pay-8024") sit one level deeper than other records.
    const paymentId = section === "payments" && index === 3 ? decodeURIComponent(segment).toUpperCase() : undefined;
    return {
      // Index 2 is the record ID of a dynamic route; index 3 a detail tab.
      label:
        tabLabel ??
        paymentId ??
        segmentLabels[segment] ??
        (index === 2 && section !== "payments" ? recordLabel(section, segment, lookup) : decodeURIComponent(segment)),
      href,
      linkable: !pathsWithoutPage.has(href as OwnerHref),
    };
  });
}

function CrumbList({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <ol className="flex items-center gap-[10px] overflow-x-auto text-xs leading-[1.45] whitespace-nowrap [scrollbar-width:none]">
      {crumbs.map((crumb, index) => {
        const last = index === crumbs.length - 1;
        return (
          <Fragment key={crumb.href}>
            {index > 0 && <ChevronRight className="size-[13px] shrink-0 text-muted-foreground" aria-hidden />}
            <li className="shrink-0">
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
  const { records: clients } = useClients();
  const { records: professionals } = useProfessionals();
  const { events } = useCalendarEvents();
  const lookup: NameLookup = (section, segment) =>
    section === "clients"
      ? clients.find((record) => matchesClientRoute(record, segment))?.name
      : section === "professionals"
        ? professionals.find((record) => matchesRouteId(record, segment))?.name
        : section === "bookings"
          ? events.find((event) => event.kind === "session" && routeMatchesBooking(event.id, segment))?.id
          : undefined;
  // "/owner" is the "Owner Portal" root crumb (it redirects to the dashboard).
  return <CrumbList crumbs={toCrumbs(usePathname(), lookup)} />;
}

export function Breadcrumbs() {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <Suspense fallback={<CrumbList crumbs={[]} />}>
        <ActiveCrumbs />
      </Suspense>
    </nav>
  );
}
