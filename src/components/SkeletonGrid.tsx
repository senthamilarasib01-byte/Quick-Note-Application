interface SkeletonGridProps {
  showStats?: boolean;
}

export function SkeletonGrid({ showStats = false }: SkeletonGridProps) {
  return (
    <div aria-busy="true" aria-label="Loading notes" className="space-y-6">
      {showStats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-[#7656E8]/10 dark:border-[#B9A5FF]/12 bg-white/80 dark:bg-[#19162B]/80 p-5"
            >
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-24 rounded bg-[#7656E8]/10 dark:bg-[#B9A5FF]/12" />
                <div className="h-9 w-9 rounded-xl bg-[#7656E8]/10 dark:bg-[#B9A5FF]/12" />
              </div>
              <div className="mt-4 h-7 w-12 rounded bg-[#7656E8]/12 dark:bg-[#B9A5FF]/14" />
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="flex h-48 animate-pulse flex-col justify-between rounded-2xl border border-[#7656E8]/10 dark:border-[#B9A5FF]/12 bg-white/80 dark:bg-[#19162B]/80 p-5"
          >
            <div className="space-y-3">
              <div className="h-5 w-3/4 rounded bg-[#7656E8]/12 dark:bg-[#B9A5FF]/15" />
              <div className="space-y-2">
                <div className="h-3.5 w-full rounded bg-[#7656E8]/8 dark:bg-[#B9A5FF]/10" />
                <div className="h-3.5 w-5/6 rounded bg-[#7656E8]/8 dark:bg-[#B9A5FF]/10" />
                <div className="h-3.5 w-2/3 rounded bg-[#7656E8]/8 dark:bg-[#B9A5FF]/10" />
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-black/5 dark:border-white/8">
              <div className="h-3 w-32 rounded bg-[#7656E8]/10 dark:bg-[#B9A5FF]/12" />
              <div className="flex gap-1.5">
                <div className="h-7 w-7 rounded-lg bg-[#7656E8]/10 dark:bg-[#B9A5FF]/12" />
                <div className="h-7 w-7 rounded-lg bg-[#7656E8]/10 dark:bg-[#B9A5FF]/12" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
