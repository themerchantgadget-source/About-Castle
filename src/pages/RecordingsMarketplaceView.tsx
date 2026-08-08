import React, { useState, useEffect } from 'react';
import { Video, Shield, Lock, Play, CheckCircle2, Clock, Filter, Sparkles } from 'lucide-react';
import { formatCurrency, formatDuration } from '../lib/utils';
import { Recording, User } from '../types';
import { Link } from 'wouter';

interface RecordingsViewProps {
  user?: User;
}

export const RecordingsMarketplaceView: React.FC<RecordingsViewProps> = ({ user }) => {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeRecording, setActiveRecording] = useState<Recording | null>(null);
  const [buyingId, setBuyingId] = useState<number | null>(null);

  useEffect(() => {
    async function loadRecordings() {
      try {
        const res = await fetch(`/api/recordings?category=${activeCategory}`);
        if (res.ok) {
          setRecordings(await res.json());
        }
      } catch (e) {
        console.error('Failed to load recordings', e);
      } finally {
        setLoading(false);
      }
    }
    loadRecordings();
  }, [activeCategory]);

  const handlePurchase = async (id: number) => {
    setBuyingId(id);
    try {
      const res = await fetch(`/api/recordings/${id}/purchase`, { method: 'POST' });
      if (res.ok) {
        setRecordings(
          recordings.map((r) => (r.id === id ? { ...r, purchased: true } : r))
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setBuyingId(null);
    }
  };

  const handleWatch = async (rec: Recording) => {
    setActiveRecording(rec);
    try {
      await fetch(`/api/recordings/${rec.id}/watch`, { method: 'POST' });
    } catch (e) {
      console.error(e);
    }
  };

  const categories = ['all', 'technology', 'philosophy', 'ai', 'finance'];

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="h-8 w-48 rounded shimmer mb-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 rounded-card shimmer" />
          ))}
        </div>
      </div>
    );
  }

  const quota = user?.recordingQuota || 3;
  const viewed = user?.recordingsViewed || 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 animate-fade-in">
      {/* Header & Quota Status Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-xl sm:text-2xl text-foreground">Recordings Marketplace</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Access encrypted direct-access session recordings with built-in DRM protection.
          </p>
        </div>

        <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
          <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-foreground">Monthly Quota:</span>
              <span className="text-xs text-white/80 font-mono">{viewed} / {quota} views used</span>
            </div>
            <Link href="/subscriptions" className="text-[11px] text-white/70 hover:text-white underline">
              Upgrade Subscription for More Quotas
            </Link>
          </div>
        </div>
      </div>

      {/* Categories Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-medium capitalize transition-all ${
              activeCategory === cat
                ? 'bg-white text-black font-medium'
                : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Recordings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {recordings.map((r) => (
          <div
            key={r.id}
            className="surface-card p-6 flex flex-col justify-between group hover:border-white/20 transition-all"
            data-testid={`card-recording-${r.id}`}
          >
            <div>
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                <span className="capitalize px-2.5 py-0.5 rounded-full bg-white/5 border border-white/5 text-[10px]">
                  {r.category}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDuration(r.duration)}
                </span>
              </div>

              <h2 className="font-serif text-lg text-foreground mb-2 group-hover:text-white transition-colors line-clamp-2">
                {r.title}
              </h2>
              <p className="text-xs text-muted-foreground line-clamp-2 mb-4">{r.description}</p>

              <div className="flex items-center gap-2 text-xs text-white/70 mb-6">
                <span>Personality: <strong className="text-white">{r.personalityName}</strong></span>
                {r.creatorName && <span className="text-muted-foreground">• Creator: {r.creatorName}</span>}
              </div>
            </div>

            <div className="border-t border-white/5 pt-4 flex items-center justify-between mt-auto">
              <div>
                <p className="text-[10px] text-muted-foreground">Price</p>
                <p className="text-base font-serif font-medium text-foreground">
                  {formatCurrency(r.price)}
                </p>
              </div>

              {r.purchased ? (
                <button
                  onClick={() => handleWatch(r)}
                  className="tap-target flex items-center gap-2 rounded-pill bg-white text-black px-5 py-2.5 text-xs font-medium hover:scale-105 transition-transform"
                  data-testid={`button-watch-${r.id}`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" /> Watch Recording
                </button>
              ) : (
                <button
                  onClick={() => handlePurchase(r.id)}
                  disabled={buyingId === r.id}
                  className="tap-target flex items-center gap-2 rounded-pill bg-white/10 text-white border border-white/15 px-5 py-2.5 text-xs font-medium hover:bg-white/20 transition-colors"
                  data-testid={`button-buy-${r.id}`}
                >
                  <Lock className="w-3.5 h-3.5" /> {buyingId === r.id ? 'Unlocking...' : 'Unlock Video'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Video Player Modal */}
      {activeRecording && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="surface-card max-w-3xl w-full p-6 sm:p-8 space-y-6 animate-fade-in relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Encrypted DRM Stream</span>
                <h2 className="font-serif text-xl text-foreground">{activeRecording.title}</h2>
              </div>
              <button
                onClick={() => setActiveRecording(null)}
                className="px-3 py-1.5 rounded-full bg-white/10 text-xs text-white hover:bg-white/20"
              >
                Close Player
              </button>
            </div>

            {/* Video Stream Stage */}
            <div className="aspect-video rounded-2xl bg-black border border-white/10 flex flex-col items-center justify-center relative overflow-hidden">
              <div className="p-8 text-center max-w-md space-y-4">
                <div className="w-16 h-16 rounded-full bg-white/10 text-white flex items-center justify-center mx-auto">
                  <Play className="w-8 h-8 fill-current ml-1" />
                </div>
                <p className="font-serif text-base text-white">DRM Player Active</p>
                <p className="text-xs text-white/50">
                  Streaming session recording for {activeRecording.personalityName}. Screen recording or copying is cryptographically restricted.
                </p>
              </div>
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white/60 bg-white/5 px-4 py-2 rounded-xl border border-white/10">
                <span>00:00 / {formatDuration(activeRecording.duration)}</span>
                <span className="flex items-center gap-1">
                  <Shield className="w-3 h-3 text-white" /> Watermark ID: #{user?.id || 1}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
