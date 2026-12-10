"use client";

import { readStored, removeStored, storageKeys, usePersistentState, writeStored } from "@/lib/owner-storage";

/**
 * Demo owner / admin accounts kept in localStorage until the auth backend exists.
 *
 * Passwords are stored as a non-cryptographic hash so they are not readable at a glance.
 * This is NOT security: anyone with access to the browser can bypass it. `crypto.subtle`
 * is avoided on purpose because it is unavailable on plain-http LAN URLs.
 */

export interface AdminAccount {
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface PasswordResetRequest {
  email: string;
  requestedAt: string;
}

export const PASSWORD_MIN_LENGTH = 8;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** cyrb53 — fast, deterministic 53-bit string hash. */
export function hashPassword(password: string, salt: string): string {
  const input = `${salt.toLowerCase()}:${password}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let index = 0; index < input.length; index += 1) {
    const code = input.charCodeAt(index);
    h1 = Math.imul(h1 ^ code, 2654435761);
    h2 = Math.imul(h2 ^ code, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/** Seed account, always available until replaced: shown on the login screen as demo credentials. */
export const DEMO_ACCOUNT = {
  name: "Alex Morgan",
  email: "alex.morgan@mypaydesk.com",
  password: "Owner2026!",
} as const;

const SEED_ACCOUNTS: readonly AdminAccount[] = [
  {
    name: DEMO_ACCOUNT.name,
    email: DEMO_ACCOUNT.email,
    passwordHash: hashPassword(DEMO_ACCOUNT.password, DEMO_ACCOUNT.email),
    createdAt: "2026-10-01T00:00:00.000Z",
  },
];

function isAccountList(value: unknown): value is readonly AdminAccount[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof item.name === "string" &&
        typeof item.email === "string" &&
        typeof item.passwordHash === "string" &&
        typeof item.createdAt === "string",
    )
  );
}

function isResetRequest(value: unknown): value is PasswordResetRequest | null {
  return (
    value === null ||
    (typeof value === "object" &&
      typeof (value as PasswordResetRequest).email === "string" &&
      typeof (value as PasswordResetRequest).requestedAt === "string")
  );
}

const normalize = (email: string) => email.trim().toLowerCase();

function readAccounts() {
  return readStored(storageKeys.authAccounts, SEED_ACCOUNTS, isAccountList);
}

export function findAccount(email: string): AdminAccount | undefined {
  const target = normalize(email);
  return readAccounts().find((account) => account.email === target);
}

/* ── Validation ─────────────────────────────────────────────────── */

export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(email.trim())) return "Enter a valid email address.";
  return undefined;
}

/** Used when creating or changing a password (sign-in only checks it is present). */
export function validateNewPassword(password: string): string | undefined {
  if (!password) return "Enter a password.";
  if (password.length < PASSWORD_MIN_LENGTH) return `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return "Use at least one letter and one number.";
  return undefined;
}

/* ── Actions ────────────────────────────────────────────────────── */

export type AuthResult = { ok: true; account: AdminAccount } | { ok: false; error: string };

export function verifyCredentials(email: string, password: string): AuthResult {
  const account = findAccount(email);
  // One message for both cases so the form does not reveal which emails are registered.
  if (!account || account.passwordHash !== hashPassword(password, account.email)) {
    return { ok: false, error: "That email and password don't match an owner account." };
  }
  return { ok: true, account };
}

export function registerAccount(name: string, email: string, password: string): AuthResult {
  const normalized = normalize(email);
  if (findAccount(normalized)) {
    return { ok: false, error: "An owner account with this email already exists. Log in instead." };
  }
  const account: AdminAccount = {
    name: name.trim(),
    email: normalized,
    passwordHash: hashPassword(password, normalized),
    createdAt: new Date().toISOString(),
  };
  writeStored(storageKeys.authAccounts, [...readAccounts(), account]);
  return { ok: true, account };
}

export function updatePassword(email: string, password: string): AuthResult {
  const account = findAccount(email);
  if (!account) return { ok: false, error: "We couldn't find an owner account for this reset link." };
  const updated: AdminAccount = { ...account, passwordHash: hashPassword(password, account.email) };
  writeStored(
    storageKeys.authAccounts,
    readAccounts().map((item) => (item.email === account.email ? updated : item)),
  );
  return { ok: true, account: updated };
}

/* ── Remember me & password reset ───────────────────────────────── */

const NO_EMAIL = "";
const NO_RESET: PasswordResetRequest | null = null;
const isString = (value: unknown): value is string => typeof value === "string";

export function useRememberedEmail() {
  const [email] = usePersistentState(storageKeys.authRememberedEmail, NO_EMAIL, isString);
  return email;
}

export function setRememberedEmail(email: string | null) {
  if (email) writeStored(storageKeys.authRememberedEmail, normalize(email));
  else removeStored(storageKeys.authRememberedEmail);
}

export function usePasswordReset() {
  const [request] = usePersistentState(storageKeys.authPasswordReset, NO_RESET, isResetRequest);
  return request;
}

export function requestPasswordReset(email: string) {
  writeStored<PasswordResetRequest>(storageKeys.authPasswordReset, {
    email: normalize(email),
    requestedAt: new Date().toISOString(),
  });
}

export function clearPasswordReset() {
  removeStored(storageKeys.authPasswordReset);
}
