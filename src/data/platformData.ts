import type { PlatformScope } from '../types/admin';

export interface PlatformMeta {
  id: PlatformScope;
  name: string;
  shortName: string;
  icon: string;
  accentColor: string;
  accentBg: string;
  tagline: string;
  engineSpec: string;
  version: string;
}

export const PLATFORM_META: Record<PlatformScope, PlatformMeta> = {
  all: {
    id: 'all',
    name: 'All Platforms (Unified)',
    shortName: 'All Apps',
    icon: '/icons/admin_icon.png',
    accentColor: '#4F46E5',
    accentBg: '#EEF2FF',
    tagline: 'Cross-application monitoring, treasury, and operations',
    engineSpec: 'Multi-App Go Cluster + Next.js Hub',
    version: 'v2.0.0',
  },
  callbreak: {
    id: 'callbreak',
    name: 'Callbreak Arena',
    shortName: 'Callbreak',
    icon: '/icons/callbreak.png',
    accentColor: '#1D4ED8',
    accentBg: '#EFF6FF',
    tagline: '52-card trick-taking engine with spade trumps & 5-round scoring',
    engineSpec: '4-Player Real-Time Trick Engine',
    version: 'v3.4.1',
  },
  twenty_nine: {
    id: 'twenty_nine',
    name: '29 Cards Arena',
    shortName: '29 Cards',
    icon: '/icons/twenty-nine.png',
    accentColor: '#B45309',
    accentBg: '#FEF3C7',
    tagline: '32-card auction bidding (16–28), secret trump & ±6 pips scoring',
    engineSpec: 'Partnership Bidding Engine',
    version: 'v2.8.0',
  },
  ludo: {
    id: 'ludo',
    name: 'Ludo Arena',
    shortName: 'Ludo',
    icon: '/icons/ludo.png',
    accentColor: '#047857',
    accentBg: '#ECFDF5',
    tagline: '2–4 player board engine with 57-step track, safe zones & cut rules',
    engineSpec: 'Turn-Timer Board State Engine',
    version: 'v3.1.2',
  },
  topup_tourney: {
    id: 'topup_tourney',
    name: 'Top-Up & Tournament',
    shortName: 'Top-Up & Tourney',
    icon: '/icons/topup-tournament.png',
    accentColor: '#D97706',
    accentBg: '#FFFBEB',
    tagline: 'External game top-up APIs, tournament brackets & prize payouts',
    engineSpec: 'MooGold / Smile One / Reloadly Router',
    version: 'v1.9.4',
  },
  blocky_quest: {
    id: 'blocky_quest',
    name: 'Blocky Quest',
    shortName: 'Blocky Quest',
    icon: '/icons/blocky-quest.png',
    accentColor: '#6D28D9',
    accentBg: '#F5F3FF',
    tagline: 'Puzzle block progression, boosters, daily wheel & chest rewards',
    engineSpec: 'Casual Puzzle & Leaderboard Service',
    version: 'v1.5.0',
  },
};

export interface AppPlayerItem {
  id: string;
  name: string;
  app: Exclude<PlatformScope, 'all'>;
  level: number;
  coins: number;
  winRate: string;
  matches: number;
  kycStatus: 'verified' | 'pending' | 'unverified';
  status: 'active' | 'blocked';
  blockReason?: string;
  lastActive: string;
}

export interface AppTournamentItem {
  id: string;
  title: string;
  app: Exclude<PlatformScope, 'all'>;
  entryFee: number;
  prizePool: number;
  playersJoined: number;
  maxPlayers: number;
  status: 'live' | 'upcoming' | 'completed';
  startsAt: string;
}

export interface AppMatchHistoryItem {
  id: string;
  roomCode: string;
  app: Exclude<PlatformScope, 'all'>;
  winner: string;
  stake: string;
  potCoins: number;
  duration: string;
  endedAt: string;
}

export interface AppRewardItem {
  id: string;
  title: string;
  app: Exclude<PlatformScope, 'all'>;
  type: string;
  rewardCoins: number;
  claimedCount: number;
  active: boolean;
}

export interface AppCouponItem {
  code: string;
  app: Exclude<PlatformScope, 'all'>;
  discountLabel: string;
  uses: number;
  maxUses: number;
  expiresAt: string;
  active: boolean;
}

export interface AppLogItem {
  id: string;
  app: Exclude<PlatformScope, 'all'>;
  level: 'INFO' | 'WARN' | 'ERROR';
  source: string;
  message: string;
  timestamp: string;
}

export interface AppDisputeItem {
  id: string;
  app: Exclude<PlatformScope, 'all'>;
  playerName: string;
  subject: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  status: 'open' | 'investigating' | 'resolved';
  createdAt: string;
}

export interface AppStaffItem {
  id: string;
  name: string;
  email: string;
  role: string;
  appAccess: Exclude<PlatformScope, 'all'> | 'all';
  lastLogin: string;
  active: boolean;
}

export interface AppAuditItem {
  id: string;
  actor: string;
  app: Exclude<PlatformScope, 'all'>;
  action: string;
  target: string;
  ip: string;
  timestamp: string;
}

export interface AppCrashItem {
  id: string;
  app: Exclude<PlatformScope, 'all'>;
  platform: string;
  appVersion?: string;
  error: string;
  stackTrace?: string;
  fatal: boolean;
  timestamp: string;
}

export interface AppAnalyticsEventItem {
  id: string;
  app: Exclude<PlatformScope, 'all'>;
  event: string;
  userId?: string;
  platform?: string;
  metadata?: Record<string, string>;
  timestamp: string;
}

export interface OpsStorePayload {
  players: AppPlayerItem[];
  tournaments: AppTournamentItem[];
  matchHistory: AppMatchHistoryItem[];
  rewards: AppRewardItem[];
  coupons: AppCouponItem[];
  logs: AppLogItem[];
  disputes: AppDisputeItem[];
  staff: AppStaffItem[];
  auditLogs: AppAuditItem[];
  crashes: AppCrashItem[];
  analyticsEvents: AppAnalyticsEventItem[];
}
