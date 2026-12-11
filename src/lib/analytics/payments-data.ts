import type { BarGroup, StatItem, StatusProgressRow, Transaction, TransactionStatus } from "@/types/analytics";
import { formatNumber, formatUsd, formatUsdShort } from "./format";


export const paymentSummary = {
  gross: 186000,
  refunds: 6200,
  succeeded: 1488,
  pending: 186,
  failed: 46,
  refundRecords: 62,
};

const s = paymentSummary;
export const attempts = s.succeeded + s.pending + s.failed;
const afterRefund = s.gross - s.refunds;

export const paymentStats: StatItem[] = [
  { id: "gross", label: "Successful gross service payments", value: formatUsd(s.gross), hint: `${formatNumber(s.succeeded)} successful transactions · USD` },
  { id: "refunds", label: "Completed service refunds", value: formatUsd(s.refunds), hint: `${s.refundRecords} refund records · Successful subset` },
  {
    id: "net",
    label: "After-refund service volume",
    value: formatUsd(afterRefund),
    hint: `${formatUsd(s.gross)} − ${formatUsd(s.refunds)} · Not earnings`,
    highlight: true,
  },
  { id: "attempts", label: "Transaction attempts", value: formatNumber(attempts), hint: `${formatNumber(s.succeeded)} succeeded · ${s.pending} pending · ${s.failed} failed` },
];

/* ---------- five-day buckets (grouped bar chart) ---------- */
const buckets = [
  { label: "Sep 1–5", gross: 26000, refunds: 700 },
  { label: "Sep 6–10", gross: 28000, refunds: 800 },
  { label: "Sep 11–15", gross: 30000, refunds: 900 },
  { label: "Sep 16–20", gross: 32000, refunds: 1100 },
  { label: "Sep 21–25", gross: 34000, refunds: 1200 },
  { label: "Sep 26–30", gross: 36000, refunds: 1500 },
];

export const paymentLegend = [
  { label: "Gross service payments", color: "var(--chart-1)" },
  { label: "Completed refunds", color: "var(--chart-soft)" },
];

export const paymentBarGroups: BarGroup[] = buckets.map((b) => ({
  label: b.label,
  bars: [
    { label: "Gross service payments", value: b.gross, color: "var(--chart-1)", display: formatUsdShort(b.gross), emphasis: true, width: 28 },
    { label: "Completed refunds", value: b.refunds, color: "var(--chart-soft)", display: formatUsd(b.refunds), width: 16 },
  ],
}));

/* ---------- transaction status panel ---------- */
export const transactionStatusRows: StatusProgressRow[] = [
  { label: "Succeeded", count: s.succeeded, color: "var(--chart-1)" },
  { label: "Pending", count: s.pending, color: "var(--chart-soft)" },
  { label: "Failed", count: s.failed, color: "var(--chart-3)" },
];

/* ---------- filter options ---------- */
export const professionalPool = [
  { id: "PRO-0104", name: "Sofia Martinez" },
  { id: "PRO-0082", name: "James Carter" },
  { id: "PRO-0157", name: "Olivia Bennett" },
  { id: "PRO-0063", name: "Daniel Kim" },
  { id: "PRO-0121", name: "Maya Patel" },
  { id: "PRO-0096", name: "Ethan Brooks" },
  { id: "PRO-0138", name: "Priya Shah" },
  { id: "PRO-0075", name: "Marcus Hall" },
  { id: "PRO-0112", name: "Elena Torres" },
  { id: "PRO-0049", name: "Omar Hassan" },
  { id: "PRO-0170", name: "Hana Ito" },
  { id: "PRO-0028", name: "Lucas Silva" },
];

const clientPool = [
  "Emma Wilson", "Liam Anderson", "Noah Thompson", "Ava Robinson", "Isabella Lewis", "Lucas Hall",
  "Mia Turner", "Oliver Reed", "Chloe Walker", "Ethan Cole", "Zoe Bauer", "Ivan Rossi",
];

