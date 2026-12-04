"use client";

import { useRouter } from "next/navigation";
import { RudiRouterProvider, RudiToastRegion, registerRudiIcons } from "rudiment-ui";
import icons from "@/rudiment-icons.json";
import { AuthCallbackHandler } from "./AuthCallbackHandler";
import { SessionKeeper } from "./SessionKeeper";

// Bundled icon data so icons render in server HTML instead of being fetched at runtime.
registerRudiIcons(icons);

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return (
    <RudiRouterProvider navigate={router.push}>
      <AuthCallbackHandler />
      <SessionKeeper />
      {children}
      <RudiToastRegion placement="bottom-center" />
    </RudiRouterProvider>
  );
}
