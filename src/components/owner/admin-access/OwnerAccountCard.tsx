import { User } from "lucide-react";
import { accessLabels, type OwnerAccount } from "@/lib/admin-access";

const accessHints = {
  granted: "Permission grants confirmed",
  pending: "Permission grants not confirmed",
  denied: "Access has not been granted",
};

export function OwnerAccountCard({ account }: { account: OwnerAccount }) {
  const fields = [
    { label: "Email", value: account.email ?? "Not available", hint: account.email ? "Account email" : "Email details not provided" },
    { label: "Role", value: account.role, hint: "Workspace account role" },
    { label: "Account status", value: account.status ?? "Not available", hint: account.status ? "Current status" : "Status not confirmed" },
    { label: "Access level", value: accessLabels[account.access], hint: accessHints[account.access] },
  ];
  return (
    <section className="rounded-xl border border-border bg-linear-to-br from-card-from to-card-to shadow-card">
      <div className="flex flex-wrap items-center gap-3 border-b border-border p-5">
        <span className="rounded-lg bg-surface p-2 text-muted-foreground"><User className="size-4" /></span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">Owner account</h2>
          <p className="text-xs text-muted-foreground">Account details and access level for this workspace.</p>
        </div>
        <span className="rounded-md bg-surface px-3 py-1 text-xs font-medium">{account.role}</span>
      </div>
      <dl className="grid gap-5 p-5 sm:grid-cols-2 xl:grid-cols-4">
        {fields.map((f) => (
          <div key={f.label} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{f.label}</dt>
            <dd className="mt-2 text-sm font-semibold break-words">{f.value}</dd>
            <dd className="mt-1 text-xs text-muted-foreground">{f.hint}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
