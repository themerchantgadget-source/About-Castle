import React, { useState, useEffect } from 'react';
import { useRoute, useLocation, Link } from 'wouter';
import {
  Zap,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Users,
  TrendingUp,
  Sparkles,
  Hourglass,
  Layers,
  Radio,
  ArrowRight,
  RefreshCw,
  Activity,
  Check,
} from 'lucide-react';
import { formatCurrency, triggerHaptic } from '../lib/utils';
import { motion } from 'framer-motion';

export const QueueView: React.FC = () => {
  const [, params] = useRoute<{ id: string }>('/queue/:id');
  const [, setLocation] = useLocation();
  const id = params?.id;
  const [personality, setPersonality] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Real-time position tracking state
  const [simulatedOffset, setSimulatedOffset] = useState(0);
  const [autoSync, setAutoSync] = useState(true);
  const [liveLog, setLiveLog] = useState<string>('Live SSE push stream active. Host actively conducting 1-on-1 calls.');
  const [sessionSecondsLeft, setSessionSecondsLeft] = useState(240); // 4 minutes timer for active session
  const [sseConnected, setSseConnected] = useState(false);

  useEffect(() => {
    async function fetchPersonality() {
      if (!id) return;
      try {
        const res = await fetch(`/api/personalities/${id}`);
        if (res.ok) {
          setPersonality(await res.json());
        }
      } catch (e) {
        console.error('Failed to load personality for queue', e);
      } finally {
        setLoading(false);
      }
    }
    fetchPersonality();
  }, [id]);

  // Real-Time Server-Sent Events (SSE) Push Listener
  useEffect(() => {
    if (!id || !autoSync) return;

    const eventSource = new EventSource(`/api/sse/queue/${id}`);

    eventSource.onopen = () => {
      setSseConnected(true);
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.activeSessionSecs !== undefined) {
          setSessionSecondsLeft(data.activeSessionSecs);
        }
        if (data.type === 'QUEUE_ADVANCE') {
          setSimulatedOffset((prev) => prev + 1);
          setLiveLog(data.message || 'Real-time SSE event: Host advanced queue!');
          triggerHaptic(20);
        }
      } catch (err) {
        console.error('SSE parse error', err);
      }
    };

    eventSource.onerror = (err) => {
      console.warn('SSE connection closed or lost:', err);
      setSseConnected(false);
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [id, autoSync]);

  const handleSkipLine = async () => {
    triggerHaptic(30);
    if (!id || !personality) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/queue/${id}/join-urgency`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pricePaid: personality.urgencyBasePrice }),
      });
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          setLocation(`/session/${id}`);
        }, 1500);
      }
    } catch (e) {
      console.error('Failed to upgrade queue position', e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleManualAdvance = () => {
    triggerHaptic(15);
    setSimulatedOffset((prev) => Math.min(prev + 1, 12));
    setLiveLog('Manual queue refresh: Position advanced as host completed previous session!');
  };


  if (loading || !personality) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <div className="h-8 w-40 rounded shimmer" />
        <div className="h-48 rounded-card shimmer" />
        <div className="h-64 rounded-card shimmer" />
      </div>
    );
  }

  const userEntry = personality.queue?.userEntry;
  const totalInQueue = personality.queue?.totalInQueue || 38;
  const rawPosition = Math.max(1, (userEntry?.position || 14) - simulatedOffset);
  const currentPosition = success ? 1 : rawPosition;
  const isUrgency = success || userEntry?.queueType === 'urgency';

  // Calculate visual progress percentage
  const progressPercent = isUrgency
    ? 98
    : Math.max(12, Math.min(95, Math.round(((totalInQueue - currentPosition + 1) / totalInQueue) * 100)));

  // Calculate estimated wait time
  const estWaitDays = Math.ceil(currentPosition * 1.3);
  const estWaitText = isUrgency ? 'Instant Slot (< 15 mins)' : `~${estWaitDays} Days`;
  const estDateWindow = isUrgency
    ? 'Today, Next Available Slot'
    : `Est. Window: ${new Date(Date.now() + estWaitDays * 86400000).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })} - ${new Date(Date.now() + (estWaitDays + 5) * 86400000).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })}`;

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins}:${remainder < 10 ? '0' : ''}${remainder}`;
  };

  // Stepper nodes relative to the live host session
  const stepperNodes = [
    {
      label: 'Live Host Room',
      subtext: `Session #${102 + simulatedOffset} In Progress`,
      icon: Radio,
      status: 'active',
      badge: 'LIVE NOW',
    },
    {
      label: 'Up Next Caller',
      subtext: `Position #${Math.max(1, currentPosition - 1)}`,
      icon: Clock,
      status: currentPosition === 1 ? 'completed' : 'waiting',
      badge: currentPosition <= 2 ? 'Preparing' : 'In Line',
    },
    {
      label: 'Your Reserved Spot',
      subtext: isUrgency ? 'Priority #1 Spot' : `Position #${currentPosition} of ${totalInQueue}`,
      icon: isUrgency ? Zap : UserIcon,
      status: 'user',
      badge: isUrgency ? 'PRIORITY' : 'YOU ARE HERE',
    },
    {
      label: 'Direct 1-on-1 Access',
      subtext: 'Session Room Unlocked',
      icon: CheckCircle2,
      status: 'upcoming',
      badge: 'Goal',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto h-[100dvh] flex flex-col pb-4 animate-fade-in safe-top-padding overflow-hidden">
      <div className="px-4 sm:px-6 shrink-0 h-[50vh] pb-6 flex flex-col">
        {/* Profile & Overview Header Hero Card (Full Upper Half Display) */}
        <div className="today-card flex-1 flex flex-col mb-0" data-testid="card-queue-header">
          <div
            className="today-card-hero-media pt-safe-hero flex-1 relative flex flex-col justify-end min-h-0 h-auto"
            style={{
              backgroundImage: `url(${personality.avatarUrl || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=1200&q=80'})`,
            }}
          >
            <div className="absolute top-4 left-4 z-20">
              <Link
                href={`/personality/${id}`}
                className="text-xs text-white/70 hover:text-white inline-flex items-center gap-1 transition-colors font-mono backdrop-blur-md bg-black/30 px-3 py-1.5 rounded-full border border-white/10"
              >
                ← Back to {personality.name}'s Profile
              </Link>
            </div>
            <div className="today-card-overlay" />
            <div className="relative z-10 space-y-2">
              <p className="today-card-eyebrow flex items-center gap-2">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE QUEUE ROOM • @{personality.handle}
              </p>
              <h1 className="today-card-headline text-3xl sm:text-5xl" data-testid="text-queue-personality-name">
                {personality.name}
              </h1>
              <p className="today-card-subcopy text-sm sm:text-lg">
                {personality.bio || `Direct Access Queue • ${personality.sessionLength || 30} Minute Private 1-on-1 Sessions`}
              </p>
            </div>
          </div>
  
          <div className="today-app-row shrink-0">
            <div className="today-app-icon rounded-full overflow-hidden bg-white/10 flex items-center justify-center font-bold text-xl text-white border-2 border-white/30">
              {personality.avatarUrl ? (
                <img src={personality.avatarUrl} alt={personality.name} className="h-full w-full object-cover" />
              ) : (
                personality.name.substring(0, 2).toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-medium text-white/40 truncate">@{personality.handle}</p>
              <p className="text-[15px] sm:text-base font-bold text-white truncate leading-tight">{personality.name}</p>
              <p className="text-[12.5px] sm:text-sm text-amber-400 font-mono truncate mt-0.5">
                Spot #{currentPosition} of {totalInQueue} • {estWaitText}
              </p>
            </div>
            <button
              onClick={handleSkipLine}
              disabled={submitting}
              className="today-pill-btn-white"
              data-testid="button-skip-header"
            >
              <Zap className="w-4 h-4 mr-1 text-amber-500 fill-amber-500" />
              Skip {formatCurrency(personality.urgencyBasePrice)}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 pb-20">
        {/* Dynamic Visual Queue Progress Tracker & Stepper */}
      <div className="today-card p-6 sm:p-8 mb-6" data-testid="card-queue-progress-tracker">
          {/* Real-time Status Banner */}
          <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3 w-3 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
              <div>
                <p className="text-xs font-medium text-foreground flex items-center gap-2 flex-wrap">
                  <span>Live Host Broadcast</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 font-mono">
                    Session #{102 + simulatedOffset} ({formatTimer(sessionSecondsLeft)})
                  </span>
                  {sseConnected && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      SSE Push Active
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{liveLog}</p>
              </div>
            </div>

            <button
              onClick={handleManualAdvance}
              className="tap-target px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-white border border-white/10 flex items-center gap-1.5 self-start sm:self-center shrink-0 transition-colors"
              title="Simulate Queue Movement"
              data-testid="button-refresh-queue"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Simulate Movement
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-1">
                <Layers className="w-3.5 h-3.5 text-white" />
                Live Queue Progress & Movement
              </span>
              <h2 className="font-serif text-lg text-foreground flex items-center gap-2">
                {isUrgency ? (
                  <span className="text-white flex items-center gap-1.5">
                    <Zap className="w-5 h-5 text-amber-400 fill-amber-400 animate-pulse" />
                    Priority Position #1 Active
                  </span>
                ) : (
                  <>
                    Your Position:{' '}
                    <span className="font-mono text-xl font-bold text-white">#{currentPosition}</span> in Line
                  </>
                )}
              </h2>
            </div>

            {/* Highlighted Expected Wait Time Badge */}
            <div
              className={`p-3.5 rounded-2xl border flex items-center gap-3 ${
                isUrgency
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                  : 'bg-white/[0.04] border-white/15 text-foreground'
              }`}
              data-testid="badge-expected-wait-time"
            >
              <div
                className={`p-2.5 rounded-xl ${
                  isUrgency ? 'bg-amber-500/20 text-amber-300' : 'bg-white/10 text-white'
                }`}
              >
                {isUrgency ? <Zap className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Highlighted Expected Wait</p>
                <p className="text-base font-serif font-semibold text-foreground flex items-center gap-1">
                  {estWaitText}
                </p>
                <p className="text-[11px] text-muted-foreground">{estDateWindow}</p>
              </div>
            </div>
          </div>

          {/* Visual Progress Bar with Percentage Marker */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-white/70" /> Queue Line Progression
              </span>
              <span className="font-mono text-white font-medium">{progressPercent}% Processed</span>
            </div>
            <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden p-0.5 border border-white/10 relative">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  isUrgency
                    ? 'bg-gradient-to-r from-amber-400 to-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.6)]'
                    : 'bg-white'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Real-time Stepper relative to live session */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
            {stepperNodes.map((node, i) => {
              const IconComponent = node.icon;
              const isUserSpot = node.status === 'user';

              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i}
                  className={`p-4 rounded-xl border relative transition-all ${
                    isUserSpot
                      ? 'bg-white/10 border-white/30 ring-1 ring-white/20 shadow-lg'
                      : node.status === 'active'
                      ? 'bg-red-500/10 border-red-500/20 text-red-200'
                      : 'bg-white/[0.02] border-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                      Stage 0{i + 1}
                    </span>
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded-full font-medium ${
                        isUserSpot
                          ? 'bg-white text-black font-bold'
                          : node.status === 'active'
                          ? 'bg-red-500 text-white'
                          : 'bg-white/10 text-white/70'
                      }`}
                    >
                      {node.badge}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mb-1">
                    <IconComponent
                      className={`w-4 h-4 ${
                        node.status === 'active'
                          ? 'text-red-400'
                          : isUserSpot
                          ? 'text-amber-300'
                          : 'text-white/60'
                      }`}
                    />
                    <p className="text-xs font-medium text-foreground">{node.label}</p>
                  </div>

                  <p className="text-[11px] text-muted-foreground">{node.subtext}</p>
                </motion.div>
              );
            })}
          </div>
        </div>

      {/* Comparison & Fast-Track Urgency Access Action Card */}
      <div className="surface-card p-6 sm:p-8" data-testid="card-queue-manager">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-white/10 text-white">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-serif text-lg sm:text-xl text-foreground">Urgency Line Skip</h2>
            <p className="text-xs text-muted-foreground">Bypass standard queue waiting times for instant priority slot</p>
          </div>
        </div>

        {/* Side-by-side comparison box */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/5 mb-6">
          <div className="p-3.5 rounded-lg bg-white/5 border border-white/5">
            <p className="text-xs text-muted-foreground mb-1">Standard Free Track</p>
            <p className="text-xl font-serif text-foreground font-medium mb-1">
              Position #{rawPosition}
            </p>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-muted-foreground" />
              Est. wait: ~{Math.ceil(rawPosition * 1.3)} days
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-white/10 border border-white/20 text-white">
            <p className="text-xs text-amber-300 font-medium mb-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Fast-Track Urgency Access
            </p>
            <p className="text-xl font-serif text-white font-medium mb-1 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-400 fill-amber-400" /> #1 Priority Position
            </p>
            <p className="text-xs text-amber-200/80 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
              Instant Access (&lt; 15 mins)
            </p>
          </div>
        </div>

        {/* Pricing breakdown */}
        <div className="border-t border-white/5 pt-6 mb-6 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Direct Session Fee ({personality.sessionLength || 30} mins)</span>
            <span className="text-foreground">{formatCurrency(personality.urgencyBasePrice)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Instant Queue Priority Multiplier</span>
            <span className="text-foreground">Included</span>
          </div>
          <div className="flex justify-between text-sm font-medium border-t border-white/5 pt-3">
            <span className="text-foreground">Total Urgency Access Fee</span>
            <span className="text-foreground text-lg font-serif">{formatCurrency(personality.urgencyBasePrice)}</span>
          </div>
        </div>

        {/* Guarantees */}
        <div className="space-y-2 mb-8">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="w-4 h-4 text-white/70 flex-shrink-0" />
            <span>Escrow protected — full refund if session is not scheduled within 48h.</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="w-4 h-4 text-white/70 flex-shrink-0" />
            <span>DRM monetizable recording rights included with session.</span>
          </div>
        </div>

        {success ? (
          <div className="p-4 rounded-xl bg-white/10 text-white flex items-center justify-center gap-2 text-sm font-medium animate-bounce">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Priority Queue Activated! Redirecting to Session Room...
          </div>
        ) : (
          <button
            onClick={handleSkipLine}
            disabled={submitting}
            className="tap-target w-full flex items-center justify-center gap-2 rounded-pill bg-white text-black py-4 px-8 text-sm font-medium transition-transform hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50"
            data-testid="button-confirm-urgency"
          >
            {submitting ? (
              'Processing Urgency Access...'
            ) : (
              <>
                <Zap className="w-4 h-4" />
                Pay {formatCurrency(personality.urgencyBasePrice)} & Skip Line
              </>
            )}
          </button>
        )}
      </div>
      </div>
    </div>
  );
};

function UserIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
