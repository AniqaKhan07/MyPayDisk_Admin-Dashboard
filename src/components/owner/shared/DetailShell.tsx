import type { ReactNode } from "react";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { DetailTabs } from "@/components/owner/shared/DetailTabs";
import { RecordIdLabel } from "@/components/owner/shared/RecordIdLabel";
import type { OwnerHref, TabItem } from "@/types/owner";

interface DetailShellProps {
  title: string;
  /** The route param, still a promise: it is only known at request time. */
  recordId: Promise<string>;
  rootPath: OwnerHref;
  tabs: readonly TabItem[];
  children: ReactNode;
}

/** Shared frame for tabbed detail screens: heading with record ID, tab bar, tab content. */
export function DetailShell({ title, recordId, rootPath, tabs, children }: DetailShellProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={<RecordIdLabel id={recordId} />} />
      <DetailTabs rootPath={rootPath} tabs={tabs} />
      {children}
    </div>
  );
}
