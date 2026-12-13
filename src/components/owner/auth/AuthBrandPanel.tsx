import { ShieldCheck, WalletCards } from "lucide-react";
import { BRAND_NAME } from "@/config/owner-nav";

/**
 * Figma "Brand panel" (57:3, shared by every frame in 159:1213): 610px violet panel with soft orbs
 * and tilted rounded shapes, brand mark, eyebrow pill, headline, supporting copy and a trust note.
 */
export function AuthBrandPanel() {
  return (
   <aside className="relative hidden shrink-0 overflow-hidden bg-linear-to-b from-sidebar-from via-sidebar-via to-sidebar-to text-sidebar-foreground lg:block lg:w-[420px] xl:w-[610px]">
      {/* Decorative orbs and shapes (positions from Figma). */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span className="absolute -top-20 -left-30 size-[420px] rounded-full bg-violet-400/25 blur-3xl" />
        <span className="absolute -top-10 left-[260px] size-[360px] rounded-full bg-fuchsia-400/15 blur-3xl" />
        <span className="absolute top-[420px] -left-20 size-[340px] rounded-full bg-indigo-400/20 blur-3xl" />
        <span className="absolute top-[520px] left-[420px] size-[280px] rounded-full bg-purple-300/20 blur-3xl" />
        <span className="absolute top-[180px] -left-10 size-[277px] rotate-12 rounded-[48px] border border-white/10 bg-white/[0.04]" />
        <span className="absolute top-[120px] left-[380px] size-[213px] -rotate-12 rounded-[40px] border border-white/10 bg-white/[0.05]" />
        <span className="absolute top-[620px] -left-5 size-[271px] rotate-6 rounded-[48px] border border-white/10 bg-white/[0.04]" />
      </div>
<div className="relative flex h-full min-h-dvh flex-col px-10 py-12 xl:px-14 xl:py-14">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-[10px] bg-linear-to-br from-violet-400 to-purple-600 shadow-md shadow-violet-950/40 ring-1 ring-white/25">
            <WalletCards className="size-5" aria-hidden />
          </span>
          <span className="text-lg font-semibold tracking-tight">{BRAND_NAME}</span>
        </div>

        <div className="my-auto max-w-[498px] py-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium tracking-wide uppercase backdrop-blur-sm">
            <span className="size-[7px] rounded-full bg-emerald-400" aria-hidden />
            Owner workspace
          </span>
          <p className="mt-[18px] text-[34px] leading-[1.3] font-semibold tracking-tight">
            One secure place to oversee your business.
          </p>
          <p className="mt-[18px] max-w-[440px] text-base leading-[1.55] text-sidebar-muted">
            Monitor professionals, clients, bookings and payments across the whole platform from a single
            owner console.
          </p>
        </div>

        <p className="flex items-center gap-2.5 text-sm text-sidebar-muted">
          <ShieldCheck className="size-[18px] shrink-0" aria-hidden />
          Owner-only access to platform-wide data
        </p>
      </div>
    </aside>
  );
}
