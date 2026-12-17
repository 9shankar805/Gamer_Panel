'use client';

import React from 'react';
import { RefreshCw, Coins, Users, Gamepad2, Activity, Menu } from 'lucide-react';
import type { AdminStats, AdminTab, PlatformScope, ServerStatsData } from '../types/admin';
import { PLATFORM_META } from '../data/platformData';

interface TopPlatformBarProps {
  activeTab: AdminTab;
  platformScope: PlatformScope;
  isConnected: boolean;
  loading: boolean;
  autoRefresh: boolean;
  onToggleAutoRefresh: () => void;
  onRefresh: () => void;
  onOpenMobileMenu?: () => void;
  lastSynced: Date | null;
  serverStats: ServerStatsData | null;
  stats: AdminStats;
}

const TAB_LABELS: Record<AdminTab, string> = {
  overview: 'Dashboard',
  players: 'Players',
  player_verification: 'Player Verification',
  blocked_players: 'Blocked Players',
  games: 'Games',
  live_matches: 'Live Matches',
  matchmaking: 'Matchmaking',
  tournaments: 'Tournaments',
  match_history: 'Match History',
  wallet_management: 'Wallet Management',
  transactions: 'Transactions',
  rewards_bonuses: 'Rewards & Bonuses',
  promotions_coupons: 'Promotions & Coupons',
  game_servers: 'Game Servers',
  live_monitoring: 'Live Monitoring',
  database_logs: 'Database & Logs',
  analytics: 'Analytics',
  reports: 'Reports',
  complaints_disputes: 'Complaints & Disputes',
  notifications: 'Notifications',
  staff_roles: 'Staff & Roles',
  settings: 'Settings',
  audit_logs: 'Audit Logs',
  qr: 'Payment QR & Gateway',
  topups: 'Top-Up Deposit Queue',
  game_topups: 'Game Top-Up API',
  withdrawals: 'Withdrawal Payout Queue',
  server: 'Master Server Hub',
  callbreak: 'Callbreak Arena',
  twenty_nine: '29 Cards Arena',
  ludo: 'Ludo Arena',
};

export default function TopPlatformBar({
  activeTab,
  platformScope,
  isConnected,
  loading,
  autoRefresh,
  onToggleAutoRefresh,
  onRefresh,
  onOpenMobileMenu,
  lastSynced,
  serverStats,
  stats,
}: TopPlatformBarProps) {
  return (
    <header className="top-command-bar" style={{ padding: '12px 28px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', minWidth: 0 }}>
          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="mobile-menu-btn"
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PLATFORM_META[platformScope].icon}
            alt={PLATFORM_META[platformScope].name}
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              objectFit: 'cover',
              border: '1px solid var(--border-subtle)',
              flexShrink: 0,
            }}
          />

          <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-main)' }}>
            {PLATFORM_META[platformScope].shortName} / {TAB_LABELS[activeTab]}
          </span>

          <div className={`live-pill ${isConnected ? 'live-pill-online' : 'live-pill-offline'}`}>
            <span
              className={isConnected ? 'animate-pulse-dot' : ''}
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: isConnected ? '#059669' : '#DC2626',
              }}
            />
            {isConnected ? 'CONNECTED' : 'DISCONNECTED'}
          </div>

          <span
            style={{
              fontSize: 12.5,
              color: 'var(--text-muted)',
              fontWeight: 500,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Users size={14} />
            <strong>{serverStats?.playersInGame ?? 0}</strong> playing
            <span style={{ color: '#CBD5E1' }}>•</span>
            <Gamepad2 size={14} />
            <strong>{serverStats?.activeRooms ?? 0}</strong> live rooms
            <span style={{ color: '#CBD5E1' }}>•</span>
            <Coins size={14} />
            <strong>{stats.pendingTopups}</strong> top-ups / <strong>{stats.pendingWithdrawals}</strong> payouts
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {lastSynced && (
            <span className="hide-on-mobile" style={{ fontSize: 11.5, color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
              Synced {lastSynced.toLocaleTimeString()}
            </span>
          )}
          <button
            type="button"
            onClick={onToggleAutoRefresh}
            className="btn-outline"
            style={{
              background: autoRefresh ? '#ECFDF5' : '#FFFFFF',
              borderColor: autoRefresh ? '#A7F3D0' : 'var(--border-subtle)',
              color: autoRefresh ? '#047857' : 'var(--text-muted)',
            }}
          >
            <Activity size={13} />
            {autoRefresh ? 'Live 4s' : 'Paused'}
          </button>
          <button
            type="button"
            onClick={onRefresh}
            className="btn-secondary"
            style={{ padding: '6px 12px', fontSize: 12.5 }}
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>
    </header>
  );
}
