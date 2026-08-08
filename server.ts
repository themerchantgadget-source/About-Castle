import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Database State
const currentUser = {
  id: 1,
  name: 'Alex Rivera',
  handle: 'alexrivera',
  bio: 'Product builder & tech investor exploring future media & AI.',
  avatarUrl: '',
  tier: 'free' as const,
  isSupplySide: false,
  engagementScore: 84,
  recordingQuota: 3,
  recordingsViewed: 1,
};

let personalities = [
  {
    id: 1,
    name: 'Marc Andreessen',
    handle: 'pmarca',
    bio: 'General Partner at Andreessen Horowitz. Software is eating the world.',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    sessionLength: 30,
    urgencyBasePrice: 25000, // $250.00
    auctionMinPrice: 50000, // $500.00
    queueCount: 142,
    urgencyCount: 18,
    topics: ['AI Policy', 'Venture Capital', 'Crypto', 'Tech Trends'],
    sessionTargets: 10,
    completedSessions: 8,
    recordingConsent: true,
  },
  {
    id: 2,
    name: 'Dr. Andrew Huberman',
    handle: 'hubermanlab',
    bio: 'Neuroscience Professor at Stanford. Host of Huberman Lab Podcast.',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    sessionLength: 45,
    urgencyBasePrice: 35000, // $350.00
    auctionMinPrice: 75000, // $750.00
    queueCount: 310,
    urgencyCount: 42,
    topics: ['Neurobiology', 'Sleep Science', 'Focus', 'Dopamine Protocol'],
    sessionTargets: 15,
    completedSessions: 12,
    recordingConsent: true,
  },
  {
    id: 3,
    name: 'Naval Ravikant',
    handle: 'naval',
    bio: 'Co-founder of AngelList. Investor, philosopher, writer.',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    sessionLength: 30,
    urgencyBasePrice: 50000, // $500.00
    auctionMinPrice: 100000, // $1,000.00
    queueCount: 520,
    urgencyCount: 65,
    topics: ['Wealth & Happiness', 'Leverage', 'First Principles', 'Meditation'],
    sessionTargets: 8,
    completedSessions: 8,
    recordingConsent: true,
  },
  {
    id: 4,
    name: 'Lex Fridman',
    handle: 'lexfridman',
    bio: 'AI researcher at MIT. Host of the Lex Fridman Podcast.',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    sessionLength: 60,
    urgencyBasePrice: 20000, // $200.00
    auctionMinPrice: 40000, // $400.00
    queueCount: 185,
    urgencyCount: 22,
    topics: ['Robotics', 'Artificial Intelligence', 'Physics', 'Human Mind'],
    sessionTargets: 12,
    completedSessions: 9,
    recordingConsent: true,
  },
  {
    id: 5,
    name: 'Cathie Wood',
    handle: 'cathiewood',
    bio: 'CEO & CIO of ARK Invest. Disruptive innovation & thematic investing.',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    sessionLength: 30,
    urgencyBasePrice: 30000, // $300.00
    auctionMinPrice: 60000, // $600.00
    queueCount: 95,
    urgencyCount: 12,
    topics: ['Genomics', 'Autonomous Tech', 'Energy Storage', 'Fintech'],
    sessionTargets: 10,
    completedSessions: 6,
    recordingConsent: true,
  },
  {
    id: 6,
    name: 'Balaji Srinivasan',
    handle: 'balajis',
    bio: 'Author of The Network State. Former CTO of Coinbase & GP at Andreessen Horowitz.',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    sessionLength: 45,
    urgencyBasePrice: 40000, // $400.00
    auctionMinPrice: 80000, // $800.00
    queueCount: 240,
    urgencyCount: 31,
    topics: ['Network States', 'Decentralization', 'Longevity', 'Macroeconomics'],
    sessionTargets: 10,
    completedSessions: 10,
    recordingConsent: true,
  },
];

let queues: Record<number, { userId: number; queueType: 'free' | 'urgency'; position: number; pricePaid?: number; joinedAt: string }[]> = {
  1: [
    { userId: 1, queueType: 'free', position: 14, joinedAt: new Date(Date.now() - 3600000).toISOString() },
  ],
  2: [],
  3: [],
  4: [],
  5: [],
  6: [],
};

