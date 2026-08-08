import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation } from 'wouter';
import {
  Search,
  X,
  Sparkles,
  Users,
  Video,
  MessageSquare,
  ArrowRight,
  TrendingUp,
  Clock,
  Zap,
  Tag,
} from 'lucide-react';
import { Personality, Recording, Topic, Auction } from '../types';
import { formatCurrency, formatDuration, triggerHaptic } from '../lib/utils';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

type SearchCategory = 'all' | 'advisors' | 'recordings' | 'topics' | 'auctions';

interface SearchResultItem {
  type: 'advisor' | 'recording' | 'topic' | 'auction';
  id: string;
  title: string;
  subtitle: string;
  description?: string;
  url: string;
  badge?: string;
  price?: string;
  image?: string;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ isOpen, onClose }) => {
  const [, setLocation] = useLocation();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<SearchCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [personalities, setPersonalities] = useState<Personality[]>([]);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  // Load all search index data
  useEffect(() => {
    if (!isOpen) return;

    async function loadIndex() {
      setLoading(true);
      try {
        const [pRes, rRes, tRes, aRes] = await Promise.all([
          fetch('/api/personalities'),
          fetch('/api/recordings'),
          fetch('/api/topics'),
          fetch('/api/auctions'),
        ]);

        if (pRes.ok) setPersonalities(await pRes.json());
        if (rRes.ok) setRecordings(await rRes.json());
        if (tRes.ok) setTopics(await tRes.json());
        if (aRes.ok) setAuctions(await aRes.json());
      } catch (err) {
        console.error('Failed to load search data', err);
      } finally {
        setLoading(false);
      }
    }

    loadIndex();
  }, [isOpen]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    } else {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Filter items based on query and category
  const filteredResults = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();

    // Personalities
    const matchedPersonalities: SearchResultItem[] = (personalities || []).filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.handle.toLowerCase().includes(q) ||
        (p.bio || '').toLowerCase().includes(q) ||
        p.topics?.some((t) => t.toLowerCase().includes(q))
      );
    }).map((p) => ({
      type: 'advisor' as const,
      id: `advisor-${p.id}`,
      title: p.name,
      subtitle: `@${p.handle} · ${p.topics?.slice(0, 2).join(', ') || 'Direct Access'}`,
      description: p.bio,
      url: `/personality/${p.id}`,
      badge: `${p.queueCount} waiting`,
      price: formatCurrency(p.urgencyBasePrice),
      image: p.avatarUrl,
    }));

    // Recordings
    const matchedRecordings: SearchResultItem[] = (recordings || []).filter((r) => {
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q) ||
        (r.personalityName || '').toLowerCase().includes(q) ||
        (r.category || '').toLowerCase().includes(q)
      );
    }).map((r) => ({
      type: 'recording' as const,
      id: `recording-${r.id}`,
      title: r.title,
      subtitle: `By ${r.personalityName} · ${r.category.toUpperCase()}`,
      description: r.description,
      url: `/recordings`,
      badge: `${formatDuration(r.duration)}`,
      price: formatCurrency(r.price),
    }));

    // Topics
    const matchedTopics: SearchResultItem[] = (topics || []).filter((t) => {
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q) ||
        (t.personalityName || '').toLowerCase().includes(q)
      );
    }).map((t) => ({
      type: 'topic' as const,
      id: `topic-${t.id}`,
      title: t.title,
      subtitle: `Proposed for ${t.personalityName || 'Creator'} · ${t.votes} votes`,
      description: t.description,
      url: `/creator`,
      badge: `${t.status.toUpperCase()}`,
      price: undefined,
    }));

    // Auctions
    const matchedAuctions: SearchResultItem[] = (auctions || []).filter((a) => {
      if (!q) return true;
      return (
        (a.topic || '').toLowerCase().includes(q) ||
        a.personalityName.toLowerCase().includes(q)
      );
    }).map((a) => ({
      type: 'auction' as const,
      id: `auction-${a.id}`,
      title: a.topic || `Urgency Auction with ${a.personalityName}`,
      subtitle: `Live Bidding · ${a.personalityName}`,
      description: `Current high bid: ${formatCurrency(a.currentBid || a.minBid)} · ${a.bidsCount} bids placed`,
      url: `/auction/${a.id}`,
      badge: 'LIVE AUCTION',
      price: formatCurrency(a.currentBid || a.minBid),
    }));

    let all: SearchResultItem[] = [];

    if (activeCategory === 'all') {
      all = [...matchedPersonalities, ...matchedAuctions, ...matchedRecordings, ...matchedTopics];
    } else if (activeCategory === 'advisors') {
      all = matchedPersonalities;
    } else if (activeCategory === 'recordings') {
      all = matchedRecordings;
    } else if (activeCategory === 'topics') {
      all = matchedTopics;
    } else if (activeCategory === 'auctions') {
      all = matchedAuctions;
    }

    return all;
  }, [query, activeCategory, personalities, recordings, topics, auctions]);

  // Keep selected index within bounds
  useEffect(() => {
    setSelectedIndex(0);
  }, [filteredResults.length, activeCategory]);

  const handleSelect = (url: string) => {
    triggerHaptic(15);
    setLocation(url);
    onClose();
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < filteredResults.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredResults.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredResults[selectedIndex]) {
        handleSelect(filteredResults[selectedIndex].url);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!isOpen) return null;

  const popularSearches = [
    'Marc Andreessen',
    'Andrew Huberman',
    'Naval Ravikant',
    'AI Policy',
    'Neuroplasticity',
    'Network States',
    'Venture Capital',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity animate-fade-in"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div
        className="relative w-full max-w-2xl rounded-3xl bg-[#181615] border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[85vh] z-10 animate-scale-up"
        data-testid="global-search-modal"
      >
        {/* Search Input Bar */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center gap-3 bg-white/[0.02]">
          <Search className="w-5 h-5 text-white/50 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search advisors, topics, recorded sessions, auctions... (↑↓ to select)"
            className="flex-1 bg-transparent text-[#F5F2EB] placeholder:text-white/35 focus:outline-none text-base sm:text-lg"
            data-testid="input-global-search"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-full text-white/40 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-white/40 bg-white/5 px-2 py-1 rounded-md border border-white/10">
            <span>ESC to exit</span>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-white/5 bg-black/20 overflow-x-auto">
          {(
            [
              { key: 'all' as const, label: 'All Results', icon: undefined },
              { key: 'advisors' as const, label: 'Advisors', icon: Users },
              { key: 'recordings' as const, label: 'Recordings', icon: Video },
              { key: 'topics' as const, label: 'Topics', icon: MessageSquare },
              { key: 'auctions' as const, label: 'Auctions', icon: Zap },
            ]
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeCategory === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => {
                  triggerHaptic(10);
                  setActiveCategory(tab.key);
                }}
                className={`px-3 py-1 rounded-full text-xs font-mono transition-all shrink-0 flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#F5F2EB] text-[#131110] font-bold shadow-sm'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
                data-testid={`search-tab-${tab.key}`}
              >
                {Icon && <Icon className="w-3 h-3" />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Results List or Suggestions */}
        <div
          ref={resultsContainerRef}
          className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 max-h-[50vh]"
        >
          {loading ? (
            <div className="py-12 text-center text-white/50 space-y-2">
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
              <p className="text-xs font-mono">Indexing direct access marketplace...</p>
            </div>
          ) : filteredResults.length > 0 ? (
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase text-white/40 px-3 py-1 tracking-wider">
                {filteredResults.length} Result{filteredResults.length !== 1 ? 's' : ''} Found
              </div>
              {filteredResults.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelect(item.url)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`p-3 sm:p-3.5 rounded-2xl cursor-pointer transition-all flex items-center justify-between gap-3 border ${
                      isSelected
                        ? 'bg-white/[0.08] border-white/20 text-white shadow-md'
                        : 'bg-white/[0.02] border-transparent text-white/80 hover:bg-white/[0.04]'
                    }`}
                    data-testid={`search-result-${item.id}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-10 h-10 rounded-xl object-cover border border-white/10 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white/80 font-mono font-bold text-xs shrink-0">
                          {item.type === 'advisor' ? (
                            <Users className="w-4 h-4" />
                          ) : item.type === 'recording' ? (
                            <Video className="w-4 h-4" />
                          ) : item.type === 'auction' ? (
                            <Zap className="w-4 h-4 text-amber-400" />
                          ) : (
                            <MessageSquare className="w-4 h-4" />
                          )}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-[#F5F2EB] truncate">
                            {item.title}
                          </p>
                          {item.badge && (
                            <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-white/70 uppercase shrink-0">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-white/50 truncate mt-0.5">
                          {item.subtitle}
                        </p>
                        {item.description && (
                          <p className="text-[11px] text-white/40 line-clamp-1 mt-0.5">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {item.price && (
                        <span className="text-xs font-mono font-bold text-amber-300">
                          {item.price}
                        </span>
                      )}
                      <ArrowRight
                        className={`w-4 h-4 transition-transform ${
                          isSelected ? 'text-white translate-x-0.5' : 'text-white/20'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : query ? (
            <div className="py-12 text-center text-white/50 space-y-2">
              <p className="text-sm font-semibold text-white/80">No matches for "{query}"</p>
              <p className="text-xs text-white/40">Try searching for broader keywords like tech, policy, or advisors.</p>
            </div>
          ) : (
            <div className="py-4 space-y-4">
              <div className="text-xs font-mono text-white/40 uppercase tracking-wider px-2">
                Popular Searches
              </div>
              <div className="flex flex-wrap gap-2 px-2">
                {popularSearches.map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="flex items-center gap-1.5 text-xs font-mono bg-white/5 hover:bg-white/10 text-white/70 hover:text-white px-3 py-1.5 rounded-full border border-white/10 transition-colors"
                  >
                    <TrendingUp className="w-3 h-3 text-amber-400" />
                    <span>{term}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer info bar */}
        <div className="px-4 py-3 border-t border-white/10 bg-black/40 flex items-center justify-between text-[11px] font-mono text-white/40">
          <div className="flex items-center gap-3">
            <span>↑↓ navigate</span>
            <span>↵ select</span>
            <span>esc close</span>
          </div>
          <span className="text-emerald-400">⚡ Instant Platform Search</span>
        </div>
      </div>
    </div>
  );
};
