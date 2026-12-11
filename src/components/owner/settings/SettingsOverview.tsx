import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { overviewAside, overviewItems } from "@/lib/settings-content";
import { SettingsCard } from "./SettingsCard";
import { SettingsShell } from "./SettingsShell";

export function SettingsOverview() {
  return (
    <SettingsShell tab="overview" title="Platform Settings" description="Platform configuration, policy information and integrations." aside={overviewAside}
      footnote="Unavailable information does not establish the platform’s configuration or operational status.">
      <SettingsCard title="Settings overview" badge="Read-only">
        <ul className="divide-y divide-border">
          {overviewItems.map(({ title, href, Icon, description, note }) => (
            <li key={title}>
              <Link href={href} className="flex items-start gap-4 p-5 hover:bg-primary-soft/50">
                <span className="rounded-lg bg-surface p-2 text-muted-foreground"><Icon className="size-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-primary">{title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{description}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{note}</span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-primary" />
              </Link>
            </li>
          ))}
        </ul>
      </SettingsCard>
    </SettingsShell>
  );
}
