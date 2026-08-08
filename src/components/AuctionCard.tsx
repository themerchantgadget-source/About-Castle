import React from 'react';
import { formatCurrency, triggerHaptic } from '../lib/utils';
import { Auction } from '../types';
import { Clock } from 'lucide-react';
import { Link } from 'wouter';

interface AuctionCardProps {
  auction: Auction;
}

export const AuctionCard: React.FC<AuctionCardProps> = ({ auction }) => {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const getTimeRemaining = (endsAt: number) => {
    const diff = endsAt - Date.now();
    if (diff <= 0) return 'Ended';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h`;
    }
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  const heroImage =
    auction.personalityAvatarUrl ||
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80';

  return (
    <div
      className="today-card flex-shrink-0 w-80 snap-start flex flex-col group cursor-pointer"
      data-testid={`card-auction-${auction.id}`}
    >
      {/* Top Media Zone */}
      <div
        className="today-card-media aspect-[1/0.85] relative flex flex-col justify-end"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="today-card-overlay" />
        <div className="relative z-10 space-y-1">
          <p className="today-card-eyebrow flex items-center gap-1.5 text-amber-300">
            <Clock className="w-3.5 h-3.5 text-amber-300" /> Live Auction • {getTimeRemaining(auction.endsAt)}
          </p>
          <h3 className="today-card-headline line-clamp-1">
            {formatCurrency(auction.currentBid || auction.minBid)}
          </h3>
          <p className="today-card-subcopy line-clamp-2">
            {auction.topic || `Exclusive 1-on-1 session with ${auction.personalityName || 'Creator'}`}
          </p>
        </div>
      </div>

      {/* Bottom App/Profile Row */}
      <div className="today-app-row mt-auto">
        <div className="today-app-icon rounded-full overflow-hidden bg-white/10 flex items-center justify-center font-bold text-base text-white border border-white/20">
          {auction.personalityAvatarUrl ? (
            <img
              src={auction.personalityAvatarUrl}
              alt={auction.personalityName}
              className="h-full w-full object-cover"
            />
          ) : (
            getInitials(auction.personalityName || 'A')
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-medium text-white/40 truncate">
            @{auction.personalityHandle || 'creator'}
          </p>
          <p className="text-[15px] font-bold text-white truncate leading-tight">
            {auction.personalityName || 'Featured Creator'}
          </p>
          <p className="text-[12.5px] text-amber-400 font-mono truncate mt-0.5">
            Current Bid: {formatCurrency(auction.currentBid || auction.minBid)}
          </p>
        </div>

        <Link
          href={`/auction/${auction.id}`}
          onClick={() => triggerHaptic(15)}
          className="today-pill-btn-white"
          data-testid={`button-bid-now-${auction.id}`}
        >
          Bid
        </Link>
      </div>
    </div>
  );
};

