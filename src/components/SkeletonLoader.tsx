import React from "react";

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse bg-white border border-luxury-border/60 p-4 rounded flex flex-col space-y-3">
      <div className="bg-luxury-surface h-72 w-full rounded"></div>
      <div className="h-4 bg-luxury-surface rounded w-3/4"></div>
      <div className="h-4 bg-luxury-surface rounded w-1/2"></div>
      <div className="h-8 bg-luxury-surface rounded w-full mt-2"></div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function ProductDetailsSkeleton() {
  return (
    <div className="animate-pulse grid grid-cols-1 md:grid-cols-2 gap-12 py-8">
      {/* Gallery skeleton */}
      <div className="space-y-4">
        <div className="bg-luxury-surface h-[500px] w-full rounded"></div>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-luxury-surface h-24 rounded"></div>
          <div className="bg-luxury-surface h-24 rounded"></div>
          <div className="bg-luxury-surface h-24 rounded"></div>
        </div>
      </div>
      {/* Details skeleton */}
      <div className="space-y-6">
        <div className="h-10 bg-luxury-surface rounded w-3/4"></div>
        <div className="h-4 bg-luxury-surface rounded w-1/4"></div>
        <div className="h-6 bg-luxury-surface rounded w-1/3"></div>
        <div className="space-y-2">
          <div className="h-4 bg-luxury-surface rounded w-full"></div>
          <div className="h-4 bg-luxury-surface rounded w-full"></div>
          <div className="h-4 bg-luxury-surface rounded w-2/3"></div>
        </div>
        <div className="h-12 bg-luxury-surface rounded w-full mt-6"></div>
      </div>
    </div>
  );
}