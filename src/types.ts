export type SubscriptionTier = 'free' | 'basic' | 'premium';

export interface User {
  id: number;
  name: string;
  handle: string;
  bio?: string;
  avatarUrl?: string;
  tier: SubscriptionTier;
  isSupplySide: boolean;
  engagementScore: number;
  recordingQuota: number;
  recordingsViewed: number;
}

export interface Personality {
  id: number;
  name: string;
  handle: string;
  bio: string;
  avatarUrl?: string;
  sessionLength: number; // in minutes
  urgencyBasePrice: number; // in cents
  auctionMinPrice: number; // in cents
  queueCount: number;
  urgencyCount: number;
  topics: string[];
  sessionTargets: number;
  completedSessions: number;
  recordingConsent: boolean;
}

export interface QueueEntry {
  id: number;
  userId: number;
  personalityId: number;
  queueType: 'free' | 'urgency';
  position: number;
  pricePaid?: number; // in cents
  joinedAt: string;
}

export interface Auction {
  id: number;
  personalityId: number;
  personalityName: string;
  personalityHandle: string;
  personalityAvatarUrl?: string;
  topic?: string;
  currentBid: number; // in cents
  currentBidderId?: number;
  currentBidderName?: string;
  minBid: number; // in cents
  endsAt: number; // timestamp ms
  status: 'active' | 'ended';
  bidsCount: number;
}

export interface Bid {
  id: number;
  auctionId: number;
  bidderId: number;
  bidderName: string;
  bidderHandle: string;
  amount: number; // in cents
  createdAt: string;
}

export interface TurnData {
  userId: number;
  name: string;
  contribution: number; // in cents
  turns: number;
  speakingTime: number; // in seconds
}

export interface GroupSession {
  id: number;
  personalityId: number;
  personalityName: string;
  personalityHandle: string;
  hostUserId: number;
  topic: string;
  totalPool: number; // in cents
  maxParticipants: number;
  status: 'open' | 'full' | 'completed';
  turnsData: TurnData[];
}

export interface Session {
  id: number;
  personalityId: number;
  userId: number;
  type: 'free' | 'urgency' | 'auction' | 'group';
  status: 'scheduled' | 'live' | 'completed';
  scheduledFor?: string;
  recordingConsent: boolean;
  price: number; // in cents
  personality?: Personality;
}

export interface Recording {
  id: number;
  title: string;
  description: string;
  category: 'technology' | 'philosophy' | 'ai' | 'finance';
  personalityId: number;
  personalityName: string;
  personalityHandle?: string;
  creatorName?: string;
  price: number; // in cents
  viewCount: number;
  duration: number; // in seconds
  purchased?: boolean;
  viewed?: boolean;
}

export interface Topic {
  id: number;
  personalityId: number;
  personalityName?: string;
  personalityHandle?: string;
  creatorName?: string;
  title: string;
  description: string;
  votes: number;
  status: 'proposed' | 'funded' | 'completed';
}

export interface SocialAccount {
  id: number;
  platform: 'x' | 'instagram' | 'tiktok' | 'linkedin' | 'youtube' | 'facebook';
  handle: string;
  followersCount: number;
  url: string;
  isLive?: boolean;
  latestPost?: string;
}

export interface SubscriptionTierInfo {
  tier: SubscriptionTier;
  name: string;
  monthlyCost: number; // in cents
  recordingQuota: number;
  features: string[];
  limitations: string[];
}

export interface PayoutData {
  totalEarnings: number; // cents
  netEarnings: number; // cents
  pendingPayout: number; // cents
  recordingRevenue: number;
  sessionRevenue: number;
  preSaleRevenue: number;
  platformCommission: number;
  completedSessions: number;
  sessionTargets: number;
  targetProgress: number; // percentage 0-100
  nextPayoutDate: string;
  revenueSplit: {
    personality: number;
    creator: number;
    platform: number;
  };
}
