import { useSyncExternalStore } from "react";

/* Chhota shared state: header ka menu button aur sidebar drawer ek doosre se isi se baat karte hain. */
let open = false;
const listeners = new Set<() => void>();

export function setMobileNav(value: boolean) {
  if (open === value) return;
  open = value;
  listeners.forEach((listener) => listener());
}

export const toggleMobileNav = () => setMobileNav(!open);

export function useMobileNavOpen() {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => open,
    () => false,
  );
}
