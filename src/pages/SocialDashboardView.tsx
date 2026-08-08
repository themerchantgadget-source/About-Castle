import React, { useState, useEffect } from 'react';
import { Share2, Plus, Trash2, ExternalLink, Radio, Users } from 'lucide-react';
import { SocialAccount } from '../types';

export const SocialDashboardView: React.FC = () => {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [loading, setLoading] = useState(true);

  // New account form
  const [platform, setPlatform] = useState<'x' | 'linkedin' | 'youtube' | 'tiktok'>('x');
  const [handle, setHandle] = useState('');
  const [url, setUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadSocial() {
      try {
        const res = await fetch('/api/social-accounts');
        if (res.ok) {
          setAccounts(await res.json());
        }
      } catch (e) {
        console.error('Failed to load social accounts', e);
      } finally {
        setLoading(false);
      }
    }
    loadSocial();
  }, []);

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handle.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/social-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, handle, url }),
      });
      if (res.ok) {
        const created = await res.json();
        setAccounts([...accounts, created]);
        setHandle('');
        setUrl('');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAccount = async (id: number) => {
    try {
      const res = await fetch(`/api/social-accounts/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setAccounts(accounts.filter((a) => a.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="h-8 w-48 rounded shimmer mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-48 rounded-card shimmer" />
          ))}
        </div>
      </div>
    );
  }

  const totalReach = accounts.reduce((sum, a) => sum + (a.followersCount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-xl sm:text-2xl text-foreground">Social Presence Sync</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Connect social distribution channels to sync live broadcasting status and audience reach metrics.
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-3">
          <Users className="w-4 h-4 text-white" />
          <div>
            <p className="text-[10px] text-muted-foreground">Combined Audience Reach</p>
            <p className="text-sm font-serif font-medium text-foreground">
              {totalReach >= 1000 ? `${(totalReach / 1000).toFixed(1)}k` : totalReach} Followers
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Linked Accounts List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {accounts.map((acc) => (
              <div
                key={acc.id}
                className="surface-card p-5 flex flex-col justify-between"
                data-testid={`card-social-${acc.id}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-foreground capitalize flex items-center gap-2">
                      <Share2 className="w-4 h-4 text-white/70" />
                      {acc.platform}
                    </span>
                    {acc.isLive && (
                      <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-400 text-[10px] border border-red-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse-live" />
                        LIVE NOW
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-mono text-muted-foreground mb-1">@{acc.handle}</p>
                  <p className="text-xs text-white/80 font-serif font-medium mb-3">
                    {acc.followersCount >= 1000
                      ? `${(acc.followersCount / 1000).toFixed(1)}k`
                      : acc.followersCount}{' '}
                    Followers
                  </p>

                  {acc.latestPost && (
                    <p className="text-xs text-white/60 bg-white/[0.02] p-2.5 rounded-lg border border-white/5 line-clamp-2 italic mb-4">
                      "{acc.latestPost}"
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-2">
                  <a
                    href={acc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-white/70 hover:text-white flex items-center gap-1"
                  >
                    Visit Channel <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    onClick={() => handleDeleteAccount(acc.id)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-white/5 transition-colors"
                    title="Unlink channel"
                    data-testid={`button-delete-social-${acc.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Link New Channel Form Sidebar */}
        <div className="surface-card p-6" data-testid="card-add-social-channel">
          <h2 className="font-serif text-lg text-foreground mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-white" />
            Link Social Channel
          </h2>

          <form onSubmit={handleAddAccount} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-2">Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as any)}
                className="w-full h-11 px-4 rounded-xl bg-card border border-white/10 text-foreground text-sm focus:outline-none"
              >
                <option value="x">X (formerly Twitter)</option>
                <option value="linkedin">LinkedIn</option>
                <option value="youtube">YouTube</option>
                <option value="tiktok">TikTok</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-2">Channel Handle</label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="e.g. alexrivera"
                className="w-full h-11 px-4 rounded-xl bg-card border border-white/10 text-foreground text-sm focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-2">Profile URL (Optional)</label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://x.com/alexrivera"
                className="w-full h-11 px-4 rounded-xl bg-card border border-white/10 text-foreground text-sm focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="tap-target w-full flex items-center justify-center gap-2 rounded-pill bg-white text-black py-3.5 px-6 text-sm font-medium hover:scale-[1.02] active:scale-[0.98] transition-transform"
              data-testid="button-submit-social-channel"
            >
              {submitting ? 'Connecting...' : 'Connect Channel'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
