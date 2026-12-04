"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny localStorage-backed preference store read with useSyncExternalStore, so components
 * render the stored value without a setState-in-effect pass. Server snapshot is the default.
 */
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  window.addEventListener("storage", l);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", l);
  };
};

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function usePreference<T extends string>(key: string, fallback: T): [T, (v: T) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => (read(key) as T | null) ?? fallback,
    () => fallback,
  );
  const set = (v: T) => {
    try {
      localStorage.setItem(key, v);
    } catch {}
    emit();
  };
  return [value, set];
}

/** Theme: the pre-paint script in the root layout owns the initial value via data-theme. */
const themeSubscribe = (l: () => void) => {
  const obs = new MutationObserver(l);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => obs.disconnect();
};

export function useDarkMode(): [boolean, (dark: boolean) => void] {
  const isDark = useSyncExternalStore(
    themeSubscribe,
    () => document.documentElement.getAttribute("data-theme") === "dark",
    () => false,
  );
  const set = (dark: boolean) => {
    if (dark) document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
    try {
      localStorage.setItem("kb-theme", dark ? "dark" : "light");
    } catch {}
  };
  return [isDark, set];
}
