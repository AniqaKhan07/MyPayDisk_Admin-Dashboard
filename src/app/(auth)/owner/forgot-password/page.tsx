import type { Metadata } from "next";
import { ResetLinkSent } from "@/components/owner/auth/ResetLinkSent";

export const metadata: Metadata = { title: "Reset password" };

/** Figma: "Reset link sent screen" (57:148). */
export default function ForgotPasswordPage() {
  return <ResetLinkSent />;
}
