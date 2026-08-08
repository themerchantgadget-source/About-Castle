import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'wouter';
import {
  Search,
  Sparkles,
  SlidersHorizontal,
  Activity,
  Zap,
  Calendar,
  Clock,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import { AuctionCard } from '../components/AuctionCard';
import { PersonalityCard } from '../components/PersonalityCard';
import { MarketplaceSkeleton } from '../components/Skeleton';
import { Auction, Personality } from '../types';
import { formatCurrency, logPerformance, triggerHaptic } from '../lib/utils';

interface RecommendedPersonality extends Personality {
  matchScore?: number;
  matchReason?: string;
  recommendedBadge?: string;
}

interface UpcomingEvent {
  id: number;
  personalityId: number;
  personalityName: string;
  avatarUrl?: string;
  title: string;
  type: string;
  date: string;
  spotsRemaining: number;
  totalSpots: number;
  price: number;
  urgencyBadge: string;
}

export const MarketplaceView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [personalities, setPersonalities] = useState<Personality[]>([]);
  const [recommendedPersonalities, setRecommendedPersonalities] = useState<RecommendedPersonality[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<UpcomingEvent[]>([]);
  const [historySnapshot, setHistorySnapshot] = useState<{ recentTopics?: string[]; viewedCount?: number }>({});
  const [loading, setLoading] = useState(true);
  const [fetchTimeMs, setFetchTimeMs] = useState<number | null>(null);

  useEffect(() => {
    async function loadData() {
      const startTime = performance.now();
      try {
        const [aRes, pRes, rRes] = await Promise.all([
          fetch('/api/auctions'),
          fetch('/api/personalities'),
          fetch('/api/recommendations'),
        ]);

        if (aRes.ok && pRes.ok) {
          const aData = await aRes.json();
          const pData = await pRes.json();
          setAuctions(aData);
          setPersonalities(pData);
        }

        if (rRes.ok) {
          const rData = await rRes.json();
          setRecommendedPersonalities(rData.recommendedPersonalities || []);
          setUpcomingEvents(rData.upcomingEvents || []);
          setHistorySnapshot(rData.historySnapshot || {});
        }

        const duration = logPerformance('Marketplace Data Fetch', startTime);
        setFetchTimeMs(duration);
      } catch (e) {
        console.error('Failed to fetch marketplace data', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredPersonalities = useMemo(() => {
    if (!query.trim()) return personalities;
    const q = query.toLowerCase();
    return personalities.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.handle.toLowerCase().includes(q) ||
        (p.bio || '').toLowerCase().includes(q) ||
        p.topics?.some((t) => t.toLowerCase().includes(q))
    );
  }, [query, personalities]);

  const handleTrackInterest = (personalityId: number) => {
    try {
      fetch('/api/user/track-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personalityId }),
      });
    } catch {}
  };

  if (loading) {
    return <MarketplaceSkeleton />;
  }

  return (
    <div className="animate-fade-in max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24 space-y-12">
      {/* Header Banner */}
      <div>
        <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase mb-3">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Direct Access Marketplace
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-[#F5F2EB] tracking-tight leading-tight mb-4">
          Direct Line. <span className="text-white/40 font-normal">To Anyone Worth Reaching.</span>
        </h1>
        <p className="text-sm sm:text-base text-white/60 max-w-2xl leading-relaxed mb-8">
          Skip algorithms and gatekeepers. Connect 1-on-1 with technical co-founders, VC partners, researchers, and mentors with escrow-backed time guarantees.
        </p>

        {/* Search Bar */}
        <div className="relative max-w-xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search creators, expertise, topics, or recordings..."
            className="w-full h-12 pl-11 pr-12 rounded-full bg-white/[0.04] border border-white/10 text-[#F5F2EB] placeholder:text-white/40 focus:outline-none focus:border-white/30 transition-all text-sm"
            data-testid="input-search-marketplace"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-white/50 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Recommendation Service Engine: Curated Personalities & Upcoming Events */}
      {!query && (
        <section className="space-y-6" data-testid="recommendation-service-section">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#F5F2EB] tracking-tight flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" /> Curated Recommendations For You
              </h2>
              <p className="text-xs text-white/50 mt-0.5">
                Suggested advisors and high-urgency events based on your browsing and subscription history
              </p>
            </div>
            {historySnapshot.recentTopics && historySnapshot.recentTopics.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <span className="text-[10px] font-mono uppercase text-white/40">Affinity:</span>
                {historySnapshot.recentTopics.map((topic, i) => (
                  <span
                    key={i}
                    className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-amber-300 border border-white/10"
                  >
                    #{topic}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Recommended Advisors Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recommendedPersonalities.map((rec) => (
              <div
                key={rec.id}
                onClick={() => handleTrackInterest(rec.id)}
                className="p-5 rounded-3xl bg-gradient-to-b from-white/[0.05] to-white/[0.02] border border-white/10 hover:border-amber-400/40 transition-all space-y-4 relative flex flex-col justify-between group"
                data-testid={`recommended-advisor-${rec.id}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> {rec.matchScore}% Match
                    </span>
                    <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Verified Tier
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <img
                      src={rec.avatarUrl}
                      alt={rec.name}
                      className="w-14 h-14 rounded-2xl object-cover border border-white/10 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-bold text-[#F5F2EB] truncate group-hover:text-amber-200 transition-colors">
                        {rec.name}
                      </h3>
                      <p className="text-xs text-white/50">@{rec.handle}</p>
                      <p className="text-[11px] text-amber-300/90 font-mono mt-0.5 line-clamp-1">
                        {rec.matchReason}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-white/70 line-clamp-2 mt-3 leading-relaxed">
                    {rec.bio}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-[#F5F2EB]">
                    {formatCurrency(rec.urgencyBasePrice)} <span className="text-[10px] text-white/40 font-normal">/ session</span>
                  </span>
                  <Link
                    href={`/personality/${rec.id}`}
                    onClick={() => triggerHaptic(15)}
                    className="text-xs font-mono font-bold bg-white text-black hover:bg-[#F5F2EB] px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1"
                  >
                    <span>View Profile</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Upcoming Curated Events Rail */}
          {upcomingEvents.length > 0 && (
            <div className="pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-white/70 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-400" /> Upcoming Direct Access Sessions & Masterclasses
                </h3>
                <span className="text-[11px] font-mono text-white/40">Limited Seat Availability</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {upcomingEvents.map((event) => (
                  <div
                    key={event.id}
                    className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:bg-white/[0.05] transition-all flex flex-col justify-between space-y-3"
                    data-testid={`event-card-${event.id}`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {event.urgencyBadge}
                        </span>
                        <span className="text-xs font-mono text-amber-300 font-bold">
                          {formatCurrency(event.price)}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-[#F5F2EB] leading-snug line-clamp-2">
                        {event.title}
                      </h4>
                      <p className="text-[11px] text-white/50">With {event.personalityName}</p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[11px] font-mono text-white/60">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-white/40" /> {event.date}
                      </span>
                      <Link
                        href={`/personality/${event.personalityId}`}
                        className="text-amber-300 hover:underline font-bold"
                      >
                        Reserve Spot →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Active Auctions Rail */}
      {auctions.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-[#F5F2EB] tracking-tight flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400 fill-amber-400" /> Featured Urgency Auctions
            </h2>
            <span className="text-xs font-mono text-white/40 uppercase tracking-wider">Live Bidding</span>
          </div>
          <div className="carousel-x flex gap-6 pb-4 -mx-2 px-2">
            {auctions.map((a) => (
              <AuctionCard key={a.id} auction={a} />
            ))}
          </div>
        </section>
      )}

      {/* Personalities Grid */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-[#F5F2EB] tracking-tight">
            Direct Access Directory
          </h2>
          <div className="flex items-center gap-2">
            {fetchTimeMs !== null && (
              <span
                className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20"
                title="Data fetch duration"
              >
                <Activity className="w-3 h-3 text-emerald-400" />
                {fetchTimeMs}ms
              </span>
            )}
            <span className="text-xs font-mono text-white/50 bg-white/5 px-3 py-1 rounded-full border border-white/10">
              {filteredPersonalities.length} Active Advisors
            </span>
          </div>
        </div>

        {filteredPersonalities.length === 0 ? (
          <div className="text-center py-16 bg-white/[0.02] rounded-3xl border border-white/5 space-y-2">
            <p className="text-base text-white/80 font-medium">No direct access partners found</p>
            <p className="text-xs text-white/40">Try searching for different keywords or clear your query.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {filteredPersonalities.map((p) => (
              <PersonalityCard key={p.id} personality={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};


