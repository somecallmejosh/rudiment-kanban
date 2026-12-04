/** Static shell shown while the user's boards stream in (Cache Components prerenders this). */
export function AppSkeleton() {
  return (
    <div className="flex h-dvh" aria-busy="true" aria-label="Loading boards">
      <div className="hidden tablet:block w-[261px] desktop:w-[300px] shrink-0 border-r border-line bg-surface" />
      <div className="flex flex-1 flex-col">
        <div className="h-16 tablet:h-[81px] desktop:h-[97px] border-b border-line bg-surface" />
        <div className="flex gap-6 p-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex w-[280px] flex-col gap-5">
              <div className="h-4 w-24 rounded bg-line" />
              {[0, 1, 2].map((j) => (
                <div key={j} className="h-[88px] rounded-lg bg-surface opacity-70" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
