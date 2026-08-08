import React, { useState, useEffect } from 'react';
import { Wallet, ArrowUpRight, Clock, ShieldCheck, DollarSign, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { PayoutData } from '../types';

export const PayoutsView: React.FC = () => {
  const [payouts, setPayouts] = useState<PayoutData | null>(null);
  const [preSales, setPreSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [payoutRequested, setPayoutRequested] = useState(false);

  useEffect(() => {
    async function loadPayoutData() {
      try {
        const [pRes, psRes] = await Promise.all([
          fetch('/api/payouts'),
          fetch('/api/pre-sales'),
        ]);
        if (pRes.ok && psRes.ok) {
          setPayouts(await pRes.json());
          setPreSales(await psRes.json());
        }
      } catch (e) {
        console.error('Failed to load payout data', e);
      } finally {
        setLoading(false);
      }
    }
    loadPayoutData();
  }, []);

  const handleRequestPayout = () => {
    setPayoutRequested(true);
  };

  if (loading || !payouts) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="h-8 w-48 rounded shimmer mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 rounded-card shimmer" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-xl sm:text-2xl text-foreground">Revenue & Payout Studio</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Real-time direct access revenue breakdown, recording marketplace royalties, and escrow settlements.
          </p>
        </div>

        {payoutRequested ? (
          <div className="px-4 py-2.5 rounded-full bg-white/10 text-white text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-white" /> Payout Request Dispatched to Bank
          </div>
        ) : (
          <button
            onClick={handleRequestPayout}
            className="tap-target inline-flex items-center gap-2 rounded-pill bg-white text-black py-3.5 px-6 text-sm font-medium hover:scale-[1.02] active:scale-[0.98] transition-transform"
            data-testid="button-request-payout"
          >
            <Wallet className="w-4 h-4" />
            Instant Payout ({formatCurrency(payouts.pendingPayout)})
          </button>
        )}
      </div>

      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="surface-card p-5" data-testid="card-gross-earnings">
          <p className="text-xs text-muted-foreground mb-1">Gross Revenue</p>
          <p className="text-2xl font-serif text-foreground">{formatCurrency(payouts.totalEarnings)}</p>
          <p className="text-[10px] text-muted-foreground mt-2">Before revenue splits</p>
        </div>

        <div className="surface-card p-5" data-testid="card-net-earnings">
          <p className="text-xs text-muted-foreground mb-1">Net Earnings (Creator Share)</p>
          <p className="text-2xl font-serif text-foreground">{formatCurrency(payouts.netEarnings)}</p>
          <p className="text-[10px] text-white/70 mt-2">70% Personality / 10% Creator</p>
        </div>

        <div className="surface-card p-5" data-testid="card-pending-payout">
          <p className="text-xs text-muted-foreground mb-1">Pending Balance</p>
          <p className="text-2xl font-serif text-foreground">{formatCurrency(payouts.pendingPayout)}</p>
          <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Auto-settles in 7 days
          </p>
        </div>

        <div className="surface-card p-5" data-testid="card-platform-commission">
          <p className="text-xs text-muted-foreground mb-1">Platform Commission</p>
          <p className="text-2xl font-serif text-foreground">{formatCurrency(payouts.platformCommission)}</p>
          <p className="text-[10px] text-muted-foreground mt-2">20% Platform Fee</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Breakdown */}
        <div className="lg:col-span-2 space-y-6">
          <div className="surface-card p-6 sm:p-8" data-testid="card-revenue-streams">
            <h2 className="font-serif text-lg text-foreground mb-6">Revenue Streams</h2>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Recordings Marketplace Royalties</p>
                  <p className="text-xs text-muted-foreground">DRM-protected video view sales</p>
                </div>
                <p className="font-serif text-lg text-foreground">{formatCurrency(payouts.recordingRevenue)}</p>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Direct Session Fees & Urgency Skip</p>
                  <p className="text-xs text-muted-foreground">1-on-1 urgency sessions & auctions</p>
                </div>
                <p className="font-serif text-lg text-foreground">{formatCurrency(payouts.sessionRevenue)}</p>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Creator Recording Pre-Sales</p>
                  <p className="text-xs text-muted-foreground">Advance pre-orders on sessions</p>
                </div>
                <p className="font-serif text-lg text-foreground">{formatCurrency(payouts.preSaleRevenue)}</p>
              </div>
            </div>
          </div>

          {/* Pre-Sales List */}
          <div className="surface-card p-6 sm:p-8" data-testid="card-pre-sales">
            <h2 className="font-serif text-lg text-foreground mb-4">Active Session Pre-Sales</h2>
            {preSales.length === 0 ? (
              <p className="text-xs text-muted-foreground">No active pre-sales.</p>
            ) : (
              <div className="space-y-3">
                {preSales.map((ps) => (
                  <div
                    key={ps.id}
                    className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">{ps.recording?.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{ps.soldCount} pre-orders placed</p>
                    </div>
                    <div className="text-right">
                      <p className="font-serif text-base text-foreground">{formatCurrency(ps.price * ps.soldCount)}</p>
                      <span className="text-[10px] text-white/70 capitalize">{ps.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Revenue Split Model Sidebar */}
        <div className="surface-card p-6 flex flex-col justify-between" data-testid="card-split-model">
          <div>
            <h2 className="font-serif text-lg text-foreground mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-white" />
              Contractual Revenue Split
            </h2>
            <p className="text-xs text-muted-foreground mb-6">
              Automated smart payout split for every transaction executed through the About! direct-access engine:
            </p>

            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-white font-medium">Personality Share</span>
                  <span className="font-serif text-white">70%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-white w-[70%]" />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-white font-medium">Session Creator Share</span>
                  <span className="font-serif text-white">10%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-white/70 w-[10%]" />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-white font-medium">Platform Infrastructure</span>
                  <span className="font-serif text-white">20%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-white/40 w-[20%]" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-white/5 text-[11px] text-muted-foreground">
            Payouts processed directly via Stripe Connect / Direct Bank Transfer.
          </div>
        </div>
      </div>
    </div>
  );
};
