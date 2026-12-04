"use client";

import { hydrateSession, refreshSession } from "@netlify/identity";
import { useEffect } from "react";

const REFRESH_EVERY_MS = 10 * 60 * 1000;

/**
 * Identity access tokens last about an hour and the server can't reliably refresh cookies
 * from Next.js, so the browser keeps nf_jwt fresh while the app is open.
 */
export function SessionKeeper() {
  useEffect(() => {
    let cancelled = false;
    hydrateSession()
      .then((user) => {
        if (!user || cancelled) return;
        void refreshSession();
      })
      .catch(() => {});
    const timer = window.setInterval(() => void refreshSession().catch(() => {}), REFRESH_EVERY_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);
  return null;
}
