import React, { useState, useEffect } from 'react';
import { useRoute, Link } from 'wouter';
import { Gavel, Clock, History, AlertCircle, ShieldCheck } from 'lucide-react';
import { formatCurrency, formatCountdown, triggerHaptic } from '../lib/utils';
import { Auction, Bid } from '../types';

export const AuctionView: React.FC = () => {
  const [, params] = useRoute<{ id: string }>('/auction/:id');
  const id = params?.id;
  const [auctionData, setAuctionData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  useEffect(() => {
    async function loadAuction() {
      if (!id) return;
      try {
        const res = await fetch(`/api/auctions/${id}`);
        if (res.ok) {
          const data = await res.json();
          setAuctionData(data);
          const minRequired = (data.currentBid || data.minBid || 50000) + 5000;
          setBidAmount((minRequired / 100).toString());
        }
      } catch (e) {
        console.error('Failed to load auction', e);
      } finally {
        setLoading(false);
      }
    }
    loadAuction();
    const interval = setInterval(loadAuction, 5000);
    return () => clearInterval(interval);
  }, [id]);

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic(25);
    if (!id || !auctionData) return;


    setErrorMsg('');
    setSuccessMsg('');

    const cents = Math.round(parseFloat(bidAmount) * 100);
    if (isNaN(cents) || cents <= (auctionData.currentBid || auctionData.minBid)) {
      setErrorMsg(`Bid must be greater than current bid (${formatCurrency(auctionData.currentBid || auctionData.minBid)})`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/auctions/${id}/bid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: cents }),
      });
      const resData = await res.json();
      if (!res.ok) {
        setErrorMsg(resData.error || 'Failed to place bid');
      } else {
        setSuccessMsg(`Bid placed successfully! You are now top bidder at ${formatCurrency(cents)}.`);
        // Reload auction
        const updated = await fetch(`/api/auctions/${id}`);
        if (updated.ok) setAuctionData(await updated.json());
      }
    } catch (e) {
      setErrorMsg('Failed to place bid. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !auctionData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="h-8 w-40 rounded shimmer mb-6" />
        <div className="h-64 rounded-card shimmer" />
      </div>
    );
  }

  const currentHighest = auctionData.currentBid || auctionData.minBid;
  const bidsList: Bid[] = auctionData.bids || [];

  return (
    <div className="max-w-4xl mx-auto h-[100dvh] flex flex-col pb-4 animate-fade-in safe-top-padding overflow-hidden">
      <div className="px-4 sm:px-6 shrink-0 h-[50vh] pb-6 flex flex-col">
        {/* Creator Auction Profile Hero Card (Full Upper Half Display) */}
        <div className="today-card flex-1 flex flex-col mb-0" data-testid="card-auction-hero">
          <div
            className="today-card-hero-media pt-safe-hero flex-1 relative flex flex-col justify-end min-h-0 h-auto"
            style={{
              backgroundImage: `url(${auctionData.personalityAvatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1200&q=80'})`,
            }}
          >
            <div className="absolute top-4 left-4 z-20">
              <Link
                href={`/personality/${auctionData.personalityId}`}
                className="text-xs text-white/70 hover:text-white inline-flex items-center gap-1 transition-colors font-mono backdrop-blur-md bg-black/30 px-3 py-1.5 rounded-full border border-white/10"
              >
                ← Back to {auctionData.personalityName}'s Profile
              </Link>
            </div>
            <div className="today-card-overlay" />
            <div className="relative z-10 space-y-2">
              <p className="today-card-eyebrow flex items-center gap-1.5 text-amber-300">
                <Gavel className="w-4 h-4 text-amber-300" /> DIRECT ACCESS AUCTION • @{auctionData.personalityHandle}
              </p>
              <h1 className="today-card-headline text-3xl sm:text-5xl">
                {auctionData.topic || `Session with ${auctionData.personalityName}`}
              </h1>
              <p className="today-card-subcopy text-sm sm:text-lg">
                Host: {auctionData.personalityName} (@{auctionData.personalityHandle})
              </p>
            </div>
          </div>
  
          <div className="today-app-row shrink-0">
            <div className="today-app-icon rounded-full overflow-hidden bg-white/10 flex items-center justify-center font-bold text-xl text-white border-2 border-white/30">
              {auctionData.personalityAvatarUrl ? (
                <img src={auctionData.personalityAvatarUrl} alt={auctionData.personalityName} className="h-full w-full object-cover" />
              ) : (
                auctionData.personalityName?.[0] || 'A'
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-medium text-white/40 truncate">@{auctionData.personalityHandle}</p>
              <p className="text-[15px] sm:text-base font-bold text-white truncate leading-tight">{auctionData.personalityName}</p>
              <p className="text-[12.5px] sm:text-sm text-amber-400 font-mono truncate mt-0.5">
                High Bid: {formatCurrency(currentHighest)}
              </p>
            </div>
            <a href="#bid-form" className="today-pill-btn-white" data-testid="button-place-bid-header">
              Place Bid
            </a>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Auction Panel */}
        <div className="lg:col-span-2 space-y-6">
          <div className="surface-card p-6 sm:p-8" data-testid="card-auction-detail">
            <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider mb-2">
              <Gavel className="w-4 h-4 text-white" />
              Direct Access Session Auction
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl text-foreground mb-2">
              {auctionData.topic || `Session with ${auctionData.personalityName}`}
            </h1>
            <p className="text-sm text-muted-foreground mb-6">
              Host: <span className="text-foreground font-medium">{auctionData.personalityName}</span> (@{auctionData.personalityHandle})
            </p>

            <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/5 mb-8">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Current Highest Bid</p>
                <p className="text-2xl font-serif text-foreground" data-testid="text-current-bid">
                  {formatCurrency(currentHighest)}
                </p>
                {auctionData.currentBidderName && (
                  <p className="text-xs text-muted-foreground mt-1">
                    By <span className="text-foreground">{auctionData.currentBidderName}</span>
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Time Remaining</p>
                <p className="text-2xl font-serif text-foreground flex items-center gap-2">
                  <Clock className="w-5 h-5 text-white/70" />
                  {formatCountdown(auctionData.endsAt)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">{auctionData.bidsCount || bidsList.length} bids placed</p>
              </div>
            </div>

            {/* Place Bid Form */}
            <form onSubmit={handlePlaceBid} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-2">
                  Your Bid Amount ($ USD)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-serif">$</span>
                  <input
                    type="number"
                    step="10"
                    min={(currentHighest / 100) + 1}
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    className="w-full h-12 pl-8 pr-4 rounded-xl bg-card border border-white/[0.12] text-foreground font-serif text-lg focus:outline-none focus:border-white/40"
                    placeholder="Enter bid amount"
                    data-testid="input-bid-amount"
                  />
                </div>
              </div>

              {/* Quick increment buttons */}
              <div className="flex gap-2">
                {[50, 100, 250, 500].map((inc) => (
                  <button
                    key={inc}
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      const cur = parseFloat(bidAmount) || Math.floor(currentHighest / 100);
                      setBidAmount((cur + inc).toString());
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white/80 hover:bg-white/10 transition-colors"
                  >
                    +${inc}
                  </button>
                ))}
              </div>

              {errorMsg && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {errorMsg}
                </div>
              )}

              {successMsg && (
                <div className="p-3 rounded-lg bg-white/10 border border-white/20 text-white text-xs">
                  {successMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="tap-target w-full flex items-center justify-center gap-2 rounded-pill bg-white text-black py-4 px-8 text-sm font-medium transition-transform hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50"
                data-testid="button-submit-bid"
              >
                <Gavel className="w-4 h-4" />
                {submitting ? 'Submitting Bid...' : 'Place Bid Now'}
              </button>
            </form>

            <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground border-t border-white/5 pt-4">
              <ShieldCheck className="w-4 h-4 text-white/70" />
              <span>Funds are held in secure escrow. You are only charged if you win the auction.</span>
            </div>
          </div>
        </div>

        {/* Bid History Sidebar */}
        <div className="surface-card p-6" data-testid="card-bid-history">
          <h2 className="font-serif text-lg text-foreground mb-4 flex items-center gap-2">
            <History className="w-4 h-4 text-muted-foreground" />
            Bid History
          </h2>

          {bidsList.length === 0 ? (
            <p className="text-xs text-muted-foreground">No bids placed yet. Be the first to bid!</p>
          ) : (
            <div className="space-y-3">
              {bidsList.map((bid, idx) => (
                <div
                  key={bid.id || idx}
                  className="flex items-center justify-between pb-3 border-b border-white/[0.06] last:border-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">{bid.bidderName}</p>
                    <p className="text-xs text-muted-foreground">@{bid.bidderHandle}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-serif font-medium text-foreground">
                      {formatCurrency(bid.amount)}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(bid.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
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