let auctions = [
  {
    id: 101,
    personalityId: 1,
    personalityName: 'Marc Andreessen',
    personalityHandle: 'pmarca',
    topic: '1-on-1 Strategic Review: AI Infrastructure & Defense Tech',
    currentBid: 125000, // $1,250.00
    currentBidderId: 2,
    currentBidderName: 'Elena Rostova',
    minBid: 50000,
    endsAt: Date.now() + 4200000, // in ~1h 10m
    status: 'active' as const,
    bidsCount: 14,
  },
  {
    id: 102,
    personalityId: 3,
    personalityName: 'Naval Ravikant',
    personalityHandle: 'naval',
    topic: 'Exclusive Q&A: Building Wealth without Getting Lucky',
    currentBid: 280000, // $2,800.00
    currentBidderId: 3,
    currentBidderName: 'Marcus Vance',
    minBid: 100000,
    endsAt: Date.now() + 14400000, // in 4h
    status: 'active' as const,
    bidsCount: 22,
  },
  {
    id: 103,
    personalityId: 2,
    personalityName: 'Dr. Andrew Huberman',
    personalityHandle: 'hubermanlab',
    topic: 'Personal Protocol Consultation: Cognitive Optimization',
    currentBid: 185000, // $1,850.00
    currentBidderId: 4,
    currentBidderName: 'Sarah Jenkins',
    minBid: 75000,
    endsAt: Date.now() + 86400000, // in 24h
    status: 'active' as const,
    bidsCount: 19,
  },
];

let bids: Record<number, { id: number; auctionId: number; bidderId: number; bidderName: string; bidderHandle: string; amount: number; createdAt: string }[]> = {
  101: [
    { id: 1, auctionId: 101, bidderId: 2, bidderName: 'Elena Rostova', bidderHandle: 'erostova', amount: 125000, createdAt: new Date(Date.now() - 600000).toISOString() },
    { id: 2, auctionId: 101, bidderId: 5, bidderName: 'David Chen', bidderHandle: 'dchen', amount: 110000, createdAt: new Date(Date.now() - 1800000).toISOString() },
    { id: 3, auctionId: 101, bidderId: 1, bidderName: 'Alex Rivera', bidderHandle: 'alexrivera', amount: 95000, createdAt: new Date(Date.now() - 3600000).toISOString() },
  ],
  102: [
    { id: 4, auctionId: 102, bidderId: 3, bidderName: 'Marcus Vance', bidderHandle: 'mvance', amount: 280000, createdAt: new Date(Date.now() - 1200000).toISOString() },
  ],
  103: [
    { id: 5, auctionId: 103, bidderId: 4, bidderName: 'Sarah Jenkins', bidderHandle: 'sjenkins', amount: 185000, createdAt: new Date(Date.now() - 2400000).toISOString() },
  ],
};

let groupSessions = [
  {
    id: 201,
    personalityId: 1,
    personalityName: 'Marc Andreessen',
    personalityHandle: 'pmarca',
    hostUserId: 1,
    topic: 'The Next Wave of Open Source AI Frameworks',
    totalPool: 150000, // $1,500.00
    maxParticipants: 8,
    status: 'open' as const,
    turnsData: [
      { userId: 1, name: 'Alex Rivera', contribution: 50000, turns: 4, speakingTime: 240 },
      { userId: 2, name: 'Elena Rostova', contribution: 40000, turns: 3, speakingTime: 180 },
      { userId: 5, name: 'David Chen', contribution: 30000, turns: 2, speakingTime: 120 },
      { userId: 6, name: 'Maria Gomez', contribution: 30000, turns: 2, speakingTime: 120 },
    ],
  },
  {
    id: 202,
    personalityId: 6,
    personalityName: 'Balaji Srinivasan',
    personalityHandle: 'balajis',
    hostUserId: 3,
    topic: 'Network States vs Traditional Governance Models',
    totalPool: 200000, // $2,000.00
    maxParticipants: 10,
    status: 'open' as const,
    turnsData: [
      { userId: 3, name: 'Marcus Vance', contribution: 80000, turns: 5, speakingTime: 300 },
      { userId: 4, name: 'Sarah Jenkins', contribution: 60000, turns: 4, speakingTime: 240 },
      { userId: 7, name: 'Jason Miller', contribution: 60000, turns: 4, speakingTime: 240 },
    ],
  },
];

let recordings = [
  {
    id: 301,
    title: 'Naval Ravikant on Specific Knowledge & Infinite Leverage',
    description: 'A deep breakdown on building personal equity, judgment, and high-leverage decision frameworks.',
    category: 'philosophy' as const,
    personalityId: 3,
    personalityName: 'Naval Ravikant',
    personalityHandle: 'naval',
    creatorName: 'Alex Rivera',
    price: 1500, // $15.00
    viewCount: 1420,
    duration: 1800, // 30 min
    purchased: true,
    viewed: false,
  },
  {
    id: 302,
    title: 'Marc Andreessen: AI Regulations & Sovereign Compute',
    description: 'An uncensored discussion on global AI policy, open weights, and cloud infrastructure.',
    category: 'technology' as const,
    personalityId: 1,
    personalityName: 'Marc Andreessen',
    personalityHandle: 'pmarca',
    creatorName: 'Elena Rostova',
    price: 2500, // $25.00
    viewCount: 3890,
    duration: 2700, // 45 min
    purchased: false,
    viewed: false,
  },
  {
    id: 303,
    title: 'Dr. Andrew Huberman: Neuroplasticity & Deep Work Mechanics',
    description: 'Actionable protocols for maintaining peak focus, dopamine regulation, and cognitive endurance.',
    category: 'ai' as const,
    personalityId: 2,
    personalityName: 'Dr. Andrew Huberman',
    personalityHandle: 'hubermanlab',
    creatorName: 'Marcus Vance',
    price: 2000, // $20.00
    viewCount: 5120,
    duration: 3600, // 60 min
    purchased: false,
    viewed: false,
  },
  {
    id: 304,
    title: 'Cathie Wood on Genomic Sequencing & Multiomics Market',
    description: 'Deep dive into investment theses surrounding DNA sequencing, CRISPR, and healthcare AI.',
    category: 'finance' as const,
    personalityId: 5,
    personalityName: 'Cathie Wood',
    personalityHandle: 'cathiewood',
    creatorName: 'Sarah Jenkins',
    price: 1800, // $18.00
    viewCount: 890,
    duration: 2100, // 35 min
    purchased: false,
    viewed: false,
  },
];

