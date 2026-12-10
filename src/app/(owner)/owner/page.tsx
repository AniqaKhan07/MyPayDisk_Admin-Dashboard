import { redirect } from "next/navigation";

/**
 * This segment only redirects to the dashboard, so it never renders UI to validate. Opt it out of
 * instant-navigation validation (docs: route-segment-config/instant#disabling-instant).
 */
export const instant = false;

export default function OwnerIndex() {
  redirect("/owner/dashboard");
}
