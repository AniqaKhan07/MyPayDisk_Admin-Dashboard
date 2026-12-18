import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { InfoNote } from "@/components/owner/shared/InfoNote";
import { NotificationSelectPrompt } from "@/components/owner/notifications/NotificationSelectPrompt";
import { NotificationInfoCard } from "@/components/owner/notifications/NotificationInfoCard";
import { RelatedRecordCard } from "@/components/owner/notifications/RelatedRecordCard";
import type { NotificationRecord } from "@/types/notifications";

export const metadata: Metadata = { title: "Notification details" };

async function getNotification(_id: string): Promise<NotificationRecord | null> {
  void _id;
  return null;
}

async function NotificationDetailsContent({
  params,
}: {
  params: Promise<{ notificationId: string }>;
}) {
  const { notificationId } = await params;
  const notification = await getNotification(notificationId);

  return (
    <>
      {!notification && <NotificationSelectPrompt />}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <NotificationInfoCard notification={notification} />
        <RelatedRecordCard notification={notification} />
      </div>

      <InfoNote title="Navigate with context">
        When provided, the related record link opens the relevant Professional, Client, Booking, or Transaction record.
      </InfoNote>
    </>
  );
}

export default function NotificationDetailsPage({
  params,
}: {
  params: Promise<{ notificationId: string }>;
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        backHref="/notifications"
        backLabel="Back to Notifications"
        eyebrow="Platform notifications"
        title="Notification details"
        description="View available notification information and navigate to its related record."
      />
      <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Loading notification details…</p>}>
        <NotificationDetailsContent params={params} />
      </Suspense>
    </div>
  );
}