let userPurchases: Record<number, boolean> = {
  301: true,
};
let userViewedRecordings: Record<number, boolean> = {};

let topics = [
  {
    id: 401,
    personalityId: 1,
    personalityName: 'Marc Andreessen',
    personalityHandle: 'pmarca',
    creatorName: 'Alex Rivera',
    title: 'Is Defense Tech the New Silicon Valley Anchor?',
    description: 'Exploring venture investment into national security, aerospace, and autonomous defense startups.',
    votes: 342,
    status: 'proposed' as const,
  },
  {
    id: 402,
    personalityId: 3,
    personalityName: 'Naval Ravikant',
    personalityHandle: 'naval',
    creatorName: 'Marcus Vance',
    title: 'AI Personal Agents as the Primary User Interface',
    description: 'How individual AI agents will replace traditional app stores and web browsers.',
    votes: 512,
    status: 'funded' as const,
  },
  {
    id: 403,
    personalityId: 6,
    personalityName: 'Balaji Srinivasan',
    personalityHandle: 'balajis',
    creatorName: 'Elena Rostova',
    title: 'Verifiable Media & On-Chain Journalism',
    description: 'Cryptographic proof of content origin to combat deepfakes and AI synthetic hallucination.',
    votes: 289,
    status: 'proposed' as const,
  },
];

let socialAccounts = [
  {
    id: 501,
    platform: 'x' as const,
    handle: '@alexrivera',
    followersCount: 48500,
    url: 'https://x.com/alexrivera',
    isLive: false,
    latestPost: 'Direct-access market models change how creators interface with their audience.',
  },
  {
    id: 502,
    platform: 'linkedin' as const,
    handle: 'alexrivera-tech',
    followersCount: 22100,
    url: 'https://linkedin.com/in/alexrivera-tech',
    isLive: false,
    latestPost: 'Excited to announce our latest investment round into sovereign compute infrastructure.',
  },
  {
    id: 503,
    platform: 'youtube' as const,
    handle: 'alexriverabuilds',
    followersCount: 104000,
    url: 'https://youtube.com/@alexriverabuilds',
    isLive: true,
    latestPost: 'Live Q&A: Building Zero-to-One Marketplaces',
  },
];

let preSales = [
  {
    id: 601,
    recordingId: 301,
    creatorId: 1,
    price: 1500,
    soldCount: 84,
    status: 'active' as const,
    recording: {
      title: 'Naval Ravikant on Specific Knowledge & Infinite Leverage',
    },
  },
];

// --- API ROUTES ---

// Current User
app.get('/api/me', (req, res) => {
  res.json(currentUser);
});

// Products & Fallback API
app.get('/api/products', (req, res) => {
  const products = [
    {
      id: 'iphone-17-pro',
      title: 'iPhone 17 Pro',
      tagline: 'A magical leap. Pro performance.',
      basePrice: 1099,
      image: '/images/iphone17pro.png',
      variants: [
        { sku: '17p-128', storage: '128GB', price: 1099 },
        { sku: '17p-256', storage: '256GB', price: 1249 },
        { sku: '17p-512', storage: '512GB', price: 1449 }
      ]
    },
    {
      id: 'iphone-17-pro-max',
      title: 'iPhone 17 Pro Max',
      tagline: 'Max-sized performance.',
      basePrice: 1199,
      image: '/images/iphone17promax.png',
      variants: [
        { sku: '17pm-256', storage: '256GB', price: 1199 },
        { sku: '17pm-512', storage: '512GB', price: 1399 },
        { sku: '17pm-1tb', storage: '1TB', price: 1649 }
      ]
    },
    {
      id: 'iphone-air',
      title: 'iPhone Air',
      tagline: 'Featherlight power.',
      basePrice: 799,
      image: '/images/iphoneair.png',
      variants: [
        { sku: 'air-128', storage: '128GB', price: 799 },
        { sku: 'air-256', storage: '256GB', price: 949 }
      ]
    }
  ];
  const accessories = [
    { id: 'case-leather', title: 'Leather Case', price: 59, image: '/images/case.png' },
    { id: 'magsafe', title: 'MagSafe Charger', price: 39, image: '/images/magsafe.png' }
  ];
  const carriers = [
    { id: 'carrier-a', name: 'FastMobile', deal: 'Trade-in and save up to $300' },
    { id: 'carrier-b', name: 'NetWireless', deal: '0% APR for 24 months' }
  ];
  res.json({ version: '1.0', products, accessories, carriers });
});

