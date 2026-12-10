import type { Metadata } from "next";
import { ResetPasswordFlow } from "@/components/owner/auth/ResetPasswordFlow";

export const metadata: Metadata = { title: "Set a new password" };

/** Figma: "Set a new password" (57:97) → "You're all set" (57:190). */
export default function ResetPasswordPage() {
  return <ResetPasswordFlow />;
}
