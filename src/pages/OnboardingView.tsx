import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link } from 'wouter';
import {
  Search,
  Globe,
  Mic,
  Plus,
  ArrowLeft,
  MapPin,
  Lock,
  X,
  Check,
  Zap,
  Shield,
  Play,
  Users,
  TrendingUp,
  Sparkles,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';

export const OnboardingView: React.FC = () => {
  const [, setLocation] = useLocation();

  // Search & Navigation state
  const [view, setView] = useState<'home' | 'results'>('home');
  const [query, setQuery] = useState('');
  const [searchTopic, setSearchTopic] = useState('Find a technical co-founder');

  // Dynamic Prompt State
  const prompts = [
    'Find a technical co-founder',
    'Looking for legal protection',
    'Pitch my seed round to a VC',
    'Consult an HR expert on hiring',
    'Get mentorship from an Educator',
  ];
  const [promptIndex, setPromptIndex] = useState(0);
  const [fadePrompt, setFadePrompt] = useState(false);

  // 3D Image Stack State
  const [stackOffset, setStackOffset] = useState(0);

  // Upgrade Gate Bottom Sheet & Subscription Modal
  const [showUpgradeGate, setShowUpgradeGate] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [selectedModalTier, setSelectedModalTier] = useState<'free' | 'basic' | 'premium'>('premium');
  const [modalIsYearly, setModalIsYearly] = useState(true);

  // Creators in 3D Stack
  const stackCreators = [
    {
      name: 'Marcus & Co. Law',
      role: 'Corporate IP & Patent Law',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
    },
    {
      name: 'Sarah Jenkins, Esq.',
      role: 'Startup Legal Defense',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    },
    {
      name: 'Alex Rivera',
      role: 'Ex-Stripe Tech Lead & VC',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80',
    },
    {
      name: 'Dr. Elena Rostova',
      role: 'AI Ethics Educator & Researcher',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
    },
    {
      name: 'David Chen',
      role: 'Senior Technical Recruiter / HR',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    },
  ];

  // Rotate prompts every 4 seconds
  useEffect(() => {
    if (view !== 'home') return;
    const interval = setInterval(() => {
      setFadePrompt(true);
      setTimeout(() => {
        setPromptIndex((prev) => (prev + 1) % prompts.length);
        setFadePrompt(false);
      }, 400);
    }, 4000);
    return () => clearInterval(interval);
  }, [view]);

  // Rotate 3D Stack every 3.5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setStackOffset((prev) => (prev + 1) % stackCreators.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [stackCreators.length]);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const activeSearch = query.trim() || prompts[promptIndex];
    setSearchTopic(activeSearch);
    setView('results');
  };

  const handleConnectUser = (tier: 'premium' | 'basic', id: number) => {
    if (tier === 'premium') {
      setShowUpgradeGate(true);
    } else {
      setLocation(`/personality/${id}`);
    }
  };

  return (
    <div className="relative min-h-[100dvh] w-full bg-[#131110] text-[#F5F2EB] font-sans antialiased overflow-x-hidden flex justify-center safe-top-padding">
      <div className="w-full max-w-md min-h-[100dvh] relative flex flex-col justify-between border-x border-white/5 bg-[#131110]">
        
        {/* --- VIEW 1: GROUNDED COMMAND WIDGET HOME --- */}
        {view === 'home' && (
          <main className="flex-1 flex flex-col justify-between p-0 animate-fade-in">
            {/* Top Bar Header */}
            <header className="px-6 py-4 flex items-center justify-between z-10 border-b border-white/5">
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold tracking-tight text-white">About!</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-white/70 border border-white/10">
                  Global Directory
                </span>
              </div>
              <button
                onClick={() => setLocation('/marketplace')}
                className="text-xs font-mono text-white/70 hover:text-white transition-colors flex items-center gap-1"
                data-testid="link-explore-marketplace"
              >
                Marketplace <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </header>

            {/* Top Section: 3D Stack & Prompt */}
            <div className="flex-1 flex flex-col items-center justify-center px-6 py-6">
              {/* 3D Stack Container */}
              <div className="relative h-60 w-full flex items-center justify-center perspective-1000 mb-8">
                {stackCreators.map((creator, i) => {
                  const effectiveIndex = (i + stackOffset) % stackCreators.length;
                  let positionStyle = '';
                  let opacityStyle = 0;
                  let zIndex = 1;

                  if (effectiveIndex === 0) {
                    positionStyle = 'scale-115 translate-z-0 z-30 border-white/30 opacity-100 shadow-2xl';
                    opacityStyle = 1;
                    zIndex = 30;
                  } else if (effectiveIndex === 1) {
                    positionStyle = 'translate-x-[85px] -translate-z-[100px] -rotate-y-12 scale-90 z-20 border-white/15 opacity-40';
                    opacityStyle = 0.4;
                    zIndex = 20;
                  } else if (effectiveIndex === stackCreators.length - 1) {
                    positionStyle = '-translate-x-[85px] -translate-z-[100px] rotate-y-12 scale-90 z-20 border-white/15 opacity-40';
                    opacityStyle = 0.4;
                    zIndex = 20;
                  } else {
                    positionStyle = '-translate-z-[200px] scale-75 z-10 border-white/5 opacity-0';
                    opacityStyle = 0;
                    zIndex = 10;
                  }

                  return (
                    <div
                      key={creator.name}
                      style={{ zIndex }}
                      className={`absolute h-40 w-40 rounded-3xl overflow-hidden border transition-all duration-700 ease-out ${positionStyle}`}
                      data-testid={`card-stack-${i}`}
                    >
                      <img src={creator.avatar} alt={creator.name} className="h-full w-full object-cover grayscale-[10%] contrast-[110%]" />
                      {effectiveIndex === 0 && (
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#131110]/90 border border-white/20 text-[10px] font-mono text-white tracking-wider flex items-center gap-1.5 uppercase shadow-md">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> LIVE
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Dynamic Prompts & "WHAT ARE YOU ABOUT?" */}
              <div className="text-center h-28 flex flex-col justify-center gap-3">
                <h1
                  className={`text-2xl sm:text-3xl font-semibold text-[#F5F2EB] tracking-tight leading-tight transition-all duration-400 ${
                    fadePrompt ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'
                  }`}
                  data-testid="text-dynamic-prompt"
                >
                  {prompts[promptIndex]}
                </h1>
                <p className="font-mono text-xs text-white/50 tracking-[0.2em] uppercase">
                  WHAT ARE YOU ABOUT?
                </p>
              </div>
            </div>

            {/* Grounded Claude-Style Command Panel */}
            <div className="bg-[#1E1C1A] rounded-[28px] p-5 mx-3 mb-6 shadow-2xl border border-white/10 flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <span className="text-xs text-[#F5F2EB] font-medium">Get more with Basic Ledger</span>
                <button
                  onClick={() => setShowSubscriptionModal(true)}
                  className="px-3.5 py-1.5 rounded-full border border-white/30 text-xs font-semibold text-white hover:bg-white hover:text-black transition-colors"
                  data-testid="button-panel-upgrade"
                >
                  Upgrade
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className="mb-6">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="•—Direct—Access—o"
                  className="w-full bg-transparent border-none text-xl font-sans text-white placeholder:text-white/40 focus:outline-none"
                  data-testid="input-command-search"
                />
              </form>

              <div className="flex items-center justify-between pt-2 border-t border-white/5">
                <div className="flex items-center gap-3">
                  <Globe className="w-4 h-4 text-white/70" />
                  <span className="text-xs text-white/60 font-medium">Global Network</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleSearchSubmit()}
                    className="p-2 rounded-full bg-white text-black hover:scale-105 active:scale-95 transition-transform"
                    title="Search Directory"
                    data-testid="button-execute-search"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </main>
        )}

        {/* --- VIEW 2: SEARCH RESULTS PAGE --- */}
        {view === 'results' && (
          <main className="flex-1 flex flex-col bg-[#131110] animate-fade-in z-20">
            <div className="p-6 border-b border-white/10">
              <button
                onClick={() => setView('home')}
                className="text-xs font-mono text-white/60 hover:text-white flex items-center gap-1.5 uppercase tracking-wider mb-4"
                data-testid="button-results-back"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>

              <h2 className="text-2xl font-semibold text-white mb-2">{searchTopic}</h2>
              <div className="inline-flex items-center gap-2 font-mono text-xs text-white/60 bg-white/5 px-3 py-1 rounded-full border border-white/10">
                <MapPin className="w-3 h-3 text-emerald-400" /> Routed via IP • New York Area
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Premium Result 1 */}
              <div
                onClick={() => handleConnectUser('premium', 1)}
                className="today-card cursor-pointer transition-transform hover:scale-[1.01]"
                data-testid="card-result-1"
              >
                <div className="today-app-row">
                  <img
                    src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80"
                    alt="Marcus"
                    className="today-app-icon rounded-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-[15px] font-bold text-white truncate">Marcus & Co. Law</p>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-amber-500/50 text-amber-400 bg-amber-500/10 uppercase font-semibold">
                        Premium
                      </span>
                    </div>
                    <p className="text-[12.5px] text-white/50 truncate mt-0.5">Corporate IP & Patent Law</p>
                  </div>
                  <button className="today-pill-btn-white flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-black" /> Get
                  </button>
                </div>
              </div>

              {/* Premium Result 2 */}
              <div
                onClick={() => handleConnectUser('premium', 2)}
                className="today-card cursor-pointer transition-transform hover:scale-[1.01]"
                data-testid="card-result-2"
              >
                <div className="today-app-row">
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80"
                    alt="Sarah"
                    className="today-app-icon rounded-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-[15px] font-bold text-white truncate">Sarah Jenkins, Esq.</p>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-amber-500/50 text-amber-400 bg-amber-500/10 uppercase font-semibold">
                        Premium
                      </span>
                    </div>
                    <p className="text-[12.5px] text-white/50 truncate mt-0.5">Startup Legal Defense & Venture Counsel</p>
                  </div>
                  <button className="today-pill-btn-white flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-black" /> Get
                  </button>
                </div>
              </div>

              {/* Basic Result 1 */}
              <div
                onClick={() => handleConnectUser('basic', 1)}
                className="today-card cursor-pointer transition-transform hover:scale-[1.01]"
                data-testid="card-result-3"
              >
                <div className="today-app-row">
                  <img
                    src="https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80"
                    alt="Alex"
                    className="today-app-icon rounded-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-[15px] font-bold text-white truncate">Alex Rivera</p>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-white/20 text-white/70 bg-white/5 uppercase font-semibold">
                        Basic
                      </span>
                    </div>
                    <p className="text-[12.5px] text-white/50 truncate mt-0.5">Ex-Stripe Tech Lead & Co-Founder</p>
                  </div>
                  <button className="today-pill-btn-white">
                    Get
                  </button>
                </div>
              </div>
            </div>
          </main>
        )}

        {/* --- UPGRADE GATE BOTTOM SHEET --- */}
        {showUpgradeGate && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-md bg-[#131110] border-t border-white/15 rounded-t-[32px] p-8 text-center animate-slide-up">
              <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-6" />
              <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto mb-4">
                <Lock className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Unlock Premium Access</h3>
              <p className="text-sm text-white/60 mb-8 leading-relaxed">
                You need a Basic Ledger subscription to connect with Premium professionals in the global directory.
              </p>
              <button
                onClick={() => {
                  setShowUpgradeGate(false);
                  setShowSubscriptionModal(true);
                }}
                className="tap-target w-full py-4 rounded-full bg-white text-black font-semibold text-base hover:scale-[1.02] active:scale-[0.98] transition-transform"
                data-testid="button-gate-upgrade"
              >
                Upgrade to Basic — $9.99/mo
              </button>
              <button
                onClick={() => setShowUpgradeGate(false)}
                className="mt-3 text-xs text-white/40 hover:text-white transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* --- SWIPEABLE TIER CAROUSEL SUBSCRIPTION MODAL --- */}
        {showSubscriptionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
            <div className="w-full max-w-md bg-[#131110] border border-white/15 rounded-[32px] p-6 text-foreground flex flex-col justify-between max-h-[90vh] overflow-y-auto relative">
              <button
                onClick={() => setShowSubscriptionModal(false)}
                className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                data-testid="button-close-subscription-modal"
              >
                <X className="w-4 h-4" />
              </button>

              <div>
                <h3 className="font-serif text-2xl text-center text-white mb-1">Choose Access Level</h3>
                <p className="text-xs text-center text-muted-foreground mb-6">
                  Select your tier on the About! Global Ledger
                </p>

                {/* Tier Selector Pills */}
                <div className="flex bg-white/5 rounded-full p-1 border border-white/10 mb-6">
                  {(['free', 'basic', 'premium'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setSelectedModalTier(t)}
                      className={`flex-1 py-2 text-xs font-semibold rounded-full capitalize transition-all ${
                        selectedModalTier === t ? 'bg-white text-black shadow-md' : 'text-white/60 hover:text-white'
                      }`}
                      data-testid={`pill-modal-tier-${t}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {/* Glassmorphic Features Card */}
                <div className="p-6 rounded-2xl bg-white/[0.04] border border-white/10 space-y-4 mb-6">
                  {selectedModalTier === 'free' && (
                    <>
                      <h4 className="text-lg font-serif text-white">Free Ledger</h4>
                      <p className="text-xs text-muted-foreground">For patience and basic discovery</p>
                      <ul className="space-y-2.5 text-xs text-white/80 border-t border-white/5 pt-4">
                        <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Browse global directory</li>
                        <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Join any Free Queue</li>
                        <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> 3 basic recordings / month</li>
                      </ul>
                    </>
                  )}

                  {selectedModalTier === 'basic' && (
                    <>
                      <h4 className="text-lg font-serif text-white">Basic Ledger</h4>
                      <p className="text-xs text-muted-foreground">For active networking & directory access</p>
                      <ul className="space-y-2.5 text-xs text-white/80 border-t border-white/5 pt-4">
                        <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Unlock Premium Directory Search</li>
                        <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Access to Group Sessions</li>
                        <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> 8 premium recordings / month</li>
                      </ul>
                    </>
                  )}

                  {selectedModalTier === 'premium' && (
                    <>
                      <h4 className="text-lg font-serif text-white">Premium Ledger</h4>
                      <p className="text-xs text-muted-foreground">Priority routing & zero platform fees</p>
                      <ul className="space-y-2.5 text-xs text-white/80 border-t border-white/5 pt-4">
                        <li className="flex items-center gap-2"><Check className="w-4 h-4 text-amber-400" /> Zero platform commission on skips</li>
                        <li className="flex items-center gap-2"><Check className="w-4 h-4 text-amber-400" /> Priority push notification alerts</li>
                        <li className="flex items-center gap-2"><Check className="w-4 h-4 text-amber-400" /> 20 premium recordings / month</li>
                        <li className="flex items-center gap-2"><Check className="w-4 h-4 text-amber-400" /> Featured placement in directory</li>
                      </ul>
                    </>
                  )}
                </div>

                {/* Billing Toggles */}
                {selectedModalTier !== 'free' && (
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <div
                      onClick={() => setModalIsYearly(false)}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                        !modalIsYearly ? 'bg-white/10 border-white' : 'bg-white/5 border-white/10 opacity-60'
                      }`}
                    >
                      <p className="text-[10px] text-muted-foreground">Pay Monthly</p>
                      <p className="font-mono text-base text-white font-medium">
                        {selectedModalTier === 'basic' ? '$9.99' : '$29.99'}
                      </p>
                    </div>

                    <div
                      onClick={() => setModalIsYearly(true)}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all relative ${
                        modalIsYearly ? 'bg-white/10 border-white' : 'bg-white/5 border-white/10 opacity-60'
                      }`}
                    >
                      <span className="absolute -top-2 right-2 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[9px] font-mono">
                        SAVE 16%
                      </span>
                      <p className="text-[10px] text-muted-foreground">Pay Yearly</p>
                      <p className="font-mono text-base text-white font-medium">
                        {selectedModalTier === 'basic' ? '$99.90' : '$299.88'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setShowSubscriptionModal(false);
                  setLocation('/subscriptions');
                }}
                className="tap-target w-full py-4 rounded-full bg-white text-black font-semibold text-sm hover:scale-[1.02] active:scale-[0.98] transition-transform"
                data-testid="button-modal-confirm-tier"
              >
                {selectedModalTier === 'free' ? 'Continue on Free Ledger' : `Confirm ${selectedModalTier.toUpperCase()} Plan`}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