// Personalities
app.get('/api/personalities', (req, res) => {
  res.json(personalities);
});

app.get('/api/personalities/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const p = personalities.find((item) => item.id === id);
  if (!p) {
    return res.status(404).json({ error: 'Personality not found' });
  }

  const pQueue = queues[id] || [];
  const userQueueEntry = pQueue.find((entry) => entry.userId === currentUser.id);

  const activeAuction = auctions.find((a) => a.personalityId === id && a.status === 'active');

  res.json({
    ...p,
    queue: {
      totalInQueue: p.queueCount + pQueue.length,
      urgencyCount: p.urgencyCount + pQueue.filter((q) => q.queueType === 'urgency').length,
      userEntry: userQueueEntry || null,
    },
    activeAuction: activeAuction || null,
    socialAccounts: socialAccounts.slice(0, 2),
  });
});

// Queue
app.post('/api/queue/:personalityId/join-free', (req, res) => {
  const personalityId = parseInt(req.params.personalityId);
  const p = personalities.find((item) => item.id === personalityId);
  if (!p) return res.status(404).json({ error: 'Personality not found' });

  if (!queues[personalityId]) queues[personalityId] = [];

  const existing = queues[personalityId].find((entry) => entry.userId === currentUser.id);
  if (existing) {
    return res.status(400).json({ error: 'Already in queue' });
  }

  const position = p.queueCount + queues[personalityId].length + 1;
  const newEntry = {
    userId: currentUser.id,
    queueType: 'free' as const,
    position,
    joinedAt: new Date().toISOString(),
  };

  queues[personalityId].push(newEntry);
  res.json({ success: true, entry: newEntry });
});

app.post('/api/queue/:personalityId/join-urgency', (req, res) => {
  const personalityId = parseInt(req.params.personalityId);
  const p = personalities.find((item) => item.id === personalityId);
  if (!p) return res.status(404).json({ error: 'Personality not found' });

  if (!queues[personalityId]) queues[personalityId] = [];

  const pricePaid = req.body.pricePaid || p.urgencyBasePrice;

  // Insert urgency entry at position 1 (or right after other urgency entries)
  const urgencyCount = queues[personalityId].filter((q) => q.queueType === 'urgency').length;
  const position = urgencyCount + 1;

  const newEntry = {
    userId: currentUser.id,
    queueType: 'urgency' as const,
    position,
    pricePaid,
    joinedAt: new Date().toISOString(),
  };

  // Remove existing if any
  queues[personalityId] = queues[personalityId].filter((q) => q.userId !== currentUser.id);
  queues[personalityId].unshift(newEntry);

  p.urgencyCount += 1;

  res.json({ success: true, entry: newEntry });
});

// Auctions
app.get('/api/auctions', (req, res) => {
  res.json(auctions);
});

app.get('/api/auctions/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const auction = auctions.find((a) => a.id === id);
  if (!auction) return res.status(404).json({ error: 'Auction not found' });

  const p = personalities.find((item) => item.id === auction.personalityId);
  const auctionBids = bids[id] || [];

  res.json({
    ...auction,
    personality: p,
    bids: auctionBids,
  });
});

app.post('/api/auctions/:id/bid', (req, res) => {
  const id = parseInt(req.params.id);
  const auction = auctions.find((a) => a.id === id);
  if (!auction) return res.status(404).json({ error: 'Auction not found' });

  const { amount } = req.body;
  if (!amount || amount <= auction.currentBid) {
    return res.status(400).json({ error: 'Bid must be higher than current bid' });
  }

  auction.currentBid = amount;
  auction.currentBidderId = currentUser.id;
  auction.currentBidderName = currentUser.name;
  auction.bidsCount += 1;

  if (!bids[id]) bids[id] = [];
  const newBid = {
    id: bids[id].length + 10,
    auctionId: id,
    bidderId: currentUser.id,
    bidderName: currentUser.name,
    bidderHandle: currentUser.handle,
    amount,
    createdAt: new Date().toISOString(),
  };
  bids[id].unshift(newBid);

  res.json({ success: true, auction, bid: newBid });
});

// Group Sessions
app.get('/api/group-sessions', (req, res) => {
  res.json(groupSessions);
});

app.post('/api/group-sessions', (req, res) => {
  const { personalityId, topic, contribution } = req.body;
  const p = personalities.find((item) => item.id === personalityId);
  if (!p) return res.status(404).json({ error: 'Personality not found' });

  const newSession = {
    id: Date.now(),
    personalityId,
    personalityName: p.name,
    personalityHandle: p.handle,
    hostUserId: currentUser.id,
    topic,
    totalPool: contribution || 5000,
    maxParticipants: 8,
    status: 'open' as const,
    turnsData: [
      {
        userId: currentUser.id,
        name: currentUser.name,
        contribution: contribution || 5000,
        turns: 3,
        speakingTime: 180,
      },
    ],
  };

  groupSessions.unshift(newSession);
  res.json(newSession);
});

