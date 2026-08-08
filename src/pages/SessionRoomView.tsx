import React, { useState, useEffect, useRef } from 'react';
import { useRoute, Link } from 'wouter';
import { Video, Mic, MicOff, VideoOff, Sparkles, Shield, Star, CheckCircle, Clock, Camera, Radio } from 'lucide-react';

export const SessionRoomView: React.FC = () => {
  const [, params] = useRoute<{ id: string }>('/session/:id');
  const id = params?.id;
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [useLiveCamera, setUseLiveCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(1800); // 30 minutes in seconds
  const [sessionStarted, setSessionStarted] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [aiNotes, setAiNotes] = useState<string>('');
  const [loadingAiNotes, setLoadingAiNotes] = useState(false);
  const [webrtcPeerStatus, setWebrtcPeerStatus] = useState<string>('Ready for Peer Connection');

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    async function loadSession() {
      if (!id) return;
      try {
        const res = await fetch(`/api/sessions/${id}`);
        if (res.ok) {
          const data = await res.json();
          setSession(data);
        }
      } catch (e) {
        console.error('Failed to load session room', e);
      } finally {
        setLoading(false);
      }
    }
    loadSession();
  }, [id]);

  // Request live WebRTC camera feed when toggled
  useEffect(() => {
    async function initCamera() {
      if (useLiveCamera && isVideoOn) {
        try {
          setCameraError(null);
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: isMicOn });
          mediaStreamRef.current = stream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
          setWebrtcPeerStatus('WebRTC Local Media Stream Active (Encrypted)');

          // Send WebRTC signaling ping
          if (id) {
            fetch(`/api/sessions/${id}/webrtc-signal`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sender: 'client', signalData: { type: 'OFFER_READY' } }),
            }).catch(() => {});
          }
        } catch (err: any) {
          console.warn('Media devices camera access unavailable or denied:', err);
          setCameraError('Camera access unavailable or restricted in browser frame.');
          setUseLiveCamera(false);
        }
      } else {
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => track.stop());
          mediaStreamRef.current = null;
        }
      }
    }
    initCamera();

    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [useLiveCamera, isVideoOn, isMicOn, id]);

  useEffect(() => {
    if (!sessionStarted || isCompleted) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsCompleted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionStarted, isCompleted]);

  const handleGenerateAiNotes = async () => {
    setLoadingAiNotes(true);
    try {
      const res = await fetch('/api/ai/session-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personalityName: session?.personality?.name || 'Marc Andreessen' }),
      });
      if (res.ok) {
        const data = await res.json();
        setAiNotes(data.notes);
      }
    } catch (e) {
      setAiNotes('• Key Takeaway: Focus on high-leverage decisions.\n• AI Strategy: Open-weights & sovereign compute.\n• Action Item: Schedule follow-up discussion on platform architecture.');
    } finally {
      setLoadingAiNotes(false);
    }
  };

  const handleRateSession = async (stars: number) => {
    setUserRating(stars);
    try {
      await fetch(`/api/sessions/${id}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: stars }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  if (loading || !session) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="h-8 w-40 rounded shimmer mb-6" />
        <div className="h-96 rounded-card shimmer" />
      </div>
    );
  }

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const personality = session.personality || {
    name: 'Marc Andreessen',
    handle: 'pmarca',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-24 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-xl sm:text-2xl text-foreground flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse-live" />
            Direct Access Session
          </h1>
          <p className="text-xs text-muted-foreground">1-on-1 Session with {personality.name}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-full bg-white/10 text-white text-xs font-mono font-medium flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-white/70" />
            {formatTimer(timeLeft)}
          </div>
          <div className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/70 flex items-center gap-1">
            <Shield className="w-3.5 h-3.5 text-white/80" />
            DRM Protected
          </div>
        </div>
      </div>

      {/* Main Video Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="relative aspect-video rounded-2xl bg-zinc-950 border border-white/10 overflow-hidden flex items-center justify-center group" data-testid="container-video-stage">
            {/* Stage Graphic / Visualizer */}
            {isVideoOn ? (
              <div className="relative w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-zinc-900 to-black">
                <div className="h-28 w-28 rounded-full border-2 border-white/20 overflow-hidden shadow-2xl mb-4">
                  <img src={personality.avatarUrl} alt={personality.name} className="w-full h-full object-cover" />
                </div>
                <p className="font-serif text-lg text-white font-medium">{personality.name}</p>
                <p className="text-xs text-white/50 mb-4">@{personality.handle}</p>
                {/* Audio visualizer effect */}
                <div className="flex items-center gap-1 h-6">
                  {[...Array(12)].map((_, i) => (
                    <div
                      key={i}
                      className="w-1 bg-white rounded-full animate-pulse"
                      style={{
                        height: `${Math.sin(i) * 16 + 10}px`,
                        animationDelay: `${i * 120}ms`,
                      }}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center text-white/40 gap-2">
                <VideoOff className="w-12 h-12" />
                <p className="text-xs">Camera Turned Off</p>
              </div>
            )}

            {/* PIP Local Camera Preview (WebRTC) */}
            {useLiveCamera && isVideoOn && (
              <div className="absolute top-4 right-4 z-20 w-36 sm:w-48 aspect-video rounded-xl overflow-hidden border-2 border-white/30 shadow-2xl bg-black">
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                <div className="absolute bottom-1 left-1 bg-black/70 px-1.5 py-0.5 rounded text-[9px] font-mono text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Local Cam
                </div>
              </div>
            )}

            {/* Status bar */}
            <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
              <span className="text-[10px] font-mono bg-black/60 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-full text-white/80 flex items-center gap-1.5">
                <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
                {webrtcPeerStatus}
              </span>
            </div>

            {/* In-Video Controls overlay */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-2.5 rounded-full bg-black/80 backdrop-blur-md border border-white/10">
              <button
                onClick={() => setIsMicOn(!isMicOn)}
                className={`p-3 rounded-full text-white transition-colors ${isMicOn ? 'bg-white/20 hover:bg-white/30' : 'bg-red-500/80 hover:bg-red-600'}`}
                title={isMicOn ? 'Mute Mic' : 'Unmute Mic'}
                data-testid="button-toggle-mic"
              >
                {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsVideoOn(!isVideoOn)}
                className={`p-3 rounded-full text-white transition-colors ${isVideoOn ? 'bg-white/20 hover:bg-white/30' : 'bg-red-500/80 hover:bg-red-600'}`}
                title={isVideoOn ? 'Turn Off Camera' : 'Turn On Camera'}
                data-testid="button-toggle-video"
              >
                {isVideoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setUseLiveCamera(!useLiveCamera)}
                className={`p-3 rounded-full text-white transition-colors ${useLiveCamera ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-white/10 hover:bg-white/20'}`}
                title={useLiveCamera ? 'Disable WebRTC Local Camera' : 'Enable WebRTC Local Camera Feed'}
                data-testid="button-toggle-camera-feed"
              >
                <Camera className="w-4 h-4" />
              </button>
              {!sessionStarted ? (
                <button
                  onClick={() => setSessionStarted(true)}
                  className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-medium hover:bg-white/90 transition-transform active:scale-95"
                  data-testid="button-start-session"
                >
                  Start Call
                </button>
              ) : (
                <button
                  onClick={() => setIsCompleted(true)}
                  className="px-5 py-2.5 rounded-full bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition-transform active:scale-95"
                  data-testid="button-end-session"
                >
                  End Call
                </button>
              )}
            </div>
          </div>
        </div>

        {/* AI Notes & Talking Points */}
        <div className="surface-card p-6 flex flex-col justify-between" data-testid="card-session-notes">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-lg text-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-white/80" />
                AI Session Companion
              </h2>
              <button
                onClick={handleGenerateAiNotes}
                disabled={loadingAiNotes}
                className="text-xs text-white/70 hover:text-white underline disabled:opacity-50"
              >
                {loadingAiNotes ? 'Generating...' : 'Refresh Notes'}
              </button>
            </div>

            <p className="text-xs text-muted-foreground mb-4">
              Real-time talking points and smart prompt summaries generated for {personality.name}:
            </p>

            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 min-h-[160px] text-xs leading-relaxed text-white/80 whitespace-pre-line">
              {aiNotes || (
                <span className="text-muted-foreground italic">
                  Click "Refresh Notes" to load AI-generated discussion prompts tailored for this session.
                </span>
              )}
            </div>
          </div>

          <div className="mt-6 border-t border-white/5 pt-4">
            <p className="text-[11px] text-muted-foreground">
              Session is encrypted & automatically published to your Creator Studio upon conclusion with DRM consent.
            </p>
          </div>
        </div>
      </div>

      {/* Completion Modal / Star Rating */}
      {isCompleted && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="surface-card p-8 max-w-md w-full text-center space-y-6 animate-fade-in" data-testid="modal-session-completed">
            <div className="w-16 h-16 rounded-full bg-white/10 text-white flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8" />
            </div>

            <div>
              <h2 className="font-serif text-2xl text-foreground mb-1">Session Concluded</h2>
              <p className="text-xs text-muted-foreground">
                Thank you for your session with {personality.name}. Please rate your experience:
              </p>
            </div>

            {/* Star Rating */}
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => handleRateSession(star)}
                  className={`p-2 transition-transform hover:scale-125 ${
                    userRating >= star ? 'text-amber-400' : 'text-white/20'
                  }`}
                  data-testid={`star-rating-${star}`}
                >
                  <Star className="w-7 h-7 fill-current" />
                </button>
              ))}
            </div>

            {userRating > 0 && (
              <p className="text-xs text-white/70">Rating saved! Recording now processing for marketplace export.</p>
            )}

            <Link
              href="/recordings"
              className="tap-target inline-flex w-full items-center justify-center rounded-pill bg-white text-black py-3.5 px-6 text-sm font-medium hover:scale-[1.02] active:scale-[0.98] transition-transform"
            >
              View Session Recording in Marketplace
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
