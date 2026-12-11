import type { ChangeEvent, ChangeKind, PlanId, PlanRow, RankedBar, StatItem, WaterfallStep } from "@/types/analytics";
import { formatNumber, formatPercentFixed, formatUsd } from "./format";
import { professionalPool, shuffle } from "./payments-data";

/* ---------- plan catalog ---------- */
export const plans: PlanRow[] = [
  { id: "starter", name: "Starter", color: "var(--chart-1)", active: 180, price: 19, gross: 3300, refunds: 60 },
  { id: "pro", name: "Pro", color: "var(--chart-2)", active: 108, price: 49, gross: 5200, refunds: 150 },
  { id: "business", name: "Business", color: "var(--chart-soft)", active: 24, price: 99, gross: 2300, refunds: 90 },
];

export const planNames = Object.fromEntries(plans.map((p) => [p.id, p.name])) as Record<PlanId, string>;
const planById = Object.fromEntries(plans.map((p) => [p.id, p])) as Record<PlanId, PlanRow>;

export function summarizePlans(rows: PlanRow[]) {
  const active = rows.reduce((a, p) => a + p.active, 0);
  const mrr = rows.reduce((a, p) => a + p.active * p.price, 0);
  const gross = rows.reduce((a, p) => a + p.gross, 0);
  const refunds = rows.reduce((a, p) => a + p.refunds, 0);
  return { active, mrr, gross, refunds, net: gross - refunds };
}

const all = summarizePlans(plans);

/* ---------- active base movement ---------- */
export const movement = { opening: 290, added: 40, reactivated: 6, cancelled: 24, upgrades: 18, downgrades: 7 };
export const endingBase = movement.opening + movement.added + movement.reactivated - movement.cancelled;
const netChange = endingBase - movement.opening;

export const waterfallSteps: WaterfallStep[] = [
  { label: "Opening", value: movement.opening, kind: "total", color: "var(--chart-soft)" },
  { label: "New", value: movement.added, kind: "delta", color: "var(--chart-1)" },
  { label: "Reactivated", value: movement.reactivated, kind: "delta", color: "var(--chart-2)" },
  { label: "Cancelled", value: -movement.cancelled, kind: "delta", color: "var(--chart-3)" },
  { label: "Ending", value: endingBase, kind: "total", color: "var(--chart-1)" },
];

export const movementFooter = `${movement.upgrades} upgrades · ${movement.downgrades} downgrades · Plan changes do not change the active total.`;

/* ---------- headline stats ---------- */
export const subscriptionStats: StatItem[] = [
  {
    id: "active",
    label: "Active subscriptions",
    value: formatNumber(all.active),
    hint: `At Sep 30 · Opening ${movement.opening} + net ${netChange}`,
  },
  { id: "mrr", label: "Ending monthly run rate (MRR)", value: formatUsd(all.mrr), hint: "Monthly run rate · Not period revenue", highlight: true },
  { id: "gross", label: "Gross subscription collections", value: formatUsd(all.gross), hint: "Sep 1–30 2026 · USD collected" },
  { id: "net", label: "Net subscription collections", value: formatUsd(all.net), hint: `${formatUsd(all.gross)} gross − ${formatUsd(all.refunds)} refunds` },
];

/* ---------- plan mix bars ---------- */
export const planMixRows: RankedBar[] = plans.map((p) => ({
  label: p.name,
  value: p.active,
  color: p.color,
  display: `${p.active} · ${formatPercentFixed(p.active / all.active)}`,
}));

export const planLegend = plans.map((p) => ({ label: p.name, color: p.color }));

/* ---------- filter options ---------- */
export const planOptions = [{ value: "all", label: "All plans" }, ...plans.map((p) => ({ value: p.id, label: p.name }))];

export const changeLabels: Record<ChangeKind, string> = {
  new: "New",
  reactivated: "Reactivated",
  upgrade: "Upgrade",
  downgrade: "Downgrade",
  cancelled: "Cancelled",
};

export const changeOptions = [
  { value: "all", label: "All changes" },
  ...(Object.keys(changeLabels) as ChangeKind[]).map((k) => ({ value: k, label: changeLabels[k] })),
];

/* ---------- change events (deterministic sample data, counts match the movement) ---------- */
const kindCounts: Record<ChangeKind, number> = {
  new: movement.added,
  reactivated: movement.reactivated,
  upgrade: movement.upgrades,
  downgrade: movement.downgrades,
  cancelled: movement.cancelled,
};

export const totalChangeEvents = Object.values(kindCounts).reduce((a, b) => a + b, 0);

const proById = (id: string) => professionalPool.find((p) => p.id === id)!;

function event(n: number, kind: ChangeKind, day: number, pro: { id: string; name: string }, plan: PlanId, detail: string): ChangeEvent {
  return {
    id: `CHG-${n}`,
    professional: pro,
    plan,
    kind,
    detail,
    date: `Sep ${day} 2026`,
    price: planById[plan].price,
    renewal: kind === "cancelled" ? null : `Oct ${day} 2026`,
  };
}

const featured: ChangeEvent[] = [
  event(1, "new", 30, proById("PRO-0104"), "pro", "Active"),
  event(2, "upgrade", 29, proById("PRO-0082"), "business", "Pro → Business"),
  event(3, "reactivated", 28, proById("PRO-0157"), "starter", "Active"),
  event(4, "cancelled", 27, proById("PRO-0063"), "starter", "Inactive"),
  event(5, "downgrade", 26, proById("PRO-0121"), "starter", "Pro → Starter"),
  event(6, "new", 25, proById("PRO-0096"), "pro", "Active"),
];

const planCycle: PlanId[] = ["starter", "starter", "pro", "pro", "business"];

function buildEvents(): ChangeEvent[] {
  const remaining: ChangeKind[] = [];
  (Object.keys(kindCounts) as ChangeKind[]).forEach((kind) => {
    const left = kindCounts[kind] - featured.filter((f) => f.kind === kind).length;
    for (let i = 0; i < left; i++) remaining.push(kind);
  });

  const generated = shuffle(remaining).map((kind, k): ChangeEvent => {
    const n = featured.length + k + 1;
    const day = Math.max(1, 24 - Math.floor((k * 23) / remaining.length));
    const pro = professionalPool[(n * 7) % professionalPool.length];
    const up = n % 2 === 0;

    switch (kind) {
      case "upgrade":
        return event(n, kind, day, pro, up ? "pro" : "business", up ? "Starter → Pro" : "Pro → Business");
      case "downgrade":
        return event(n, kind, day, pro, up ? "starter" : "pro", up ? "Pro → Starter" : "Business → Pro");
      case "cancelled":
        return event(n, kind, day, pro, planCycle[n % planCycle.length], "Inactive");
      default:
        return event(n, kind, day, pro, planCycle[n % planCycle.length], "Active");
    }
  });

  return [...featured, ...generated];
}

export const changeEvents: ChangeEvent[] = buildEvents();

export const changeSubtitle = `${totalChangeEvents} sample change events · ${movement.added} new, ${movement.reactivated} reactivated, ${movement.cancelled} cancelled, ${movement.upgrades} upgrades and ${movement.downgrades} downgrades · Latest first`;