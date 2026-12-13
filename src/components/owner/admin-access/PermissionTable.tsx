import { CircleCheck, CircleX, Clock, Info } from "lucide-react";
import { accessLabels, type AccessStatus, type Permission } from "@/lib/admin-access";

const badges: Record<AccessStatus, { Icon: typeof Clock; tone: string }> = {
  granted: { Icon: CircleCheck, tone: "bg-success-soft text-success" },
  pending: { Icon: Clock, tone: "bg-surface text-muted-foreground" },
  denied: { Icon: CircleX, tone: "bg-danger-soft text-danger" },
};

const cell = "px-5 py-4 max-md:block max-md:py-1 max-md:before:block max-md:before:text-xs max-md:before:text-muted-foreground max-md:before:content-[attr(data-label)]";

export function PermissionTable({ permissions }: { permissions: Permission[] }) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-linear-to-br from-card-from to-card-to shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 p-5">
        <div>
          <h2 className="font-semibold">Permission overview</h2>
          <p className="text-xs text-muted-foreground">These categories do not represent confirmed access grants.</p>
        </div>
        <span className="text-xs text-muted-foreground">{permissions.length} categories</span>
      </div>
      <table className="w-full text-left text-sm max-md:block">
        <thead className="bg-surface text-xs text-muted-foreground max-md:hidden">
          <tr>{["Permission category", "Scope", "Access status"].map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="max-md:block">
          {permissions.map((p) => {
            const { Icon, tone } = badges[p.status];
            return (
              <tr key={p.id} className="border-t border-border max-md:block max-md:py-3">
                <td data-label="Permission category" className={`${cell} font-medium`}>{p.category}</td>
                <td data-label="Scope" className={`${cell} text-muted-foreground`}>{p.scope}</td>
                <td data-label="Access status" className={cell}>
                  <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs ${tone}`}><Icon className="size-3.5" />{accessLabels[p.status]}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!permissions.length && <p className="p-8 text-center text-sm text-muted-foreground">No permission categories available.</p>}
      <p className="flex gap-2 border-t border-border p-4 text-xs text-muted-foreground">
        <Info className="size-4 shrink-0" />
        Pending confirmation means this permission has not yet been verified. It does not indicate that access is granted.
      </p>
    </section>
  );
}
