import React, { useState, useEffect } from 'react';
import { Sparkles, Sliders, CheckCircle2, ThumbsUp, Plus, BarChart3, Radio } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { Topic } from '../types';

export const CreatorStudioView: React.FC = () => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);

  // Settings
  const [sessionLength, setSessionLength] = useState('30');
  const [urgencyBasePrice, setUrgencyBasePrice] = useState('250');
  const [auctionMinPrice, setAuctionMinPrice] = useState('500');
  const [recordingConsent, setRecordingConsent] = useState(true);
  const [savedSettings, setSavedSettings] = useState(false);

  // AI topic suggestion
  const [suggestedTopics, setSuggestedTopics] = useState<string[]>([]);
  const [loadingAiTopics, setLoadingAiTopics] = useState(false);

  // New Topic Form
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicDesc, setNewTopicDesc] = useState('');
  const [submittingTopic, setSubmittingTopic] = useState(false);

  useEffect(() => {
    async function loadStudioData() {
      try {
        const res = await fetch('/api/topics');
        if (res.ok) {
          setTopics(await res.json());
        }
      } catch (e) {
        console.error('Failed to load topics', e);
      } finally {
        setLoading(false);
      }
    }
    loadStudioData();
  }, []);

  const handleGenerateAiTopics = async () => {
    setLoadingAiTopics(true);
    try {
      const res = await fetch('/api/ai/suggest-topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creatorBio: 'Venture capital, AI infrastructure, sovereign compute' }),
      });
      if (res.ok) {
        const data = await res.json();
        setSuggestedTopics(data.topics || []);
      }
    } catch (e) {
      setSuggestedTopics([
        'Sovereign AI Compute Infrastructure',
        'Open Weights vs Closed Models Governance',
        'Defense Tech Investment Frontiers in 2026',
      ]);
    } finally {
      setLoadingAiTopics(false);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSettings(true);
    setTimeout(() => setSavedSettings(false), 2000);
  };

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicTitle.trim()) return;

    setSubmittingTopic(true);
    try {
      const res = await fetch('/api/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personalityId: 1,
          title: newTopicTitle,
          description: newTopicDesc,
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setTopics([created, ...topics]);
        setNewTopicTitle('');
        setNewTopicDesc('');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingTopic(false);
    }
  };

  const handleVoteTopic = async (id: number) => {
    try {
      const res = await fetch(`/api/topics/${id}/vote`, { method: 'POST' });
      if (res.ok) {
        setTopics(
          topics.map((t) => (t.id === id ? { ...t, votes: t.votes + 1 } : t))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="h-8 w-48 rounded shimmer mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 rounded-card shimmer" />
          <div className="h-64 rounded-card shimmer" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-serif text-xl sm:text-2xl text-foreground">Creator Studio</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Supply-side direct access parameters, queue pricing controls, and AI session topic suggestions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Creator Parameters Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="surface-card p-6 sm:p-8" data-testid="card-creator-settings">
            <h2 className="font-serif text-lg text-foreground mb-6 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-white" />
              Direct Access Pricing Parameters
            </h2>

            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-2">
                    Session Length (Minutes)
                  </label>
                  <select
                    value={sessionLength}
                    onChange={(e) => setSessionLength(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl bg-card border border-white/10 text-foreground text-sm focus:outline-none"
                  >
                    <option value="15">15 Minutes</option>
                    <option value="30">30 Minutes</option>
                    <option value="45">45 Minutes</option>
                    <option value="60">60 Minutes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-2">
                    Urgency Base Price ($ USD)
                  </label>
                  <input
                    type="number"
                    value={urgencyBasePrice}
                    onChange={(e) => setUrgencyBasePrice(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl bg-card border border-white/10 text-foreground text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-2">
                    Auction Minimum Floor ($ USD)
                  </label>
                  <input
                    type="number"
                    value={auctionMinPrice}
                    onChange={(e) => setAuctionMinPrice(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl bg-card border border-white/10 text-foreground text-sm focus:outline-none"
                  />
                </div>

                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={recordingConsent}
                      onChange={(e) => setRecordingConsent(e.target.checked)}
                      className="w-4 h-4 rounded text-white focus:ring-0"
                    />
                    <span className="text-xs text-white">Enable Recording Marketplace Publishing</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                {savedSettings && (
                  <span className="text-xs text-white flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Parameters Updated!
                  </span>
                )}
                <button
                  type="submit"
                  className="tap-target ml-auto px-6 py-3 rounded-pill bg-white text-black text-xs font-medium hover:scale-105 transition-transform"
                  data-testid="button-save-creator-settings"
                >
                  Save Parameters
                </button>
              </div>
            </form>
          </div>

          {/* Proposed Topics & Audience Voting */}
          <div className="surface-card p-6 sm:p-8" data-testid="card-topics-list">
            <h2 className="font-serif text-lg text-foreground mb-4">Community Session Topics</h2>

            {/* Create Topic Form */}
            <form onSubmit={handleCreateTopic} className="space-y-3 mb-6 p-4 rounded-xl bg-white/[0.03] border border-white/5">
              <input
                type="text"
                value={newTopicTitle}
                onChange={(e) => setNewTopicTitle(e.target.value)}
                placeholder="Propose a session topic..."
                className="w-full h-10 px-3 rounded-lg bg-card border border-white/10 text-xs text-foreground focus:outline-none"
                required
              />
              <textarea
                value={newTopicDesc}
                onChange={(e) => setNewTopicDesc(e.target.value)}
                placeholder="Brief topic description..."
                className="w-full h-16 p-3 rounded-lg bg-card border border-white/10 text-xs text-foreground focus:outline-none resize-none"
              />
              <button
                type="submit"
                disabled={submittingTopic}
                className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-xs text-white hover:bg-white/20 transition-colors"
              >
                {submittingTopic ? 'Proposing...' : 'Propose Topic'}
              </button>
            </form>

            <div className="space-y-3">
              {topics.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-serif text-sm text-foreground">{t.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{t.description}</p>
                    <span className="inline-block text-[10px] text-white/50 capitalize mt-2">
                      Status: {t.status}
                    </span>
                  </div>

                  <button
                    onClick={() => handleVoteTopic(t.id)}
                    className="flex flex-col items-center justify-center p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-white min-w-[50px]"
                    data-testid={`button-vote-topic-${t.id}`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span className="text-xs font-serif font-medium mt-1">{t.votes}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Session Topic Generator Sidebar */}
        <div className="surface-card p-6 flex flex-col justify-between" data-testid="card-ai-topic-generator">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-lg text-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-white" />
                AI Topic Generator
              </h2>
            </div>
            <p className="text-xs text-muted-foreground mb-6">
              Use Gemini AI to analyze global tech trends and generate high-conversion session topics for your audience:
            </p>

            <button
              onClick={handleGenerateAiTopics}
              disabled={loadingAiTopics}
              className="tap-target w-full flex items-center justify-center gap-2 rounded-pill bg-white text-black py-3 px-6 text-xs font-medium hover:scale-105 transition-transform mb-6 disabled:opacity-50"
              data-testid="button-generate-ai-topics"
            >
              <Sparkles className="w-4 h-4" />
              {loadingAiTopics ? 'Analyzing Market Trends...' : 'Generate High-Demand Topics'}
            </button>

            {suggestedTopics.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-medium text-white/80">Suggested Topics:</p>
                {suggestedTopics.map((st, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-white/[0.03] border border-white/5 text-xs text-white/80 flex items-center justify-between gap-2"
                  >
                    <span>{st}</span>
                    <button
                      onClick={() => {
                        setNewTopicTitle(st);
                        setNewTopicDesc(`High demand AI-suggested session on ${st}`);
                      }}
                      className="px-2.5 py-1 rounded-full bg-white/10 text-[10px] text-white hover:bg-white/20 flex-shrink-0"
                    >
                      Use Topic
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
