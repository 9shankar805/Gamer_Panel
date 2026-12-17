'use client';

import React from 'react';
import { RefreshCw, Radio, Coins, Users, Gamepad2, Server, Activity } from 'lucide-react';
import type { AdminStats, AdminTab, ServerStatsData } from '../types/admin';

interface TopPlatformBarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  isConnected: boolean;
  loading: boolean;
  autoRefresh: boolean;
  onToggleAutoRefresh: () => void;
  onRefresh: () => void;
  lastSynced: Date | null;
  serverStats: ServerStatsData | null;
  stats: AdminStats;
}

interface PlatformPreviewItem {
  id: string;
  tab: AdminTab;
  name: string;
  subtitle: string;
  iconSrc?: string;
  accentColor: string;
  accentBg: string;
  primaryMetricLabel: string;
  primaryMetricValue: string | number;
  secondaryMetricLabel: string;
  secondaryMetricValue: string | number;
  badgeText: string;
  isOnline: boolean;
}

export default function TopPlatformBar({
  activeTab,
  onSelectTab,
  isConnected,
  loading,
  autoRefresh,
  onToggleAutoRefresh,
  onRefresh,
  lastSynced,
  serverStats,
  stats,
}: TopPlatformBarProps) {
  const platforms: PlatformPreviewItem[] = [
    {
      id: 'callbreak',
      tab: 'callbreak',
      name: 'Callbreak',
      subtitle: '4-Player Trick Card',
      iconSrc: '/icons/callbreak.png',
      accentColor: '#1D4ED8',
      accentBg: '#EFF6FF',
      primaryMetricLabel: 'Rooms',
      primaryMetricValue: serverStats?.callbreakRooms ?? 0,
      secondaryMetricLabel: 'Players / Q',
      secondaryMetricValue: `${serverStats?.callbreakPlayers ?? 0} / ${serverStats?.callbreakQueue ?? 0}`,
      badgeText: (serverStats?.callbreakRooms ?? 0) > 0 ? 'LIVE' : 'IDLE',
      isOnline: isConnected,
    },
    {
      id: 'twenty_nine',
      tab: 'twenty_nine',
      name: '29 Cards',
      subtitle: 'Partnership Bidding',
      iconSrc: '/icons/twenty-nine.png',
      accentColor: '#B45309',
      accentBg: '#FEF3C7',
      primaryMetricLabel: 'Rooms',
      primaryMetricValue: serverStats?.twentyNineRooms ?? 0,
      secondaryMetricLabel: 'Players / Q',
      secondaryMetricValue: `${serverStats?.twentyNinePlayers ?? 0} / ${serverStats?.twentyNineQueue ?? 0}`,
      badgeText: (serverStats?.twentyNineRooms ?? 0) > 0 ? 'LIVE' : 'IDLE',
      isOnline: isConnected,
    },
    {
      id: 'ludo',
      tab: 'ludo',
      name: 'Ludo Arena',
      subtitle: 'Board & Tokens',
      iconSrc: '/icons/ludo.png',
      accentColor: '#047857',
      accentBg: '#ECFDF5',
      primaryMetricLabel: 'Boards',
      primaryMetricValue: serverStats?.ludoRooms ?? 0,
      secondaryMetricLabel: 'Players / Q',
      secondaryMetricValue: `${serverStats?.ludoPlayers ?? 0} / ${serverStats?.ludoQueue ?? 0}`,
      badgeText: (serverStats?.ludoRooms ?? 0) > 0 ? 'LIVE' : 'IDLE',
      isOnline: isConnected,
    },
    {
      id: 'topups',
      tab: 'game_topups',
      name: 'Top-Up & Tourney',
      subtitle: 'Wallet & API Orders',
      iconSrc: '/icons/topup-tournament.png',
      accentColor: '#D97706',
      accentBg: '#FFFBEB',
      primaryMetricLabel: 'Pending',
      primaryMetricValue: stats.pendingTopups + stats.pendingWithdrawals,
      secondaryMetricLabel: 'Deposits / Out',
      secondaryMetricValue: `${stats.pendingTopups} / ${stats.pendingWithdrawals}`,
      badgeText: stats.pendingTopups + stats.pendingWithdrawals > 0 ? 'ACTION' : 'CLEAR',
      isOnline: isConnected,
    },
    {
      id: 'server',
      tab: 'server',
      name: 'Blocky & Engine',
      subtitle: 'Master Server Hub',
      iconSrc: '/icons/blocky-quest.png',
      accentColor: '#6D28D9',
      accentBg: '#F5F3FF',
      primaryMetricLabel: 'Active Rooms',
      primaryMetricValue: serverStats?.activeRooms ?? 0,
      secondaryMetricLabel: 'WS / Mem',
      secondaryMetricValue: `${serverStats?.totalConnections ?? 0} / ${serverStats?.memoryAllocMB ?? '0'}MB`,
      badgeText: isConnected ? 'HEALTHY' : 'OFFLINE',
      isOnline: isConnected,
    },
  ];

  return (
    <header className="top-command-bar" style={{ padding: '14px 28px 16px' }}>
      {/* Row 1: Executive Command Strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
          marginBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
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
            {isConnected ? 'ALL PLATFORMS CONNECTED' : 'SERVER DISCONNECTED'}
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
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

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {lastSynced && (
            <span style={{ fontSize: 11.5, color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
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
          <button type="button" onClick={onRefresh} className="btn-secondary" style={{ padding: '6px 12px', fontSize: 12.5 }}>
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Row 2: One-by-One Platform Live Preview Cards */}
      <div className="platform-preview-strip">
        {platforms.map((p) => {
          const isActive =
            activeTab === p.tab ||
            (p.id === 'topups' && (activeTab === 'topups' || activeTab === 'withdrawals' || activeTab === 'qr'));

          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectTab(p.tab)}
              className={`platform-preview-card ${isActive ? 'is-active' : ''}`}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  {p.iconSrc ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={p.iconSrc}
                      alt={p.name}
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        objectFit: 'cover',
                        border: '1px solid rgba(15, 23, 42, 0.08)',
                        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.08)',
                        flexShrink: 0,
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        background: p.accentBg,
                        color: p.accentColor,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Server size={18} />
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13.5,
                        fontWeight: 800,
                        color: 'var(--text-main)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {p.name}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: 'var(--text-dim)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {p.subtitle}
                    </div>
                  </div>
                </div>

                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: p.accentBg,
                    color: p.accentColor,
                    letterSpacing: '0.4px',
                    flexShrink: 0,
                  }}
                >
                  {p.badgeText}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 8,
                  borderTop: '1px solid #F1F5F9',
                  fontSize: 11.5,
                }}
              >
                <span style={{ color: 'var(--text-dim)' }}>
                  {p.primaryMetricLabel}:{' '}
                  <strong className="font-mono" style={{ color: 'var(--text-main)' }}>
                    {p.primaryMetricValue}
                  </strong>
                </span>
                <span style={{ color: 'var(--text-dim)' }}>
                  {p.secondaryMetricLabel}:{' '}
                  <strong className="font-mono" style={{ color: p.accentColor }}>
                    {p.secondaryMetricValue}
                  </strong>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </header>
  );
}
