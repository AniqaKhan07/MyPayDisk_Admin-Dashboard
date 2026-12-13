"use client";

import { useId, useState, type ReactNode } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle, type LucideIcon } from "lucide-react";

interface AuthFieldProps {
  label: string;
  name: string;
  type?: "text" | "email" | "password";
  icon: LucideIcon;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  hint?: ReactNode;
  autoFocus?: boolean;
}

/** Figma "Field" (57:32): 14px label, 48px input with 18px leading icon and optional eye toggle. */
export function AuthField({
  label,
  name,
  type = "text",
  icon: Icon,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  hint,
  autoFocus,
}: AuthFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div>
      <label htmlFor={id} className="block text-sm leading-[1.45] font-medium text-foreground">
        {label}
      </label>
      <div
        className={`mt-2 flex h-12 items-center gap-2.5 rounded-xl border bg-background px-3.5 transition-colors focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/15 ${
          error ? "border-danger" : "border-border"
        }`}
      >
        <Icon className="size-[18px] shrink-0 text-muted-foreground" aria-hidden />
        <input
          id={id}
          name={name}
          type={isPassword && !visible ? "password" : isPassword ? "text" : type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
         className="h-full min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground/80 sm:text-[15px]"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="rounded p-0.5 text-muted-foreground hover:text-foreground"
          >
            {visible ? <Eye className="size-[18px]" aria-hidden /> : <EyeOff className="size-[18px]" aria-hidden />}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

interface AuthSubmitProps {
  label: string;
  loadingLabel: string;
  loading: boolean;
}

/** Figma "Primary action" (57:51): 50px full-width violet button, label + arrow-right. */
export function AuthSubmit({ label, loadingLabel, loading }: AuthSubmitProps) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-primary to-primary-strong text-base font-semibold text-white shadow-lg shadow-primary/25 transition hover:brightness-110 disabled:cursor-wait disabled:opacity-80"
    >
      {loading ? (
        <>
          <LoaderCircle className="size-[17px] animate-spin" aria-hidden />
          {loadingLabel}
        </>
      ) : (
        <>
          {label}
          <ArrowRight className="size-[17px]" aria-hidden />
        </>
      )}
    </button>
  );
}

/** Same look as AuthSubmit, for navigation actions. */
export const primaryActionClass =
  "flex h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-primary to-primary-strong text-base font-semibold text-white shadow-lg shadow-primary/25 transition hover:brightness-110";
