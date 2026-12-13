import type { ReactNode } from "react";
import { PageHeader } from "@/components/owner/layout/PageHeader";
import { AnalyticsTabs } from "./AnalyticsTabs";
import { SampleDataBadge } from "./overview/SampleDataNotice";

interface Props {
  title: string;
  description: string;
  children: ReactNode;
}

export function ReportShell({ title, description, children }: Props) {
  return (
   
   <div className="-mx-4 -my-6 min-h-full bg-canvas-from p-4 sm:-m-8 sm:p-8">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <PageHeader title={title} description={description} />
          <SampleDataBadge />
        </div>
        <div className="border-b border-border/70">
          <AnalyticsTabs />
        </div>
        {children}
      </div>
    </div>
  );
}