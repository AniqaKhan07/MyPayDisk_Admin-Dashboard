import { CircleCheck, CirclePause, Layers } from "lucide-react";
import { activeCount, percent, plans, subscriptions, total } from "@/lib/subscription-records";
import { Card } from "./Shared";

export function SummaryCards() {
  const stats = [
    { label: "Total subscriptions", value: total, hint: "Across all sample records", Icon: Layers },
    { label: "Active subscriptions", value: activeCount, hint: `${percent(activeCount)} of sample subscriptions`, Icon: CircleCheck },
    { label: "Inactive subscriptions", value: total - activeCount, hint: `${percent(total - activeCount)} of sample subscriptions`, Icon: CirclePause },
  ];
  const count = (name: string) => subscriptions.filter((s) => s.plan === name).length;
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[repeat(3,1fr)_1.45fr]">
      {stats.map(({ label, value, hint, Icon }) => (
        <Card key={label} className="p-4">
          <div className="flex justify-between text-sm text-muted-foreground">{label}<Icon className="size-4" /></div>
          <p className="my-3 text-3xl font-semibold">{value}</p>
          <p className="text-xs text-muted-foreground">{hint}</p>
        </Card>
      ))}
      <Card className="p-4">
        <div className="flex justify-between text-sm text-muted-foreground">Plan distribution<span className="text-xs">All {total} records</span></div>
        <div className="my-5 flex h-2.5 gap-0.5">
          {plans.map((p) => <span key={p.name} className={p.color} style={{ flexGrow: count(p.name) }} />)}
        </div>
       <ul className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {plans.map((p) => (
            <li key={p.name} className="flex items-center gap-1.5">
              <span className={`size-1.5 rounded-full ${p.color}`} />{p.name} <b className="text-foreground">{count(p.name)}</b>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
