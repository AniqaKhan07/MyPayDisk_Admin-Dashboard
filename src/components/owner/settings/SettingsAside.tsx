import { Lock } from "lucide-react";
import { SettingsCard } from "./SettingsCard";

export type AsideContent = { title: string; items: string[][]; note: string };

export function SettingsAside({ title, items, note }: AsideContent) {
  return (
    <aside>
      <SettingsCard title={title}>
        <dl className="space-y-4 p-5 text-sm">
          {items.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="space-y-3 border-t border-border bg-surface p-5 text-xs leading-relaxed text-muted-foreground">
          <Lock className="size-4" />
          <p>{note}</p>
        </div>
      </SettingsCard>
    </aside>
  );
}
