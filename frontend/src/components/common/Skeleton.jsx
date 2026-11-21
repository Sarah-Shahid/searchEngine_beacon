import React from 'react'

export function Skeleton({ className = '', rounded = 'rounded-md', ...props }) {
  return (
    <div
      className={`animate-pulse bg-slate-200/80 ${rounded} ${className}`}
      {...props}
    />
  )
}

export function SearchResultSkeleton() {
  return (
    <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3.5">
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-24 ml-auto" />
      </div>
      <Skeleton className="h-6 w-3/4 rounded-md" />
      <div className="space-y-1.5">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="flex items-center justify-between pt-2">
        <Skeleton className="h-3 w-48" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  )
}

export function StatsCardSkeleton() {
  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-2">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-32" />
      <Skeleton className="h-3 w-40" />
    </div>
  )
}

export function LoadingSpinner({ size = 'md', text = 'Loading...' }) {
  const sizeMap = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-8 h-8 border-3',
  }[size] || 'w-6 h-6 border-2'

  return (
    <div className="flex flex-col items-center justify-center p-8 gap-3 text-slate-500">
      <div
        className={`${sizeMap} border-indigo-600 border-t-transparent rounded-full animate-spin`}
      />
      {text && <p className="text-xs font-medium text-slate-600">{text}</p>}
    </div>
  )
}

export default Skeleton
