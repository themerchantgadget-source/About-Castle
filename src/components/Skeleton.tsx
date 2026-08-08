import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => {
  return <div className={`shimmer ${className}`} />;
};

export const PersonalityCardSkeleton: React.FC = () => {
  return (
    <div className="today-card flex flex-col overflow-hidden" data-testid="skeleton-personality-card">
      {/* Top Media Zone */}
      <div className="aspect-[1/1.1] min-h-[42vh] relative flex flex-col justify-end p-5 bg-white/[0.02]">
        <div className="space-y-2 relative z-10">
          <Skeleton className="h-3.5 w-28 rounded-full" />
          <Skeleton className="h-6 w-3/4 rounded-md" />
          <Skeleton className="h-4 w-full rounded-md" />
          <Skeleton className="h-4 w-2/3 rounded-md" />
        </div>
      </div>

      {/* Bottom App/Profile Row */}
      <div className="today-app-row mt-auto">
        <Skeleton className="today-app-icon rounded-full" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-3 w-20 rounded" />
          <Skeleton className="h-4 w-32 rounded" />
          <Skeleton className="h-3 w-40 rounded" />
        </div>
        <Skeleton className="h-8 w-16 rounded-[14px] shrink-0" />
      </div>
    </div>
  );
};

export const AuctionCardSkeleton: React.FC = () => {
  return (
    <div className="today-card flex-shrink-0 w-80 snap-start flex flex-col overflow-hidden" data-testid="skeleton-auction-card">
      <div className="aspect-[1/0.85] relative flex flex-col justify-end p-5 bg-white/[0.02]">
        <div className="space-y-2 relative z-10">
          <Skeleton className="h-3.5 w-24 rounded-full" />
          <Skeleton className="h-6 w-28 rounded-md" />
          <Skeleton className="h-4 w-full rounded-md" />
        </div>
      </div>
      <div className="today-app-row mt-auto">
        <Skeleton className="today-app-icon rounded-full" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-3 w-16 rounded" />
          <Skeleton className="h-4 w-28 rounded" />
          <Skeleton className="h-3 w-32 rounded" />
        </div>
        <Skeleton className="h-8 w-14 rounded-[14px] shrink-0" />
      </div>
    </div>
  );
};

export const RecommendedCardSkeleton: React.FC = () => {
  return (
    <div className="p-5 rounded-3xl bg-white/[0.03] border border-white/10 space-y-4" data-testid="skeleton-recommended-card">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-28 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
      <div className="flex items-center gap-4">
        <Skeleton className="w-16 h-16 rounded-2xl shrink-0" />
        <div className="space-y-2 flex-1 min-w-0">
          <Skeleton className="h-5 w-36 rounded-md" />
          <Skeleton className="h-3.5 w-24 rounded" />
          <Skeleton className="h-3 w-4/5 rounded" />
        </div>
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-white/5">
        <Skeleton className="h-4 w-28 rounded" />
        <Skeleton className="h-8 w-24 rounded-full" />
      </div>
    </div>
  );
};

export const MarketplaceSkeleton: React.FC = () => {
  return (
    <div className="animate-fade-in max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24 space-y-12" data-testid="skeleton-marketplace-view">
      {/* Header Banner Skeleton */}
      <div className="space-y-4">
        <Skeleton className="h-4 w-44 rounded-full" />
        <Skeleton className="h-12 w-full max-w-2xl rounded-2xl" />
        <Skeleton className="h-5 w-full max-w-lg rounded-md" />
        <div className="pt-2">
          <Skeleton className="h-12 max-w-xl w-full rounded-full" />
        </div>
      </div>

      {/* Recommendations Carousel Skeleton */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-60 rounded-md" />
          <Skeleton className="h-4 w-28 rounded-full" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <RecommendedCardSkeleton key={n} />
          ))}
        </div>
      </section>

      {/* Featured Auctions Skeleton Rail */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-52 rounded-md" />
          <Skeleton className="h-4 w-24 rounded-full" />
        </div>
        <div className="flex gap-6 overflow-hidden pb-2">
          {[1, 2, 3].map((n) => (
            <AuctionCardSkeleton key={n} />
          ))}
        </div>
      </section>

      {/* Personalities Directory Grid Skeleton */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-56 rounded-md" />
          <Skeleton className="h-6 w-32 rounded-full" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <PersonalityCardSkeleton key={n} />
          ))}
        </div>
      </section>
    </div>
  );
};

export const PersonalityViewSkeleton: React.FC = () => {
  return (
    <div className="animate-fade-in min-h-screen bg-[#131110] text-[#F5F2EB] pb-24" data-testid="skeleton-personality-view">
      {/* Top Breadcrumb Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-44 rounded-full" />
          <Skeleton className="h-6 w-40 rounded-full" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Profile Hero Skeleton Card */}
        <div className="relative rounded-[32px] overflow-hidden border border-white/10 bg-white/[0.04] p-6 sm:p-10 space-y-8">
          <div className="flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center w-full">
              <Skeleton className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl shrink-0" />
              <div className="space-y-3 flex-1 min-w-0">
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-24 rounded-md" />
                  <Skeleton className="h-5 w-36 rounded-md" />
                </div>
                <Skeleton className="h-9 w-64 rounded-xl" />
                <Skeleton className="h-4 w-full max-w-xl rounded" />
                <Skeleton className="h-4 w-3/4 max-w-lg rounded" />
                <div className="flex gap-2 pt-1">
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-5 w-24 rounded-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3 w-full md:w-64 shrink-0">
              <Skeleton className="h-12 w-full rounded-full" />
              <Skeleton className="h-12 w-full rounded-full" />
            </div>
          </div>

          {/* Quick Metrics Bar Skeleton */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/10">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-1.5">
                <Skeleton className="h-3 w-20 rounded" />
                <Skeleton className="h-6 w-28 rounded-md" />
              </div>
            ))}
          </div>
        </div>

        {/* Main Grid: 2 Cols Main + 1 Col Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-8">
            <div className="today-card p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="space-y-1.5">
                  <Skeleton className="h-6 w-48 rounded" />
                  <Skeleton className="h-3 w-36 rounded" />
                </div>
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <Skeleton className="h-24 rounded-2xl" />
                <Skeleton className="h-24 rounded-2xl" />
                <Skeleton className="h-24 rounded-2xl" />
              </div>
              <div className="flex gap-3 pt-2">
                <Skeleton className="h-12 flex-1 rounded-full" />
                <Skeleton className="h-12 flex-1 rounded-full" />
              </div>
            </div>

            <div className="today-card p-6 sm:p-8 space-y-6">
              <Skeleton className="h-6 w-56 rounded border-b border-white/10 pb-4" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <Skeleton className="h-28 rounded-2xl" />
                <Skeleton className="h-28 rounded-2xl" />
                <Skeleton className="h-28 rounded-2xl" />
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <div className="today-card p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <Skeleton className="h-5 w-32 rounded" />
                <Skeleton className="h-4 w-16 rounded" />
              </div>
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-24 rounded-2xl" />
            </div>
            <Skeleton className="h-36 rounded-[28px]" />
          </div>
        </div>
      </div>
    </div>
  );
};
