interface SkeletonProps {
  className?: string
  count?: number
}

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-gray-200 border-3 border-gray-300 ${className}`}
    />
  )
}

export function BookCardSkeleton() {
  return (
    <div className="border-3 border-black p-4" style={{ boxShadow: '6px 6px 0px #000' }}>
      <Skeleton className="w-full h-40 mb-3" />
      <Skeleton className="h-5 w-3/4 mb-2" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  )
}

export function FeedItemSkeleton() {
  return (
    <div className="border-3 border-black p-4" style={{ boxShadow: '6px 6px 0px #000' }}>
      <div className="flex gap-3 mb-3">
        <Skeleton className="w-10 h-10 rounded-none" />
        <div className="flex-1">
          <Skeleton className="h-4 w-1/3 mb-2" />
          <Skeleton className="h-3 w-1/4" />
        </div>
      </div>
      <Skeleton className="h-16 w-full" />
    </div>
  )
}
