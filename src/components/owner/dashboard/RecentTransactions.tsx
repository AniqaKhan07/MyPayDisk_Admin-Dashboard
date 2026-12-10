import Link from "next/link";
import {
  recentTransactions,
  transactionsCaption,
  type Transaction,
  type TransactionStatus,
} from "@/components/owner/dashboard/dashboard-data";
import { Panel } from "@/components/owner/shared/Panel";
import { formatUsd } from "@/lib/currency";
import { StatusPill, type PillTone } from "@/components/owner/shared/StatusPill";

const statusTone: Record<TransactionStatus, PillTone> = {
  Paid: "success",
  Pending: "warning",
  Refunded: "primary",
  Failed: "danger",
};

function transactionHref(tx: Transaction) {
  return tx.kind === "refund"
    ? (`/owner/payments/refunds/${tx.id}` as const)
    : (`/owner/payments/transactions/${tx.id}` as const);
}

/** Figma "Recent transactions" (67:564). */
export function RecentTransactions() {
  return (
    <Panel title="Recent transactions" aside={{ label: "View all →", href: "/owner/payments" }}>
      <ul className="flex-1 divide-y divide-border px-5 py-1">
        {recentTransactions.map((tx) => (
          <li key={tx.id}>
            <Link href={transactionHref(tx)} className="group flex h-[65px] items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] leading-[1.45] font-semibold text-foreground group-hover:text-primary">{tx.id}</p>
                <p className="truncate text-[9px] leading-[1.45] text-muted-foreground">{tx.context}</p>
              </div>
              <p className="text-[11px] leading-[1.45] font-semibold text-foreground tabular-nums">{formatUsd(tx.amount)}</p>
              <div className="flex w-[78px] justify-end">
                <StatusPill tone={statusTone[tx.status]}>{tx.status}</StatusPill>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <p className="border-t border-border px-5 py-2.5 text-[9px] leading-[1.45] text-muted-foreground">
        {transactionsCaption}
      </p>
    </Panel>
  );
}