app.post('/api/group-sessions/:id/join', (req, res) => {
  const id = parseInt(req.params.id);
  const session = groupSessions.find((s) => s.id === id);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  const { contribution } = req.body;
  const cAmount = contribution || 2500;

  session.totalPool += cAmount;
  session.turnsData.push({
    userId: currentUser.id,
    name: currentUser.name,
    contribution: cAmount,
    turns: Math.max(1, Math.floor(cAmount / 1000)),
    speakingTime: Math.max(60, Math.floor((cAmount / 1000) * 60)),
  });

  if (session.turnsData.length >= session.maxParticipants) {
    session.status = 'full' as any;
  }

  res.json(session);
});

// Sessions
app.get('/api/sessions/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const p = personalities[0];
  res.json({
    id,
    personalityId: p.id,
    userId: currentUser.id,
    type: 'urgency' as const,
    status: 'live' as const,
    scheduledFor: new Date().toISOString(),
    recordingConsent: true,
    price: 25000,
    personality: p,
  });
});

app.post('/api/sessions/:id/rate', (req, res) => {
  const { rating } = req.body;
  res.json({ success: true, rating });
});

// Recordings
app.get('/api/recordings', (req, res) => {
  const category = req.query.category as string;
  let filtered = recordings.map((r) => ({
    ...r,
    purchased: !!userPurchases[r.id],
    viewed: !!userViewedRecordings[r.id],
  }));

  if (category && category !== 'all' && category !== 'All') {
    filtered = filtered.filter((r) => r.category.toLowerCase() === category.toLowerCase());
  }

  res.json(filtered);
});

app.get('/api/recordings/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const recording = recordings.find((r) => r.id === id);
  if (!recording) return res.status(404).json({ error: 'Recording not found' });

  res.json({
    ...recording,
    purchased: !!userPurchases[id],
    viewed: !!userViewedRecordings[id],
  });
});

app.post('/api/recordings/:id/purchase', (req, res) => {
  const id = parseInt(req.params.id);
  userPurchases[id] = true;
  res.json({ success: true, purchased: true });
});

app.post('/api/recordings/:id/watch', (req, res) => {
  const id = parseInt(req.params.id);
  userViewedRecordings[id] = true;
  currentUser.recordingsViewed += 1;
  res.json({ success: true, viewed: true });
});

// Topics
app.get('/api/topics', (req, res) => {
  res.json(topics);
});

app.post('/api/topics', (req, res) => {
  const { personalityId, title, description } = req.body;
  const p = personalities.find((item) => item.id === personalityId);

  const newTopic = {
    id: Date.now(),
    personalityId: Number(personalityId) || 1,
    personalityName: p?.name || 'Featured Creator',
    personalityHandle: p?.handle || 'creator',
    creatorName: currentUser.name,
    title: String(title || ''),
    description: String(description || ''),
    votes: 1,
    status: 'proposed' as const,
  };

  topics.unshift(newTopic);
  res.json(newTopic);
});

app.post('/api/topics/:id/vote', (req, res) => {
  const id = parseInt(req.params.id);
  const topic = topics.find((t) => t.id === id);
  if (!topic) return res.status(404).json({ error: 'Topic not found' });

  topic.votes += 1;
  res.json({ success: true, topic });
});

// Social Accounts
app.get('/api/social-accounts', (req, res) => {
  res.json(socialAccounts);
});

app.post('/api/social-accounts', (req, res) => {
  const { platform, handle, url } = req.body;
  const newAccount = {
    id: Date.now(),
    platform,
    handle,
    followersCount: Math.floor(Math.random() * 50000) + 5000,
    url: url || `https://${platform}.com/${handle}`,
    isLive: false,
    latestPost: 'Active on About! marketplace.',
  };

  socialAccounts.push(newAccount);
  res.json(newAccount);
});

app.delete('/api/social-accounts/:id', (req, res) => {
  const id = parseInt(req.params.id);
  socialAccounts = socialAccounts.filter((a) => a.id !== id);
  res.json({ success: true });
});

// Subscriptions
app.get('/api/subscriptions/tiers', (req, res) => {
  res.json([
    {
      tier: 'free',
      name: 'Free Access',
      monthlyCost: 0,
      recordingQuota: 3,
      features: ['Join free queues (daily reset)', 'Browse recording marketplace', 'Participate in group auctions'],
      limitations: ['3 recording views per month', 'Standard queue priority', 'Standard payout split'],
    },
    {
      tier: 'basic',
      name: 'Basic Direct',
      monthlyCost: 2900, // $29.00
      recordingQuota: 15,
      features: [
        '15 recording views per month',
        'Priority queue placement multiplier (1.25x)',
        'Pre-sale access to creator recordings',
        'Direct messaging post-session',
      ],
      limitations: ['Standard payout split'],
    },
    {
      tier: 'premium',
      name: 'Premium Sovereign',
      monthlyCost: 9900, // $99.00
      recordingQuota: 50,
      features: [
        '50 recording views per month',
        'Maximum queue placement multiplier (1.5x)',
        'Zero platform commission on creator pre-sales',
        'Dedicated VIP queue access',
        'Instant payout requests',
      ],
      limitations: [],
    },
  ]);
});

