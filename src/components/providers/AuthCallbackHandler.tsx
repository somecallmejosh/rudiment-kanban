"use client";

import { handleAuthCallback } from "@netlify/identity";
import { useEffect } from "react";

const CALLBACK_HASH =
  /^#(confirmation_token|recovery_token|invite_token|email_change_token|access_token)=/;

/**
 * Processes Identity links (email confirmation, OAuth, recovery) wherever they land.
 * Mounted in the root layout, as the @netlify/identity README requires.
 */
export function AuthCallbackHandler() {
  useEffect(() => {
    if (!CALLBACK_HASH.test(window.location.hash)) return;
    handleAuthCallback()
      .then((result) => {
        // Full navigation so the server sees the freshly set nf_jwt cookie.
        if (result?.user) window.location.replace("/");
      })
      .catch(() => window.location.replace("/login?error=callback"));
  }, []);
  return null;
}
