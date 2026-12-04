"use client";

import { AuthError, hydrateSession, login, refreshSession, signup } from "@netlify/identity";
import { useEffect, useState, useTransition } from "react";
import { RudiAlert, RudiButton, RudiForm, RudiInput, RudiLink } from "rudiment-ui";
import { Logo } from "@/components/app/Logo";

type Mode = "login" | "signup";

const RETRY_KEY = "kb-silent-refresh";

function message(err: unknown): string {
  if (err instanceof AuthError) {
    if (err.status === 401 || err.status === 400) return "That email and password don't match an account.";
    if (err.status === 422) return err.message || "Please check your details.";
    return err.message;
  }
  return "Something went wrong. Please try again.";
}

export function AuthForm({ mode }: { mode: Mode }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [pending, startTransition] = useTransition();

  // A returning user whose access token expired still has a refresh token: renew it once
  // and go straight back to the app. The sessionStorage guard prevents a redirect loop.
  useEffect(() => {
    if (mode !== "login") return;
    const last = Number(sessionStorage.getItem(RETRY_KEY) ?? 0);
    if (Date.now() - last < 60_000) return;
    sessionStorage.setItem(RETRY_KEY, String(Date.now()));
    hydrateSession()
      .then((user) => (user ? refreshSession() : null))
      .then((token) => {
        if (token) window.location.replace("/");
      })
      .catch(() => {});
  }, [mode]);

  const submit = () => {
    setError(null);
    if (!email.trim() || password.length < (mode === "signup" ? 8 : 1)) {
      setShowErrors(true);
      return;
    }
    startTransition(async () => {
      try {
        if (mode === "login") {
          await login(email.trim(), password);
        } else {
          const user = await signup(email.trim(), password);
          if (!user.confirmedAt) {
            setNotice("Check your inbox for a confirmation link, then log in.");
            return;
          }
        }
        sessionStorage.removeItem(RETRY_KEY);
        // Full navigation so the server receives the new nf_jwt cookie (per @netlify/identity docs).
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = "/";
      } catch (err) {
        setError(message(err));
      }
    });
  };

  const isLogin = mode === "login";
  return (
    <main className="grid min-h-dvh place-items-center bg-surface-base p-4">
      <div className="w-full max-w-[480px] rounded-md bg-surface p-8 shadow-[0_4px_6px_rgb(54_78_126/0.1)]">
        <div className="mb-8">
          <Logo />
        </div>
        <h1 className="mb-6 text-lg font-bold">{isLogin ? "Log in to your boards" : "Create your account"}</h1>
        {error ? (
          <RudiAlert variant="error" className="mb-6">
            {error}
          </RudiAlert>
        ) : null}
        {notice ? (
          <RudiAlert variant="success" className="mb-6">
            {notice}
          </RudiAlert>
        ) : null}
        <RudiForm onSubmit={submit} className="flex flex-col gap-6">
          <RudiInput
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={setEmail}
            placeholder="you@example.com"
            errorMessage={showErrors && !email.trim() ? "Can't be empty" : undefined}
            autoFocus
          />
          <RudiInput
            label="Password"
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            value={password}
            onChange={setPassword}
            description={isLogin ? undefined : "At least 8 characters"}
            errorMessage={
              showErrors && password.length < (isLogin ? 1 : 8)
                ? isLogin
                  ? "Can't be empty"
                  : "Use at least 8 characters"
                : undefined
            }
          />
          <RudiButton type="submit" size="lg" isLoading={pending}>
            {isLogin ? "Log In" : "Sign Up"}
          </RudiButton>
        </RudiForm>
        <p className="mt-6 text-center text-[13px] text-subtle">
          {isLogin ? "New here? " : "Already have an account? "}
          <RudiLink href={isLogin ? "/signup" : "/login"}>{isLogin ? "Create an account" : "Log in"}</RudiLink>
        </p>
      </div>
    </main>
  );
}
