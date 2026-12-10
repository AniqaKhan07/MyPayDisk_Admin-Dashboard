"use client";

import { removeStored, storageKeys, usePersistentState, writeStored } from "@/lib/owner-storage";

/** Client-only demo session until the auth backend exists. Not a security boundary. */
export interface OwnerSession {
  email: string;
  signedInAt: string;
}

function isSession(value: unknown): value is OwnerSession {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as OwnerSession).email === "string" &&
    typeof (value as OwnerSession).signedInAt === "string"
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

export function signIn(email: string) {
  writeStored<OwnerSession>(storageKeys.session, { email, signedInAt: new Date().toISOString() });
}

export function signOut() {
  removeStored(storageKeys.session);
}
