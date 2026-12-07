import type { ReactNode } from "react";
import { AlertTriangle, Inbox, LoaderCircle } from "lucide-react";

interface StateViewProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

function StateShell({ icon, title, description, action }: StateViewProps & { icon: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-16 text-center">
      <div className="text-muted-foreground">{icon}</div>
      <p className="mt-3 text-sm font-medium text-foreground">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingState({ title = "Loading…", description }: Partial<StateViewProps>) {
  return (
    <StateShell
      icon={<LoaderCircle className="size-6 animate-spin" aria-hidden />}
      title={title}
      description={description}
    />
  );
}

export function EmptyState(props: StateViewProps) {
  return <StateShell icon={<Inbox className="size-6" aria-hidden />} {...props} />;
}

export function ErrorState(props: StateViewProps) {
  return <StateShell icon={<AlertTriangle className="size-6 text-danger" aria-hidden />} {...props} />;
}
