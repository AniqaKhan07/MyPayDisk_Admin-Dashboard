import { SurfaceCard, SurfaceCardHeader } from "@/components/owner/shared/SurfaceCard";
import { StatusChip } from "@/components/owner/shared/StatusChip";
import type { NotificationRecord } from "@/types/notifications";

const formatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short" });

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <dt className="text-sm font-medium text-foreground">{label}</dt>
      <dd className="text-muted-foreground">{children}</dd>
    </div>
  );
}

export function NotificationInfoCard({ notification }: { notification: NotificationRecord | null }) {
  return (
    <SurfaceCard>
      <SurfaceCardHeader
        title="Notification information"
        aside={<StatusChip>{notification ? "Selected" : "No notification selected"}</StatusChip>}
      />
      <dl className="space-y-6 px-5 py-5 sm:px-6">
        <Field label="Notification description">
          <div className="min-h-24 rounded-xl bg-surface px-4 py-3.5 text-base">
            {notification?.description ?? "Not available"}
          </div>
        </Field>
        <Field label="Date and time">
          <span className="text-base">
            {notification ? formatter.format(new Date(notification.createdAt)) : "Not available"}
          </span>
        </Field>
      </dl>
      {!notification && (
        <p className="px-5 pb-5 text-sm text-muted-foreground sm:px-6">
          Details will appear here after you select an available notification.
        </p>
      )}
    </SurfaceCard>
  );
}
