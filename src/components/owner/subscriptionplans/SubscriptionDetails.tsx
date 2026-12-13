import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Layers, MessageSquare } from "lucide-react";
import { formatDate, planByName, routes, subscriptions } from "@/lib/subscription-records";
import { Card, StatusBadge } from "./Shared";

const Field = ({ label, value }: { label: string; value: string }) => (
  <div><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 text-sm font-medium break-words">{value}</dd></div>
);

export async function SubscriptionDetails({ params }: { params: Promise<{ subscriptionId: string }> }) {
  const { subscriptionId } = await params;
  const s = subscriptions.find((x) => x.id === subscriptionId);
  if (!s) notFound();
  const plan = planByName(s.plan);
  return (
    <>
     <Link href={routes.list} className="flex flex-wrap items-center gap-2 text-sm text-primary"><ArrowLeft className="size-4" /> All subscriptions / {s.id}</Link>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,2.3fr)]">
        <div className="space-y-4">
          <Card className="space-y-4 p-4">
            <h2 className="text-sm font-semibold">Professional</h2>
            <span className="grid size-12 place-items-center rounded-lg bg-primary-soft font-semibold text-primary">{s.initials}</span>
            <div><p className="text-lg font-semibold">{s.name}</p><p className="text-xs text-muted-foreground">Wellness professional · Sample profile</p></div>
            <dl className="space-y-3 border-t border-border pt-4">
              <Field label="Professional ID" value={s.proId} />
              <Field label="Email address" value={s.email} />
              <Field label="Associated subscription" value={s.id} />
            </dl>
          </Card>
          <Card className="p-4 text-xs text-muted-foreground">
            <h2 className="mb-2 text-sm font-semibold text-foreground">About this record</h2>
            This is an illustrative subscription linked to {s.name}. All information on this screen is read-only sample data.
          </Card>
        </div>
        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex justify-between"><h2 className="text-sm font-semibold">Current plan</h2><StatusBadge active={s.active} /></div>
          <div className="my-4 flex flex-wrap items-center gap-3">
              <span className="rounded-lg bg-primary-soft p-2 text-primary"><Layers className="size-5" /></span>
              <div><p className="text-lg font-semibold">{plan.name}</p><p className="text-xs text-muted-foreground">Monthly plan</p></div>
              <p className="ml-auto text-2xl font-semibold">${plan.price}<span className="text-xs font-normal text-muted-foreground"> /month</span></p>
            </div>
          <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-3 text-sm">
              <span className="flex items-center gap-2">{plan.sms && <><MessageSquare className="size-4 text-primary" /> SMS reminders</>}</span>
              <Link href={routes.plans} className="flex items-center gap-1 text-primary">View plans <ArrowUpRight className="size-4" /></Link>
            </div>
          </Card>
          <Card className="p-4">
            <h2 className="mb-4 text-sm font-semibold">Subscription dates</h2>
            <dl className="grid gap-3 sm:grid-cols-2">
              <Field label="Subscription start date" value={formatDate(s.start)} />
              <Field label="Example renewal date" value={s.renewal ? formatDate(s.renewal) : "—"} />
            </dl>
            <p className="mt-4 rounded-lg bg-surface p-3 text-xs text-muted-foreground">The renewal date is sample information only. It does not indicate a connected billing service or a scheduled payment.</p>
          </Card>
          <Card className="p-4">
            <h2 className="mb-4 text-sm font-semibold">Record information</h2>
            <dl className="grid gap-3 sm:grid-cols-2">
              <Field label="Subscription ID" value={s.id} />
              <Field label="Linked professional ID" value={s.proId} />
              <Field label="Data source" value="Illustrative dataset · 15 Oct 2026" />
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