export const statusOptions = [
  { value: "all", label: "All statuses" },
  { value: "succeeded", label: "Succeeded" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
];

export const professionalOptions = [
  { value: "all", label: "All professionals" },
  ...professionalPool.map((p) => ({ value: p.id, label: p.name })),
];

/* ---------- transactions (deterministic sample data, counts match the summary) ---------- */
const pro = (id: string) => professionalPool.find((p) => p.id === id)!;

const featured: Transaction[] = [
  { id: "TXN-260930-1488", date: "Sep 30 2026", professional: pro("PRO-0104"), booking: { ref: "BKG-2609-1860", client: "Emma Wilson" }, gross: 150, status: "succeeded", refunded: 0 },
  { id: "TXN-260930-1487", date: "Sep 30 2026", professional: pro("PRO-0082"), booking: { ref: "BKG-2609-1859", client: "Liam Anderson" }, gross: 120, status: "succeeded", refunded: 40 },
  { id: "TXN-260930-1719", date: "Sep 30 2026", professional: pro("PRO-0157"), booking: { ref: "BKG-2609-1858", client: "Noah Thompson" }, gross: 95, status: "pending", refunded: null },
  { id: "TXN-260929-1718", date: "Sep 29 2026", professional: pro("PRO-0063"), booking: { ref: "BKG-2609-1854", client: "Ava Robinson" }, gross: 180, status: "failed", refunded: null },
  { id: "TXN-260929-1486", date: "Sep 29 2026", professional: pro("PRO-0121"), booking: { ref: "BKG-2609-1852", client: "Isabella Lewis" }, gross: 100, status: "succeeded", refunded: 100 },
  { id: "TXN-260928-1485", date: "Sep 28 2026", professional: pro("PRO-0096"), booking: { ref: "BKG-2609-1847", client: "Lucas Hall" }, gross: 200, status: "succeeded", refunded: 0 },
];

export function shuffle<T>(items: T[], seed = 7): T[] {
  const out = [...items];
  let state = seed;
  for (let i = out.length - 1; i > 0; i--) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const j = state % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const repeat = (status: TransactionStatus, n: number) => Array.from({ length: n }, () => status);
const countIn = (status: TransactionStatus) => featured.filter((t) => t.status === status).length;

function buildTransactions(): Transaction[] {
  const remaining = shuffle([
    ...repeat("succeeded", s.succeeded - countIn("succeeded")),
    ...repeat("pending", s.pending - countIn("pending")),
    ...repeat("failed", s.failed - countIn("failed")),
  ]);

  const takenSeq = new Set(featured.map((t) => t.id.split("-")[2]));
  let refundsLeft = s.refundRecords - featured.filter((t) => (t.refunded ?? 0) > 0).length;
  let succeededSeen = 0;

  const generated = remaining.map((status, k): Transaction => {
    const i = featured.length + k;
    const day = Math.max(1, 28 - Math.floor((k * 27) / remaining.length));
    const gross = 60 + ((i * 37) % 15) * 10;

    let refunded: number | null = null;
    if (status === "succeeded") {
      refunded = 0;
      if (refundsLeft > 0 && succeededSeen % 24 === 7) {
        refunded = gross * [0.25, 0.5, 1][succeededSeen % 3];
        refundsLeft--;
      }
      succeededSeen++;
    }

    let seq = attempts - i;
    if (takenSeq.has(String(seq))) seq += 2000;

    return {
      id: `TXN-2609${String(day).padStart(2, "0")}-${seq}`,
      date: `Sep ${day} 2026`,
      professional: professionalPool[(i * 7) % professionalPool.length],
      booking: { ref: `BKG-2609-${1860 - i}`, client: clientPool[(i * 5) % clientPool.length] },
      gross,
      status,
      refunded,
    };
  });

  return [...featured, ...generated];
}

export const transactions: Transaction[] = buildTransactions();