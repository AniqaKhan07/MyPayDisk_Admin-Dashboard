"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, Copy, SearchX } from "lucide-react";
import { paymentTone } from "@/components/owner/clients/client-ui";
import type { RefundState, TransactionView, TxEvent, TxStatus } from "@/components/owner/payments/use-payments";
import { formatDateTime, primaryClass } from "@/components/owner/professionals/ui";
import { cardClassName } from "@/components/owner/shared/Panel";
import { StatusPill, type PillTone } from "@/components/owner/shared/StatusPill";
import { showToast } from "@/components/owner/shared/Toast";
import { formatUsd } from "@/lib/currency";

/** Building blocks shared by the Payment & Refund frames (Figma 57:9070, 57:8793, 57:8526). */

export const txStatusTone: Record<TxStatus, PillTone> = { ...paymentTone, "Partially refunded": "info" };

export function TxStatusPill({ status }: { status: TxStatus }) {
  return <StatusPill tone={txStatusTone[status]}>{status}</StatusPill>;
}

/** "Oct 12, 2026, 9:42 AM ET". */
export const stamp = (iso: string) => `${formatDateTime(iso)} ET`;

/** Figma "Refund status" cell: "Partial · $60.00 / Completed", "Not refunded", "Not applicable". */
export function RefundStateCell({ tx }: { tx: TransactionView }) {
  const labels: Record<RefundState, string> = { "Not refunded": "Not refunded", "Not applicable": "Not applicable", Partial: "Partial", Full: "Full" };
  if (tx.refundState === "Partial" || tx.refundState === "Full") {
    return (
      <div className="text-primary">
        <p className="text-[12px] leading-[1.45] font-semibold">
          {labels[tx.refundState]} · {formatUsd(tx.refunded)}
        </p>
        <p className="text-[11px] leading-[1.45]">
          Completed · {tx.refunds.length} refund{tx.refunds.length === 1 ? "" : "s"}
        </p>
      </div>
    );
  }
  return <p className={`text-[12px] leading-[1.45] ${tx.refundState === "Not applicable" ? "text-muted-foreground" : "text-primary"}`}>{labels[tx.refundState]}</p>;
}

/** Figma detail section: 14px title row with a hairline, content below. */
export function SectionCard({ title, aside, children, className = "" }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`overflow-hidden ${cardClassName} ${className}`}>
      <div className="flex min-h-[56px] flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-[22px]">
        <h2 className="text-[15px] leading-[1.45] font-semibold text-foreground">{title}</h2>
        {aside && <div className="text-[12px] leading-[1.45] text-muted-foreground">{aside}</div>}
      </div>
     <div className="space-y-[18px] p-4 sm:p-[22px]">{children}</div>
    </section>
  );
}

export interface Field {
  label: string;
  value: ReactNode;
  note?: ReactNode;
}

/** Figma "Detail field" pairs, divided by hairlines. */
export function FieldGrid({ groups }: { groups: readonly (readonly Field[])[] }) {
  return (
    <div className="divide-y divide-border/80">
      {groups.map((group, index) => (
        <dl key={index} className="grid gap-x-6 gap-y-4 py-[18px] first:pt-0 last:pb-0 sm:grid-cols-2">
          {group.map((field) => (
            <div key={field.label} className="min-w-0">
              <dt className="text-[12px] leading-[1.45] text-muted-foreground">{field.label}</dt>
              <dd className="mt-1 text-[13px] leading-[1.45] font-medium break-words text-foreground">{field.value}</dd>
              {field.note && <dd className="mt-0.5 text-[12px] leading-[1.45] break-words text-muted-foreground">{field.note}</dd>}
            </div>
          ))}
        </dl>
      ))}
    </div>
  );
}

/** "BK-10482 ↗" style record link. */
export function RecordLink({ href, children, strong }: { href: string; children: ReactNode; strong?: boolean }) {
  return (
    <Link href={href} className={`inline-flex items-center gap-1 text-[13px] leading-[1.45] text-primary hover:underline ${strong ? "font-semibold" : "font-medium"}`}>
      {children}
      <ArrowUpRight className="size-3.5" aria-hidden />
    </Link>
  );
}

/** Figma "Amount breakdown": label / amount rows, a divider, then the bold total. */
export function AmountRows({ rows, total, note }: { rows: readonly { label: string; value: string }[]; total: { label: string; value: string }; note: string }) {
  return (
    <div className="space-y-[18px]">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center justify-between gap-4 text-[12px] leading-[1.45]">
          <span className="text-muted-foreground">{row.label}</span>
          <span className="text-[13px] font-medium text-foreground tabular-nums">{row.value}</span>
        </div>
      ))}
      <div className="flex items-center justify-between gap-4 border-t border-border pt-[18px] font-semibold text-foreground">
        <span className="text-[12px] leading-[1.45]">{total.label}</span>
        <span className="text-[18px] leading-[1.3] tabular-nums">{total.value}</span>
      </div>
      <p className="text-[11px] leading-[1.45] text-muted-foreground">{note}</p>
    </div>
  );
}

