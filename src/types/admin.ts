export type GamePlatformId = 'callbreak' | 'twenty_nine' | 'ludo';

export type PlatformScope =
  | 'all'
  | 'callbreak'
  | 'twenty_nine'
  | 'ludo'
  | 'topup_tourney'
  | 'blocky_quest';

export type AdminTab =
  // OVERVIEW
  | 'overview'
  // PLAYER MANAGEMENT
  | 'players'
  | 'player_verification'
  | 'blocked_players'
  // GAME MANAGEMENT
  | 'games'
  | 'live_matches'
  | 'matchmaking'
  | 'tournaments'
  | 'match_history'
  // FINANCIAL MANAGEMENT
  | 'wallet_management'
  | 'transactions'
  | 'rewards_bonuses'
  | 'promotions_coupons'
  // SYSTEM MANAGEMENT
  | 'game_servers'
  | 'live_monitoring'
  | 'database_logs'
  // ANALYTICS & REPORTS
  | 'analytics'
  | 'reports'
  | 'complaints_disputes'
  // ADMINISTRATION
  | 'notifications'
  | 'staff_roles'
  | 'settings'
  | 'audit_logs'
  // LEGACY / DIRECT SUB-VIEWS
  | 'qr'
  | 'topups'
  | 'game_topups'
  | 'withdrawals'
  | 'server'
  | 'callbreak'
  | 'twenty_nine'
  | 'ludo';

export interface RoomPlayer {
  seat: number;
  name: string;
  isHuman: boolean;
  bid?: number;
  tricksWon?: number;
  totalScore?: number;
  color?: string;
}

export interface RoomDetail {
  game: GamePlatformId;
  code: string;
  isPrivate: boolean;
  stake: string;
  stakeFee: number;
  started: boolean;
  currentRound: number;
  phase: string;
  playerCount: number;
  players: RoomPlayer[];
  createdAt: string;
  duration: string;
}

export interface ServerStatsData {
  uptime: string;
  uptimeSeconds: number;
  activeRooms: number;
  playersInGame: number;
  playersInQueue: number;
  totalMatchesStarted: number;
  totalConnections: number;
  goroutines: number;
  memoryAllocMB: string;
  goVersion: string;

  callbreakRooms?: number;
  callbreakPlayers?: number;
  callbreakQueue?: number;

  twentyNineRooms?: number;
  twentyNinePlayers?: number;
  twentyNineQueue?: number;

  ludoRooms?: number;
  ludoPlayers?: number;
  ludoQueue?: number;

  pendingTopups?: number;
  pendingWithdrawals?: number;
  totalApprovedVolume?: number;
  totalPayouts?: number;
}

export interface PaymentConfig {
  qrImageBase64: string;
  paymentMethod: string;
  accountName: string;
  accountNumber: string;
  instructions: string;
  coinRate: number;
}

export interface TopupRecord {
  id: string;
  playerId: string;
  playerName: string;
  amountCoins: number;
  amountNpr: number;
  paymentMethod: string;
  txReference: string;
  screenshotBase64: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WithdrawRecord {
  id: string;
  playerId: string;
  playerName: string;
  amountCoins: number;
  feeCoins: number;
  netNpr: number;
  paymentMethod: string;
  accountName: string;
  accountNumber: string;
  status: 'pending' | 'completed' | 'rejected';
  rejectionReason?: string;
  txReference?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  pendingTopups: number;
  approvedTopups: number;
  pendingWithdrawals: number;
  completedWithdrawals: number;
  totalTopupVolume: number;
  totalWithdrawVolume: number;
  totalTopupRequests: number;
  totalWithdrawRequests: number;
}
