import type { Metadata } from "next";
import { LoginForm } from "@/components/owner/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

/** Figma: "Welcome back screen" (57:2). */
export default function LoginPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Welcome back</h1>
        <p className="mt-1 text-sm text-muted-foreground">Sign in to the owner console.</p>
      </div>
      <LoginForm />
    </div>
  );
}
