import { BRAND_NAME } from "@/config/owner-nav";

/** Left "Brand panel" of the Figma auth screens (decorative orbs + tagline). */
export function AuthBrandPanel() {
  return (
    <aside className="relative hidden w-[610px] shrink-0 overflow-hidden bg-linear-to-b from-sidebar-from via-sidebar-via to-sidebar-to p-12 text-sidebar-foreground lg:flex lg:flex-col lg:justify-between">
      <div className="pointer-events-none absolute -left-28 -top-20 size-[420px] rounded-full bg-white/15 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-20 -left-20 size-[340px] rounded-full bg-fuchsia-300/20 blur-3xl" aria-hidden />

      <p className="relative text-lg font-semibold">{BRAND_NAME}</p>
      <div className="relative">
        <p className="text-3xl font-semibold leading-tight">Run the whole platform from one place.</p>
        <p className="mt-3 text-sm text-sidebar-muted">Owner console for professionals, clients, bookings and payments.</p>
      </div>
    </aside>
  );
}
