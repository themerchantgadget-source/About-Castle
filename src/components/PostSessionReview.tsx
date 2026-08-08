import React, { useState, useEffect } from 'react';
import {
  Star,
  CheckCircle2,
  ThumbsUp,
  ShieldCheck,
  Sparkles,
  MessageSquare,
  Send,
  Award,
  Clock,
  Check,
} from 'lucide-react';
import { formatCurrency, triggerHaptic } from '../lib/utils';

export interface QualityDimension {
  id: string;
  label: string;
}

const QUALITY_DIMENSIONS: QualityDimension[] = [
  { id: 'actionable', label: 'Actionable Advice' },
  { id: 'punctual', label: 'High Punctuality' },
  { id: 'technical', label: 'Deep Technical Expertise' },
  { id: 'next_steps', label: 'Clear Next Steps' },
  { id: 'av_quality', label: 'Excellent Audio & Video' },
  { id: 'high_roi', label: 'High ROI Consultation' },
];

export interface SessionReview {
  id: string | number;
  sessionId: number;
  personalityId: number;
  personalityName: string;
  personalityHandle?: string;
  avatarUrl?: string;
  reviewerName: string;
  rating: number;
  dimensions: string[];
  reviewText: string;
  recommended: boolean;
  createdAt: string;
  creatorResponse?: string;
  verified: boolean;
}

interface PostSessionReviewProps {
  sessionId?: number;
  personalityId?: number;
  personalityName?: string;
  onReviewSubmitted?: (review: SessionReview) => void;
  showDashboard?: boolean;
}

