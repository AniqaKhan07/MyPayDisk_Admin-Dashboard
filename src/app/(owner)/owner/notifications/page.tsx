import type { Metadata } from "next";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { InfoNote } from "@/components/owner/shared/InfoNote";
import { NotificationsView } from "@/components/owner/notifications/NotificationView";
import type { NotificationRecord } from "@/types/notifications";

export const metadata: Metadata = { title: "Notifications" };


async function getNotifications(): Promise<NotificationRecord[]> {
  return [];
}

export default async function NotificationsPage() {
  const notifications = await getNotifications();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform notifications"
        title="Notifications"
        description="Review platform notifications and open their related records when available."
      />
      <NotificationsView notifications={notifications} />
      <InfoNote title="Related records">
        A notification may relate to a Professional, Client, Booking, or Transaction. Record navigation is available only when a related record is provided.
      </InfoNote>
    </div>
  );
}
