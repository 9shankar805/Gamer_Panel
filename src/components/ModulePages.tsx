'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Trophy,
  Gift,
  Ticket,
  Download,
  UserCog,
  FileCheck2,
  Gamepad2,
  Send,
  Plus,
  RefreshCw,
} from 'lucide-react';
import type { AdminTab, PlatformScope, RoomDetail, ServerStatsData } from '../types/admin';
import {
  PLATFORM_META,
  type AppAnalyticsEventItem,
  type AppAuditItem,
  type AppCouponItem,
  type AppCrashItem,
  type AppDisputeItem,
  type AppLogItem,
  type AppMatchHistoryItem,
  type AppPlayerItem,
  type AppRewardItem,
  type AppStaffItem,
  type AppTournamentItem,
  type OpsStorePayload,
} from '../data/platformData';

interface ModulePagesProps {
  serverUrl: string;
  activeTab: AdminTab;
  platformScope: PlatformScope;
  serverStats: ServerStatsData | null;
  rooms: RoomDetail[];
  onSelectTab: (tab: AdminTab) => void;
  onSelectPlatformScope: (scope: PlatformScope) => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

function ScopeBanner({
  platformScope,
  title,
  subtitle,
  onRefresh,
  loading,
}: {
  platformScope: PlatformScope;
  title: string;
  subtitle: string;
  onRefresh?: () => void;
  loading?: boolean;
}) {
  const meta = PLATFORM_META[platformScope];
  return (
    <div
      className="glass-panel"
      style={{
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 12,
        borderLeft: `4px solid ${meta.accentColor}`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={meta.icon}
          alt={meta.name}
          style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover', border: '1px solid var(--border-subtle)' }}
        />
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-main)' }}>{title}</h2>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: 999,
                background: meta.accentBg,
                color: meta.accentColor,
              }}
            >
              {meta.name}
            </span>
          </div>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>{subtitle}</p>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="font-mono" style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
          {meta.engineSpec} • {meta.version}
        </span>
        {onRefresh && (
          <button type="button" onClick={onRefresh} className="btn-outline" style={{ padding: '5px 10px', fontSize: 12 }}>
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Sync
          </button>
        )}
      </div>
    </div>
  );
}

