"use client";

import { useEffect, useSyncExternalStore } from "react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";

/**
 * App-wide toast: call `showToast()` from any Owner screen; `<ToastViewport />` (rendered once in
 * the Owner layout) shows the latest message for a few seconds. Kept outside React state so a
 * toast survives route changes, e.g. after an action that navigates.
 */

export type ToastTone = "success" | "info" | "error";
interface ToastMessage {
  id: number;
  tone: ToastTone;
  message: string;
}

let current: ToastMessage | null = null;
let counter = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

export function showToast(message: string, tone: ToastTone = "success") {
  counter += 1;
  current = { id: counter, tone, message };
  emit();
}

function dismiss(id: number) {
  if (current?.id !== id) return;
  current = null;
  emit();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const icons = { success: CheckCircle2, info: Info, error: AlertTriangle } as const;
const iconTone = { success: "text-emerald-400", info: "text-violet-300", error: "text-red-300" } as const;

export function ToastViewport() {
  const toast = useSyncExternalStore(subscribe, () => current, () => null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => dismiss(toast.id), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;
  const Icon = icons[toast.tone];
  return (
    <div
      role={toast.tone === "error" ? "alert" : "status"}
      className="fixed right-4 bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-foreground px-4 py-3 text-xs text-white shadow-lg sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md"
    >
      <Icon className={`size-4 shrink-0 ${iconTone[toast.tone]}`} aria-hidden />
      {toast.message}
    </div>
  );
}
