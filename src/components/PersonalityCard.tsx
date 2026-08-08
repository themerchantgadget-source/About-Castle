import React from 'react';
import { formatCurrency, triggerHaptic } from '../lib/utils';
import { Personality } from '../types';
import { Link, useLocation } from 'wouter';
import { Zap, Eye } from 'lucide-react';

interface PersonalityCardProps {
  personality: Personality;
  className?: string;
}

export const PersonalityCard: React.FC<PersonalityCardProps> = ({ personality, className = '' }) => {
  const [, setLocation] = useLocation();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const heroImage =
    personality.avatarUrl ||
    'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80';

  const handleCardClick = (e: React.MouseEvent) => {
    // Navigate to profile unless clicked on an interactive element
    const target = e.target as HTMLElement;
    if (target.closest('a') || target.closest('button')) return;
    triggerHaptic(15);
    setLocation(`/personality/${personality.id}`);
  };

  return (
    <div
      onClick={handleCardClick}
      className={`today-card animate-fade-in group cursor-pointer transition-all duration-300 ease-out hover:-translate-y-2 hover:scale-[1.015] hover:shadow-[0_20px_50px_rgba(0,0,0,0.65)] hover:border-white/30 flex flex-col relative ${className}`}
      data-testid={`card-personality-${personality.id}`}
    >
      {/* Quick View Queue Overlay Button (Desktop Hover) */}
      <div className="absolute top-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-1 group-hover:translate-y-0">
        <Link
          href={`/queue/${personality.id}`}
          onClick={(e) => {
            e.stopPropagation();
            triggerHaptic(15);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-[#F5F2EB] text-[#131110] shadow-xl hover:bg-white hover:scale-105 active:scale-95 transition-all border border-white/20"
          data-testid={`button-quick-view-${personality.id}`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          Quick View
        </Link>
      </div>

      {/* Top Media Zone */}
      <div
        className="today-card-media aspect-[1/1.1] min-h-[42vh] relative flex flex-col justify-end overflow-hidden"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="today-card-overlay transition-opacity duration-300 group-hover:opacity-80" />
        <div className="relative z-10 space-y-1">
          <p className="today-card-eyebrow">
            {personality.topics && personality.topics[0] ? personality.topics[0] : 'DIRECT ACCESS'}
          </p>
          <h3 className="today-card-headline line-clamp-1">{personality.name}</h3>
          {personality.bio && (
            <p className="today-card-subcopy line-clamp-2">{personality.bio}</p>
          )}
        </div>
      </div>

      {/* Bottom App/Profile Row */}
      <div className="today-app-row mt-auto">
        <div className="today-app-icon rounded-full overflow-hidden bg-white/10 flex items-center justify-center font-bold text-lg text-white border border-white/20 group-hover:border-white/40 transition-colors">
          {personality.avatarUrl ? (
            <img
              src={personality.avatarUrl}
              alt={personality.name}
              className="h-full w-full object-cover"
            />
          ) : (
            getInitials(personality.name)
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-medium text-white/40 truncate">@{personality.handle}</p>
          <p className="text-[15px] font-bold text-white truncate leading-tight group-hover:text-blue-300 transition-colors">
            {personality.name}
          </p>
          <p className="text-[12.5px] text-white/50 truncate mt-0.5 font-mono">
            {personality.queueCount} in queue • Skip {formatCurrency(personality.urgencyBasePrice)}
          </p>
        </div>

        <Link
          href={`/personality/${personality.id}`}
          onClick={(e) => {
            e.stopPropagation();
            triggerHaptic(15);
          }}
          className="today-pill-btn-white"
          data-testid={`button-view-profile-${personality.id}`}
        >
          Get
        </Link>
      </div>
    </div>
  );
};


