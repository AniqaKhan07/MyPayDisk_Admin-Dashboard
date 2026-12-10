"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LockOpen, Mail, UserRound } from "lucide-react";
import { AuthAlert, AuthCard } from "@/components/owner/auth/AuthCard";
import { AuthField, AuthSubmit } from "@/components/owner/auth/AuthField";
import { PASSWORD_MIN_LENGTH, registerAccount, validateEmail, validateNewPassword } from "@/lib/owner-accounts";
import { signIn } from "@/lib/owner-session";

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirm?: string;
}

/**
 * Owner account sign-up. Figma 159:1213 has no sign-up frame, so this reuses the login card
 * layout (57:2). The account is saved to localStorage and signed in immediately.
 */
export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FieldErrors = {
      name: name.trim().length < 2 ? "Enter your full name." : undefined,
      email: validateEmail(email),
      password: validateNewPassword(password),
      confirm: !confirm ? "Confirm your password." : confirm !== password ? "Passwords don't match." : undefined,
    };
    setErrors(nextErrors);
    setFormError(null);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const result = registerAccount(name, email, password);
      if (!result.ok) {
        setFormError(result.error);
        setSubmitting(false);
        return;
      }
      signIn(result.account.email, result.account.name);
      router.push("/owner/dashboard");
    }, 600);
  };

  return (
    <AuthCard
      title="Create owner account"
      description="Set up owner access to monitor and manage the whole MyPayDesk platform."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/owner/login" className="font-semibold text-primary hover:underline">
            Log in
          </Link>
        </>
      }
    >
      {formError && (
        <AuthAlert>
          {formError}{" "}
          {formError.includes("already exists") && (
            <Link href="/owner/login" className="font-semibold underline">
              Go to log in
            </Link>
          )}
        </AuthAlert>
      )}

      <form className="space-y-[18px]" noValidate onSubmit={onSubmit}>
        <AuthField
          label="Full name"
          name="name"
          icon={UserRound}
          value={name}
          onChange={setName}
          placeholder="Alex Morgan"
          autoComplete="name"
          error={errors.name}
        />
        <AuthField
          label="Email address"
          name="email"
          type="email"
          icon={Mail}
          value={email}
          onChange={setEmail}
          placeholder="you@company.com"
          autoComplete="email"
          error={errors.email}
        />
        <AuthField
          label="Password"
          name="new-password"
          type="password"
          icon={LockOpen}
          value={password}
          onChange={setPassword}
          placeholder="Create a password"
          autoComplete="new-password"
          error={errors.password}
          hint={`At least ${PASSWORD_MIN_LENGTH} characters, with a letter and a number.`}
        />
        <AuthField
          label="Confirm password"
          name="confirm-password"
          type="password"
          icon={LockOpen}
          value={confirm}
          onChange={setConfirm}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          error={errors.confirm}
        />
        <AuthSubmit label="Create account" loadingLabel="Creating account…" loading={submitting} />
      </form>
    </AuthCard>
  );
}
