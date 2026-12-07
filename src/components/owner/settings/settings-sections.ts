import type { LinkCard } from "@/components/owner/shared/LinkCardGrid";

export const settingsSections: readonly LinkCard[] = [
  { title: "General", description: "Platform name, locale, currency and branding", href: "/owner/settings/general" },
  { title: "Policies", description: "Cancellation, reschedule and refund rules", href: "/owner/settings/policies" },
  { title: "Integrations", description: "Payment, calendar and messaging providers", href: "/owner/settings/integrations" },
];
