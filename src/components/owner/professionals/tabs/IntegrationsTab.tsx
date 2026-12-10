"use client";

import { useState } from "react";
import { CalendarSync, RefreshCw, Unplug, Video } from "lucide-react";
import type { IntegrationProvider } from "@/components/owner/professionals/professionals-data";
import { useProfessional } from "@/components/owner/professionals/ProfessionalDetail";
import { actionClass, formatDate, formatDateTime } from "@/components/owner/professionals/ui";
import { ConfirmModal } from "@/components/owner/shared/ConfirmModal";
import { cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";

const meta: Record<IntegrationProvider, { category: string; purpose: string; video: boolean }> = {
  Zoom: { category: "Video meetings", purpose: "Creates a unique Zoom link for every online booking.", video: true },
  "Google Meet": { category: "Video meetings", purpose: "Adds Google Meet links to online bookings.", video: true },
  "Google Calendar": { category: "Calendar sync · two-way", purpose: "Blocks busy times and writes new bookings to the calendar.", video: false },
  "Microsoft Outlook": { category: "Calendar sync", purpose: "Checks Outlook availability before clients can book.", video: false },
};

/** Figma "Professional Details — Integrations" (57:5276): meeting platforms, then calendars. */
export function IntegrationsTab() {
  const { record, syncIntegration, disconnectIntegration } = useProfessional();
  const [disconnecting, setDisconnecting] = useState<IntegrationProvider | null>(null);
  const groups = [
    { title: "Connected meeting platforms", items: record.integrations.filter((item) => meta[item.provider].video) },
    { title: "Calendar and additional platforms", items: record.integrations.filter((item) => !meta[item.provider].video) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[22px] leading-[1.45] font-semibold text-foreground">Integrations</h2>
        <p className="text-xs leading-[1.45] text-muted-foreground">
          Meeting and calendar connections {record.name} uses for bookings. Owners can trigger a sync or disconnect a broken connection; only the
          professional can connect a new account.
        </p>
      </div>

      {groups.map((group) => (
        <section key={group.title} aria-label={group.title} className="space-y-3">
          <h3 className="text-[13px] font-semibold text-[#4b5468]">{group.title}</h3>
          <div className="grid gap-4 lg:grid-cols-2">
            {group.items.map((item) => {
              const Icon = meta[item.provider].video ? Video : CalendarSync;
              return (
                <article key={item.provider} className={`flex flex-col gap-4 p-5 ${cardClassName}`}>
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[17px] leading-[1.45] font-semibold text-foreground">{item.provider}</p>
                      <p className="text-[11px] text-muted-foreground">{meta[item.provider].category}</p>
                    </div>
                    <StatusPill tone={item.connected ? "success" : "neutral"}>{item.connected ? "Connected" : "Not connected"}</StatusPill>
                  </div>
                  <p className="text-[12px] font-medium text-foreground">{item.connected ? item.account : "No account linked"}</p>
                  <p className="text-[12px] leading-[1.45] text-muted-foreground">{meta[item.provider].purpose}</p>
                  <dl className="grid grid-cols-2 gap-3 rounded-xl bg-surface/70 p-3 text-[12px]">
                    <div>
                      <dt className="text-[10px] text-muted-foreground">Connected on</dt>
                      <dd className="font-medium text-foreground">{item.connectedAt ? formatDate(item.connectedAt) : "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] text-muted-foreground">Last successful sync</dt>
                      <dd className="font-medium text-foreground">{item.lastSyncAt ? `${formatDateTime(item.lastSyncAt)} ET` : "Never"}</dd>
                    </div>
                  </dl>
                  <div className="mt-auto flex items-center justify-between gap-2">
                    <p className="text-[10px] text-muted-foreground">{item.connected ? "Owner can sync or disconnect" : "Professional must connect"}</p>
                    {item.connected && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            syncIntegration(record.id, item.provider);
                            showToast(`${item.provider} synced for ${record.name}`);
                          }}
                          className={actionClass}
                        >
                          <RefreshCw className="size-4" aria-hidden />
                          Sync now
                        </button>
                        <button type="button" onClick={() => setDisconnecting(item.provider)} className={`${actionClass} hover:!text-danger`}>
                          <Unplug className="size-4" aria-hidden />
                          Disconnect
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}

      <p className="rounded-xl border border-border/80 bg-background/60 px-4 py-3.5 text-[11px] leading-[1.45] text-muted-foreground">
        Disconnecting stops new meeting links or calendar checks immediately. Existing bookings keep their links. The professional is emailed
        and can reconnect from their own settings.
      </p>

      <ConfirmModal
        open={disconnecting !== null}
        title={`Disconnect ${disconnecting ?? "integration"}?`}
        description={`${record.name}'s new bookings will stop using ${disconnecting}. This is logged in Activity History.`}
        confirmLabel="Disconnect"
        cancelLabel="Keep connected"
        tone="danger"
        onCancel={() => setDisconnecting(null)}
        onConfirm={() => {
          if (disconnecting) {
            disconnectIntegration(record.id, disconnecting);
            showToast(`${disconnecting} disconnected from ${record.name}'s account`, "info");
          }
          setDisconnecting(null);
        }}
      />
    </div>
  );
}
