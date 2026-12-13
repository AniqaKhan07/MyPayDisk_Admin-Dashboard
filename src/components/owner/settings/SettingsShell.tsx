import Link from "next/link";
import type { ReactNode } from "react";
import { Info, Lock } from "lucide-react";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { settingsTabs, type SettingsTab } from "@/lib/settings-content";
import { SettingsAside, type AsideContent } from "./SettingsAside";

type Props = { tab: SettingsTab; title: string; description: string; aside: AsideContent; footnote: string; children: ReactNode };

export function SettingsShell({ tab, title, description, aside, footnote, children }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader title={title} description={description} />
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Lock className="size-4" /> Read-only</p>
      </div>
      <nav aria-label="Settings sections" className="flex gap-6 overflow-x-auto border-b border-border">
        {settingsTabs.map((t) => (
          <Link key={t.key} href={t.href} aria-current={t.key === tab ? "page" : undefined}
            className={`shrink-0 border-b-2 pb-3 text-sm ${t.key === tab ? "border-primary font-semibold text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            {t.label}
          </Link>
        ))}
      </nav>
      <div className="flex gap-3 rounded-lg border border-border bg-surface p-4 text-sm">
        <Info className="size-4 shrink-0 text-muted-foreground" />
        <div>
          <p className="font-semibold">Read-only access · Permissions unconfirmed</p>
          <p className="text-muted-foreground">Edit permissions have not been confirmed. No changes can be made from these screens.</p>
        </div>
      </div>
   <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_16rem]">
        {children}
        <SettingsAside {...aside} />
      </div>
      <p className="text-xs text-muted-foreground">• {footnote}</p>
    </div>
  );
}