export default function ModulePages({
  serverUrl,
  activeTab,
  platformScope,
  serverStats,
  rooms,
  onSelectTab,
  onSelectPlatformScope,
  showToast,
}: ModulePagesProps) {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [players, setPlayers] = useState<AppPlayerItem[]>([]);
  const [tournaments, setTournaments] = useState<AppTournamentItem[]>([]);
  const [matchHistory, setMatchHistory] = useState<AppMatchHistoryItem[]>([]);
  const [rewards, setRewards] = useState<AppRewardItem[]>([]);
  const [coupons, setCoupons] = useState<AppCouponItem[]>([]);
  const [logs, setLogs] = useState<AppLogItem[]>([]);
  const [disputes, setDisputes] = useState<AppDisputeItem[]>([]);
  const [staff, setStaff] = useState<AppStaffItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AppAuditItem[]>([]);
  const [crashes, setCrashes] = useState<AppCrashItem[]>([]);
  const [analyticsEvents, setAnalyticsEvents] = useState<AppAnalyticsEventItem[]>([]);
  const [logSubTab, setLogSubTab] = useState<'crashes' | 'analytics' | 'system'>('crashes');
  const [expandedCrashId, setExpandedCrashId] = useState<string | null>(null);

  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');

  const fetchOps = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch(`${serverUrl}/api/admin/ops?app=${encodeURIComponent(platformScope)}`);
      if (!res.ok) return;
      const data: OpsStorePayload = await res.json();
      setPlayers(Array.isArray(data.players) ? data.players : []);
      setTournaments(Array.isArray(data.tournaments) ? data.tournaments : []);
      setMatchHistory(Array.isArray(data.matchHistory) ? data.matchHistory : []);
      setRewards(Array.isArray(data.rewards) ? data.rewards : []);
      setCoupons(Array.isArray(data.coupons) ? data.coupons : []);
      setLogs(Array.isArray(data.logs) ? data.logs : []);
      setDisputes(Array.isArray(data.disputes) ? data.disputes : []);
      setStaff(Array.isArray(data.staff) ? data.staff : []);
      setAuditLogs(Array.isArray(data.auditLogs) ? data.auditLogs : []);
      setCrashes(Array.isArray(data.crashes) ? data.crashes : []);
      setAnalyticsEvents(Array.isArray(data.analyticsEvents) ? data.analyticsEvents : []);
    } catch {
      // Server offline or unreachable
    } finally {
      setLoading(false);
    }
  }, [serverUrl, platformScope]);

  useEffect(() => {
    let active = true;
    const url = `${serverUrl}/api/admin/ops?app=${encodeURIComponent(platformScope)}`;
    fetch(url)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: OpsStorePayload | null) => {
        if (!active || !data) return;
        setPlayers(Array.isArray(data.players) ? data.players : []);
        setTournaments(Array.isArray(data.tournaments) ? data.tournaments : []);
        setMatchHistory(Array.isArray(data.matchHistory) ? data.matchHistory : []);
        setRewards(Array.isArray(data.rewards) ? data.rewards : []);
        setCoupons(Array.isArray(data.coupons) ? data.coupons : []);
        setLogs(Array.isArray(data.logs) ? data.logs : []);
        setDisputes(Array.isArray(data.disputes) ? data.disputes : []);
        setStaff(Array.isArray(data.staff) ? data.staff : []);
        setAuditLogs(Array.isArray(data.auditLogs) ? data.auditLogs : []);
        setCrashes(Array.isArray(data.crashes) ? data.crashes : []);
        setAnalyticsEvents(Array.isArray(data.analyticsEvents) ? data.analyticsEvents : []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [serverUrl, platformScope]);

  const matchesScope = (app: Exclude<PlatformScope, 'all'>) =>
    platformScope === 'all' || platformScope === app;

  const appBadge = (app: Exclude<PlatformScope, 'all'>) => {
    const m = PLATFORM_META[app] ?? PLATFORM_META.all;
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 11.5,
          fontWeight: 700,
          background: m.accentBg,
          color: m.accentColor,
          padding: '3px 8px',
          borderRadius: 6,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.icon} alt={m.shortName} style={{ width: 15, height: 15, borderRadius: 4, objectFit: 'cover' }} />
        {m.shortName}
      </span>
    );
  };

  // ── 1. PLAYER MANAGEMENT: Players / Verification / Blocked ────────────────
  if (activeTab === 'players' || activeTab === 'player_verification' || activeTab === 'blocked_players') {
    const filtered = players.filter((p) => {
      if (activeTab === 'player_verification' && p.kycStatus !== 'pending') return false;
      if (activeTab === 'blocked_players' && p.status !== 'blocked') return false;
      const q = search.toLowerCase();
      return !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
    });

    const toggleBlock = async (p: AppPlayerItem) => {
      const nextBlocked = p.status !== 'blocked';
      const res = await fetch(`${serverUrl}/api/admin/ops/players/${encodeURIComponent(p.id)}/block`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blocked: nextBlocked, reason: nextBlocked ? 'Suspended by Admin' : '' }),
      }).catch(() => null);
      if (res && res.ok) {
        showToast(`Player ${p.id} ${nextBlocked ? 'blocked' : 'unblocked'}`);
        void fetchOps();
      } else {
        showToast('Failed to update player status on Game_server', 'error');
      }
    };

    const verifyKyc = async (id: string, approve: boolean) => {
      const res = await fetch(`${serverUrl}/api/admin/ops/players/${encodeURIComponent(id)}/kyc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: approve ? 'verified' : 'unverified' }),
      }).catch(() => null);
      if (res && res.ok) {
        showToast(approve ? `Player ${id} KYC verified` : `Player ${id} KYC rejected`, approve ? 'success' : 'info');
        void fetchOps();
      } else {
        showToast('Failed to update KYC status on Game_server', 'error');
      }
    };

    const pageTitle =
      activeTab === 'players'
        ? 'Players Directory'
        : activeTab === 'player_verification'
        ? 'Player Verification (KYC)'
        : 'Blocked Players';

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <ScopeBanner
          platformScope={platformScope}
          title={pageTitle}
          subtitle="Live player accounts persisted in Game_server (/api/admin/ops)."
          onRefresh={() => void fetchOps()}
          loading={loading}
        />

        <div className="glass-panel" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
            <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 320 }}>
              <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search player name or ID..."
                style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 8, border: '1px solid var(--border-highlight)', fontSize: 13 }}
              />
            </div>
            <span style={{ fontSize: 12.5, color: 'var(--text-dim)', fontWeight: 600 }}>
              Showing <strong>{filtered.length}</strong> real accounts
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Player</th>
                  <th style={{ textAlign: 'left' }}>App</th>
                  <th style={{ textAlign: 'left' }}>Level / Win Rate</th>
                  <th style={{ textAlign: 'left' }}>Coins</th>
                  <th style={{ textAlign: 'left' }}>KYC</th>
                  <th style={{ textAlign: 'left' }}>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={`${p.app}-${p.id}`}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{p.name}</div>
                      <div className="font-mono" style={{ fontSize: 11, color: 'var(--text-dim)' }}>{p.id} • {p.lastActive}</div>
                    </td>
                    <td>{appBadge(p.app)}</td>
                    <td>
                      Lv.{p.level} • <strong style={{ color: '#059669' }}>{p.winRate || '0%'}</strong> ({p.matches} games)
                    </td>
                    <td className="font-mono" style={{ fontWeight: 700 }}>{p.coins.toLocaleString()}</td>
                    <td>
                      <span className={`badge ${p.kycStatus === 'verified' ? 'badge-approved' : p.kycStatus === 'pending' ? 'badge-pending' : 'badge-rejected'}`}>
                        {p.kycStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${p.status === 'active' ? 'badge-approved' : 'badge-rejected'}`}>
                        {p.status}
                      </span>
                      {p.blockReason && <div style={{ fontSize: 11, color: '#DC2626', marginTop: 3 }}>{p.blockReason}</div>}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        {p.kycStatus === 'pending' && (
                          <>
                            <button type="button" onClick={() => void verifyKyc(p.id, true)} className="btn-emerald" style={{ padding: '4px 10px', fontSize: 11.5 }}>
                              <ShieldCheck size={13} /> Verify
                            </button>
                            <button type="button" onClick={() => void verifyKyc(p.id, false)} className="btn-danger-outline" style={{ padding: '4px 10px', fontSize: 11.5 }}>
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => void toggleBlock(p)}
                          className={p.status === 'blocked' ? 'btn-outline' : 'btn-danger-outline'}
                          style={{ padding: '4px 10px', fontSize: 11.5 }}
                        >
                          <ShieldAlert size={13} /> {p.status === 'blocked' ? 'Unblock' : 'Block'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: 'var(--text-dim)' }}>
                      No real player records in Game_server for this filter yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ── 2. GAME MANAGEMENT: Games Catalog ─────────────────────────────────────
  if (activeTab === 'games') {
    const allAppCards: Array<{ scope: Exclude<PlatformScope, 'all'>; rooms: number; players: number; queue: number; targetTab: AdminTab }> = [
      { scope: 'callbreak', rooms: serverStats?.callbreakRooms ?? 0, players: serverStats?.callbreakPlayers ?? 0, queue: serverStats?.callbreakQueue ?? 0, targetTab: 'callbreak' },
      { scope: 'twenty_nine', rooms: serverStats?.twentyNineRooms ?? 0, players: serverStats?.twentyNinePlayers ?? 0, queue: serverStats?.twentyNineQueue ?? 0, targetTab: 'twenty_nine' },
      { scope: 'ludo', rooms: serverStats?.ludoRooms ?? 0, players: serverStats?.ludoPlayers ?? 0, queue: serverStats?.ludoQueue ?? 0, targetTab: 'ludo' },
      { scope: 'topup_tourney', rooms: 0, players: 0, queue: 0, targetTab: 'game_topups' },
      { scope: 'blocky_quest', rooms: 0, players: 0, queue: 0, targetTab: 'tournaments' },
    ];
    const appCards = allAppCards.filter((c) => matchesScope(c.scope));

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <ScopeBanner
          platformScope={platformScope}
          title="Games & Applications Registry"
          subtitle="Live room capacities and engine metrics from Game_server."
          onRefresh={() => void fetchOps()}
          loading={loading}
        />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))', gap: 16 }}>
          {appCards.map((c) => {
            const m = PLATFORM_META[c.scope];
            return (
              <div key={c.scope} className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.icon} alt={m.name} style={{ width: 48, height: 48, borderRadius: 12, objectFit: 'cover', border: '1px solid var(--border-subtle)' }} />
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-main)' }}>{m.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>{m.version} • {m.engineSpec}</div>
                  </div>
                </div>
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.5 }}>{m.tagline}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#F8FAFC', borderRadius: 10, fontSize: 12 }}>
                  <span>Rooms: <strong className="font-mono">{c.rooms}</strong></span>
                  <span>Players: <strong className="font-mono">{c.players}</strong></span>
                  <span>Queue: <strong className="font-mono">{c.queue}</strong></span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" onClick={() => onSelectPlatformScope(c.scope)} className="btn-blue" style={{ flex: 1, justifyContent: 'center' }}>
                    <Gamepad2 size={14} /> Focus App
                  </button>
                  <button type="button" onClick={() => onSelectTab(c.targetTab)} className="btn-outline">
                    Open Arena
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── 3. GAME MANAGEMENT: Matchmaking ───────────────────────────────────────
  if (activeTab === 'matchmaking') {
    const pools = [
      { app: 'callbreak' as const, queue: serverStats?.callbreakQueue ?? 0, playing: serverStats?.callbreakPlayers ?? 0, rooms: serverStats?.callbreakRooms ?? 0 },
      { app: 'twenty_nine' as const, queue: serverStats?.twentyNineQueue ?? 0, playing: serverStats?.twentyNinePlayers ?? 0, rooms: serverStats?.twentyNineRooms ?? 0 },
      { app: 'ludo' as const, queue: serverStats?.ludoQueue ?? 0, playing: serverStats?.ludoPlayers ?? 0, rooms: serverStats?.ludoRooms ?? 0 },
    ].filter((p) => matchesScope(p.app));

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <ScopeBanner
          platformScope={platformScope}
          title="Live Matchmaking Queues"
          subtitle="Real-time queue depths and active rooms reported by Game_server."
          onRefresh={() => void fetchOps()}
          loading={loading}
        />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 16 }}>
          {pools.map((pool) => (
            <div key={pool.app} className="glass-panel" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                {appBadge(pool.app)}
                <span className="badge badge-approved">Live Engine</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <div style={{ background: '#F8FAFC', padding: 12, borderRadius: 10 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>In Queue</div>
                  <div className="kpi-value" style={{ fontSize: 22 }}>{pool.queue}</div>
                </div>
                <div style={{ background: '#F8FAFC', padding: 12, borderRadius: 10 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>In Match</div>
                  <div className="kpi-value" style={{ fontSize: 22 }}>{pool.playing}</div>
                </div>
                <div style={{ background: '#F8FAFC', padding: 12, borderRadius: 10 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>Rooms</div>
                  <div className="kpi-value" style={{ fontSize: 22 }}>{pool.rooms}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── 4. GAME MANAGEMENT: Tournaments ───────────────────────────────────────
  if (activeTab === 'tournaments') {
    const createTournament = async () => {
      const targetApp = platformScope === 'all' ? 'callbreak' : platformScope;
      const title = prompt(`Enter Tournament Title for ${PLATFORM_META[targetApp].shortName}:`);
      if (!title || !title.trim()) return;
      const res = await fetch(`${serverUrl}/api/admin/ops/tournaments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          app: targetApp,
          entryFee: 100,
          prizePool: 5000,
          maxPlayers: 64,
          status: 'upcoming',
          startsAt: 'Scheduled',
        }),
      }).catch(() => null);
      if (res && res.ok) {
        showToast(`Tournament "${title.trim()}" created in Game_server`);
        void fetchOps();
      } else {
        showToast('Failed to create tournament', 'error');
      }
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <ScopeBanner
          platformScope={platformScope}
          title="Tournaments & Brackets"
          subtitle="Live tournaments stored in Game_server."
          onRefresh={() => void fetchOps()}
          loading={loading}
        />
        <div className="glass-panel" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Trophy size={16} color="#D97706" /> {tournaments.length} Tournaments
            </span>
            <button type="button" onClick={() => void createTournament()} className="btn-gold">
              <Plus size={14} /> Create Tournament
            </button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Tournament</th>
                  <th style={{ textAlign: 'left' }}>App</th>
                  <th style={{ textAlign: 'left' }}>Entry / Prize</th>
                  <th style={{ textAlign: 'left' }}>Players</th>
                  <th style={{ textAlign: 'left' }}>Schedule</th>
                  <th style={{ textAlign: 'left' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {tournaments.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{t.title}</div>
                      <div className="font-mono" style={{ fontSize: 11, color: 'var(--text-dim)' }}>{t.id}</div>
                    </td>
                    <td>{appBadge(t.app)}</td>
                    <td className="font-mono">{t.entryFee} / <strong style={{ color: '#059669' }}>{t.prizePool.toLocaleString()} Coins</strong></td>
                    <td className="font-mono">{t.playersJoined} / {t.maxPlayers}</td>
                    <td>{t.startsAt}</td>
                    <td>
                      <span className={`badge ${t.status === 'live' ? 'badge-approved' : t.status === 'upcoming' ? 'badge-pending' : 'badge-rejected'}`}>
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {tournaments.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-dim)' }}>
                      No tournaments in Game_server yet. Click &quot;Create Tournament&quot; to add one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ── 5. GAME MANAGEMENT: Match History ─────────────────────────────────────
  if (activeTab === 'match_history') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <ScopeBanner
          platformScope={platformScope}
          title="Completed Match History"
          subtitle="Real settled matches recorded in Game_server (/api/match-history)."
          onRefresh={() => void fetchOps()}
          loading={loading}
        />
        <div className="glass-panel" style={{ padding: 20, overflowX: 'auto' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>Room</th>
                <th style={{ textAlign: 'left' }}>App</th>
                <th style={{ textAlign: 'left' }}>Winner</th>
                <th style={{ textAlign: 'left' }}>Stake</th>
                <th style={{ textAlign: 'left' }}>Pot Settled</th>
                <th style={{ textAlign: 'left' }}>Duration</th>
                <th style={{ textAlign: 'left' }}>Ended</th>
              </tr>
            </thead>
            <tbody>
              {matchHistory.map((m) => (
                <tr key={m.id}>
                  <td className="font-mono" style={{ fontWeight: 700, color: '#4F46E5' }}>{m.roomCode}</td>
                  <td>{appBadge(m.app)}</td>
                  <td style={{ fontWeight: 700 }}>{m.winner}</td>
                  <td>{m.stake}</td>
                  <td className="font-mono" style={{ color: '#059669', fontWeight: 700 }}>{m.potCoins.toLocaleString()} Coins</td>
                  <td className="font-mono">{m.duration}</td>
                  <td style={{ color: 'var(--text-dim)' }}>{m.endedAt}</td>
                </tr>
              ))}
              {matchHistory.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: 'var(--text-dim)' }}>
                    No completed matches recorded in Game_server yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ── 6. FINANCIAL: Rewards & Bonuses / Promotions & Coupons ────────────────
  if (activeTab === 'rewards_bonuses' || activeTab === 'promotions_coupons') {
    const toggleReward = async (r: AppRewardItem) => {
      const res = await fetch(`${serverUrl}/api/admin/ops/rewards/${encodeURIComponent(r.id)}/toggle`, { method: 'POST' }).catch(() => null);
      if (res && res.ok) {
        showToast(`${r.title} ${r.active ? 'paused' : 'activated'}`);
        void fetchOps();
      } else {
        showToast('Failed to toggle reward on Game_server', 'error');
      }
    };

    const toggleCoupon = async (c: AppCouponItem) => {
      const res = await fetch(`${serverUrl}/api/admin/ops/coupons/${encodeURIComponent(c.code)}/toggle`, { method: 'POST' }).catch(() => null);
      if (res && res.ok) {
        showToast(`Coupon ${c.code} ${c.active ? 'disabled' : 'enabled'}`);
        void fetchOps();
      } else {
        showToast('Failed to toggle coupon on Game_server', 'error');
      }
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <ScopeBanner
          platformScope={platformScope}
          title={activeTab === 'rewards_bonuses' ? 'Rewards & Bonuses' : 'Promotions & Coupons'}
          subtitle="Persisted reward rules and promo codes in Game_server."
          onRefresh={() => void fetchOps()}
          loading={loading}
        />
        {activeTab === 'rewards_bonuses' ? (
          rewards.length === 0 ? (
            <div className="glass-panel" style={{ padding: 28, textAlign: 'center', color: 'var(--text-dim)' }}>
              No reward rules configured in Game_server for this app yet.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))', gap: 16 }}>
              {rewards.map((r) => (
                <div key={r.id} className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {appBadge(r.app)}
                    <span className={`badge ${r.active ? 'badge-approved' : 'badge-rejected'}`}>{r.active ? 'Active' : 'Paused'}</span>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 800 }}>{r.title}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{r.type} • <strong>+{r.rewardCoins} Coins</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid #F1F5F9' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-dim)' }}><Gift size={13} style={{ display: 'inline' }} /> {r.claimedCount.toLocaleString()} claims</span>
                    <button type="button" className="btn-outline" onClick={() => void toggleReward(r)}>
                      {r.active ? 'Pause' : 'Activate'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="glass-panel" style={{ padding: 20, overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Code</th>
                  <th style={{ textAlign: 'left' }}>App</th>
                  <th style={{ textAlign: 'left' }}>Offer</th>
                  <th style={{ textAlign: 'left' }}>Redemptions</th>
                  <th style={{ textAlign: 'left' }}>Expires</th>
                  <th style={{ textAlign: 'right' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c.code}>
                    <td className="font-mono" style={{ fontWeight: 800, color: '#4F46E5' }}><Ticket size={14} style={{ display: 'inline', marginRight: 6 }} />{c.code}</td>
                    <td>{appBadge(c.app)}</td>
                    <td style={{ fontWeight: 600 }}>{c.discountLabel}</td>
                    <td className="font-mono">{c.uses} / {c.maxUses}</td>
                    <td>{c.expiresAt}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className={c.active ? 'btn-emerald' : 'btn-outline'}
                        style={{ padding: '4px 10px', fontSize: 11.5 }}
                        onClick={() => void toggleCoupon(c)}
                      >
                        {c.active ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                  </tr>
                ))}
                {coupons.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-dim)' }}>
                      No promo coupons in Game_server for this app yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // ── 7. SYSTEM MANAGEMENT: Database, Crashes & Telemetry Logs ─────────────
  if (activeTab === 'database_logs') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <ScopeBanner
          platformScope={platformScope}
          title="Crashes, Analytics Events & System Logs"
          subtitle="Live Flutter Crashlytics forwards, app-open telemetry, and server logs from Game_server."
          onRefresh={() => void fetchOps()}
          loading={loading}
        />

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setLogSubTab('crashes')}
            className={logSubTab === 'crashes' ? 'btn-ruby' : 'btn-outline'}
          >
            App Crashes ({crashes.length})
          </button>
          <button
            type="button"
            onClick={() => setLogSubTab('analytics')}
            className={logSubTab === 'analytics' ? 'btn-blue' : 'btn-outline'}
          >
            Analytics Events ({analyticsEvents.length})
          </button>
          <button
            type="button"
            onClick={() => setLogSubTab('system')}
            className={logSubTab === 'system' ? 'btn-emerald' : 'btn-outline'}
          >
            System Logs ({logs.length})
          </button>
        </div>

        {logSubTab === 'crashes' && (
          <div className="glass-panel" style={{ padding: 20, overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Time</th>
                  <th style={{ textAlign: 'left' }}>App</th>
                  <th style={{ textAlign: 'left' }}>Platform</th>
                  <th style={{ textAlign: 'left' }}>Severity</th>
                  <th style={{ textAlign: 'left' }}>Error</th>
                  <th style={{ textAlign: 'right' }}>Stack</th>
                </tr>
              </thead>
              <tbody>
                {crashes.map((c) => (
                  <React.Fragment key={c.id}>
                    <tr>
                      <td className="font-mono">{c.timestamp}</td>
                      <td>{appBadge(c.app)}</td>
                      <td className="font-mono" style={{ fontSize: 12 }}>{c.platform}</td>
                      <td>
                        <span className={`badge ${c.fatal ? 'badge-rejected' : 'badge-pending'}`}>
                          {c.fatal ? 'FATAL' : 'NON-FATAL'}
                        </span>
                      </td>
                      <td style={{ maxWidth: 380, wordBreak: 'break-word', fontWeight: 600 }}>{c.error}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn-outline"
                          style={{ padding: '4px 10px', fontSize: 11.5 }}
                          onClick={() => setExpandedCrashId(expandedCrashId === c.id ? null : c.id)}
                        >
                          {expandedCrashId === c.id ? 'Hide' : 'Stack Trace'}
                        </button>
                      </td>
                    </tr>
                    {expandedCrashId === c.id && (
                      <tr>
                        <td colSpan={6} style={{ background: '#0F172A', color: '#E2E8F0', padding: 14 }}>
                          <pre className="font-mono" style={{ fontSize: 11.5, whiteSpace: 'pre-wrap', margin: 0 }}>
                            {c.stackTrace || 'No stack trace attached.'}
                          </pre>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
                {crashes.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-dim)' }}>
                      No app crashes reported to Game_server yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {logSubTab === 'analytics' && (
          <div className="glass-panel" style={{ padding: 20, overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Time</th>
                  <th style={{ textAlign: 'left' }}>App</th>
                  <th style={{ textAlign: 'left' }}>Event</th>
                  <th style={{ textAlign: 'left' }}>Platform</th>
                  <th style={{ textAlign: 'left' }}>User / Metadata</th>
                </tr>
              </thead>
              <tbody>
                {analyticsEvents.map((ev) => (
                  <tr key={ev.id}>
                    <td className="font-mono">{ev.timestamp}</td>
                    <td>{appBadge(ev.app)}</td>
                    <td><span className="badge badge-approved">{ev.event}</span></td>
                    <td className="font-mono">{ev.platform || '—'}</td>
                    <td className="font-mono" style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                      {ev.userId || (ev.metadata ? JSON.stringify(ev.metadata) : '—')}
                    </td>
                  </tr>
                ))}
                {analyticsEvents.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--text-dim)' }}>
                      No analytics events recorded in Game_server yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {logSubTab === 'system' && (
          <div className="glass-panel" style={{ padding: 20, overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Time</th>
                  <th style={{ textAlign: 'left' }}>App</th>
                  <th style={{ textAlign: 'left' }}>Level</th>
                  <th style={{ textAlign: 'left' }}>Source</th>
                  <th style={{ textAlign: 'left' }}>Message</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="font-mono">{l.timestamp}</td>
                    <td>{appBadge(l.app)}</td>
                    <td>
                      <span className={`badge ${l.level === 'INFO' ? 'badge-approved' : l.level === 'WARN' ? 'badge-pending' : 'badge-rejected'}`}>
                        {l.level}
                      </span>
                    </td>
                    <td className="font-mono" style={{ fontSize: 12 }}>{l.source}</td>
                    <td>{l.message}</td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--text-dim)' }}>
                      No system logs recorded in Game_server yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // ── 8. ANALYTICS & REPORTS: Reports / Complaints & Disputes ───────────────
  if (activeTab === 'reports') {
    const exportCsv = (name: string) => {
      const csv = `Platform,ActiveRooms,PlayersInGame,TrackedPlayers,Tournaments,Disputes,Timestamp\n${PLATFORM_META[platformScope].name},${serverStats?.activeRooms ?? rooms.length},${serverStats?.playersInGame ?? 0},${players.length},${tournaments.length},${disputes.length},${new Date().toISOString()}\n`;
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${platformScope}_${name}_report.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported live ${name} CSV report`);
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <ScopeBanner
          platformScope={platformScope}
          title="Operational & Financial Reports"
          subtitle="Download CSV reports generated from live Game_server telemetry."
          onRefresh={() => void fetchOps()}
          loading={loading}
        />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 16 }}>
          {[
            { key: 'financial_summary', title: 'Treasury & Payout Summary', desc: 'Live approved top-ups, withdrawal fees, and net NPR flow.' },
            { key: 'player_activity', title: 'Player Activity & Retention', desc: 'Live player counts, match counts, and KYC verification status.' },
            { key: 'match_telemetry', title: 'Match & Server Telemetry', desc: 'Live room counts, queue depths, and engine uptime metrics.' },
          ].map((rep) => (
            <div key={rep.key} className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 6 }}>{rep.title}</h3>
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{rep.desc}</p>
              </div>
              <button type="button" onClick={() => exportCsv(rep.key)} className="btn-blue" style={{ justifyContent: 'center' }}>
                <Download size={14} /> Export CSV
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'complaints_disputes') {
    const resolveDispute = async (d: AppDisputeItem) => {
      const res = await fetch(`${serverUrl}/api/admin/ops/disputes/${encodeURIComponent(d.id)}/resolve`, { method: 'POST' }).catch(() => null);
      if (res && res.ok) {
        showToast(`Dispute ${d.id} marked resolved`);
        void fetchOps();
      } else {
        showToast('Failed to resolve dispute on Game_server', 'error');
      }
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <ScopeBanner
          platformScope={platformScope}
          title="Complaints & Disputes"
          subtitle="Live player tickets submitted to Game_server (/api/disputes)."
          onRefresh={() => void fetchOps()}
          loading={loading}
        />
        <div className="glass-panel" style={{ padding: 20, overflowX: 'auto' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>Ticket</th>
                <th style={{ textAlign: 'left' }}>App</th>
                <th style={{ textAlign: 'left' }}>Player &amp; Issue</th>
                <th style={{ textAlign: 'left' }}>Priority</th>
                <th style={{ textAlign: 'left' }}>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {disputes.map((d) => (
                <tr key={d.id}>
                  <td className="font-mono" style={{ fontWeight: 700 }}>{d.id}</td>
                  <td>{appBadge(d.app)}</td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{d.subject}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>{d.playerName} • {d.category} • {d.createdAt}</div>
                  </td>
                  <td>
                    <span className={`badge ${d.priority === 'high' ? 'badge-rejected' : d.priority === 'medium' ? 'badge-pending' : 'badge-approved'}`}>
                      {d.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${d.status === 'resolved' ? 'badge-approved' : d.status === 'investigating' ? 'badge-pending' : 'badge-rejected'}`}>
                      {d.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    {d.status !== 'resolved' ? (
                      <button type="button" className="btn-emerald" style={{ padding: '4px 10px', fontSize: 11.5 }} onClick={() => void resolveDispute(d)}>
                        <CheckCircle2 size={13} /> Resolve
                      </button>
                    ) : (
                      <span style={{ fontSize: 12, color: '#059669', fontWeight: 700 }}>Closed</span>
                    )}
                  </td>
                </tr>
              ))}
              {disputes.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-dim)' }}>
                    No complaints or disputes in Game_server yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ── 9. ADMINISTRATION: Notifications / Staff & Roles / Audit Logs ─────────
  if (activeTab === 'notifications') {
    const sendNotification = async () => {
      if (!notifTitle.trim()) {
        showToast('Please enter a notification title', 'info');
        return;
      }
      const res = await fetch(`${serverUrl}/api/admin/ops/notifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ app: platformScope, title: notifTitle.trim(), body: notifBody.trim() }),
      }).catch(() => null);
      if (res && res.ok) {
        showToast(`Notification dispatched & logged in Game_server for ${PLATFORM_META[platformScope].shortName}`);
        setNotifTitle('');
        setNotifBody('');
        void fetchOps();
      } else {
        showToast('Failed to send notification to Game_server', 'error');
      }
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <ScopeBanner
          platformScope={platformScope}
          title="Push Notifications & Alerts"
          subtitle="Dispatch and persist in-app notifications via Game_server."
        />
        <div className="glass-panel" style={{ padding: 22, maxWidth: 680 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Notification Title</label>
              <input
                type="text"
                value={notifTitle}
                onChange={(e) => setNotifTitle(e.target.value)}
                placeholder={`e.g. Weekend Bonus Live in ${PLATFORM_META[platformScope].shortName}!`}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-highlight)', fontSize: 13.5 }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Message Body</label>
              <textarea
                rows={4}
                value={notifBody}
                onChange={(e) => setNotifBody(e.target.value)}
                placeholder="Enter push alert message..."
                style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-highlight)', fontSize: 13.5 }}
              />
            </div>
            <button type="button" className="btn-blue" style={{ alignSelf: 'flex-start' }} onClick={() => void sendNotification()}>
              <Send size={14} /> Send to {PLATFORM_META[platformScope].shortName}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'staff_roles') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <ScopeBanner
          platformScope={platformScope}
          title="Staff & Role Permissions"
          subtitle="Operators and moderators registered in Game_server."
          onRefresh={() => void fetchOps()}
          loading={loading}
        />
        <div className="glass-panel" style={{ padding: 20, overflowX: 'auto' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>Staff Member</th>
                <th style={{ textAlign: 'left' }}>Role</th>
                <th style={{ textAlign: 'left' }}>App Scope</th>
                <th style={{ textAlign: 'left' }}>Last Login</th>
                <th style={{ textAlign: 'left' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}><UserCog size={14} style={{ display: 'inline', marginRight: 6 }} />{s.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>{s.email}</div>
                  </td>
                  <td><span className="badge" style={{ background: '#EEF2FF', color: '#4F46E5' }}>{s.role}</span></td>
                  <td>{s.appAccess === 'all' ? <span className="badge badge-approved">All Platforms</span> : appBadge(s.appAccess)}</td>
                  <td>{s.lastLogin}</td>
                  <td><span className="badge badge-approved">{s.active ? 'Active' : 'Inactive'}</span></td>
                </tr>
              ))}
              {staff.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--text-dim)' }}>
                    No staff records in Game_server yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Default: audit_logs
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <ScopeBanner
        platformScope={platformScope}
        title="Security & Admin Audit Logs"
        subtitle="Immutable trail of administrative actions recorded by Game_server."
        onRefresh={() => void fetchOps()}
        loading={loading}
      />
      <div className="glass-panel" style={{ padding: 20, overflowX: 'auto' }}>
        <table className="custom-table">
          <thead>
            <tr>
              <th style={{ textAlign: 'left' }}>Time</th>
              <th style={{ textAlign: 'left' }}>Admin</th>
              <th style={{ textAlign: 'left' }}>App</th>
              <th style={{ textAlign: 'left' }}>Action</th>
              <th style={{ textAlign: 'left' }}>Target</th>
              <th style={{ textAlign: 'left' }}>IP</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((a) => (
              <tr key={a.id}>
                <td className="font-mono">{a.timestamp}</td>
                <td style={{ fontWeight: 700 }}>{a.actor}</td>
                <td>{appBadge(a.app)}</td>
                <td><FileCheck2 size={13} style={{ display: 'inline', marginRight: 6, color: '#059669' }} />{a.action}</td>
                <td className="font-mono" style={{ fontSize: 12 }}>{a.target}</td>
                <td className="font-mono" style={{ color: 'var(--text-dim)' }}>{a.ip}</td>
              </tr>
            ))}
            {auditLogs.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-dim)' }}>
                  No audit events recorded in Game_server yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