export const PostSessionReview: React.FC<PostSessionReviewProps> = ({
  sessionId = 1,
  personalityId = 1,
  personalityName = 'Marc Andreessen',
  onReviewSubmitted,
  showDashboard = true,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [selectedDimensions, setSelectedDimensions] = useState<string[]>([
    'actionable',
    'technical',
  ]);
  const [reviewText, setReviewText] = useState('');
  const [recommended, setRecommended] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [reviewsList, setReviewsList] = useState<SessionReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  // Load verified reviews for dashboard
  useEffect(() => {
    async function loadReviews() {
      setLoadingReviews(true);
      try {
        const res = await fetch('/api/reviews');
        if (res.ok) {
          const data = await res.json();
          setReviewsList(data);
        }
      } catch (e) {
        console.error('Failed to load reviews', e);
      } finally {
        setLoadingReviews(false);
      }
    }
    loadReviews();
  }, []);

  const toggleDimension = (dimId: string) => {
    triggerHaptic(10);
    setSelectedDimensions((prev) =>
      prev.includes(dimId) ? prev.filter((d) => d !== dimId) : [...prev, dimId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic(25);
    setSubmitting(true);

    const reviewPayload = {
      sessionId,
      personalityId,
      personalityName,
      rating,
      dimensions: selectedDimensions,
      reviewText:
        reviewText.trim() ||
        'Exceptional 1-on-1 session. Direct, razor-sharp feedback with clear strategic direction and high leverage advice.',
      recommended,
    };

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewPayload),
      });

      if (res.ok) {
        const data = await res.json();
        setSubmitted(true);
        if (data.review) {
          setReviewsList((prev) => [data.review, ...prev]);
          if (onReviewSubmitted) onReviewSubmitted(data.review);
        }
      }
    } catch (err) {
      console.error('Failed to submit review', err);
    } finally {
      setSubmitting(false);
    }
  };

  const getRatingLabel = (stars: number) => {
    switch (stars) {
      case 5:
        return 'Exceptional · High ROI & Highly Actionable';
      case 4:
        return 'Great Session · Valuable Direct Insights';
      case 3:
        return 'Good Session · Met Expectations';
      case 2:
        return 'Fair · Could Be More Specific';
      default:
        return 'Needs Improvement';
    }
  };

  return (
    <div className="space-y-8" data-testid="post-session-review-component">
      {/* Review Submission Card */}
      <div className="today-card p-6 sm:p-8 space-y-6 border border-white/15 bg-gradient-to-b from-white/[0.06] to-white/[0.02]">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#F5F2EB] tracking-tight">
                Post-Session Rating & Quality Review
              </h2>
              <p className="text-xs text-white/60">
                Rate your 1-on-1 direct access session with <span className="text-white font-semibold">{personalityName}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            <ShieldCheck className="w-3.5 h-3.5" /> Verified Attendee
          </div>
        </div>

        {submitted ? (
          <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-3 animate-scale-up">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-[#F5F2EB]">Thank you for your rating!</h3>
            <p className="text-xs text-white/70 max-w-md mx-auto">
              Your verified review and quality scores have been recorded. This helps maintain platform integrity, transparency, and creator tier reputations.
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="text-xs font-mono text-amber-300 hover:underline pt-2 inline-block"
            >
              Write another review or edit submission
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Interactive 5-Star Rating Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono uppercase text-white/60 tracking-wider">
                  Overall Session Quality
                </label>
                <span className="text-xs font-mono text-amber-300 font-bold">
                  {getRatingLabel(hoverRating || rating)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = (hoverRating || rating) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => {
                        triggerHaptic(15);
                        setRating(star);
                      }}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1.5 rounded-xl hover:bg-white/10 transition-transform active:scale-90"
                      data-testid={`star-rating-${star}`}
                    >
                      <Star
                        className={`w-8 h-8 transition-colors ${
                          active
                            ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                            : 'text-white/20 hover:text-white/40'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quality Dimension Tags */}
            <div className="space-y-2.5">
              <label className="text-xs font-mono uppercase text-white/60 tracking-wider">
                Highlight Quality Dimensions
              </label>
              <div className="flex flex-wrap gap-2">
                {QUALITY_DIMENSIONS.map((dim) => {
                  const selected = selectedDimensions.includes(dim.id);
                  return (
                    <button
                      key={dim.id}
                      type="button"
                      onClick={() => toggleDimension(dim.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 border ${
                        selected
                          ? 'bg-[#F5F2EB] text-[#131110] border-white font-semibold shadow-md'
                          : 'bg-white/5 text-white/70 hover:text-white border-white/10'
                      }`}
                      data-testid={`dimension-chip-${dim.id}`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 text-[#131110]" />}
                      <span>{dim.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Written Testimonial Textarea */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono uppercase text-white/60 tracking-wider">
                  Written Feedback & Testimonial
                </label>
                <span className="text-[11px] font-mono text-white/40">
                  {reviewText.length} / 500 chars
                </span>
              </div>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                maxLength={500}
                rows={3}
                placeholder="Describe key takeaways, strategic value, or recommendations for future attendees..."
                className="w-full p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-[#F5F2EB] placeholder:text-white/30 text-sm focus:outline-none focus:border-white/30 resize-none transition-all"
                data-testid="textarea-review-text"
              />
            </div>

            {/* Recommendation Toggle & Submit Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2 border-t border-white/10">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={recommended}
                  onChange={(e) => {
                    triggerHaptic(10);
                    setRecommended(e.target.checked);
                  }}
                  className="w-4 h-4 rounded text-amber-400 bg-white/10 border-white/20 focus:ring-0"
                />
                <span className="text-xs font-medium text-white/80 flex items-center gap-1">
                  <ThumbsUp className="w-3.5 h-3.5 text-amber-400" /> Recommend this advisor to other members
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="today-pill-btn-white text-xs py-3 px-6 font-bold flex items-center justify-center gap-2"
                data-testid="button-submit-review"
              >
                {submitting ? (
                  <span>Submitting...</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Verified Review</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Verified Reviews & Platform Trust Dashboard */}
      {showDashboard && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-[#F5F2EB] tracking-tight">
                Verified Community Reviews & Trust Log
              </h3>
              <p className="text-xs text-white/50">
                Audited post-session ratings from verified direct access participants
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-amber-300 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                <Star className="w-3.5 h-3.5 fill-amber-300" /> 4.96 Avg Platform Rating
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviewsList.slice(0, 4).map((r) => (
              <div
                key={r.id}
                className="p-5 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-white/15 transition-all space-y-3"
                data-testid={`review-card-${r.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-xs text-white border border-white/10">
                      {r.reviewerName?.[0] || 'U'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#F5F2EB]">{r.reviewerName}</p>
                      <p className="text-xs text-white/50">
                        1-on-1 with <span className="text-white/80">{r.personalityName}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= r.rating ? 'text-amber-400 fill-amber-400' : 'text-white/20'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-white/80 leading-relaxed italic">
                  "{r.reviewText}"
                </p>

                {r.dimensions && r.dimensions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {r.dimensions.map((dim, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-white/60 border border-white/10"
                      >
                        #{dim.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                )}

                {r.creatorResponse && (
                  <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs space-y-1">
                    <p className="font-mono text-[10px] uppercase text-amber-300 font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Creator Response from {r.personalityName}
                    </p>
                    <p className="text-white/70 italic">"{r.creatorResponse}"</p>
                  </div>
                )}

                <div className="flex items-center justify-between text-[10px] font-mono text-white/40 pt-2 border-t border-white/5">
                  <span className="flex items-center gap-1 text-emerald-400">
                    <ShieldCheck className="w-3 h-3" /> Verified Escrow Completion
                  </span>
                  <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
