export function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-black/[0.055] ${className}`}
      aria-hidden="true"
    />
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <SkeletonBlock className="h-11 w-11 shrink-0 rounded-xl" />
          <SkeletonBlock className="h-4 flex-1" />
          <SkeletonBlock className="hidden h-4 w-24 sm:block" />
          <SkeletonBlock className="hidden h-4 w-20 md:block" />
          <SkeletonBlock className="h-7 w-16 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="ql-glass rounded-[22px] p-5">
            <SkeletonBlock className="h-9 w-9 rounded-2xl" />
            <SkeletonBlock className="mt-4 h-3 w-24" />
            <SkeletonBlock className="mt-2 h-7 w-28" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="ql-glass rounded-[22px] p-6 xl:col-span-2">
          <SkeletonBlock className="h-5 w-40" />
          <SkeletonBlock className="mt-6 h-56 w-full rounded-2xl" />
        </div>
        <div className="ql-glass rounded-[22px] p-6">
          <SkeletonBlock className="h-5 w-36" />
          <div className="mt-5 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonBlock key={i} className="h-12 w-full rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
