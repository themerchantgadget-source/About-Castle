import React, { useState, useEffect } from 'react';
import { Users, Plus, DollarSign, Clock, MessageSquare } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { GroupSession } from '../types';

export const GroupSessionsView: React.FC = () => {
  const [sessions, setSessions] = useState<GroupSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState<GroupSession | null>(null);

  // Form states
  const [topic, setTopic] = useState('');
  const [personalityId, setPersonalityId] = useState('1');
  const [contribution, setContribution] = useState('50');
  const [joinContribution, setJoinContribution] = useState('25');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadSessions() {
      try {
        const res = await fetch('/api/group-sessions');
        if (res.ok) {
          setSessions(await res.json());
        }
      } catch (e) {
        console.error('Failed to load group sessions', e);
      } finally {
        setLoading(false);
      }
    }
    loadSessions();
  }, []);

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setSubmitting(true);
    try {
      const cents = Math.round(parseFloat(contribution) * 100);
      const res = await fetch('/api/group-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personalityId: parseInt(personalityId),
          topic,
          contribution: cents,
        }),
      });
      if (res.ok) {
        const newSession = await res.json();
        setSessions([newSession, ...sessions]);
        setShowCreateModal(false);
        setTopic('');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSession) return;

    setSubmitting(true);
    try {
      const cents = Math.round(parseFloat(joinContribution) * 100);
      const res = await fetch(`/api/group-sessions/${selectedSession.id}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contribution: cents }),
      });
      if (res.ok) {
        const updated = await res.json();
        setSessions(sessions.map((s) => (s.id === updated.id ? updated : s)));
        setSelectedSession(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="h-8 w-48 rounded shimmer mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((n) => (
            <div key={n} className="h-64 rounded-card shimmer" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-xl sm:text-2xl text-foreground">Group Access Pools</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Pool funds with other participants to split access costs. Speaking time is allocated proportionally to contributions.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="tap-target inline-flex items-center gap-2 rounded-pill bg-white text-black py-3.5 px-6 text-sm font-medium transition-transform hover:scale-[1.02] active:scale-[0.98]"
          data-testid="button-create-group-session"
        >
          <Plus className="w-4 h-4" />
          Host New Group Pool
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sessions.map((s) => (
          <div
            key={s.id}
            className="surface-card p-6 flex flex-col justify-between"
            data-testid={`card-group-session-${s.id}`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> Host: {s.personalityName} (@{s.personalityHandle})
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-medium tracking-wide ${
                    s.status === 'open'
                      ? 'bg-white/10 text-white border border-white/20'
                      : 'bg-white/5 text-white/50'
                  }`}
                >
                  {s.status}
                </span>
              </div>

              <h2 className="font-serif text-lg text-foreground mb-4">{s.topic}</h2>

              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5 mb-6">
                <div>
                  <p className="text-[11px] text-muted-foreground">Total Pool Value</p>
                  <p className="text-lg font-serif text-foreground">{formatCurrency(s.totalPool)}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Participants</p>
                  <p className="text-lg font-serif text-foreground">
                    {s.turnsData?.length || 0} / {s.maxParticipants}
                  </p>
                </div>
              </div>

              {/* Turn allocation breakdown */}
              <div className="space-y-2 mb-6">
                <p className="text-xs font-medium text-white/70">Contributor Turn Allocation:</p>
                {s.turnsData?.map((turn, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs p-2 rounded-lg bg-white/5 border border-white/5"
                  >
                    <span className="text-white font-medium">{turn.name}</span>
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <span>{formatCurrency(turn.contribution)}</span>
                      <span className="text-white font-serif">{turn.turns} turns ({turn.speakingTime}s)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setSelectedSession(s)}
              disabled={s.status === 'full'}
              className="tap-target w-full flex items-center justify-center gap-2 rounded-pill bg-white text-black py-3 px-6 text-sm font-medium hover:scale-[1.01] active:scale-[0.98] transition-transform disabled:opacity-40"
              data-testid={`button-join-pool-${s.id}`}
            >
              <DollarSign className="w-4 h-4" />
              {s.status === 'full' ? 'Pool Reached Capacity' : 'Contribute & Join Pool'}
            </button>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="surface-card p-6 sm:p-8 max-w-lg w-full space-y-6 animate-fade-in">
            <h2 className="font-serif text-xl text-foreground">Host a Group Access Pool</h2>
            <form onSubmit={handleCreateSession} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-2">Target Personality</label>
                <select
                  value={personalityId}
                  onChange={(e) => setPersonalityId(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-card border border-white/10 text-foreground text-sm focus:outline-none"
                >
                  <option value="1">Marc Andreessen (@pmarca)</option>
                  <option value="2">Dr. Andrew Huberman (@hubermanlab)</option>
                  <option value="3">Naval Ravikant (@naval)</option>
                  <option value="6">Balaji Srinivasan (@balajis)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-2">Session Topic / Objective</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Sovereign Compute & On-Chain AI Systems"
                  className="w-full h-11 px-4 rounded-xl bg-card border border-white/10 text-foreground text-sm focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-2">Your Initial Contribution ($ USD)</label>
                <input
                  type="number"
                  min="10"
                  value={contribution}
                  onChange={(e) => setContribution(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-card border border-white/10 text-foreground text-sm focus:outline-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-5 py-2.5 rounded-full border border-white/10 text-xs text-white/70 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-white text-black text-xs font-medium hover:scale-105 transition-transform"
                >
                  {submitting ? 'Creating...' : 'Create Group Pool'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Join Modal */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="surface-card p-6 sm:p-8 max-w-lg w-full space-y-6 animate-fade-in">
            <h2 className="font-serif text-xl text-foreground">Contribute to Group Pool</h2>
            <p className="text-xs text-muted-foreground">{selectedSession.topic}</p>

            <form onSubmit={handleJoinSession} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-2">Contribution Amount ($ USD)</label>
                <input
                  type="number"
                  min="5"
                  value={joinContribution}
                  onChange={(e) => setJoinContribution(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-card border border-white/10 text-foreground text-sm focus:outline-none"
                  required
                />
                <p className="text-[11px] text-muted-foreground mt-2">
                  Estimated turns: ~{Math.max(1, Math.floor((parseFloat(joinContribution) || 0) / 10))} turns
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setSelectedSession(null)}
                  className="px-5 py-2.5 rounded-full border border-white/10 text-xs text-white/70 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-white text-black text-xs font-medium hover:scale-105 transition-transform"
                >
                  {submitting ? 'Processing...' : 'Confirm Contribution'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
