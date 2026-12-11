import { Info } from "lucide-react";
import { sections } from "@/lib/settings-content";
import { SettingsCard } from "./SettingsCard";
import { SettingsShell } from "./SettingsShell";

type Props = { section: keyof typeof sections; title: string; description: string };

export function SettingsSection({ section, title, description }: Props) {
  const { heading, Icon, emptyTitle, emptyText, cardNote, footnote, aside } = sections[section];
  return (
    <SettingsShell tab={section} title={title} description={description} aside={aside} footnote={footnote}>
      <SettingsCard title={heading} badge="Information unavailable">
        <div className="flex min-h-72 flex-col items-center justify-center px-6 py-10 text-center">
          <span className="rounded-lg bg-surface p-3 text-muted-foreground"><Icon className="size-5" /></span>
          <h3 className="mt-4 font-semibold">{emptyTitle}</h3>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{emptyText}</p>
        </div>
        <p className="flex gap-2 border-t border-border p-4 text-xs text-muted-foreground"><Info className="size-4 shrink-0" />{cardNote}</p>
      </SettingsCard>
    </SettingsShell>
  );
}
