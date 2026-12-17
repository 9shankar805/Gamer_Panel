'use client';

import React, { useState } from 'react';
import {
  Users,
  Gamepad2,
  Coins,
  ArrowUpRight,
  ArrowDownLeft,
  Server,
  Activity,
  Eye,
  TrendingUp,
  Clock,
  Cpu,
  Wifi,
  ChevronRight,
} from 'lucide-react';
import type {
  AdminStats,
  AdminTab,
  RoomDetail,
  ServerStatsData,
  TopupRecord,
  WithdrawRecord,
} from '../types/admin';

interface AnalyticsOverviewProps {
  isConnected: boolean;
  serverStats: ServerStatsData | null;
  stats: AdminStats;
  rooms: RoomDetail[];
  topups: TopupRecord[];
  withdrawals: WithdrawRecord[];
  onSelectTab: (tab: AdminTab) => void;
  onInspectRoom: (room: RoomDetail) => void;
}

export default function AnalyticsOverview({
  isConnected,
  serverStats,
  stats,
  rooms,
  topups,
  withdrawals,
  onSelectTab,
  onInspectRoom,
}: AnalyticsOverviewProps) {
  const [hoveredGame, setHoveredGame] = useState<string | null>(null);

  // Per-game metrics
  const cbRooms = serverStats?.callbreakRooms ?? rooms.filter((r) => r.game === 'callbreak').length;
  const cbPlayers = serverStats?.callbreakPlayers ?? 0;
  const cbQueue = serverStats?.callbreakQueue ?? 0;

  const tnRooms = serverStats?.twentyNineRooms ?? rooms.filter((r) => r.game === 'twenty_nine').length;
  const tnPlayers = serverStats?.twentyNinePlayers ?? 0;
  const tnQueue = serverStats?.twentyNineQueue ?? 0;

  const ldRooms = serverStats?.ludoRooms ?? rooms.filter((r) => r.game === 'ludo').length;
  const ldPlayers = serverStats?.ludoPlayers ?? 0;
  const ldQueue = serverStats?.ludoQueue ?? 0;

  const totalPlayers = cbPlayers + tnPlayers + ldPlayers;
  const totalRooms = cbRooms + tnRooms + ldRooms;
  const totalQueue = cbQueue + tnQueue + ldQueue;

  const gameChartData = [
    {
      id: 'callbreak',
      name: 'Callbreak',
      icon: '/icons/callbreak.png',
      color: '#2563EB',
      softBg: '#EFF6FF',
      rooms: cbRooms,
      players: cbPlayers,
      queue: cbQueue,
      tab: 'callbreak' as AdminTab,
    },
    {
      id: 'twenty_nine',
      name: '29 Cards',
      icon: '/icons/twenty-nine.png',
      color: '#D97706',
      softBg: '#FEF3C7',
      rooms: tnRooms,
      players: tnPlayers,
      queue: tnQueue,
      tab: 'twenty_nine' as AdminTab,
    },
    {
      id: 'ludo',
      name: 'Ludo Arena',
      icon: '/icons/ludo.png',
      color: '#059669',
      softBg: '#ECFDF5',
      rooms: ldRooms,
      players: ldPlayers,
      queue: ldQueue,
      tab: 'ludo' as AdminTab,
    },
  ];

  const maxBarValue = Math.max(
    1,
    ...gameChartData.flatMap((g) => [g.rooms, g.players, g.queue])
  );

  // Donut chart math (radius = 52, circumference = 2 * pi * 52 ≈ 326.73)
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const donutDenominator = totalPlayers > 0 ? totalPlayers : 1;

  let cumulativeOffset = 0;
  const donutSegments = gameChartData.map((g) => {
    const share = totalPlayers > 0 ? g.players / donutDenominator : 0;
    const dashLength = share * circumference;
    const segment = {
      ...g,
      sharePct: Math.round(share * 100),
      dashArray: `${dashLength} ${circumference}`,
      dashOffset: -cumulativeOffset,
    };
    cumulativeOffset += dashLength;
    return segment;
  });

  // Treasury metrics
  const approvedTopupVol = stats.totalTopupVolume || 0;
  const completedWithdrawVol = stats.totalWithdrawVolume || 0;
  const netTreasuryFlow = approvedTopupVol - completedWithdrawVol;
  const maxTreasuryVol = Math.max(1, approvedTopupVol, completedWithdrawVol);

  const pendingTopupCount = topups.filter((t) => t.status === 'pending').length || stats.pendingTopups;
  const approvedTopupCount = topups.filter((t) => t.status === 'approved').length || stats.approvedTopups;
  const rejectedTopupCount = topups.filter((t) => t.status === 'rejected').length;

  const pendingWithdrawCount = withdrawals.filter((w) => w.status === 'pending').length || stats.pendingWithdrawals;
  const completedWithdrawCount = withdrawals.filter((w) => w.status === 'completed').length || stats.completedWithdrawals;
  const rejectedWithdrawCount = withdrawals.filter((w) => w.status === 'rejected').length;

  const memAllocMB = parseFloat(serverStats?.memoryAllocMB || '0') || 0;
  const memGaugePct = Math.min(100, Math.round((memAllocMB / 512) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* 1. Nano Banana Executive Hero Banner */}
      <section
        style={{
          position: 'relative',
          borderRadius: 18,
          overflow: 'hidden',
          border: '1px solid rgba(79, 70, 229, 0.25)',
          boxShadow: 'var(--shadow-lg)',
          minHeight: 188,
          display: 'flex',
          alignItems: 'center',
          background: '#0F172A',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/arena-hero.png"
          alt="Tri-Game Arena Operations Command"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.55,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, rgba(15, 23, 42, 0.94) 0%, rgba(15, 23, 42, 0.78) 55%, rgba(15, 23, 42, 0.45) 100%)',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: '100%',
            padding: '24px 28px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <div style={{ maxWidth: 620 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span
                style={{
                  background: isConnected ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                  border: `1px solid ${isConnected ? 'rgba(16, 185, 129, 0.45)' : 'rgba(239, 68, 68, 0.45)'}`,
                  color: isConnected ? '#6EE7B7' : '#FCA5A5',
                  padding: '3px 10px',
                  borderRadius: 999,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.5px',
                }}
              >
                {isConnected ? '● ENGINE ONLINE' : '● ENGINE OFFLINE'}
              </span>
              <span style={{ color: '#CBD5E1', fontSize: 12, fontFamily: 'var(--font-mono)' }}>
                Uptime: {serverStats?.uptime || '—'} • {serverStats?.goVersion || 'Go Engine'}
              </span>
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 26,
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
              }}
            >
              Tri-Game Arena Command &amp; Analytics
            </h1>
            <p style={{ color: '#CBD5E1', fontSize: 13.5, marginTop: 6, lineHeight: 1.5 }}>
              Real-time operational telemetry across Callbreak, 29 Cards, Ludo, Top-Up API, and Treasury queues.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button
              type="button"
              onClick={() => onSelectTab('topups')}
              className="btn-gold"
              style={{ padding: '10px 16px' }}
            >
              <Coins size={15} />
              Top-Up Queue ({pendingTopupCount})
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('server')}
              style={{
                background: 'rgba(255, 255, 255, 0.12)',
                color: '#FFFFFF',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                borderRadius: 10,
                padding: '10px 16px',
                fontSize: 13.5,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                backdropFilter: 'blur(8px)',
              }}
            >
              <Server size={15} />
              Master Server Hub
            </button>
          </div>
        </div>
      </section>

      {/* 2. Executive KPI Summary Strip */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))',
          gap: 14,
        }}
      >
        <div className="glass-panel" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
              Live Players In-Game
            </span>
            <div style={{ background: '#EFF6FF', color: '#2563EB', padding: 7, borderRadius: 9 }}>
              <Users size={16} />
            </div>
          </div>
          <div className="kpi-value" style={{ fontSize: 28 }}>
            {serverStats?.playersInGame ?? totalPlayers}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            <strong>{totalQueue}</strong> waiting in matchmaking queues
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
              Active Rooms / Tables
            </span>
            <div style={{ background: '#ECFDF5', color: '#059669', padding: 7, borderRadius: 9 }}>
              <Gamepad2 size={16} />
            </div>
          </div>
          <div className="kpi-value" style={{ fontSize: 28 }}>
            {serverStats?.activeRooms ?? totalRooms}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            <strong>{serverStats?.totalMatchesStarted ?? 0}</strong> total matches started
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
              Net Treasury Volume
            </span>
            <div style={{ background: '#FEF3C7', color: '#D97706', padding: 7, borderRadius: 9 }}>
              <TrendingUp size={16} />
            </div>
          </div>
          <div className="kpi-value" style={{ fontSize: 28 }}>
            NPR {netTreasuryFlow.toLocaleString()}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            In: <strong>{approvedTopupVol.toLocaleString()}</strong> • Out: <strong>{completedWithdrawVol.toLocaleString()}</strong>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
              Pending Actions
            </span>
            <div style={{ background: '#FEF2F2', color: '#DC2626', padding: 7, borderRadius: 9 }}>
              <Clock size={16} />
            </div>
          </div>
          <div className="kpi-value" style={{ fontSize: 28 }}>
            {pendingTopupCount + pendingWithdrawCount}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            <strong>{pendingTopupCount}</strong> deposits • <strong>{pendingWithdrawCount}</strong> withdrawals
          </div>
        </div>
      </section>

      {/* 3. Professional Analytics Charts Row */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: 16,
        }}
      >
        {/* Chart A: Multi-Game Traffic & Room Distribution (Grouped Bar Chart) */}
        <div className="glass-panel" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>
                Game Arena Load Comparison
              </h2>
              <p style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                Live rooms, active players, and queue depth per app
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, fontSize: 11, fontWeight: 600 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#2563EB' }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: '#2563EB' }} /> Players
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#10B981' }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: '#10B981' }} /> Rooms
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#F59E0B' }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: '#F59E0B' }} /> Queue
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {gameChartData.map((g) => (
              <div
                key={g.id}
                onMouseEnter={() => setHoveredGame(g.id)}
                onMouseLeave={() => setHoveredGame(null)}
                onClick={() => onSelectTab(g.tab)}
                style={{
                  padding: '10px 12px',
                  borderRadius: 12,
                  background: hoveredGame === g.id ? '#F8FAFC' : 'transparent',
                  border: `1px solid ${hoveredGame === g.id ? 'var(--border-highlight)' : 'transparent'}`,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={g.icon}
                      alt={g.name}
                      style={{ width: 22, height: 22, borderRadius: 6, objectFit: 'cover' }}
                    />
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-main)' }}>{g.name}</span>
                  </div>
                  <span className="font-mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {g.players}P / {g.rooms}R / {g.queue}Q
                  </span>
                </div>

                {/* 3 proportional bars */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {[
                    { label: 'Players', val: g.players, color: '#2563EB' },
                    { label: 'Rooms', val: g.rooms, color: '#10B981' },
                    { label: 'Queue', val: g.queue, color: '#F59E0B' },
                  ].map((bar) => (
                    <div key={bar.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 46, fontSize: 10.5, color: 'var(--text-dim)', fontWeight: 600 }}>
                        {bar.label}
                      </span>
                      <div
                        style={{
                          flex: 1,
                          height: 7,
                          background: '#F1F5F9',
                          borderRadius: 999,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${Math.max(bar.val > 0 ? 6 : 0, Math.round((bar.val / maxBarValue) * 100))}%`,
                            height: '100%',
                            background: bar.color,
                            borderRadius: 999,
                            transition: 'width 0.35s ease',
                          }}
                        />
                      </div>
                      <span className="font-mono" style={{ width: 24, textAlign: 'right', fontSize: 11, fontWeight: 700 }}>
                        {bar.val}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chart B: Player Share Donut Chart */}
        <div className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>
              Player Share by Platform
            </h2>
            <p style={{ fontSize: 12, color: 'var(--text-dim)' }}>
              Live concurrent distribution across gaming apps
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 20, padding: '16px 0' }}>
            <svg width="144" height="144" viewBox="0 0 144 144" style={{ flexShrink: 0 }}>
              <circle
                cx="72"
                cy="72"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth="16"
              />
              {totalPlayers > 0 &&
                donutSegments.map((seg) => (
                  <circle
                    key={seg.id}
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="16"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    transform="rotate(-90 72 72)"
                    style={{ transition: 'stroke-dasharray 0.35s ease' }}
                  />
                ))}
              <text
                x="72"
                y="68"
                textAnchor="middle"
                style={{ fontSize: 22, fontWeight: 800, fill: '#0F172A', fontFamily: 'var(--font-display)' }}
              >
                {totalPlayers}
              </text>
              <text
                x="72"
                y="86"
                textAnchor="middle"
                style={{ fontSize: 10.5, fontWeight: 700, fill: '#64748B', textTransform: 'uppercase' }}
              >
                ONLINE
              </text>
            </svg>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
              {donutSegments.map((seg) => (
                <div
                  key={seg.id}
                  onClick={() => onSelectTab(seg.tab)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    padding: '4px 6px',
                    borderRadius: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 3, background: seg.color }} />
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-main)' }}>{seg.name}</span>
                  </div>
                  <span className="font-mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>
                    {seg.players} ({seg.sharePct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              background: '#F8FAFC',
              borderRadius: 10,
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 12,
              border: '1px solid var(--border-subtle)',
            }}
          >
            <span style={{ color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Wifi size={14} color="#4F46E5" />
              Active WebSocket Connections
            </span>
            <strong className="font-mono" style={{ color: 'var(--text-main)' }}>
              {serverStats?.totalConnections ?? 0}
            </strong>
          </div>
        </div>

        {/* Chart C: Treasury Cashflow & Engine Telemetry */}
        <div className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>
              Treasury &amp; Engine Health
            </h2>
            <p style={{ fontSize: 12, color: 'var(--text-dim)' }}>
              Deposit vs. payout volume and Go runtime telemetry
            </p>
          </div>

          {/* Cashflow Comparison Bars */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                <span style={{ fontWeight: 600, color: '#047857', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <ArrowUpRight size={14} /> Approved Top-Ups ({approvedTopupCount})
                </span>
                <span className="font-mono" style={{ fontWeight: 700 }}>
                  NPR {approvedTopupVol.toLocaleString()}
                </span>
              </div>
              <div style={{ height: 10, background: '#ECFDF5', borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.max(approvedTopupVol > 0 ? 8 : 0, Math.round((approvedTopupVol / maxTreasuryVol) * 100))}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #10B981, #059669)',
                    borderRadius: 999,
                  }}
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                <span style={{ fontWeight: 600, color: '#1D4ED8', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <ArrowDownLeft size={14} /> Completed Payouts ({completedWithdrawCount})
                </span>
                <span className="font-mono" style={{ fontWeight: 700 }}>
                  NPR {completedWithdrawVol.toLocaleString()}
                </span>
              </div>
              <div style={{ height: 10, background: '#EFF6FF', borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.max(completedWithdrawVol > 0 ? 8 : 0, Math.round((completedWithdrawVol / maxTreasuryVol) * 100))}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #3B82F6, #2563EB)',
                    borderRadius: 999,
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, fontSize: 11, color: 'var(--text-dim)', paddingTop: 2 }}>
              <span>Rejected Deposits: <strong>{rejectedTopupCount}</strong></span>
              <span>•</span>
              <span>Rejected Payouts: <strong>{rejectedWithdrawCount}</strong></span>
            </div>
          </div>

          {/* Engine Memory & Goroutines */}
          <div
            style={{
              background: '#F8FAFC',
              borderRadius: 12,
              padding: 12,
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
              <span style={{ fontWeight: 700, color: 'var(--text-main)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Cpu size={14} color="#6D28D9" /> Memory Allocation
              </span>
              <span className="font-mono" style={{ fontWeight: 700, color: '#6D28D9' }}>
                {serverStats?.memoryAllocMB || '0'} MB
              </span>
            </div>
            <div style={{ height: 6, background: '#E2E8F0', borderRadius: 999, overflow: 'hidden' }}>
              <div
                style={{
                  width: `${Math.max(memAllocMB > 0 ? 5 : 0, memGaugePct)}%`,
                  height: '100%',
                  background: '#7C3AED',
                  borderRadius: 999,
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--text-dim)' }}>
              <span>Goroutines: <strong className="font-mono">{serverStats?.goroutines ?? 0}</strong></span>
              <span>Uptime: <strong className="font-mono">{serverStats?.uptime || '—'}</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. All-Applications Live Status & Quick Monitor Table */}
      <section className="glass-panel" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ fontSize: 15.5, fontWeight: 800, color: 'var(--text-main)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Activity size={17} color="#4F46E5" />
              Active Rooms &amp; Tables Live Feed
            </h2>
            <p style={{ fontSize: 12, color: 'var(--text-dim)' }}>
              Click &quot;Inspect&quot; on any room to watch live seats, bids, scores, or force-close stalled matches.
            </p>
          </div>
          <button type="button" onClick={() => onSelectTab('server')} className="btn-outline">
            Open Full Room Monitor <ChevronRight size={14} />
          </button>
        </div>

        {rooms.length === 0 ? (
          <div
            style={{
              padding: '28px 16px',
              textAlign: 'center',
              background: '#F8FAFC',
              borderRadius: 12,
              border: '1px dashed var(--border-highlight)',
              color: 'var(--text-dim)',
              fontSize: 13,
            }}
          >
            No active game rooms right now. Rooms will appear here automatically as players join Callbreak, 29 Cards, or Ludo.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Game App</th>
                  <th style={{ textAlign: 'left' }}>Room Code</th>
                  <th style={{ textAlign: 'left' }}>Type &amp; Stake</th>
                  <th style={{ textAlign: 'left' }}>Phase / Round</th>
                  <th style={{ textAlign: 'left' }}>Players</th>
                  <th style={{ textAlign: 'left' }}>Duration</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {rooms.slice(0, 8).map((room) => {
                  const iconPath =
                    room.game === 'callbreak'
                      ? '/icons/callbreak.png'
                      : room.game === 'twenty_nine'
                      ? '/icons/twenty-nine.png'
                      : '/icons/ludo.png';
                  const gameLabel =
                    room.game === 'callbreak'
                      ? 'Callbreak'
                      : room.game === 'twenty_nine'
                      ? '29 Cards'
                      : 'Ludo';

                  return (
                    <tr key={room.code}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={iconPath}
                            alt={gameLabel}
                            style={{ width: 22, height: 22, borderRadius: 6, objectFit: 'cover' }}
                          />
                          <span style={{ fontWeight: 700 }}>{gameLabel}</span>
                        </div>
                      </td>
                      <td>
                        <span className="font-mono" style={{ fontWeight: 700, color: '#4F46E5' }}>
                          {room.code}
                        </span>
                      </td>
                      <td>
                        <span className="badge" style={{ background: '#F1F5F9', color: '#334155' }}>
                          {room.isPrivate ? 'Private' : 'Public'} • {room.stake}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600 }}>
                          {room.phase} (R{room.currentRound})
                        </span>
                      </td>
                      <td className="font-mono">{room.playerCount}</td>
                      <td className="font-mono" style={{ color: 'var(--text-dim)' }}>{room.duration}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => onInspectRoom(room)}
                          className="btn-outline"
                          style={{ padding: '4px 10px', fontSize: 12 }}
                        >
                          <Eye size={13} /> Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
