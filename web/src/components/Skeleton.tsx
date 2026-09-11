export function CardSkeleton() {
  return (
    <div className="card animate-pulse overflow-hidden">
      <div className="h-36 w-full bg-black/10 dark:bg-white/10" />
      <div className="space-y-2 p-4">
        <div className="h-4 w-3/4 rounded bg-black/10 dark:bg-white/10" />
        <div className="h-3 w-1/2 rounded bg-black/10 dark:bg-white/10" />
      </div>
    </div>
  );
}

export function CardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
