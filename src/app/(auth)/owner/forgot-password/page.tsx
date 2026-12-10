import type { Metadata } from "next";
import { ForgotPasswordFlow } from "@/components/owner/auth/ForgotPasswordFlow";

export const metadata: Metadata = { title: "Reset password" };

/** Figma: "Reset link sent screen" (57:148, 57:190), preceded by the request form. */
export default function ForgotPasswordPage() {
  return <ForgotPasswordFlow />;
}
