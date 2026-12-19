export function LoadingSkeleton({ variant = 'card', count = 4 }) {
  if (variant === 'table') {
    return (
      <div className="valence-card overflow-hidden">
        <div className="divide-y divide-[#C8103E]/12">
          {Array.from({ length: count }).map((_, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 animate-pulse rounded-full bg-[#570019]/40" />
                <div className="space-y-2">
                  <div className="h-3.5 w-24 animate-pulse rounded bg-[#570019]/40" />
                  <div className="h-2.5 w-12 animate-pulse rounded bg-[#570019]/25" />
                </div>
              </div>
              <div className="h-3.5 w-20 animate-pulse rounded bg-[#570019]/35" />
              <div className="hidden h-5 w-16 animate-pulse rounded-full bg-[#570019]/30 sm:block" />
              <div className="hidden h-3.5 w-24 animate-pulse rounded bg-[#570019]/30 md:block" />
              <div className="hidden h-8 w-24 animate-pulse rounded bg-[#570019]/25 lg:block" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'chart') {
    return (
      <div className="valence-card flex h-[340px] flex-col justify-between p-6">
        <div className="flex items-center justify-between">
          <div className="h-6 w-40 animate-pulse rounded bg-[#570019]/40" />
          <div className="h-6 w-28 animate-pulse rounded bg-[#570019]/30" />
        </div>
        <div className="my-6 flex flex-1 items-end gap-2">
          {[45, 62, 54, 78, 65, 82, 74, 90, 68, 84, 76, 88].map((height, i) => (
            <div
              key={i}
              style={{ height: `${height}%` }}
              className="flex-1 animate-pulse rounded-t bg-[#570019]/30"
            />
          ))}
        </div>
        <div className="h-3 w-48 animate-pulse rounded bg-[#570019]/25" />
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="valence-card space-y-4 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 animate-pulse rounded-full bg-[#570019]/45" />
              <div className="space-y-2">
                <div className="h-3.5 w-20 animate-pulse rounded bg-[#570019]/40" />
                <div className="h-2.5 w-10 animate-pulse rounded bg-[#570019]/25" />
              </div>
            </div>
            <div className="h-5 w-14 animate-pulse rounded-full bg-[#570019]/35" />
          </div>
          <div className="h-6 w-28 animate-pulse rounded bg-[#570019]/40" />
          <div className="h-12 w-full animate-pulse rounded-lg bg-[#570019]/20" />
        </div>
      ))}
    </div>
  );
}

export default LoadingSkeleton;
