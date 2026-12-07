import Link from "next/link";

const inputClass =
  "mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary";

/** Markup only — submission is wired up when the auth backend is chosen. */
export function LoginForm() {
  return (
    <form className="space-y-4" noValidate>
      <label className="block text-sm font-medium text-foreground">
        Email
        <input type="email" name="email" autoComplete="email" className={inputClass} />
      </label>
      <label className="block text-sm font-medium text-foreground">
        Password
        <input type="password" name="password" autoComplete="current-password" className={inputClass} />
      </label>
      <div className="flex justify-end">
        <Link href="/owner/forgot-password" className="text-sm font-medium text-primary hover:underline">
          Forgot password?
        </Link>
      </div>
      <button
        type="submit"
        disabled
        className="h-10 w-full rounded-lg bg-primary text-sm font-medium text-white disabled:opacity-60"
      >
        Sign in
      </button>
    </form>
  );
}