/** Figma "Status timeline": marker + connector, title, time, detail. */
export function Timeline({ items, empty = "No activity yet." }: { items: readonly TxEvent[]; empty?: string }) {
  if (items.length === 0) return <p className="text-[12px] text-muted-foreground">{empty}</p>;
  return (
    <ol>
      {items.map((item, index) => {
        const last = index === items.length - 1;
        const dot = item.tone === "primary" ? "bg-primary" : item.tone === "danger" ? "bg-danger" : "bg-[#68738a]";
        const ring = item.tone === "primary" ? "bg-primary-soft" : item.tone === "danger" ? "bg-danger-soft" : "bg-surface";
        return (
          <li key={`${item.at}-${index}`} className="flex gap-3">
            <div className="flex w-4 shrink-0 flex-col items-center gap-1 pt-[5px]">
              <span className={`flex size-3 items-center justify-center rounded-full ${ring}`}>
                <span className={`size-1.5 rounded-full ${dot}`} />
              </span>
              {!last && <span className="w-px flex-1 bg-border" />}
            </div>
            <div className={`min-w-0 flex-1 space-y-1 ${last ? "" : "pb-[22px]"}`}>
              <p className="text-[12px] leading-[1.45] font-medium text-foreground">{item.title}</p>
              <time dateTime={item.at} className="block text-[11px] leading-[1.45] text-muted-foreground">
                {stamp(item.at)}
              </time>
              <p className="text-[11px] leading-[1.45] break-words text-muted-foreground">{item.detail}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Reference with a copy-to-clipboard button (Figma "copy" icon next to the ID). */
export function CopyReference({ value }: { value: string }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      showToast(`${value} copied to clipboard`);
    } catch {
      showToast(`Couldn't copy ${value} — select it and copy manually`, "error");
    }
  };
  return (
    <div className="flex items-center gap-2.5">
      <h2 className="text-[20px] leading-[1.45] font-semibold text-foreground">{value}</h2>
      <button type="button" onClick={copy} aria-label={`Copy ${value}`} className="rounded-md p-1 text-muted-foreground hover:bg-primary-soft hover:text-primary">
        <Copy className="size-4" aria-hidden />
      </button>
    </div>
  );
}

/** Figma "Page footer". */
export function PageFooter({ right }: { right: string }) {
  return (
    <p className="flex flex-wrap justify-between gap-2 pt-0.5 text-[11px] leading-[1.45] text-muted-foreground">
      <span>MyPayDesk · Financial operations</span>
      <span>{right}</span>
    </p>
  );
}

/** Summary card on the detail frames: reference + pills on the left, big amount on the right. */
export function SummaryCard({ reference, pills, caption, amount, note }: { reference: string; pills: ReactNode; caption: string; amount: string; note: string }) {
  return (
    <section className={`flex flex-wrap items-center justify-between gap-5 p-4 sm:p-6 ${cardClassName}`}>
      <div className="space-y-2">
        <CopyReference value={reference} />
        <div className="flex flex-wrap gap-2">{pills}</div>
      </div>
      <div className="sm:text-right">
        <p className="text-[11px] leading-[1.45] text-muted-foreground">{caption}</p>
        <p className="text-2xl leading-[1.3] font-semibold tracking-tight sm:text-[30px] text-foreground tabular-nums">{amount}</p>
        <p className="text-[11px] leading-[1.45] text-muted-foreground">{note}</p>
      </div>
    </section>
  );
}

export function DetailSkeleton() {
  return (
    <div aria-hidden className="space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-64 rounded bg-white/70" />
        <div className="h-3 w-96 rounded bg-white/60" />
      </div>
      <div className={`h-[120px] ${cardClassName}`} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
        <div className={`h-[360px] ${cardClassName}`} />
        <div className={`h-[360px] ${cardClassName}`} />
      </div>
    </div>
  );
}

export function RecordNotFound({ kind, routeId }: { kind: "Transaction" | "Refund"; routeId: string }) {
  return (
    <div className={`flex flex-col items-center px-6 py-16 text-center ${cardClassName}`}>
      <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        <SearchX className="size-6" aria-hidden />
      </span>
      <h1 className="mt-4 text-lg font-semibold text-foreground">{kind} not found</h1>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        No {kind.toLowerCase()} matches “{decodeURIComponent(routeId)}”. The link may be out of date, or the demo data was reset.
      </p>
      <Link href="/owner/payments" className={`mt-5 ${primaryClass}`}>
        <ArrowLeft className="size-4" aria-hidden />
        Back to payments
      </Link>
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-[7px] text-[12px] leading-[1.45] font-semibold text-primary hover:underline">
      <ArrowLeft className="size-3.5" aria-hidden />
      {children}
    </Link>
  );
}
