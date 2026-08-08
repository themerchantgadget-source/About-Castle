import React, { useState, useEffect } from 'react';
import { useRoute, Link } from 'wouter';
import { ArrowLeft, Zap, Clock, Users, Sparkles, CheckCircle2, ShieldCheck, MessageSquare, ExternalLink, Calendar, Trophy } from 'lucide-react';
import { formatCurrency, formatDuration, formatCountdown, triggerHaptic } from '../lib/utils';
import { PersonalityViewSkeleton } from '../components/Skeleton';
import { PostSessionReview } from '../components/PostSessionReview';

export const PersonalityView: React.FC = () => {
  const [, params] = useRoute<{ id: string }>('/personality/:id');
  const id = params?.id;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    async function loadPersonality() {
      if (!id) return;
      try {
        setLoading(true);
        const res = await fetch(`/api/personalities/${id}`);
        if (res.ok) {
          const p = await res.json();
          setData(p);
        }
      } catch (e) {
        console.error('Failed to load personality', e);
      } finally {
        setLoading(false);
      }
    }
    loadPersonality();
  }, [id]);

  const handleJoinQueue = async () => {
    triggerHaptic(20);
    if (!id || joining) return;
    try {
      setJoining(true);
      const res = await fetch(`/api/queue/${id}/join-free`, { method: 'POST' });
      if (res.ok) {
        const updated = await fetch(`/api/personalities/${id}`);
        if (updated.ok) setData(await updated.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setJoining(false);
    }
  };

  if (loading || !data) {
    return <PersonalityViewSkeleton />;
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const queue = data.queue || { totalInQueue: 0, urgencyCount: 0, userEntry: null };
  const hasUserEntry = !!queue.userEntry;
  const activeAuction = data.activeAuction;
  const socialAccounts = data.socialAccounts || [];
  const topics = data.topics || [];

  return (
    <div className="animate-fade-in min-h-screen bg-[#131110] text-[#F5F2EB] pb-24">
      {/* Top Navigation & Breadcrumbs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 text-xs font-mono text-white/60 hover:text-white transition-colors bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-full border border-white/10"
            data-testid="link-back-marketplace"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Marketplace
          </Link>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            <ShieldCheck className="w-3.5 h-3.5" /> Verified Direct Partner
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Profile Hero Section */}
        <div className="relative rounded-[32px] overflow-hidden border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-6 sm:p-10 shadow-2xl">
          {/* Background Ambient Glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
            {/* Avatar & Info */}
            <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
              <div className="relative group shrink-0">
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl overflow-hidden bg-white/10 border-2 border-white/20 shadow-xl">
                  {data.avatarUrl ? (
                    <img src={data.avatarUrl} alt={data.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-mono font-bold text-2xl text-white/80 bg-gradient-to-br from-white/20 to-white/5">
                      {getInitials(data.name)}
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white rounded-full p-1 shadow-md border border-[#131110]">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono text-xs text-white/50 tracking-wider uppercase bg-white/5 px-2.5 py-0.5 rounded-md border border-white/10">
                    @{data.handle}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-md border border-amber-500/20">
                    <Sparkles className="w-3 h-3" /> Direct 1-on-1 Access
                  </span>
                  <a
                    href={`/api/calendar/export/${data.id}.ics`}
                    download
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-white/80 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1 rounded-md border border-white/15 transition-colors"
                    title="Export availability to Google Calendar / iCal"
                    data-testid="button-export-ical"
                  >
                    <Calendar className="w-3.5 h-3.5 text-white/70" /> Sync Calendar (.ics)
                  </a>
                </div>

                <h1 className="text-2xl sm:text-4xl font-extrabold text-[#F5F2EB] tracking-tight" data-testid="text-personality-name">
                  {data.name}
                </h1>

                {data.bio && (
                  <p className="text-sm sm:text-base text-white/70 max-w-2xl leading-relaxed">
                    {data.bio}
                  </p>
                )}

                {/* Topics Pills */}
                {topics.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {topics.map((t: string, i: number) => (
                      <span key={i} className="text-[11px] font-mono text-white/60 bg-white/5 px-2.5 py-0.5 rounded-full border border-white/10">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Header Call to Actions */}
            <div className="flex flex-col sm:flex-row md:flex-col gap-3 w-full md:w-auto shrink-0 border-t md:border-t-0 border-white/10 pt-4 md:pt-0">
              {hasUserEntry ? (
                <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 px-5 py-3 rounded-2xl">
                  <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
                  <div>
                    <p className="text-xs font-mono text-emerald-400 uppercase tracking-wider">In Line</p>
                    <p className="text-sm font-bold text-[#F5F2EB]">Position #{queue.userEntry.position}</p>
                  </div>
                </div>
              ) : (
                <>
                  <button
                    onClick={handleJoinQueue}
                    disabled={joining}
                    className="today-pill-btn-white text-sm py-3 px-6 text-center font-bold"
                    data-testid="button-join-header"
                  >
                    {joining ? 'Joining Queue...' : 'Join Standard Queue (Free)'}
                  </button>
                  <Link
                    href={`/queue/${id}`}
                    onClick={() => triggerHaptic(20)}
                    className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-[#131110] font-bold text-sm py-3 px-6 rounded-full hover:brightness-110 active:scale-95 transition-all shadow-lg"
                    data-testid="button-skip-header"
                  >
                    <Zap className="w-4 h-4 fill-current" /> Priority Skip Line — {formatCurrency(data.urgencyBasePrice)}
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-white/10 text-center sm:text-left">
            <div>
              <p className="text-[11px] font-mono text-white/40 uppercase tracking-wider mb-1">Queue Backlog</p>
              <p className="text-lg font-bold text-[#F5F2EB] flex items-center gap-1.5 justify-center sm:justify-start">
                <Users className="w-4 h-4 text-blue-400" /> {queue.totalInQueue} Waiting
              </p>
            </div>
            <div>
              <p className="text-[11px] font-mono text-white/40 uppercase tracking-wider mb-1">Priority Floor</p>
              <p className="text-lg font-bold text-amber-300 flex items-center gap-1.5 justify-center sm:justify-start">
                <Zap className="w-4 h-4 text-amber-400" /> {formatCurrency(data.urgencyBasePrice)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-mono text-white/40 uppercase tracking-wider mb-1">Session Duration</p>
              <p className="text-lg font-bold text-[#F5F2EB] flex items-center gap-1.5 justify-center sm:justify-start">
                <Clock className="w-4 h-4 text-emerald-400" /> {formatDuration((data.sessionLength || 30) * 60)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-mono text-white/40 uppercase tracking-wider mb-1">Auction Floor</p>
              <p className="text-lg font-bold text-purple-300 flex items-center gap-1.5 justify-center sm:justify-start">
                <Trophy className="w-4 h-4 text-purple-400" /> {formatCurrency(data.auctionMinPrice || 0)}
              </p>
            </div>
          </div>
        </div>

        {/* Grid Layout: Main Details & Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Active Urgency Auction Banner (if present) */}
            {activeAuction && (
              <div className="relative rounded-[28px] overflow-hidden p-6 sm:p-8 bg-gradient-to-br from-amber-950/40 via-amber-900/20 to-transparent border border-amber-500/30 shadow-xl" data-testid="card-active-auction">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-amber-300 bg-amber-500/20 px-3 py-1 rounded-full border border-amber-500/30 uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" /> Live Urgency Auction
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-mono text-white/80 bg-white/10 px-3 py-1 rounded-full border border-white/10">
                    <Clock className="w-3.5 h-3.5 text-amber-400" /> {formatCountdown(activeAuction.endsAt)}
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-2">
                  {activeAuction.topic || 'Exclusive Priority Consultation Slot'}
                </h3>
                <p className="text-sm text-white/70 mb-6 max-w-xl">
                  Bypass standard queue wait times and lock in guaranteed 1-on-1 access for this scheduled window.
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-black/40 border border-white/10 font-mono">
                  <div>
                    <p className="text-xs text-white/50 uppercase tracking-wider">Current High Bid</p>
                    <p className="text-2xl font-bold text-amber-300">
                      {formatCurrency(activeAuction.currentBid || activeAuction.minBid)}
                    </p>
                  </div>
                  <Link
                    href={`/auction/${activeAuction.id}`}
                    className="inline-flex items-center gap-2 bg-amber-400 text-black font-bold text-sm px-6 py-3 rounded-full hover:bg-amber-300 transition-all shadow-md"
                    data-testid="button-view-auction"
                  >
                    Place Bid <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}

            {/* Queue Management & Status Card */}
            <div className="today-card p-6 sm:p-8 space-y-6" data-testid="card-queue-status">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-[#F5F2EB] tracking-tight">Real-Time Access Queue</h2>
                  <p className="text-xs text-white/50 mt-0.5">Live queue stats & position tracker</p>
                </div>
                <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                  Queue Active
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
                  <p className="text-xs font-mono text-white/40 uppercase tracking-wider mb-1">Standard Line</p>
                  <p className="text-2xl font-bold text-[#F5F2EB]">{queue.totalInQueue}</p>
                  <p className="text-[11px] text-white/40 mt-1">Free entry</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
                  <p className="text-xs font-mono text-white/40 uppercase tracking-wider mb-1">Priority Line</p>
                  <p className="text-2xl font-bold text-amber-300">{queue.urgencyCount}</p>
                  <p className="text-[11px] text-white/40 mt-1">Floor {formatCurrency(data.urgencyBasePrice)}</p>
                </div>
                {hasUserEntry && (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 col-span-2 sm:col-span-1">
                    <p className="text-xs font-mono text-amber-300 uppercase tracking-wider mb-1">Your Spot</p>
                    <p className="text-2xl font-bold text-amber-300" data-testid="text-queue-position">
                      #{queue.userEntry.position}
                    </p>
                    <p className="text-[11px] text-amber-200/70 mt-1 capitalize">
                      {queue.userEntry.queueType} Tier
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons inside Card */}
              {hasUserEntry ? (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#F5F2EB]">You are currently in line</p>
                      <p className="text-xs text-white/60">You will be notified when your turn arrives.</p>
                    </div>
                  </div>
                  <Link
                    href={`/queue/${id}`}
                    className="text-xs font-mono text-amber-300 hover:underline bg-white/5 px-4 py-2 rounded-full border border-white/10 shrink-0"
                  >
                    Upgrade to Priority Line →
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={handleJoinQueue}
                    disabled={joining}
                    className="today-pill-btn-white text-sm py-3.5 px-6 flex-1 text-center font-bold"
                    data-testid="button-join-free-queue"
                  >
                    {joining ? 'Joining...' : 'Join Standard Queue'}
                  </button>
                  <Link
                    href={`/queue/${id}`}
                    onClick={() => triggerHaptic(20)}
                    className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-[#131110] font-bold text-sm py-3.5 px-6 rounded-full hover:brightness-110 active:scale-95 transition-all flex-1"
                    data-testid="button-skip-to-front"
                  >
                    <Zap className="w-4 h-4 fill-current" /> Priority Skip — {formatCurrency(data.urgencyBasePrice)}
                  </Link>
                </div>
              )}
            </div>

            {/* Session Specs & Target Topics Card */}
            <div className="today-card p-6 sm:p-8 space-y-6" data-testid="card-session-info">
              <h2 className="text-xl font-bold text-[#F5F2EB] tracking-tight border-b border-white/10 pb-4">
                1-on-1 Session Specifications
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 font-mono">
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                  <p className="text-xs text-white/40 uppercase tracking-wider">Session Length</p>
                  <p className="text-xl font-bold text-[#F5F2EB]">
                    {formatDuration((data.sessionLength || 30) * 60)}
                  </p>
                  <p className="text-[11px] text-white/40">Direct live video / audio</p>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                  <p className="text-xs text-white/40 uppercase tracking-wider">Session Targets</p>
                  <p className="text-xl font-bold text-[#F5F2EB] truncate">
                    {data.sessionTargets ?? 'Co-founding, Tech, Pitching'}
                  </p>
                  <p className="text-[11px] text-white/40">1-on-1 focus area</p>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                  <p className="text-xs text-white/40 uppercase tracking-wider">Auction Reserve Floor</p>
                  <p className="text-xl font-bold text-amber-300">
                    {formatCurrency(data.auctionMinPrice || 0)}
                  </p>
                  <p className="text-[11px] text-white/40">Minimum starting bid</p>
                </div>
              </div>

              {/* Topics Breakdown */}
              {topics.length > 0 && (
                <div className="space-y-3 pt-2">
                  <p className="text-xs font-mono text-white/50 uppercase tracking-wider">Area of Expertise & Topics</p>
                  <div className="flex flex-wrap gap-2">
                    {topics.map((t: string, i: number) => (
                      <span key={i} className="rounded-xl bg-white/[0.05] text-[#F5F2EB] border border-white/10 px-3.5 py-1.5 text-xs font-medium">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Post-Session Rating, Verified Reviews & Trust Component */}
            <PostSessionReview
              sessionId={Number(id) || 1}
              personalityId={data.id}
              personalityName={data.name}
              showDashboard={true}
            />
          </div>

          {/* Sidebar Column */}
          <div className="space-y-8">
            {/* Verified Social Presence */}
            <div className="today-card p-6 space-y-6" data-testid="card-social-summary">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h2 className="text-lg font-bold text-[#F5F2EB]">Linked Accounts</h2>
                <span className="text-[10px] font-mono text-white/40 uppercase tracking-wider">Verified</span>
              </div>

              {socialAccounts.length === 0 ? (
                <div className="text-center py-8 text-white/40 text-xs">
                  No social handles linked yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {socialAccounts.map((acc: any) => (
                    <div
                      key={acc.id}
                      className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/15 transition-all space-y-2"
                      data-testid={`social-account-${acc.id}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-white capitalize bg-white/5 px-2.5 py-0.5 rounded-md border border-white/10">
                          {acc.platform}
                        </span>
                        {acc.isLive && (
                          <span className="flex items-center gap-1 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-[#F5F2EB]">@{acc.handle}</p>
                        {acc.followersCount != null && (
                          <span className="text-xs font-mono text-white/50 flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {acc.followersCount >= 1000
                              ? `${(acc.followersCount / 1000).toFixed(1)}k`
                              : acc.followersCount}
                          </span>
                        )}
                      </div>

                      {acc.latestPost && (
                        <p className="text-xs text-white/60 line-clamp-2 italic pt-1 border-t border-white/5">
                          "{acc.latestPost}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Direct Access Guarantee Card */}
            <div className="p-6 rounded-[28px] bg-gradient-to-b from-blue-950/20 to-transparent border border-blue-500/20 space-y-3">
              <div className="flex items-center gap-2 text-blue-400 text-xs font-mono uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" /> Guaranteed Access
              </div>
              <h3 className="text-base font-bold text-[#F5F2EB]">No AI Avatars or Recorded Bots</h3>
              <p className="text-xs text-white/60 leading-relaxed">
                Every session is a direct, live, 1-on-1 audio/video call with {data.name}. Payments are held securely in escrow until session completion.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
