"use client";

import { RudiIcon, RudiSwitch } from "rudiment-ui";
import { useDarkMode } from "@/lib/preferences";

export function ThemeToggle() {
  const [isDark, setDark] = useDarkMode();
  return (
    <div className="mx-3 tablet:mx-6 flex h-12 items-center justify-center gap-6 rounded-md bg-surface-base text-subtle">
      <RudiIcon icon="lucide:sun" size={18} />
      <RudiSwitch aria-label="Dark mode" isSelected={isDark} onChange={setDark} />
      <RudiIcon icon="lucide:moon" size={16} />
    </div>
  );
}
