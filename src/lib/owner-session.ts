"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { removeStored, storageKeys, usePersistentState, writeStored } from "@/lib/owner-storage";

/** Client-only demo session until the auth backend exists. Not a security boundary. */
export interface OwnerSession {
  email: string;
  /** Display name of the signed-in admin (missing on sessions saved by older builds). */
  name?: string;
  signedInAt: string;
}

function isSession(value: unknown): value is OwnerSession {
  if (typeof value !== "object" || value === null) return false;
  const session = value as OwnerSession;
  return (
    typeof session.email === "string" &&
    typeof session.signedInAt === "string" &&
    (session.name === undefined || typeof session.name === "string")
  );
}

const NO_SESSION: OwnerSession | null = null;

export function useOwnerSession() {
  const [session] = usePersistentState<OwnerSession | null>(
    storageKeys.session,
    NO_SESSION,
    (value): value is OwnerSession | null => value === null || isSession(value),
  );
  return session;
}

export function signIn(email: string, name?: string) {
  writeStored<OwnerSession>(storageKeys.session, { email, name, signedInAt: new Date().toISOString() });
}

/** Clears the stored session. Safe when storage is unavailable (removeStored never throws). */
export function signOut() {
  removeStored(storageKeys.session);
}

export const LOGIN_PATH = "/owner/login";

/**
 * Sign out and go to the login page. `replace` keeps the signed-in page out of history, so the
 * browser Back button does not return to it.
 */
export function useSignOut(beforeNavigate?: () => void) {
  const router = useRouter();
  return useCallback(() => {
    signOut();
    beforeNavigate?.();
    router.replace(LOGIN_PATH);
  }, [router, beforeNavigate]);
}
