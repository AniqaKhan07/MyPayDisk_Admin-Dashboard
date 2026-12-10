import type { Metadata } from "next";
import { ForgotPasswordFlow } from "@/components/owner/auth/ForgotPasswordFlow";

export const metadata: Metadata = { title: "Reset password" };

/** Figma: "Forgot your password?" (57:56) → "Check your inbox" (57:148). */
export default function ForgotPasswordPage() {
  return <ForgotPasswordFlow />;
}
