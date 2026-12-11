import Link from "next/link";
import { ArrowUpRight, Link2 } from "lucide-react";
import { SurfaceCard, SurfaceCardHeader } from "@/components/owner/shared/SurfaceCard";
import { RECORD_TYPE_LABELS, type NotificationRecord } from "@/types/notifications";

const buttonClass =
  "flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface text-sm font-medium text-foreground transition-colors";

export function RelatedRecordCard({ notification }: { notification: NotificationRecord | null }) {
  const record = notification?.relatedRecord;

  return (
    <SurfaceCard>
      <SurfaceCardHeader title="Related record" icon={<Link2 className="size-4 text-muted-foreground" aria-hidden />} />
      <div className="space-y-5 px-5 py-5 sm:px-6">
        <dl className="space-y-5 text-sm">
          <div className="space-y-1">
            <dt className="font-medium text-foreground">Record type</dt>
            <dd className="text-base text-muted-foreground">{record ? RECORD_TYPE_LABELS[record.type] : "Not available"}</dd>
          </div>
          <div className="space-y-1">
            <dt className="font-medium text-foreground">Record reference</dt>
            <dd className="text-base text-muted-foreground">{record?.reference ?? "Not available"}</dd>
          </div>
        </dl>

        {record ? (
          <Link href={record.href} className={`${buttonClass} hover:bg-primary-soft hover:text-primary-strong`}>
            Open related record
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        ) : (
          <button type="button" disabled className={`${buttonClass} cursor-not-allowed text-muted-foreground`}>
            Open related record
            <ArrowUpRight className="size-4" aria-hidden />
          </button>
        )}

        {!record && <p className="text-sm text-muted-foreground">Available when the selected notification includes a related record.</p>}
      </div>
    </SurfaceCard>
  );
}
