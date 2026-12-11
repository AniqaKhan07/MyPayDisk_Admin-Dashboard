export type PlanName = "Solo" | "Growth" | "Scale";


export const routes = { list: "/owner/subscriptions", plans: "/owner/subscriptions/plans" };

export const plans: { name: PlanName; price: number; sms: boolean; color: string }[] = [
  { name: "Solo", price: 15, sms: false, color: "bg-chart-3" },
  { name: "Growth", price: 29, sms: true, color: "bg-chart-2" },
  { name: "Scale", price: 59, sms: true, color: "bg-chart-1" },
];
export const planByName = (name: PlanName) => plans.find((p) => p.name === name)!;

const row = (n: number, name: string, plan: PlanName, start: string, renewal: string | null) => ({
  id: `SUB-100${n}`,
  proId: `PRO-100${n}`,
  name,
  email: `${name.toLowerCase().replace(" ", ".")}@example.com`,
  initials: name.split(" ").map((w) => w[0]).join(""),
  plan,
  active: renewal !== null,
  start,
  renewal,
});

export const subscriptions = [
  row(1, "Maya Chen", "Growth", "2026-03-15", "2026-11-15"),
  row(2, "James Wilson", "Solo", "2026-04-02", "2026-11-02"),
  row(3, "Amara Okafor", "Scale", "2026-01-08", "2026-11-08"),
  row(4, "Oliver Brooks", "Growth", "2026-05-21", "2026-10-21"),
  row(5, "Sofia Rivera", "Solo", "2026-06-10", "2026-11-10"),
  row(6, "Daniel Park", "Scale", "2026-02-27", "2026-10-27"),
  row(7, "Isabella Rossi", "Growth", "2026-02-05", null),
  row(8, "Noah Taylor", "Solo", "2026-03-18", null),
];
export type Subscription = (typeof subscriptions)[number];

export const total = subscriptions.length;
export const activeCount = subscriptions.filter((s) => s.active).length;
export const percent = (n: number) => `${Math.round((n / total) * 1000) / 10}%`;
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
