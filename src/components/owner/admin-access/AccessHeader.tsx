import { ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/owner/layout/PageHeader";

export function AccessHeader({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <p className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        Workspace <ChevronRight className="size-3" /> Admin & Access
      </p>
      <PageHeader title={title} description={description} />
    </div>
  );
}