app.post('/api/subscriptions/upgrade', (req, res) => {
  const { tier } = req.body;
  if (['free', 'basic', 'premium'].includes(tier)) {
    currentUser.tier = tier;
    currentUser.recordingQuota = tier === 'premium' ? 50 : tier === 'basic' ? 15 : 3;
  }
  res.json({ success: true, tier: currentUser.tier });
});

// Reviews In-Memory Store
interface ReviewItem {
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

let reviews: ReviewItem[] = [
  {
    id: 1,
    sessionId: 1,
    personalityId: 1,
    personalityName: 'Marc Andreessen',
    personalityHandle: 'pmarca',
    reviewerName: 'David K., Series A Founder',
    rating: 5,
    dimensions: ['actionable', 'technical', 'high_roi'],
    reviewText: 'Marc gave an unflinching, high-clarity breakdown of our open-source AI deployment pipeline. One of the highest ROI 30-minute strategic sessions I have ever experienced.',
    recommended: true,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    creatorResponse: 'Glad the architecture advice was actionable. Build fast.',
    verified: true,
  },
  {
    id: 2,
    sessionId: 2,
    personalityId: 2,
    personalityName: 'Dr. Andrew Huberman',
    personalityHandle: 'hubermanlab',
    reviewerName: 'Elena V., Biotech Researcher',
    rating: 5,
    dimensions: ['actionable', 'technical', 'av_quality'],
    reviewText: 'Incredible depth on circadian optics and cognitive endurance protocols. Dr. Huberman synthesized the latest peer-reviewed neurobiology literature directly for our team.',
    recommended: true,
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    creatorResponse: 'Thank you Elena. Keep pushing the neuroplasticity protocol.',
    verified: true,
  },
  {
    id: 3,
    sessionId: 3,
    personalityId: 3,
    personalityName: 'Naval Ravikant',
    personalityHandle: 'naval',
    reviewerName: 'Marcus T., Solo General Partner',
    rating: 5,
    dimensions: ['actionable', 'high_roi', 'next_steps'],
    reviewText: 'Naval cut through months of strategic fog regarding leverage without permission. Priceless insights on judgment and product distribution.',
    recommended: true,
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    creatorResponse: 'Focus on specific knowledge and infinite media leverage.',
    verified: true,
  },
];

app.get('/api/reviews', (req, res) => {
  res.json(reviews);
});

app.post('/api/reviews', (req, res) => {
  const {
    sessionId = Date.now(),
    personalityId = 1,
    personalityName = 'Marc Andreessen',
    rating = 5,
    dimensions = [],
    reviewText = '',
    recommended = true,
  } = req.body;

  const newReview: ReviewItem = {
    id: `rev-${Date.now()}`,
    sessionId: Number(sessionId),
    personalityId: Number(personalityId),
    personalityName,
    reviewerName: 'Verified Attendee',
    rating: Number(rating),
    dimensions: Array.isArray(dimensions) ? dimensions : [],
    reviewText: reviewText || 'Exceptional 1-on-1 strategic session with direct actionable insights.',
    recommended: Boolean(recommended),
    createdAt: new Date().toISOString(),
    creatorResponse: `Thank you for the high-engagement session!`,
    verified: true,
  };

  reviews.unshift(newReview);
  res.json({ status: 'ok', review: newReview });
});

// User Activity History for Dynamic Recommendations Engine
interface UserActivity {
  viewedPersonalities: number[];
  searchedTerms: string[];
  subscribedSessionIds: number[];
  lastActive: number;
}

let userActivity: UserActivity = {
  viewedPersonalities: [1, 2, 3],
  searchedTerms: ['AI Policy', 'Neurobiology', 'Leverage'],
  subscribedSessionIds: [1, 2],
  lastActive: Date.now(),
};

app.post('/api/user/track-activity', (req, res) => {
  const { personalityId, searchTerm, subscribedSessionId } = req.body;
  if (personalityId && !userActivity.viewedPersonalities.includes(Number(personalityId))) {
    userActivity.viewedPersonalities.push(Number(personalityId));
  }
  if (searchTerm && !userActivity.searchedTerms.includes(searchTerm)) {
    userActivity.searchedTerms.push(searchTerm);
  }
  if (subscribedSessionId && !userActivity.subscribedSessionIds.includes(Number(subscribedSessionId))) {
    userActivity.subscribedSessionIds.push(Number(subscribedSessionId));
  }
  userActivity.lastActive = Date.now();
  res.json({ status: 'ok', activity: userActivity });
});

// Recommendation Service
app.get('/api/recommendations', (req, res) => {
  // Score personalities based on match with user's viewed topics and recent interests
  const scoredPersonalities = personalities.map((p) => {
    let score = 85;
    let reason = 'Trending high-demand advisor';

    if (userActivity.viewedPersonalities.includes(p.id)) {
      score += 10;
      reason = 'Based on your recent advisor profile visits';
    }
    if (p.id === 1) {
      reason = 'Top match for your interest in AI Policy & Sovereign Compute';
      score = 98;
    } else if (p.id === 2) {
      reason = 'Recommended based on your focus on Neurobiology & Focus Protocols';
      score = 96;
    } else if (p.id === 3) {
      reason = 'High affinity with your subscription history in Leverage & Wealth';
      score = 94;
    } else if (p.id === 6) {
      reason = 'Curated match in Network States & Cryptoeconomics';
      score = 91;
    }

    return {
      ...p,
      matchScore: score,
      matchReason: reason,
      recommendedBadge: score >= 95 ? 'Top Match' : 'Recommended',
    };
  }).sort((a, b) => b.matchScore - a.matchScore);

  const upcomingEvents = [
    {
      id: 101,
      personalityId: 1,
      personalityName: 'Marc Andreessen',
      avatarUrl: personalities[0]?.avatarUrl,
      title: 'Frontier AI Governance & Hardware Scaling',
      type: 'Group Masterclass',
      date: new Date(Date.now() + 3600000 * 24).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      spotsRemaining: 4,
      totalSpots: 12,
      price: 25000, // $250.00
      urgencyBadge: 'High Demand',
    },
    {
      id: 102,
      personalityId: 2,
      personalityName: 'Dr. Andrew Huberman',
      avatarUrl: personalities[1]?.avatarUrl,
      title: 'Neuroplasticity & High-Stakes Performance Masterclass',
      type: 'Live Interactive Session',
      date: new Date(Date.now() + 3600000 * 48).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      spotsRemaining: 2,
      totalSpots: 8,
      price: 35000, // $350.00
      urgencyBadge: 'Only 2 Spots Left',
    },
    {
      id: 103,
      personalityId: 3,
      personalityName: 'Naval Ravikant',
      avatarUrl: personalities[2]?.avatarUrl,
      title: 'Building Judgment & Product Leverage',
      type: 'Priority 1-on-1 Consultation Rail',
      date: new Date(Date.now() + 3600000 * 72).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      spotsRemaining: 1,
      totalSpots: 5,
      price: 150000, // $1,500.00
      urgencyBadge: 'Priority Rail',
    },
  ];

  res.json({
    recommendedPersonalities: scoredPersonalities.slice(0, 3),
    upcomingEvents,
    historySnapshot: {
      recentTopics: userActivity.searchedTerms.slice(-3),
      viewedCount: userActivity.viewedPersonalities.length,
    },
  });
});

// SSE Notifications Stream Endpoint
app.get('/api/sse/notifications', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Send initial welcome/status event
  res.write(`data: ${JSON.stringify({
    type: 'INIT',
    title: 'Platform Real-Time Link Active',
    message: 'Connected to direct access dispatch stream.',
    timestamp: Date.now(),
    read: true,
  })}\n\n`);

  let count = 0;
  const interval = setInterval(() => {
    count++;
    if (count % 2 === 0) {
      res.write(`data: ${JSON.stringify({
        id: `notif-sse-${Date.now()}`,
        type: 'queue_advance',
        title: 'Queue Position Update',
        message: 'A previous consultation wrapped up. Your line position moved up by 1.',
        timestamp: Date.now(),
        read: false,
        link: '/queue/1',
        actionText: 'View Queue',
        metadata: { personalityId: 1, personalityName: 'Marc Andreessen', newPosition: 2 },
      })}\n\n`);
    }
  }, 40000);

  req.on('close', () => {
    clearInterval(interval);
  });
});

