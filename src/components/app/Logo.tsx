/** Kanban wordmark (#7 in docs/custom-ui.md): three bars plus the name. Pure markup, no Rudiment equivalent. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="24" height="25" viewBox="0 0 24 25" aria-hidden="true">
      <rect width="6" height="25" rx="2" fill="#635FC7" />
      <rect x="9" width="6" height="25" rx="2" fill="#635FC7" opacity=".75" />
      <rect x="18" width="6" height="25" rx="2" fill="#635FC7" opacity=".5" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-4">
      <LogoMark />
      <span className="text-[32px] leading-none font-bold tracking-[-0.03em] text-fg">kanban</span>
    </span>
  );
}
