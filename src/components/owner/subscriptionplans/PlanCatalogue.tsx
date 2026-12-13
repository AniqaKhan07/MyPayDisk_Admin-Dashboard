import { Layers, MessageSquare } from "lucide-react";
import { activeCount, percent, plans, subscriptions, total } from "@/lib/subscription-records";
import { Card } from "./Shared";

export function PlanCatalogue() {
  const rows = plans.map((p) => {
    const mine = subscriptions.filter((s) => s.plan === p.name);
    const active = mine.filter((s) => s.active).length;
    return { ...p, count: mine.length, active, inactive: mine.length - active };
  });
  return (
    <>
    <div className="flex flex-wrap justify-between gap-2"><h2 className="font-semibold">Plan catalogue</h2><span className="text-xs text-muted-foreground">Monthly pricing · USD</span></div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <Card key={p.name} className="p-5">
            <div className="flex justify-between"><h3 className="text-lg font-semibold">{p.name}</h3><Layers className="size-5 text-primary" /></div>
            <p className="my-6 text-3xl font-semibold">${p.price}<span className="text-sm font-normal text-muted-foreground"> /month</span></p>
            <p className="flex items-center gap-2 border-t border-border pt-4 text-sm">
              {p.sms ? <><MessageSquare className="size-4 text-primary" /> SMS reminders</> : <span className="text-muted-foreground">Monthly price reference</span>}
            </p>
          </Card>
        ))}
      </div>
      <Card className="overflow-hidden">
        <div className="p-4"><h2 className="font-semibold">Subscriptions by plan</h2><p className="text-xs text-muted-foreground">Distribution across the {total} illustrative subscription records.</p></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-2xl text-left text-sm [&_td]:px-4 [&_td]:py-4 [&_th]:px-4 [&_th]:py-3">
            <thead className="bg-surface text-xs text-muted-foreground"><tr>{["Plan", "Monthly price", "Subscriptions", "Active", "Inactive", "Share of records"].map((h) => <th key={h} className="font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name} className="border-t border-border">
                  <td>{r.name}</td><td>${r.price}/month</td><td>{r.count}</td><td className="text-primary">{r.active}</td><td className="text-muted-foreground">{r.inactive}</td>
                  <td><div className="flex items-center gap-3"><div className="h-1.5 flex-1 rounded-full bg-primary-soft"><div className="h-full rounded-full bg-chart-2" style={{ width: percent(r.count) }} /></div><span className="w-12 text-right text-xs">{percent(r.count)}</span></div></td>
                </tr>
              ))}
              <tr className="border-t border-border font-semibold"><td>Total</td><td>{plans.length} monthly plans</td><td>{total}</td><td>{activeCount}</td><td>{total - activeCount}</td><td className="text-right">100%</td></tr>
            </tbody>
          </table>
        </div>
      </Card>
      <p className="rounded-lg border border-border p-4 text-xs text-muted-foreground"><b className="block text-sm text-foreground">Plan reference only</b>Only supplied pricing and plan information is shown. SMS reminders are specified for Growth and Scale; no additional plan features or limits are listed.</p>
    </>
  );
}
