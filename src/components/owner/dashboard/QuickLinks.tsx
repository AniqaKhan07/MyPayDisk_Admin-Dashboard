import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarCheck,
  CreditCard,
  History,
  Layers,
  Users,
  type LucideIcon,
} from "lucide-react";
import { quickLinks, type QuickLinkIcon } from "@/components/owner/dashboard/dashboard-data";
import { cardClassName } from "@/components/owner/shared/Panel";

const icons: Record<QuickLinkIcon, LucideIcon> = {
  briefcase: BriefcaseBusiness,
  users: Users,
  "calendar-check": CalendarCheck,
  "credit-card": CreditCard,
  layers: Layers,
  history: History,
};

/** Figma "Quick links" (67:616): six 180×98 shortcut cards. */
export function QuickLinks() {
  return (
    <section aria-labelledby="quick-links" className="space-y-3">
      <h2 id="quick-links" className="text-sm leading-[1.45] font-semibold text-foreground">
        Quick links
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
        {quickLinks.map((link) => {
          const Icon = icons[link.icon];
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`group flex min-h-[98px] flex-col justify-between gap-2 p-4 transition-colors hover:border-primary ${cardClassName}`}
              >
                <span className="flex items-center justify-between">
                  <Icon className="size-[18px] text-primary" aria-hidden />
                  <ArrowUpRight className="size-3 text-muted-foreground group-hover:text-primary" aria-hidden />
                </span>
                <span>
                  <span className="block text-xs leading-[1.45] font-semibold text-foreground">{link.label}</span>
                  <span className="block text-[9px] leading-[1.45] text-muted-foreground">{link.description}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