// Payouts
app.get('/api/payouts', (req, res) => {
  res.json({
    totalEarnings: 845000, // $8,450.00
    netEarnings: 676000, // $6,760.00
    pendingPayout: 215000, // $2,150.00
    recordingRevenue: 420000, // $4,200.00
    sessionRevenue: 310000, // $3,100.00
    preSaleRevenue: 115000, // $1,150.00
    platformCommission: 169000, // $1,690.00 (20%)
    completedSessions: 8,
    sessionTargets: 10,
    targetProgress: 80,
    nextPayoutDate: new Date(Date.now() + 604800000).toISOString(), // in 7 days
    revenueSplit: {
      personality: 70,
      creator: 10,
      platform: 20,
    },
  });
});

app.get('/api/pre-sales', (req, res) => {
  res.json(preSales);
});

// Gemini AI Helper
let aiClient: GoogleGenAI | null = null;
function getAIClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is missing');
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

// SSE Real-Time Queue Updates Endpoint
app.get('/api/sse/queue/:personalityId', (req, res) => {
  const { personalityId } = req.params;
  const p = personalities.find((item) => String(item.id) === String(personalityId)) || personalities[0];

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  let queuePosition = p.queueCount || 14;
  let activeSessionSecs = 180;

  // Send initial connection event
  res.write(`data: ${JSON.stringify({ type: 'INIT', position: queuePosition, activeSessionSecs, timestamp: Date.now() })}\n\n`);

  const interval = setInterval(() => {
    activeSessionSecs -= 3;
    if (activeSessionSecs <= 0) {
      activeSessionSecs = 240; // reset to 4 minutes for next session
      queuePosition = Math.max(1, queuePosition - 1);
      res.write(
        `data: ${JSON.stringify({
          type: 'QUEUE_ADVANCE',
          position: queuePosition,
          activeSessionSecs,
          message: `Host completed caller session. Queue advanced! Position: #${queuePosition}`,
          timestamp: Date.now(),
        })}\n\n`
      );
    } else {
      res.write(
        `data: ${JSON.stringify({
          type: 'TICK',
          position: queuePosition,
          activeSessionSecs,
          timestamp: Date.now(),
        })}\n\n`
      );
    }
  }, 3000);

  req.on('close', () => {
    clearInterval(interval);
  });
});

// iCal Calendar Availability Sync Export Endpoint
app.get('/api/calendar/export/:personalityId.ics', (req, res) => {
  const { personalityId } = req.params;
  const p = personalities.find((item) => String(item.id) === String(personalityId)) || personalities[0];

  const now = new Date();
  const dateStr = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const nextSlot = new Date(now.getTime() + 86400000 * 2); // 2 days out
  const startStr = nextSlot.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const endSlot = new Date(nextSlot.getTime() + (p.sessionLength || 30) * 60000);
  const endStr = endSlot.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const icalContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Direct Access Platform//NONSGML v1.0//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:consultation-${p.id}-${Date.now()}@directaccess.app`,
    `DTSTAMP:${dateStr}`,
    `DTSTART:${startStr}`,
    `DTEND:${endStr}`,
    `SUMMARY:Direct 1-on-1 Session with ${p.name}`,
    `DESCRIPTION:1-on-1 priority access consultation with ${p.name} (@${p.handle}). Join direct access session room at https://directaccess.app/session/${p.id}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${p.handle}-availability.ics"`);
  res.send(icalContent);
});

