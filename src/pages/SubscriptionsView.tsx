import React, { useState, useEffect } from 'react';
import { CreditCard, Check, Shield, Sparkles, Zap } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { SubscriptionTierInfo, User } from '../types';
import { PostSessionReview } from '../components/PostSessionReview';

interface SubscriptionsViewProps {
  user?: User;
}

export const SubscriptionsView: React.FC<SubscriptionsViewProps> = ({ user }) => {
  const [tiers, setTiers] = useState<SubscriptionTierInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTier, setCurrentTier] = useState<string>(user?.tier || 'free');
  const [updatingTier, setUpdatingTier] = useState<string | null>(null);

  useEffect(() => {
    async function loadTiers() {
      try {
        const res = await fetch('/api/subscriptions/tiers');
        if (res.ok) {
          setTiers(await res.json());
        }
      } catch (e) {
        console.error('Failed to load subscription tiers', e);
      } finally {
        setLoading(false);
      }
    }
    loadTiers();
  }, []);

  const handleUpgrade = async (tierName: string) => {
    setUpdatingTier(tierName);
    try {
      const res = await fetch('/api/subscriptions/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier: tierName }),
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentTier(data.tier);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingTier(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="h-8 w-48 rounded shimmer mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-96 rounded-card shimmer" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 animate-fade-in">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="font-serif text-2xl sm:text-3xl text-foreground mb-3">Membership Tiers</h1>
        <p className="text-sm text-muted-foreground">
          Choose your access level. Subscriptions unlock higher monthly recording quotas, priority queue placement multipliers, and zero-commission creator pre-sales.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {tiers.map((t) => {
          const isCurrent = currentTier === t.tier;

          return (
            <div
              key={t.tier}
              className={`surface-card p-6 sm:p-8 flex flex-col justify-between relative ${
                t.tier === 'premium' ? 'border-white/30 bg-white/[0.04]' : ''
              }`}
              data-testid={`card-tier-${t.tier}`}
            >
              {t.tier === 'premium' && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white text-black text-[10px] uppercase tracking-wider font-medium">
                  Most Popular
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-xl text-foreground">{t.name}</h2>
                  {isCurrent && (
                    <span className="px-2.5 py-1 rounded-full bg-white/10 text-white text-[10px] font-medium border border-white/20">
                      Active Plan
                    </span>
                  )}
                </div>

                <div className="mb-6">
                  <span className="font-serif text-3xl text-foreground font-medium">
                    {t.monthlyCost === 0 ? 'Free' : formatCurrency(t.monthlyCost)}
                  </span>
                  {t.monthlyCost > 0 && <span className="text-xs text-muted-foreground"> / month</span>}
                </div>

                <p className="text-xs text-white/80 font-medium mb-4 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-white" />
                  {t.recordingQuota} recording views / month
                </p>

                <div className="space-y-3 border-t border-white/5 pt-4 mb-6">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Features Included:</p>
                  {t.features.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-white/80">
                      <Check className="w-4 h-4 text-white flex-shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleUpgrade(t.tier)}
                disabled={isCurrent || updatingTier === t.tier}
                className={`tap-target w-full py-3.5 px-6 rounded-pill text-xs font-medium transition-all ${
                  isCurrent
                    ? 'bg-white/10 text-white/40 cursor-default'
                    : t.tier === 'premium'
                    ? 'bg-white text-black hover:scale-[1.02] active:scale-[0.98]'
                    : 'bg-white/10 text-white/40'
                }`}
                data-testid={`button-select-tier-${t.tier}`}
              >
                {isCurrent
                  ? 'Current Subscription'
                  : updatingTier === t.tier
                  ? 'Updating...'
                  : `Upgrade to ${t.name}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Completed Sessions Dashboard & Post-Session Rating Component */}
      <div className="mt-16 pt-12 border-t border-white/10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-[#F5F2EB] tracking-tight">
              Completed Sessions & Quality Audits
            </h2>
            <p className="text-xs text-white/50">
              Manage completed direct access consultations, rate experience quality, and audit verified escrow releases.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              3 Completed Consultations
            </span>
          </div>
        </div>

        {/* Embedded Post-Session Rating & Quality Review Component */}
        <PostSessionReview
          sessionId={1}
          personalityId={1}
          personalityName="Marc Andreessen"
          showDashboard={true}
        />
      </div>
    </div>
  );
};
