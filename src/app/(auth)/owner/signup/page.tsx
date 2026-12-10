import type { Metadata } from "next";
import { SignupForm } from "@/components/owner/auth/SignupForm";

export const metadata: Metadata = { title: "Create owner account" };

/** No dedicated Figma frame: follows the login card (57:2) in section 159:1213. */
export default function SignupPage() {
  return <SignupForm />;
}
