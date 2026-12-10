import type { Metadata } from "next";
import { LoginForm } from "@/components/owner/auth/LoginForm";

export const metadata: Metadata = { title: "Log in" };

/** Figma: "Welcome back screen — Owner / Admin login" (57:2). */
export default function LoginPage() {
  return <LoginForm />;
}
