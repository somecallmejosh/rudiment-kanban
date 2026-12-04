import "server-only";
import { getUser } from "@netlify/identity";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export type SessionUser = { id: string; email: string | null };

const DEV_USER: SessionUser = { id: "dev-user", email: "dev@localhost" };

/**
 * Netlify Identity does not run under `netlify dev`, so local development can opt into a
 * fixed user. Both conditions are required, and production builds set NODE_ENV=production,
 * so this branch can never run on Netlify.
 */
function devBypassUser(): SessionUser | null {
  if (process.env.NODE_ENV === "development" && process.env.DEV_AUTH_BYPASS === "1") {
    return DEV_USER;
  }
  return null;
}

/** Current user or null. Reads cookies, so callers render dynamically. */
export async function getSessionUser(): Promise<SessionUser | null> {
  // Opt into per-request rendering explicitly: @netlify/identity swallows errors and returns
  // null, so without this a build-time prerender could bake in a "logged out" redirect.
  await connection();
  const bypass = devBypassUser();
  if (bypass) return bypass;
  const user = await getUser();
  return user ? { id: user.id, email: user.email ?? null } : null;
}

/** Current user, or redirect to /login. Use at the top of every protected page and action. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}