// WebRTC Peer Signaling Endpoint for Video/Audio Session Room
const webrtcSessions: Record<string, any[]> = {};
app.post('/api/sessions/:id/webrtc-signal', (req, res) => {
  const { id } = req.params;
  const { signalData, sender } = req.body;

  if (!webrtcSessions[id]) {
    webrtcSessions[id] = [];
  }
  webrtcSessions[id].push({ sender, signalData, timestamp: Date.now() });

  res.json({ status: 'ok', sessionCount: webrtcSessions[id].length });
});

app.get('/api/sessions/:id/webrtc-signals', (req, res) => {
  const { id } = req.params;
  res.json({ signals: webrtcSessions[id] || [] });
});

// AI Endpoints
app.post('/api/ai/suggest-topics', async (req, res) => {
  try {
    const { creatorBio } = req.body;
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate 3 short, intriguing 1-on-1 session topics for a high-profile creator or investor interested in: ${creatorBio || 'Venture capital, AI policy, tech trends'}. Return ONLY a JSON array of 3 string topic titles, e.g. ["Topic 1", "Topic 2", "Topic 3"].`,
    });

    const text = response.text || '';
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    let topicsList: string[] = [];
    try {
      topicsList = JSON.parse(cleanText);
    } catch {
      topicsList = [
        'Sovereign AI Compute & Global Infrastructure',
        'Open Weights vs Closed Models Policy',
        'Frontier Tech Investment Strategies',
      ];
    }
    res.json({ topics: topicsList });
  } catch (err: any) {
    console.error('AI Suggest Topics error:', err);
    res.json({
      topics: [
        'Sovereign AI Compute Infrastructure',
        'Open-Weights vs Frontier Models Governance',
        'Defense Tech Investment Frontiers in 2026',
      ],
    });
  }
});

app.post('/api/ai/session-notes', async (req, res) => {
  try {
    const { personalityName } = req.body;
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Provide 3 bullet points of high-value discussion prompts and session talking points for a direct access 1-on-1 session with ${personalityName || 'a prominent tech leader'}. Keep it concise and actionable.`,
    });

    res.json({ notes: response.text });
  } catch (err: any) {
    console.error('AI Session Notes error:', err);
    res.json({
      notes: `• Key Focus: High-leverage decision frameworks and long-term vision.\n• AI Strategy: Sovereign compute and decentralized model ownership.\n• Action Item: Follow up on partnership opportunities and capital deployment.`,
    });
  }
});

// Start Express server with Vite middleware in dev mode
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
