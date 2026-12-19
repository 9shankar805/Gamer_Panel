'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  QrCode,
  ArrowUpRight,
  ArrowDownLeft,
  Coins,
  RefreshCw,
  Copy,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  Upload,
  AlertCircle,
  ExternalLink,
  Sliders,
  DollarSign,
  Search,
  Radio,
  Send,
  Check,
  AlertTriangle,
  Building2,
  Wallet,
  Eye,
  Info,
  ChevronRight,
  Sparkles,
  Server,
  Trash2,
  Users,
  Gamepad2,
  Trophy,
  Bot,
  Play,
  Shield,
  ShieldAlert,
  History,
  Gift,
  Ticket,
  Database,
  BarChart3,
  FileText,
  MessageSquareWarning,
  Bell,
  UserCog,
  FileCheck2,
  Medal,
  Gem,
  LogOut,
} from 'lucide-react';
import GameTopUpAdminPanel from '../components/GameTopUpAdminPanel';
import TopPlatformBar from '../components/TopPlatformBar';
import AnalyticsOverview from '../components/AnalyticsOverview';
import ModulePages from '../components/ModulePages';
import AdminLogin from '../components/AdminLogin';
import { PLATFORM_META } from '../data/platformData';
import type {
  AdminStats,
  AdminTab,
  PaymentConfig,
  PlatformScope,
  RoomDetail,
  ServerStatsData,
  TopupRecord,
  WithdrawRecord,
} from '../types/admin';

// ── Component ───────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [platformScope, setPlatformScope] = useState<PlatformScope>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectPlatformScope = useCallback((scope: PlatformScope) => {
    setPlatformScope(scope);
    setActiveTab((prev) => {
      if (prev === 'callbreak' || prev === 'twenty_nine' || prev === 'ludo') {
        if (scope === 'callbreak' || scope === 'twenty_nine' || scope === 'ludo') return scope;
        if (scope === 'all') return 'live_matches';
      }
      return prev;
    });
    setMobileMenuOpen(false);
  }, []);

  const handleSelectTab = useCallback((tab: AdminTab) => {
    setActiveTab(tab);
    if (tab === 'callbreak') setPlatformScope('callbreak');
    else if (tab === 'twenty_nine') setPlatformScope('twenty_nine');
    else if (tab === 'ludo') setPlatformScope('ludo');
    setMobileMenuOpen(false);
  }, []);
  const [serverUrl, setServerUrl] = useState('http://209.50.241.46:8089');
  const [isConnected, setIsConnected] = useState(false);
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(false);
  const configDirtyRef = useRef(false);

  // Data states
  const [config, setConfig] = useState<PaymentConfig>({
    qrImageBase64: '',
    paymentMethod: 'eSewa / Khalti / Mobile Banking QR',
    accountName: 'Tri-Game Arena Admin',
    accountNumber: '9801234567',
    instructions: '1. Scan the QR code or transfer to the account.\n2. Submit your Transaction ID / Reference ID below for confirmation.',
    coinRate: 1.0,
  });

  const [topups, setTopups] = useState<TopupRecord[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawRecord[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    pendingTopups: 0,
    approvedTopups: 0,
    pendingWithdrawals: 0,
    completedWithdrawals: 0,
    totalTopupVolume: 0,
    totalWithdrawVolume: 0,
    totalTopupRequests: 0,
    totalWithdrawRequests: 0,
  });

  // Filters & search
  const [topupFilter, setTopupFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [withdrawFilter, setWithdrawFilter] = useState<'all' | 'pending' | 'completed' | 'rejected'>('pending');
  const [topupSearch, setTopupSearch] = useState('');
  const [withdrawSearch, setWithdrawSearch] = useState('');

  // Tri-Game server states
  const [serverStats, setServerStats] = useState<ServerStatsData | null>(null);
  const [rooms, setRooms] = useState<RoomDetail[]>([]);
  const [roomGameFilter, setRoomGameFilter] = useState<'all' | 'callbreak' | 'twenty_nine' | 'ludo'>('all');
  const [broadcastTarget, setBroadcastTarget] = useState<'all' | 'callbreak' | 'twenty_nine' | 'ludo'>('all');
  const [roomSearch, setRoomSearch] = useState('');

  // Modals & toast & arena tools
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [rejectModal, setRejectModal] = useState<{ type: 'topup' | 'withdraw'; id: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [payoutModal, setPayoutModal] = useState<{ id: string } | null>(null);
  const [payoutRef, setPayoutRef] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [arenaBroadcast, setArenaBroadcast] = useState<{ callbreak: string; twenty_nine: string; ludo: string }>({
    callbreak: '',
    twenty_nine: '',
    ludo: '',
  });
  const [selectedRoomForInspection, setSelectedRoomForInspection] = useState<RoomDetail | null>(null);
  const [adminKey, setAdminKey] = useState('');
  const [bans, setBans] = useState<{ id: string; deviceId?: string; playerId?: string; reason: string; bannedBy: string; createdAt: string }[]>([]);
  const [banDeviceInput, setBanDeviceInput] = useState('');
  const [banPlayerInput, setBanPlayerInput] = useState('');
  const [banReasonInput, setBanReasonInput] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [adminUserEmail, setAdminUserEmail] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3000);
  }, []);

  const adminHeaders = useCallback(
    (extra?: Record<string, string>) => {
      const h: Record<string, string> = { ...(extra || {}) };
      if (adminKey.trim()) h['X-Admin-Key'] = adminKey.trim();
      return h;
    },
    [adminKey]
  );

  // Fetch all backend data
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const hdrs = adminHeaders();
      const [healthRes, cfgRes, topRes, withRes, statRes, roomsRes, bansRes] = await Promise.all([
        fetch(`${serverUrl}/health`).catch(() => null),
        fetch(`${serverUrl}/api/payment-config`).catch(() => null),
        fetch(`${serverUrl}/api/admin/topups`, { headers: hdrs }).catch(() => null),
        fetch(`${serverUrl}/api/admin/withdrawals`, { headers: hdrs }).catch(() => null),
        fetch(`${serverUrl}/api/admin/stats`, { headers: hdrs }).catch(() => null),
        fetch(`${serverUrl}/api/admin/rooms?game=all`, { headers: hdrs }).catch(() => null),
        fetch(`${serverUrl}/api/admin/bans`, { headers: hdrs }).catch(() => null),
      ]);

      if (healthRes && healthRes.ok) {
        setIsConnected(true);
      } else {
        setIsConnected(false);
      }

      if (cfgRes && cfgRes.ok && !configDirtyRef.current) {
        const data = await cfgRes.json();
        setConfig(data);
      }
      if (topRes && topRes.ok) {
        const data = await topRes.json();
        setTopups(data);
      }
      if (withRes && withRes.ok) {
        const data = await withRes.json();
        setWithdrawals(data);
      }
      if (statRes && statRes.ok) {
        const data: ServerStatsData = await statRes.json();
        setServerStats(data);
        setStats((prev) => ({
          ...prev,
          pendingTopups: data.pendingTopups ?? prev.pendingTopups,
          pendingWithdrawals: data.pendingWithdrawals ?? prev.pendingWithdrawals,
          totalTopupVolume: data.totalApprovedVolume ?? prev.totalTopupVolume,
          totalWithdrawVolume: data.totalPayouts ?? prev.totalWithdrawVolume,
        }));
      }
      if (roomsRes && roomsRes.ok) {
        const data: RoomDetail[] = await roomsRes.json();
        setRooms(data);
      }
      if (bansRes && bansRes.ok) {
        const data = await bansRes.json();
        setBans(Array.isArray(data.bans) ? data.bans : []);
      }

      setLastSynced(new Date());
    } catch {
      setIsConnected(false);
    } finally {
      setLoading(false);
    }
  }, [serverUrl, adminHeaders]);

  const handleCreateBan = async () => {
    if (!banDeviceInput.trim() && !banPlayerInput.trim()) {
      showToast('Enter a Device ID or Player ID to ban', 'info');
      return;
    }
    try {
      const res = await fetch(`${serverUrl}/api/admin/bans`, {
        method: 'POST',
        headers: adminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          deviceId: banDeviceInput.trim(),
          playerId: banPlayerInput.trim(),
          reason: banReasonInput.trim() || 'Blocked by administrator',
        }),
      });
      if (res.ok) {
        setBanDeviceInput('');
        setBanPlayerInput('');
        setBanReasonInput('');
        showToast('Device/Player banned');
        fetchData();
      } else {
        showToast('Failed to create ban', 'error');
      }
    } catch {
      showToast('Error communicating with server', 'error');
    }
  };

  const handleRemoveBan = async (id: string) => {
    try {
      const res = await fetch(`${serverUrl}/api/admin/bans/remove`, {
        method: 'POST',
        headers: adminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        showToast('Ban removed');
        fetchData();
      } else {
        showToast('Failed to remove ban', 'error');
      }
    } catch {
      showToast('Error communicating with server', 'error');
    }
  };

  const handleCloseRoom = async (code: string) => {
    if (!confirm(`Are you sure you want to force close room ${code}?`)) return;
    try {
      const res = await fetch(`${serverUrl}/api/admin/rooms/${code}/close`, { method: 'POST' });
      if (res.ok) {
        showToast(`Room ${code} closed successfully`);
        if (selectedRoomForInspection?.code === code) {
          setSelectedRoomForInspection(null);
        }
        fetchData();
      } else {
        showToast(`Failed to close room ${code}`, 'error');
      }
    } catch {
      showToast('Error communicating with server', 'error');
    }
  };

  const handleSendBroadcast = async (customMsg?: string, customTarget?: 'all' | 'callbreak' | 'twenty_nine' | 'ludo') => {
    const msg = (customMsg !== undefined ? customMsg : broadcastMsg).trim();
    const target = customTarget !== undefined ? customTarget : broadcastTarget;
    if (!msg) {
      showToast('Please enter an announcement message', 'info');
      return;
    }
    try {
      const res = await fetch(`${serverUrl}/api/admin/broadcast`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, game: target }),
      });
      if (res.ok) {
        const targetLabel =
          target === 'all'
            ? 'All 3 Games'
            : target === 'callbreak'
            ? '♠ Callbreak'
            : target === 'twenty_nine'
            ? '🂡 29 Cards'
            : '🎲 Ludo';
        showToast(`Broadcast sent to ${targetLabel}: "${msg}"`);
        if (customMsg === undefined) {
          setBroadcastMsg('');
        }
      } else {
        showToast('Failed to send broadcast', 'error');
      }
    } catch {
      showToast('Error communicating with server', 'error');
    }
  };

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('admin_auth_session');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.email) {
          setAdminUserEmail(parsed.email);
          if (parsed.adminKey) setAdminKey(parsed.adminKey);
          setIsAuthenticated(true);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchData();
  }, [fetchData, isAuthenticated]);

  // Polling
  useEffect(() => {
    if (!autoRefresh || !isAuthenticated) return;
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchData, isAuthenticated]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const fbRes = await fetch(
        'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=AIzaSyAaC0TAX-uOjLlePm7ceoczvsp0PQko2-g',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: authEmail.trim(),
            password: authPassword,
            returnSecureToken: true,
          }),
        }
      );
      const fbData = await fbRes.json();
      if (!fbRes.ok || !fbData.idToken) {
        setAuthError(fbData?.error?.message || 'Invalid Firebase admin email or password.');
        setAuthLoading(false);
        return;
      }

      const keyCheck = await fetch(`${serverUrl}/api/admin/bans`, {
        headers: adminKey.trim() ? { 'X-Admin-Key': adminKey.trim() } : {},
      }).catch(() => null);

      if (keyCheck && keyCheck.status === 401) {
        setAuthError('Invalid Server Admin Key (X-Admin-Key).');
        setAuthLoading(false);
        return;
      }

      const email = fbData.email || authEmail.trim();
      setAdminUserEmail(email);
      setIsAuthenticated(true);
      sessionStorage.setItem(
        'admin_auth_session',
        JSON.stringify({ email, adminKey: adminKey.trim() })
      );
      setAuthPassword('');
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem('admin_auth_session');
    setIsAuthenticated(false);
    setAdminUserEmail('');
  };

  // Save Payment QR Config
  const handleSaveConfig = async () => {
    try {
      const res = await fetch(`${serverUrl}/api/admin/payment-config`, {
        method: 'POST',
        headers: adminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(config),
      });
      if (res.ok) {
        configDirtyRef.current = false;
        showToast('Payment QR & gateway settings successfully saved and pushed to all active players!');
        fetchData();
      } else {
        showToast('Failed to save payment settings.', 'error');
      }
    } catch (err) {
      showToast('Network error saving config: ' + err, 'error');
    }
  };

  // Upload QR Code Image
  const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WebP)', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      configDirtyRef.current = true;
      setConfig((prev) => ({ ...prev, qrImageBase64: result }));
      showToast('New QR image loaded! Click "Save QR & Settings" to apply.');
    };
    reader.readAsDataURL(file);
  };

  // Approve Top-Up
  const handleApproveTopup = async (id: string) => {
    if (!confirm('Approve this top-up? The player will be credited coins.')) return;
    try {
      const res = await fetch(`${serverUrl}/api/admin/topup/${id}/approve`, { method: 'POST' });
      if (res.ok) {
        showToast('Top-up approved successfully!');
        fetchData();
      } else {
        showToast('Failed to approve top-up.', 'error');
      }
    } catch (err) {
      showToast('Error approving: ' + err, 'error');
    }
  };

  // Reject Top-Up / Withdraw
  const handleConfirmReject = async () => {
    if (!rejectModal) return;
    const reason = rejectReason.trim() || 'Declined by Admin';
    const endpoint =
      rejectModal.type === 'topup'
        ? `${serverUrl}/api/admin/topup/${rejectModal.id}/reject`
        : `${serverUrl}/api/admin/withdraw/${rejectModal.id}/reject`;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      if (res.ok) {
        showToast(`Request rejected (${reason}).`);
        setRejectModal(null);
        setRejectReason('');
        fetchData();
      } else {
        showToast('Failed to reject request.', 'error');
      }
    } catch (err) {
      showToast('Error rejecting: ' + err, 'error');
    }
  };

  // Complete Withdrawal
  const handleConfirmPayout = async () => {
    if (!payoutModal) return;
    try {
      const res = await fetch(`${serverUrl}/api/admin/withdraw/${payoutModal.id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ txReference: payoutRef.trim() }),
      });
      if (res.ok) {
        showToast('Withdrawal marked as Completed / Paid!');
        setPayoutModal(null);
        setPayoutRef('');
        fetchData();
      } else {
        showToast('Failed to complete withdrawal.', 'error');
      }
    } catch (err) {
      showToast('Error: ' + err, 'error');
    }
  };

  // Copy helper
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`Copied ${label}: ${text}`);
  };

  // Filtered lists
  const filteredTopups = topups
    .filter((t) => topupFilter === 'all' || t.status === topupFilter)
    .filter(
      (t) =>
        t.playerName.toLowerCase().includes(topupSearch.toLowerCase()) ||
        t.playerId.toLowerCase().includes(topupSearch.toLowerCase()) ||
        t.txReference.toLowerCase().includes(topupSearch.toLowerCase())
    );

  const filteredWithdrawals = withdrawals
    .filter((w) => withdrawFilter === 'all' || w.status === withdrawFilter)
    .filter(
      (w) =>
        w.playerName.toLowerCase().includes(withdrawSearch.toLowerCase()) ||
        w.accountNumber.toLowerCase().includes(withdrawSearch.toLowerCase()) ||
        w.accountName.toLowerCase().includes(withdrawSearch.toLowerCase())
    );

  if (!isAuthenticated) {
    return (
      <AdminLogin
        authEmail={authEmail}
        onChangeEmail={setAuthEmail}
        authPassword={authPassword}
        onChangePassword={setAuthPassword}
        adminKey={adminKey}
        onChangeAdminKey={setAdminKey}
        authError={authError}
        authLoading={authLoading}
        serverUrl={serverUrl}
        onChangeServerUrl={setServerUrl}
        onSubmit={handleAdminLogin}
      />
    );
  }

  return (
    <div className="admin-shell">
      {/* Mobile Sidebar Backdrop */}
      <div
        className={`admin-sidebar-backdrop ${mobileMenuOpen ? 'is-open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* ── 1. RESPONSIVE LEFT SIDEBAR ─────────────────────────────────────── */}
      <aside className={`admin-sidebar ${mobileMenuOpen ? 'is-open' : ''}`}>
        {/* Brand Header with Official Game Logo */}
        <div
          style={{
            padding: '20px 18px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/admin_icon.png"
            alt="Tri-Game Arena Admin"
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              objectFit: 'cover',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
              border: '1px solid #E2E8F0',
              flexShrink: 0,
            }}
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 15, fontWeight: 900, letterSpacing: '0.3px', color: 'var(--text-main)' }}>
                TRI-GAME ARENA
              </span>
              <span
                style={{
                  background: '#EEF2FF',
                  color: '#4F46E5',
                  fontSize: 10,
                  fontWeight: 800,
                  padding: '2px 6px',
                  borderRadius: 5,
                  border: '1px solid #C7D2FE',
                }}
              >
                3 GAMES
              </span>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Callbreak • 29 Cards • Ludo</p>
          </div>
        </div>

        {/* Platform Selector Dropdown (Top of Sidebar) */}
        <div
          style={{
            padding: '12px 14px',
            borderBottom: '1px solid var(--border-subtle)',
            background: '#F8FAFC',
          }}
        >
          <label
            htmlFor="sidebar-platform-select"
            style={{
              display: 'block',
              fontSize: 10,
              fontWeight: 800,
              color: 'var(--text-dim)',
              letterSpacing: '0.7px',
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            Active Platform
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={PLATFORM_META[platformScope].icon}
              alt="Selected Platform"
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                objectFit: 'cover',
                border: '1px solid var(--border-subtle)',
                flexShrink: 0,
              }}
            />
            <select
              id="sidebar-platform-select"
              value={platformScope}
              onChange={(e) => handleSelectPlatformScope(e.target.value as PlatformScope)}
              style={{
                flex: 1,
                background: '#FFFFFF',
                border: '1px solid var(--border-highlight)',
                borderRadius: 8,
                padding: '7px 10px',
                fontSize: 12.5,
                fontWeight: 700,
                color: 'var(--text-main)',
                cursor: 'pointer',
                outline: 'none',
                boxShadow: 'var(--shadow-xs)',
              }}
            >
              <option value="all">All Platforms (Unified)</option>
              <option value="callbreak">Callbreak Arena</option>
              <option value="twenty_nine">29 Cards Arena</option>
              <option value="ludo">Ludo Arena</option>
              <option value="topup_tourney">TnT APP</option>
              <option value="blocky_quest">Blocky Quest</option>
            </select>
          </div>
        </div>

        {/* Navigation Categories */}
        <div
          style={{
            flex: 1,
            padding: '16px 12px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          {/* 1. OVERVIEW */}
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--text-dim)', letterSpacing: '0.8px', textTransform: 'uppercase', padding: '0 8px 6px' }}>
              Overview
            </div>
            <button
              className={`sidebar-nav-item ${activeTab === 'overview' ? 'active-purple' : ''}`}
              onClick={() => handleSelectTab('overview')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Sparkles size={16} />
                <span>Dashboard</span>
              </div>
            </button>
          </div>

          {/* 2. PLAYER MANAGEMENT */}
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--text-dim)', letterSpacing: '0.8px', textTransform: 'uppercase', padding: '0 8px 6px' }}>
              Player Management
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button className={`sidebar-nav-item ${activeTab === 'players' ? 'active-blue' : ''}`} onClick={() => handleSelectTab('players')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Users size={16} /><span>Players</span></div>
              </button>
              <button className={`sidebar-nav-item ${activeTab === 'player_verification' ? 'active-emerald' : ''}`} onClick={() => handleSelectTab('player_verification')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><ShieldCheck size={16} /><span>Player Verification</span></div>
              </button>
              <button className={`sidebar-nav-item ${activeTab === 'blocked_players' ? 'active-gold' : ''}`} onClick={() => handleSelectTab('blocked_players')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><ShieldAlert size={16} /><span>Blocked Players</span></div>
              </button>
            </div>
          </div>

          {/* 3. GAME MANAGEMENT */}
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--text-dim)', letterSpacing: '0.8px', textTransform: 'uppercase', padding: '0 8px 6px' }}>
              Game Management
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button className={`sidebar-nav-item ${activeTab === 'games' ? 'active-blue' : ''}`} onClick={() => handleSelectTab('games')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Gamepad2 size={16} /><span>Games</span></div>
              </button>
              <button
                className={`sidebar-nav-item ${activeTab === 'live_matches' || activeTab === 'callbreak' || activeTab === 'twenty_nine' || activeTab === 'ludo' ? 'active-emerald' : ''}`}
                onClick={() => handleSelectTab('live_matches')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Play size={16} /><span>Live Matches</span></div>
                <span style={{ fontSize: 10.5, fontWeight: 700, background: '#ECFDF5', color: '#047857', padding: '1px 6px', borderRadius: 6 }}>
                  {serverStats?.activeRooms ?? 0}
                </span>
              </button>
              <button className={`sidebar-nav-item ${activeTab === 'matchmaking' ? 'active-blue' : ''}`} onClick={() => handleSelectTab('matchmaking')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Bot size={16} /><span>Matchmaking</span></div>
              </button>
              <button className={`sidebar-nav-item ${activeTab === 'tournaments' ? 'active-gold' : ''}`} onClick={() => handleSelectTab('tournaments')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Trophy size={16} /><span>Tournaments</span></div>
              </button>
              <button className={`sidebar-nav-item ${activeTab === 'match_history' ? 'active-gray' : ''}`} onClick={() => handleSelectTab('match_history')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><History size={16} /><span>Match History</span></div>
              </button>
            </div>
          </div>

          {/* 4. FINANCIAL MANAGEMENT */}
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--text-dim)', letterSpacing: '0.8px', textTransform: 'uppercase', padding: '0 8px 6px' }}>
              Financial Management
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button
                className={`sidebar-nav-item ${activeTab === 'wallet_management' || activeTab === 'qr' || activeTab === 'game_topups' ? 'active-emerald' : ''}`}
                onClick={() => handleSelectTab('wallet_management')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Wallet size={16} /><span>Wallet Management</span></div>
              </button>
              <button
                className={`sidebar-nav-item ${activeTab === 'transactions' || activeTab === 'topups' || activeTab === 'withdrawals' ? 'active-gold' : ''}`}
                onClick={() => handleSelectTab('transactions')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Coins size={16} /><span>Transactions</span></div>
                {stats.pendingTopups + stats.pendingWithdrawals > 0 && (
                  <span style={{ background: '#DC2626', color: '#FFF', borderRadius: 10, padding: '1px 7px', fontSize: 10.5, fontWeight: 900 }}>
                    {stats.pendingTopups + stats.pendingWithdrawals}
                  </span>
                )}
              </button>
              <button className={`sidebar-nav-item ${activeTab === 'rewards_bonuses' ? 'active-gold' : ''}`} onClick={() => handleSelectTab('rewards_bonuses')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Gift size={16} /><span>Rewards &amp; Bonuses</span></div>
              </button>
              <button className={`sidebar-nav-item ${activeTab === 'promotions_coupons' ? 'active-purple' : ''}`} onClick={() => handleSelectTab('promotions_coupons')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Ticket size={16} /><span>Promotions &amp; Coupons</span></div>
              </button>
            </div>
          </div>

          {/* 5. SYSTEM MANAGEMENT */}
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--text-dim)', letterSpacing: '0.8px', textTransform: 'uppercase', padding: '0 8px 6px' }}>
              System Management
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button
                className={`sidebar-nav-item ${activeTab === 'game_servers' || activeTab === 'server' ? 'active-purple' : ''}`}
                onClick={() => handleSelectTab('game_servers')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Server size={16} /><span>Game Servers</span></div>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: isConnected ? '#059669' : '#DC2626' }} />
              </button>
              <button className={`sidebar-nav-item ${activeTab === 'live_monitoring' ? 'active-blue' : ''}`} onClick={() => handleSelectTab('live_monitoring')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Radio size={16} /><span>Live Monitoring</span></div>
              </button>
              <button className={`sidebar-nav-item ${activeTab === 'database_logs' ? 'active-gray' : ''}`} onClick={() => handleSelectTab('database_logs')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Database size={16} /><span>Database &amp; Logs</span></div>
              </button>
            </div>
          </div>

          {/* 6. ANALYTICS & REPORTS */}
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--text-dim)', letterSpacing: '0.8px', textTransform: 'uppercase', padding: '0 8px 6px' }}>
              Analytics &amp; Reports
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button className={`sidebar-nav-item ${activeTab === 'analytics' ? 'active-purple' : ''}`} onClick={() => handleSelectTab('analytics')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><BarChart3 size={16} /><span>Analytics</span></div>
              </button>
              <button className={`sidebar-nav-item ${activeTab === 'reports' ? 'active-blue' : ''}`} onClick={() => handleSelectTab('reports')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><FileText size={16} /><span>Reports</span></div>
              </button>
              <button className={`sidebar-nav-item ${activeTab === 'complaints_disputes' ? 'active-gold' : ''}`} onClick={() => handleSelectTab('complaints_disputes')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><MessageSquareWarning size={16} /><span>Complaints &amp; Disputes</span></div>
              </button>
            </div>
          </div>

          {/* 7. ADMINISTRATION */}
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--text-dim)', letterSpacing: '0.8px', textTransform: 'uppercase', padding: '0 8px 6px' }}>
              Administration
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button className={`sidebar-nav-item ${activeTab === 'notifications' ? 'active-blue' : ''}`} onClick={() => handleSelectTab('notifications')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Bell size={16} /><span>Notifications</span></div>
              </button>
              <button className={`sidebar-nav-item ${activeTab === 'staff_roles' ? 'active-purple' : ''}`} onClick={() => handleSelectTab('staff_roles')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><UserCog size={16} /><span>Staff &amp; Roles</span></div>
              </button>
              <button className={`sidebar-nav-item ${activeTab === 'settings' ? 'active-gray' : ''}`} onClick={() => handleSelectTab('settings')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Sliders size={16} /><span>Settings</span></div>
              </button>
              <button className={`sidebar-nav-item ${activeTab === 'audit_logs' ? 'active-gray' : ''}`} onClick={() => handleSelectTab('audit_logs')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><FileCheck2 size={16} /><span>Audit Logs</span></div>
              </button>
              <button className="sidebar-nav-item" onClick={handleAdminLogout}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#DC2626' }}><XCircle size={16} /><span>Lock / Sign Out ({adminUserEmail || 'Admin'})</span></div>
              </button>
            </div>
          </div>

          {/* Engine Status & Sync Mini-Card */}
          <div
            style={{
              marginTop: 'auto',
              background: '#F8FAFC',
              borderRadius: 12,
              padding: 12,
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div
                  className={isConnected ? 'animate-pulse-dot' : ''}
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: isConnected ? '#059669' : '#DC2626',
                  }}
                />
                <span
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: isConnected ? '#059669' : '#DC2626',
                  }}
                >
                  {isConnected ? 'Port 8080 Live' : 'Server Offline'}
                </span>
              </div>
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 11,
                  fontWeight: 700,
                  color: autoRefresh ? '#059669' : 'var(--text-dim)',
                }}
              >
                {autoRefresh ? '4s Poll' : 'Paused'}
              </button>
            </div>

            <button
              className="btn-secondary"
              onClick={fetchData}
              style={{ width: '100%', fontSize: 11.5, padding: '6px 10px', justifyContent: 'center' }}
              disabled={loading}
            >
              <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
              Sync Now
            </button>
          </div>
        </div>

        {/* Admin Profile Footer */}
        <div
          style={{
            padding: '14px 16px',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#F8FAFC',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/admin_icon.png"
              alt="Admin Avatar"
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '1px solid #CBD5E1',
              }}
            />
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-main)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {adminUserEmail || 'Admin Master'}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-dim)' }}>Super Admin</div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAdminLogout}
            title="Sign Out"
            className="btn-outline"
            style={{ padding: '5px 8px', fontSize: 11, color: '#DC2626', borderColor: '#FECACA', background: '#FEF2F2' }}
          >
            <LogOut size={13} />
          </button>
        </div>
      </aside>

      {/* ── 2. CENTER WORKSPACE ─────────────────────────────────────────────── */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Top Command Bar */}
        <TopPlatformBar
          activeTab={activeTab}
          platformScope={platformScope}
          isConnected={isConnected}
          loading={loading}
          autoRefresh={autoRefresh}
          onToggleAutoRefresh={() => setAutoRefresh(!autoRefresh)}
          onRefresh={fetchData}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          lastSynced={lastSynced}
          serverStats={serverStats}
          stats={stats}
        />

        {/* Main Content Body */}
        <main className="admin-main">
          {/* Top KPI Cards (Clean White with Colored Accents) */}
          {activeTab !== 'overview' && (
          <section
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 14,
              marginBottom: 24,
            }}
          >
            {/* Card 1: Pending Topups */}
            <div
              className="glass-panel"
              onClick={() => setActiveTab('topups')}
              style={{
                padding: '18px 20px',
                borderLeft: '4px solid #D97706',
                cursor: 'pointer',
                transform: activeTab === 'topups' ? 'translateY(-2px)' : undefined,
                boxShadow: activeTab === 'topups' ? '0 4px 14px rgba(217, 119, 6, 0.15)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Pending Top-Ups
                </span>
                <Coins size={17} color="#D97706" />
              </div>
              <div style={{ fontSize: 30, fontWeight: 900, marginTop: 6, color: 'var(--text-main)' }} className="font-mono">
                {stats.pendingTopups}
              </div>
              <p style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 2 }}>
                Awaiting admin confirmation & credit
              </p>
            </div>

            {/* Card 2: Pending Withdrawals */}
            <div
              className="glass-panel"
              onClick={() => setActiveTab('withdrawals')}
              style={{
                padding: '18px 20px',
                borderLeft: '4px solid #0284C7',
                cursor: 'pointer',
                transform: activeTab === 'withdrawals' ? 'translateY(-2px)' : undefined,
                boxShadow: activeTab === 'withdrawals' ? '0 4px 14px rgba(2, 132, 199, 0.15)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Pending Withdrawals
                </span>
                <ArrowDownLeft size={17} color="#0284C7" />
              </div>
              <div style={{ fontSize: 30, fontWeight: 900, marginTop: 6, color: 'var(--text-main)' }} className="font-mono">
                {stats.pendingWithdrawals}
              </div>
              <p style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 2 }}>
                Players waiting for eSewa / bank payout
              </p>
            </div>

            {/* Card 3: Approved Deposits */}
            <div className="glass-panel" style={{ padding: '18px 20px', borderLeft: '4px solid #059669' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Approved Deposits
                </span>
                <ArrowUpRight size={17} color="#059669" />
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, marginTop: 6, color: '#059669' }} className="font-mono">
                NPR {stats.totalTopupVolume.toLocaleString()}
              </div>
              <p style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 2 }}>
                {stats.approvedTopups} verified transactions
              </p>
            </div>

            {/* Card 4: Paid Withdrawals */}
            <div className="glass-panel" style={{ padding: '18px 20px', borderLeft: '4px solid #7C3AED' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Completed Payouts
                </span>
                <Building2 size={17} color="#7C3AED" />
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, marginTop: 6, color: '#7C3AED' }} className="font-mono">
                NPR {stats.totalWithdrawVolume.toLocaleString()}
              </div>
              <p style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 2 }}>
                {stats.completedWithdrawals} payouts sent
              </p>
            </div>
          </section>
          )}

          {/* ── TAB 0: EXECUTIVE ANALYTICS OVERVIEW & ANALYTICS ───────────────── */}
          {(activeTab === 'overview' || activeTab === 'analytics') && (
            <AnalyticsOverview
              isConnected={isConnected}
              serverStats={serverStats}
              stats={stats}
              rooms={
                platformScope === 'callbreak' || platformScope === 'twenty_nine' || platformScope === 'ludo'
                  ? rooms.filter((r) => r.game === platformScope)
                  : rooms
              }
              topups={topups}
              withdrawals={withdrawals}
              onSelectTab={handleSelectTab}
              onInspectRoom={(room) => setSelectedRoomForInspection(room)}
            />
          )}

          {/* ── MODULE PAGES (Players, Games, Financial Extras, System, Reports, Admin) ── */}
          {(activeTab === 'players' ||
            activeTab === 'player_verification' ||
            activeTab === 'blocked_players' ||
            activeTab === 'games' ||
            activeTab === 'matchmaking' ||
            activeTab === 'tournaments' ||
            activeTab === 'match_history' ||
            activeTab === 'rewards_bonuses' ||
            activeTab === 'promotions_coupons' ||
            activeTab === 'database_logs' ||
            activeTab === 'reports' ||
            activeTab === 'complaints_disputes' ||
            activeTab === 'notifications' ||
            activeTab === 'staff_roles' ||
            activeTab === 'audit_logs') && (
            <ModulePages
              serverUrl={serverUrl}
              activeTab={activeTab}
              platformScope={platformScope}
              serverStats={serverStats}
              rooms={rooms}
              onSelectTab={handleSelectTab}
              onSelectPlatformScope={handleSelectPlatformScope}
              showToast={showToast}
            />
          )}

          {/* ── TRANSACTIONS SUB-SWITCHER (Top-Ups vs Withdrawals) ────────────── */}
          {(activeTab === 'transactions' || activeTab === 'topups' || activeTab === 'withdrawals') && (
            <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setActiveTab('topups')}
                className={activeTab === 'topups' || activeTab === 'transactions' ? 'btn-gold' : 'btn-outline'}
              >
                <Coins size={15} /> Deposit Top-Ups ({stats.pendingTopups} Pending)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('withdrawals')}
                className={activeTab === 'withdrawals' ? 'btn-blue' : 'btn-outline'}
              >
                <ArrowDownLeft size={15} /> Withdrawal Payouts ({stats.pendingWithdrawals} Pending)
              </button>
            </div>
          )}

          {/* ── WALLET MANAGEMENT SUB-SWITCHER (Payment QR vs Game Top-Up API) ── */}
          {(activeTab === 'wallet_management' || activeTab === 'qr' || activeTab === 'game_topups') && (
            <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setActiveTab('qr')}
                className={activeTab === 'qr' || activeTab === 'wallet_management' ? 'btn-emerald' : 'btn-outline'}
              >
                <QrCode size={15} /> Payment QR &amp; Gateway
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('game_topups')}
                className={activeTab === 'game_topups' ? 'btn-gold' : 'btn-outline'}
              >
                <Coins size={15} /> Game Top-Up API &amp; Providers
              </button>
            </div>
          )}

          {/* ── TAB 1: TOP-UP REQUESTS ────────────────────────────────────────── */}
          {(activeTab === 'topups' || activeTab === 'transactions') && (
            <div className="glass-panel" style={{ padding: 22 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 16,
                  marginBottom: 18,
                }}
              >
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-main)' }}>Player Top-Up (Deposit) Queue</h2>
                  <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    Verify transaction reference IDs and click Approve to credit coins to player wallets.
                  </p>
                </div>

                {/* Controls */}
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <div style={{ position: 'relative' }}>
                    <Search
                      size={14}
                      style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}
                    />
                    <input
                      type="text"
                      placeholder="Search player / Ref ID..."
                      value={topupSearch}
                      onChange={(e) => setTopupSearch(e.target.value)}
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderRadius: 8,
                        padding: '8px 14px 8px 34px',
                        color: 'var(--text-main)',
                        fontSize: 13,
                        outline: 'none',
                        width: 210,
                      }}
                    />
                  </div>

                  <select
                    value={topupFilter}
                    onChange={(e) => setTopupFilter(e.target.value as 'all' | 'pending' | 'approved' | 'rejected')}
                    style={{
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: 8,
                      padding: '8px 12px',
                      color: 'var(--text-main)',
                      fontSize: 13,
                      outline: 'none',
                    }}
                  >
                    <option value="pending">Pending Only</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="all">All Status</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid var(--border-subtle)' }}>
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Date / Time</th>
                      <th>Player</th>
                      <th>Coins & NPR</th>
                      <th>Method</th>
                      <th>Transaction Reference ID</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTopups.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: 44, color: 'var(--text-dim)' }}>
                          <Coins size={36} style={{ margin: '0 auto 10px', opacity: 0.3 }} />
                          <p style={{ fontWeight: 600 }}>No top-up requests in this filter.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredTopups.map((t) => (
                        <tr key={t.id}>
                          <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                            {new Date(t.createdAt).toLocaleDateString()} {new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{t.playerName}</div>
                            <span style={{ fontSize: 11, color: '#0284C7' }} className="font-mono">
                              {t.playerId.slice(0, 16)}...
                            </span>
                          </td>
                          <td>
                            <span style={{ fontWeight: 900, color: '#D97706', fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 5 }} className="font-mono">
                              <Coins size={14} color="#D97706" />
                              {t.amountCoins}
                            </span>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>NPR {t.amountNpr}</div>
                          </td>
                          <td>
                            <span style={{ background: '#F1F5F9', border: '1px solid #E2E8F0', padding: '3px 8px', borderRadius: 6, fontSize: 12, fontWeight: 600, color: '#334155' }}>
                              {t.paymentMethod || 'QR Scan'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span className="font-mono" style={{ fontWeight: 700, color: '#1D4ED8', fontSize: 12 }}>
                                {t.txReference || 'N/A'}
                              </span>
                              {t.txReference && (
                                <button
                                  onClick={() => copyToClipboard(t.txReference, 'Ref ID')}
                                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-dim)' }}
                                  title="Copy Ref ID"
                                >
                                  <Copy size={12} />
                                </button>
                              )}
                            </div>
                          </td>
                          <td>
                            <span className={`badge badge-${t.status}`}>{t.status}</span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {t.status === 'pending' ? (
                              <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                                <button className="btn-emerald" onClick={() => handleApproveTopup(t.id)}>
                                  <Check size={14} /> Approve
                                </button>
                                <button
                                  className="btn-ruby"
                                  onClick={() => {
                                    setRejectModal({ type: 'topup', id: t.id });
                                    setRejectReason('');
                                  }}
                                >
                                  <XCircle size={14} /> Reject
                                </button>
                              </div>
                            ) : t.status === 'rejected' && t.rejectionReason ? (
                              <span style={{ fontSize: 11, color: '#DC2626' }}>Reason: {t.rejectionReason}</span>
                            ) : (
                              <span style={{ fontSize: 11, color: '#059669', fontWeight: 600 }}>Completed</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── TAB 2: WITHDRAWAL REQUESTS ─────────────────────────────────────── */}
          {activeTab === 'withdrawals' && (
            <div className="glass-panel" style={{ padding: 22 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 16,
                  marginBottom: 18,
                }}
              >
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-main)' }}>Player Withdrawal Queue</h2>
                  <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    Copy recipient bank or eSewa account number, send transfer payout, and mark completed.
                  </p>
                </div>

                {/* Controls */}
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <div style={{ position: 'relative' }}>
                    <Search
                      size={14}
                      style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}
                    />
                    <input
                      type="text"
                      placeholder="Search player / Account..."
                      value={withdrawSearch}
                      onChange={(e) => setWithdrawSearch(e.target.value)}
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderRadius: 8,
                        padding: '8px 14px 8px 34px',
                        color: 'var(--text-main)',
                        fontSize: 13,
                        outline: 'none',
                        width: 210,
                      }}
                    />
                  </div>

                  <select
                    value={withdrawFilter}
                    onChange={(e) => setWithdrawFilter(e.target.value as 'all' | 'pending' | 'completed' | 'rejected')}
                    style={{
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: 8,
                      padding: '8px 12px',
                      color: 'var(--text-main)',
                      fontSize: 13,
                      outline: 'none',
                    }}
                  >
                    <option value="pending">Pending Only</option>
                    <option value="completed">Completed</option>
                    <option value="rejected">Rejected</option>
                    <option value="all">All Status</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid var(--border-subtle)' }}>
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Date / Time</th>
                      <th>Player</th>
                      <th>Gross Coins & Fee</th>
                      <th>Net Payout NPR</th>
                      <th>Destination Account</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredWithdrawals.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: 44, color: 'var(--text-dim)' }}>
                          <ArrowDownLeft size={36} style={{ margin: '0 auto 10px', opacity: 0.3 }} />
                          <p style={{ fontWeight: 600 }}>No withdrawal requests in this filter.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredWithdrawals.map((w) => (
                        <tr key={w.id}>
                          <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                            {new Date(w.createdAt).toLocaleDateString()} {new Date(w.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{w.playerName}</div>
                            <span style={{ fontSize: 11, color: '#0284C7' }} className="font-mono">
                              {w.playerId.slice(0, 16)}...
                            </span>
                          </td>
                          <td>
                            <span style={{ fontWeight: 800, color: '#DC2626', display: 'inline-flex', alignItems: 'center', gap: 5 }} className="font-mono">
                              <Coins size={14} color="#DC2626" />
                              {w.amountCoins}
                            </span>
                            <div style={{ fontSize: 11, color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: 4 }}>
                              <span>Fee:</span>
                              <Coins size={11} color="#64748B" />
                              <span>{w.feeCoins}</span>
                            </div>
                          </td>
                          <td>
                            <span style={{ fontWeight: 900, color: '#059669', fontSize: 15 }} className="font-mono">
                              NPR {w.netNpr.toLocaleString()}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                              <span style={{ background: '#F1F5F9', border: '1px solid #E2E8F0', padding: '2px 6px', borderRadius: 4, fontSize: 11, fontWeight: 700, width: 'fit-content', color: '#334155' }}>
                                {w.paymentMethod}
                              </span>
                              <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-main)' }}>{w.accountName || 'Account Holder'}</span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span className="font-mono" style={{ color: '#D97706', fontSize: 12, fontWeight: 800 }}>
                                  {w.accountNumber}
                                </span>
                                <button
                                  onClick={() => copyToClipboard(w.accountNumber, 'Account Number')}
                                  style={{
                                    background: '#F1F5F9',
                                    border: '1px solid #CBD5E1',
                                    padding: '2px 6px',
                                    borderRadius: 4,
                                    cursor: 'pointer',
                                    color: '#334155',
                                    fontSize: 10,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 3,
                                  }}
                                >
                                  <Copy size={10} /> Copy
                                </button>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`badge badge-${w.status}`}>{w.status}</span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {w.status === 'pending' ? (
                              <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                                <button
                                  className="btn-emerald"
                                  onClick={() => {
                                    setPayoutModal({ id: w.id });
                                    setPayoutRef('');
                                  }}
                                >
                                  <Check size={14} /> Paid
                                </button>
                                <button
                                  className="btn-ruby"
                                  onClick={() => {
                                    setRejectModal({ type: 'withdraw', id: w.id });
                                    setRejectReason('');
                                  }}
                                >
                                  <XCircle size={14} /> Reject
                                </button>
                              </div>
                            ) : w.status === 'completed' && w.txReference ? (
                              <span style={{ fontSize: 11, color: '#059669' }} className="font-mono">
                                Paid Ref: {w.txReference}
                              </span>
                            ) : w.status === 'rejected' && w.rejectionReason ? (
                              <span style={{ fontSize: 11, color: '#DC2626' }}>Reason: {w.rejectionReason}</span>
                            ) : (
                              <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>Completed</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── TAB 3: PAYMENT QR & GATEWAY SETTINGS ──────────────────────────── */}
          {(activeTab === 'qr' || activeTab === 'wallet_management') && (
            <div className="glass-panel" style={{ padding: 26 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 22,
                  borderBottom: '1px solid var(--border-subtle)',
                  paddingBottom: 14,
                }}
              >
                <div>
                  <h2 style={{ fontSize: 19, fontWeight: 900, color: 'var(--text-main)' }}>Payment QR Code & Gateway Configuration</h2>
                  <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    This QR code and merchant details are displayed live in the Flutter mobile game app when players top-up coins.
                  </p>
                </div>
                <button className="btn-gold" onClick={handleSaveConfig}>
                  <CheckCircle2 size={16} /> Save QR & Settings
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 28 }}>
                {/* QR Code Upload Box */}
                <div
                  style={{
                    background: '#F8FAFC',
                    borderRadius: 14,
                    padding: 20,
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    gap: 14,
                  }}
                >
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Active In-Game QR Code
                  </div>

                  <div
                    style={{
                      width: 210,
                      height: 210,
                      borderRadius: 14,
                      background: '#FFFFFF',
                      padding: 10,
                      display: 'grid',
                      placeItems: 'center',
                      boxShadow: '0 4px 14px rgba(0, 0, 0, 0.08)',
                      border: '2px solid #F59E0B',
                    }}
                  >
                    {config.qrImageBase64 ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={config.qrImageBase64}
                        alt="Payment QR"
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    ) : (
                      <div style={{ textAlign: 'center', color: '#64748B' }}>
                        <QrCode size={56} style={{ margin: '0 auto 8px', color: '#059669' }} />
                        <p style={{ fontSize: 12, fontWeight: 700, color: '#0F172A' }}>
                          eSewa / Khalti / Bank
                        </p>
                        <p style={{ fontSize: 10, color: '#D97706' }}>No Image Uploaded</p>
                      </div>
                    )}
                  </div>

                  <input
                    type="file"
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    accept="image/*"
                    onChange={handleQrUpload}
                  />

                  <button
                    className="btn-secondary"
                    onClick={() => fileInputRef.current?.click()}
                    style={{ width: '100%' }}
                  >
                    <Upload size={15} /> Upload New QR Image
                  </button>

                  <p style={{ fontSize: 11, color: 'var(--text-dim)', lineHeight: 1.4 }}>
                    Upload your merchant eSewa, Khalti, or Bank QR image. Automatically encoded and synchronized.
                  </p>
                </div>

                {/* Gateway Inputs */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                      PAYMENT GATEWAY / METHOD TITLE
                    </label>
                    <input
                      type="text"
                      value={config.paymentMethod}
                      onChange={(e) => setConfig({ ...config, paymentMethod: e.target.value })}
                      placeholder="e.g. eSewa / Khalti / Mobile Banking QR"
                      style={{
                        width: '100%',
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderRadius: 10,
                        padding: '11px 15px',
                        color: 'var(--text-main)',
                        fontSize: 13.5,
                        outline: 'none',
                      }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                        RECEIVER ACCOUNT / MERCHANT NAME
                      </label>
                      <input
                        type="text"
                        value={config.accountName}
                        onChange={(e) => setConfig({ ...config, accountName: e.target.value })}
                        placeholder="e.g. Callbreak Games Admin"
                        style={{
                          width: '100%',
                          background: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          borderRadius: 10,
                          padding: '11px 15px',
                          color: 'var(--text-main)',
                          fontSize: 13.5,
                          outline: 'none',
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                        RECEIVER PHONE / ACCOUNT NUMBER
                      </label>
                      <input
                        type="text"
                        value={config.accountNumber}
                        onChange={(e) => setConfig({ ...config, accountNumber: e.target.value })}
                        placeholder="e.g. 9801234567"
                        style={{
                          width: '100%',
                          background: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          borderRadius: 10,
                          padding: '11px 15px',
                          color: 'var(--text-main)',
                          fontSize: 13.5,
                          outline: 'none',
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                      COIN EXCHANGE RATE (COINS PER 1 NPR)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={config.coinRate}
                      onChange={(e) => setConfig({ ...config, coinRate: parseFloat(e.target.value) || 1.0 })}
                      placeholder="1.0"
                      style={{
                        width: '100%',
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderRadius: 10,
                        padding: '11px 15px',
                        color: 'var(--text-main)',
                        fontSize: 13.5,
                        outline: 'none',
                      }}
                    />
                    <span style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4, display: 'block' }}>
                      1.0 means 1 NPR = 1 Coin. (e.g. 1000 NPR = 1000 Coins).
                    </span>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                      PAYMENT INSTRUCTIONS SHOWN IN THE APP
                    </label>
                    <textarea
                      rows={4}
                      value={config.instructions}
                      onChange={(e) => setConfig({ ...config, instructions: e.target.value })}
                      placeholder="Step-by-step instructions for players..."
                      style={{
                        width: '100%',
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderRadius: 10,
                        padding: '11px 15px',
                        color: 'var(--text-main)',
                        fontSize: 13.5,
                        outline: 'none',
                        resize: 'vertical',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 4: LIVE GAME SERVER & ROOMS (TRI-GAME) ────────────────────── */}
          {(activeTab === 'server' ||
            activeTab === 'game_servers' ||
            ((activeTab === 'live_matches' || activeTab === 'live_monitoring') &&
              platformScope !== 'callbreak' &&
              platformScope !== 'twenty_nine' &&
              platformScope !== 'ludo')) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Top Banner & Header */}
              <div className="glass-panel" style={{ padding: 24 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 20,
                    borderBottom: '1px solid var(--border-subtle)',
                    paddingBottom: 16,
                    flexWrap: 'wrap',
                    gap: 14,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <h2 style={{ fontSize: 20, fontWeight: 900, color: 'var(--text-main)' }}>
                        Tri-Game Master Server & Matchmaking Engine
                      </h2>
                      <span
                        style={{
                          background: '#EDE9FE',
                          color: '#6D28D9',
                          fontSize: 11,
                          fontWeight: 800,
                          padding: '3px 8px',
                          borderRadius: 999,
                          border: '1px solid #DDD6FE',
                        }}
                      >
                        ALL 3 GAMES AUTHORITATIVE
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                      Real-time authoritative sync and monitoring for <strong>Callbreak ♠</strong>, <strong>29 Cards 🂡</strong>, and <strong>Ludo 🎲</strong>.
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className={`badge ${isConnected ? 'badge-approved' : 'badge-rejected'}`}>
                      {isConnected ? 'PORT 8080 ONLINE' : 'SERVER OFFLINE'}
                    </span>
                    <button
                      className="btn-outline"
                      style={{ fontSize: 12, padding: '6px 12px' }}
                      onClick={() => fetchData()}
                    >
                      <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                      Refresh
                    </button>
                  </div>
                </div>

                {/* Master Server KPIs */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14 }}>
                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Active Game Rooms
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#2563EB', marginTop: 4, fontFamily: 'monospace' }}>
                      {serverStats?.activeRooms ?? rooms.length}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>
                      Across all 3 games
                    </div>
                  </div>

                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Players In-Game
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#059669', marginTop: 4, fontFamily: 'monospace' }}>
                      {serverStats?.playersInGame ?? 0}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>
                      Humans & AI bots
                    </div>
                  </div>

                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Matchmaking Queue
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#D97706', marginTop: 4, fontFamily: 'monospace' }}>
                      {serverStats?.playersInQueue ?? 0}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>
                      Waiting for matches
                    </div>
                  </div>

                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Engine RAM
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: '#7C3AED', marginTop: 4, fontFamily: 'monospace' }}>
                      {serverStats?.memoryAllocMB ?? '0.0 MB'}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>
                      {serverStats?.goroutines ?? 0} goroutines
                    </div>
                  </div>

                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Server Uptime
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: '#DC2626', marginTop: 4, fontFamily: 'monospace' }}>
                      {serverStats?.uptime ?? '0s'}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>
                      {serverStats?.goVersion ?? 'Go 1.22'}
                    </div>
                  </div>
                </div>
              </div>

              {/* 3 Games Engine Status Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
                {/* 1. Callbreak Card */}
                <div className="glass-panel" style={{ padding: 20, borderTop: '4px solid #2563EB' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 20 }}>♠</span>
                      <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-main)' }}>Callbreak Engine</h3>
                    </div>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 6,
                        background: '#EFF6FF',
                        color: '#1D4ED8',
                        border: '1px solid #BFDBFE',
                      }}
                    >
                      52 CARDS
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
                    <div style={{ background: '#F8FAFC', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', fontFamily: 'monospace' }}>
                        {serverStats?.callbreakRooms ?? 0}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Rooms</div>
                    </div>
                    <div style={{ background: '#F8FAFC', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', fontFamily: 'monospace' }}>
                        {serverStats?.callbreakPlayers ?? 0}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Players</div>
                    </div>
                    <div style={{ background: '#F8FAFC', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', fontFamily: 'monospace' }}>
                        {serverStats?.callbreakQueue ?? 0}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Queue</div>
                    </div>
                  </div>

                  <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span>Endpoint:</span>
                      <span className="font-mono" style={{ color: '#2563EB', fontWeight: 600 }}>/ws/callbreak</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Rules:</span>
                      <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Spades Trump • 5 Authoritative Rounds</span>
                    </div>
                  </div>
                </div>

                {/* 2. 29 Cards Card */}
                <div className="glass-panel" style={{ padding: 20, borderTop: '4px solid #D97706' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 20 }}>🂡</span>
                      <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-main)' }}>29 Cards Engine</h3>
                    </div>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 6,
                        background: '#FEF3C7',
                        color: '#B45309',
                        border: '1px solid #FDE68A',
                      }}
                    >
                      32 CARDS
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
                    <div style={{ background: '#F8FAFC', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', fontFamily: 'monospace' }}>
                        {serverStats?.twentyNineRooms ?? 0}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Rooms</div>
                    </div>
                    <div style={{ background: '#F8FAFC', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', fontFamily: 'monospace' }}>
                        {serverStats?.twentyNinePlayers ?? 0}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Players</div>
                    </div>
                    <div style={{ background: '#F8FAFC', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', fontFamily: 'monospace' }}>
                        {serverStats?.twentyNineQueue ?? 0}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Queue</div>
                    </div>
                  </div>

                  <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span>Endpoint:</span>
                      <span className="font-mono" style={{ color: '#D97706', fontWeight: 600 }}>/ws/twenty_nine</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Rules:</span>
                      <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Secret Trump • Royals • ±6 Pips Set</span>
                    </div>
                  </div>
                </div>

                {/* 3. Ludo Card */}
                <div className="glass-panel" style={{ padding: 20, borderTop: '4px solid #059669' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 20 }}>🎲</span>
                      <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-main)' }}>Ludo Board Engine</h3>
                    </div>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 6,
                        background: '#D1FAE5',
                        color: '#047857',
                        border: '1px solid #A7F3D0',
                      }}
                    >
                      2-4 PLAYERS
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
                    <div style={{ background: '#F8FAFC', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', fontFamily: 'monospace' }}>
                        {serverStats?.ludoRooms ?? 0}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Rooms</div>
                    </div>
                    <div style={{ background: '#F8FAFC', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', fontFamily: 'monospace' }}>
                        {serverStats?.ludoPlayers ?? 0}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Players</div>
                    </div>
                    <div style={{ background: '#F8FAFC', padding: 8, borderRadius: 8, textAlign: 'center' }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', fontFamily: 'monospace' }}>
                        {serverStats?.ludoQueue ?? 0}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Queue</div>
                    </div>
                  </div>

                  <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span>Endpoint:</span>
                      <span className="font-mono" style={{ color: '#059669', fontWeight: 600 }}>/ws/ludo</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Rules:</span>
                      <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>1-6 Dice • Safe Zones • Kills & Yard Exit</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Rooms Explorer */}
              <div className="glass-panel" style={{ padding: 24 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 18,
                    flexWrap: 'wrap',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <h3 style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-main)' }}>
                      Live Room Explorer
                    </h3>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        background: '#F1F5F9',
                        color: '#475569',
                        padding: '2px 8px',
                        borderRadius: 999,
                      }}
                    >
                      {rooms.length} active
                    </span>
                  </div>

                  {/* Filter Pills */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {(['all', 'callbreak', 'twenty_nine', 'ludo'] as const).map((g) => {
                      const isActive = roomGameFilter === g;
                      const label =
                        g === 'all'
                          ? 'All Games'
                          : g === 'callbreak'
                          ? '♠ Callbreak'
                          : g === 'twenty_nine'
                          ? '🂡 29 Cards'
                          : '🎲 Ludo';
                      return (
                        <button
                          key={g}
                          onClick={() => setRoomGameFilter(g)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 8,
                            fontSize: 12,
                            fontWeight: 700,
                            border: isActive ? '1px solid #4F46E5' : '1px solid var(--border-subtle)',
                            background: isActive ? '#EEF2FF' : '#FFFFFF',
                            color: isActive ? '#4F46E5' : 'var(--text-muted)',
                            cursor: 'pointer',
                            transition: 'all 0.15s',
                          }}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Rooms Table */}
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase' }}>
                        <th style={{ padding: '10px 14px' }}>Game</th>
                        <th style={{ padding: '10px 14px' }}>Room Code</th>
                        <th style={{ padding: '10px 14px' }}>Stake Tier</th>
                        <th style={{ padding: '10px 14px' }}>Phase</th>
                        <th style={{ padding: '10px 14px' }}>Players</th>
                        <th style={{ padding: '10px 14px' }}>Duration</th>
                        <th style={{ padding: '10px 14px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rooms.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', padding: '32px 14px', color: 'var(--text-dim)' }}>
                            No active rooms right now for {roomGameFilter === 'all' ? 'any game' : roomGameFilter}.
                          </td>
                        </tr>
                      ) : (
                        rooms.map((rm) => {
                          const gameBadge =
                            rm.game === 'callbreak' ? (
                              <span style={{ background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                                ♠ Callbreak
                              </span>
                            ) : rm.game === 'twenty_nine' ? (
                              <span style={{ background: '#FEF3C7', color: '#B45309', border: '1px solid #FDE68A', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                                🂡 29 Cards
                              </span>
                            ) : (
                              <span style={{ background: '#D1FAE5', color: '#047857', border: '1px solid #A7F3D0', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                                🎲 Ludo
                              </span>
                            );

                          return (
                            <tr key={rm.code} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                              <td style={{ padding: '12px 14px' }}>{gameBadge}</td>
                              <td style={{ padding: '12px 14px' }}>
                                <span className="font-mono" style={{ fontWeight: 800, color: '#1E293B', fontSize: 13.5 }}>
                                  {rm.code}
                                </span>
                                {rm.isPrivate && (
                                  <span style={{ marginLeft: 6, fontSize: 10, color: 'var(--text-dim)', fontWeight: 600 }}>
                                    (Private)
                                  </span>
                                )}
                              </td>
                              <td style={{ padding: '12px 14px', fontWeight: 600 }}>
                                {rm.stake}
                              </td>
                              <td style={{ padding: '12px 14px' }}>
                                <span
                                  style={{
                                    background: '#F1F5F9',
                                    color: '#334155',
                                    padding: '2px 7px',
                                    borderRadius: 4,
                                    fontSize: 11.5,
                                    fontWeight: 600,
                                  }}
                                >
                                  {rm.phase}
                                </span>
                              </td>
                              <td style={{ padding: '12px 14px' }}>
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                  {rm.players.map((p, idx) => (
                                    <span
                                      key={idx}
                                      style={{
                                        background: '#F8FAFC',
                                        border: '1px solid #E2E8F0',
                                        padding: '2px 6px',
                                        borderRadius: 4,
                                        fontSize: 11,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 3,
                                      }}
                                    >
                                      {p.name} {p.isHuman ? '👤' : '🤖'}
                                      {p.color && <span style={{ fontSize: 9, opacity: 0.7 }}>({p.color})</span>}
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td style={{ padding: '12px 14px', color: 'var(--text-muted)', fontSize: 12 }}>
                                {rm.duration}
                              </td>
                              <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                                <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                                  <button
                                    className="btn-outline"
                                    style={{ fontSize: 11, padding: '4px 8px' }}
                                    onClick={() => setSelectedRoomForInspection(rm)}
                                  >
                                    <Eye size={12} />
                                    Inspect
                                  </button>
                                  <button
                                    className="btn-danger-outline"
                                    style={{ fontSize: 11, padding: '4px 8px' }}
                                    onClick={() => handleCloseRoom(rm.code)}
                                  >
                                    <Trash2 size={12} />
                                    Close
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* In-Game Broadcaster & Table Tiers */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
                {/* Broadcast Announcement */}
                <div className="glass-panel" style={{ padding: 22 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Send size={18} color="#0284C7" />
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-main)' }}>
                      In-Game Live Broadcast
                    </h3>
                  </div>
                  <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 12 }}>
                    Send instant server-wide banner or system messages to connected players across one or all three games.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>
                        TARGET GAME AUDIENCE
                      </label>
                      <select
                        value={broadcastTarget}
                        onChange={(e) => setBroadcastTarget(e.target.value as any)}
                        style={{
                          width: '100%',
                          background: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          borderRadius: 8,
                          padding: '8px 12px',
                          color: 'var(--text-main)',
                          fontSize: 12.5,
                          outline: 'none',
                        }}
                      >
                        <option value="all">🌐 All 3 Games (Callbreak, 29 Cards, Ludo)</option>
                        <option value="callbreak">♠ Callbreak Players Only</option>
                        <option value="twenty_nine">🂡 29 Cards Players Only</option>
                        <option value="ludo">🎲 Ludo Players Only</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>
                        ANNOUNCEMENT MESSAGE
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Scheduled server maintenance in 10 minutes..."
                        value={broadcastMsg}
                        onChange={(e) => setBroadcastMsg(e.target.value)}
                        style={{
                          width: '100%',
                          background: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          borderRadius: 8,
                          padding: '9px 12px',
                          color: 'var(--text-main)',
                          fontSize: 12.5,
                          outline: 'none',
                        }}
                      />
                    </div>

                    <button
                      className="btn-gold"
                      style={{ width: '100%', fontSize: 12.5, padding: '8px 14px', marginTop: 4 }}
                      onClick={() => handleSendBroadcast()}
                    >
                      Send Live Announcement
                    </button>
                  </div>
                </div>

                {/* Staked Rooms Tiers */}
                <div className="glass-panel" style={{ padding: 22 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Wallet size={18} color="#059669" />
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-main)' }}>
                      Multi-Game Stake Tiers
                    </h3>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: '#F8FAFC', borderRadius: 6 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Sparkles size={14} color="#059669" />
                        Free Tier
                      </span>
                      <span className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        0 <Coins size={12} color="#D97706" /> Entry • Casual / Training
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: '#F8FAFC', borderRadius: 6 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Medal size={14} color="#B45309" />
                        Bronze Table
                      </span>
                      <span className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        50 <Coins size={12} color="#D97706" /> Entry • 170 <Coins size={12} color="#D97706" /> Pot
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: '#F8FAFC', borderRadius: 6 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Medal size={14} color="#64748B" />
                        Silver Table
                      </span>
                      <span className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        200 <Coins size={12} color="#D97706" /> Entry • 680 <Coins size={12} color="#D97706" /> Pot
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: '#F8FAFC', borderRadius: 6 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Medal size={14} color="#D97706" />
                        Gold Table
                      </span>
                      <span className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        500 <Coins size={12} color="#D97706" /> Entry • 1,700 <Coins size={12} color="#D97706" /> Pot
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', background: '#F8FAFC', borderRadius: 6 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Gem size={14} color="#7C3AED" />
                        Platinum Table
                      </span>
                      <span className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        2,000 <Coins size={12} color="#D97706" /> Entry • 6,800 <Coins size={12} color="#D97706" /> Pot
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB: CALLBREAK ARENA ─────────────────────────────────────────── */}
          {(activeTab === 'callbreak' ||
            ((activeTab === 'live_matches' || activeTab === 'live_monitoring') && platformScope === 'callbreak')) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Header Banner */}
              <div className="glass-panel" style={{ padding: 24, borderTop: '4px solid #2563EB' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 16, flexWrap: 'wrap', gap: 14 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 26 }}>♠</span>
                      <h2 style={{ fontSize: 20, fontWeight: 900, color: 'var(--text-main)' }}>
                        Callbreak Multiplayer Arena
                      </h2>
                      <span style={{ background: '#EFF6FF', color: '#1D4ED8', fontSize: 11, fontWeight: 800, padding: '3px 8px', borderRadius: 999, border: '1px solid #BFDBFE' }}>
                        52 CARDS • SPADES TRUMP
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                      Authoritative 4-player trick-taking engine with spade trumps, strict lead-following, overtrick bonuses, and 5 consecutive rounds.
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="font-mono" style={{ fontSize: 11, background: '#F1F5F9', padding: '5px 10px', borderRadius: 6, fontWeight: 700, color: '#2563EB' }}>
                      ws://209.50.241.46:8089/ws/callbreak
                    </span>
                    <button className="btn-outline" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => fetchData()}>
                      <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                      Refresh
                    </button>
                  </div>
                </div>

                {/* KPI Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Active Tables</div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#2563EB', marginTop: 4, fontFamily: 'monospace' }}>
                      {serverStats?.callbreakRooms ?? rooms.filter((r) => r.game === 'callbreak').length}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Live 4-player matches</div>
                  </div>
                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Players in Trick</div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#059669', marginTop: 4, fontFamily: 'monospace' }}>
                      {serverStats?.callbreakPlayers ?? 0}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Humans & strategic bots</div>
                  </div>
                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Matchmaking Queue</div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#D97706', marginTop: 4, fontFamily: 'monospace' }}>
                      {serverStats?.callbreakQueue ?? 0}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Waiting for seat fill</div>
                  </div>
                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Match Length</div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: '#7C3AED', marginTop: 4, fontFamily: 'monospace' }}>
                      5 Rounds
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Cumulative scoring</div>
                  </div>
                </div>
              </div>

              {/* Rules & Bot Details */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
                <div className="glass-panel" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Shield size={17} color="#2563EB" />
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>Authoritative Trick Rules</h3>
                  </div>
                  <ul style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.7, paddingLeft: 18 }}>
                    <li><strong>Suit Following:</strong> Players must play the suit led. If void, player must play a Spade trump if available.</li>
                    <li><strong>Trump Hierarchy:</strong> Spades beat any other suit. Higher Spade wins if multiple trumps played.</li>
                    <li><strong>Bidding Auction:</strong> Each player bids 1 to 8 tricks. Total round tricks = 13.</li>
                    <li><strong>Scoring:</strong> Making bid awards points equal to bid + 0.1 per extra trick. Undertrick fails and subtracts entire bid.</li>
                  </ul>
                </div>

                <div className="glass-panel" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Bot size={17} color="#059669" />
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>Tactical Bot AI & Timers</h3>
                  </div>
                  <ul style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.7, paddingLeft: 18 }}>
                    <li><strong>Honor Lead:</strong> Bots lead high Aces/Kings to establish tricks early.</li>
                    <li><strong>Trump Conservation:</strong> Bots hold back trumps unless necessary to cut high off-suit tricks.</li>
                    <li><strong>Response Latency:</strong> Realistic 600ms thinking delay simulating human interaction.</li>
                    <li><strong>Turn Timeout:</strong> 15s turn timer; server auto-plays lowest valid card on disconnect.</li>
                  </ul>
                </div>
              </div>

              {/* Live Callbreak Tables */}
              <div className="glass-panel" style={{ padding: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-main)' }}>
                    Live Callbreak Tables ({rooms.filter((r) => r.game === 'callbreak').length})
                  </h3>
                </div>

                <div style={{ overflowX: 'auto', borderRadius: 10, border: '1px solid var(--border-subtle)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, textAlign: 'left' }}>
                    <thead style={{ background: '#F8FAFC', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase' }}>
                      <tr>
                        <th style={{ padding: '10px 14px' }}>Room Code</th>
                        <th style={{ padding: '10px 14px' }}>Stake</th>
                        <th style={{ padding: '10px 14px' }}>Round</th>
                        <th style={{ padding: '10px 14px' }}>Phase</th>
                        <th style={{ padding: '10px 14px' }}>Players (Bids / Tricks)</th>
                        <th style={{ padding: '10px 14px' }}>Duration</th>
                        <th style={{ padding: '10px 14px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rooms.filter((r) => r.game === 'callbreak').length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', padding: '32px 14px', color: 'var(--text-dim)' }}>
                            No active Callbreak tables currently. Players will appear here upon matchmaking.
                          </td>
                        </tr>
                      ) : (
                        rooms
                          .filter((r) => r.game === 'callbreak')
                          .map((rm) => (
                            <tr key={rm.code} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                              <td style={{ padding: '12px 14px' }}>
                                <span className="font-mono" style={{ fontWeight: 800, color: '#1E293B' }}>{rm.code}</span>
                                {rm.isPrivate && <span style={{ marginLeft: 6, fontSize: 10, color: 'var(--text-dim)' }}>(Private)</span>}
                              </td>
                              <td style={{ padding: '12px 14px', fontWeight: 600 }}>{rm.stake}</td>
                              <td style={{ padding: '12px 14px', fontWeight: 600, color: '#2563EB' }}>
                                Round {rm.currentRound || 1}/5
                              </td>
                              <td style={{ padding: '12px 14px' }}>
                                <span style={{ background: '#F1F5F9', color: '#334155', padding: '2px 7px', borderRadius: 4, fontSize: 11.5, fontWeight: 600 }}>
                                  {rm.phase}
                                </span>
                              </td>
                              <td style={{ padding: '12px 14px' }}>
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                  {rm.players.map((p, idx) => (
                                    <span key={idx} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '2px 6px', borderRadius: 4, fontSize: 11 }}>
                                      {p.name} {p.isHuman ? '👤' : '🤖'} {p.bid !== undefined ? `(Bid: ${p.bid}, Won: ${p.tricksWon})` : ''}
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td style={{ padding: '12px 14px', color: 'var(--text-muted)' }}>{rm.duration}</td>
                              <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                                <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                                  <button className="btn-outline" style={{ fontSize: 11, padding: '4px 8px' }} onClick={() => setSelectedRoomForInspection(rm)}>
                                    <Eye size={12} /> Inspect
                                  </button>
                                  <button className="btn-danger-outline" style={{ fontSize: 11, padding: '4px 8px' }} onClick={() => handleCloseRoom(rm.code)}>
                                    <Trash2 size={12} /> Close
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Direct Callbreak Broadcaster */}
              <div className="glass-panel" style={{ padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Send size={16} color="#2563EB" />
                  <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>Targeted ♠ Callbreak Broadcast</h3>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                  Send an instant live banner announcement solely to players currently playing in Callbreak rooms.
                </p>
                <div style={{ display: 'flex', gap: 10 }}>
                  <input
                    type="text"
                    placeholder="e.g. Callbreak bonus jackpot active this hour!..."
                    value={arenaBroadcast.callbreak}
                    onChange={(e) => setArenaBroadcast((prev) => ({ ...prev, callbreak: e.target.value }))}
                    style={{ flex: 1, background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: 8, padding: '8px 12px', fontSize: 12.5 }}
                  />
                  <button
                    className="btn-blue"
                    onClick={() => {
                      handleSendBroadcast(arenaBroadcast.callbreak, 'callbreak');
                      setArenaBroadcast((prev) => ({ ...prev, callbreak: '' }));
                    }}
                  >
                    Send to Callbreak
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB: 29 CARDS ARENA ───────────────────────────────────────────── */}
          {(activeTab === 'twenty_nine' ||
            ((activeTab === 'live_matches' || activeTab === 'live_monitoring') && platformScope === 'twenty_nine')) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Header Banner */}
              <div className="glass-panel" style={{ padding: 24, borderTop: '4px solid #D97706' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 16, flexWrap: 'wrap', gap: 14 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 26 }}>🂡</span>
                      <h2 style={{ fontSize: 20, fontWeight: 900, color: 'var(--text-main)' }}>
                        29 Cards Multiplayer Arena
                      </h2>
                      <span style={{ background: '#FEF3C7', color: '#B45309', fontSize: 11, fontWeight: 800, padding: '3px 8px', borderRadius: 999, border: '1px solid #FDE68A' }}>
                        32 CARDS • 28 PTS + LAST TRICK
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                      Authoritative 4-player team card game with auction bidding (16 to 28), secret trump selection & reveal, marriage pairs (Royals), and ±6 pips set scoring.
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="font-mono" style={{ fontSize: 11, background: '#F1F5F9', padding: '5px 10px', borderRadius: 6, fontWeight: 700, color: '#D97706' }}>
                      ws://209.50.241.46:8089/ws/twenty_nine
                    </span>
                    <button className="btn-outline" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => fetchData()}>
                      <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                      Refresh
                    </button>
                  </div>
                </div>

                {/* KPI Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Active Tables</div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#D97706', marginTop: 4, fontFamily: 'monospace' }}>
                      {serverStats?.twentyNineRooms ?? rooms.filter((r) => r.game === 'twenty_nine').length}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Live 2v2 team matches</div>
                  </div>
                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Players in Game</div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#059669', marginTop: 4, fontFamily: 'monospace' }}>
                      {serverStats?.twentyNinePlayers ?? 0}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Humans & auction bots</div>
                  </div>
                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Matchmaking Queue</div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#2563EB', marginTop: 4, fontFamily: 'monospace' }}>
                      {serverStats?.twentyNineQueue ?? 0}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Waiting for seat fill</div>
                  </div>
                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Target Set</div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: '#DC2626', marginTop: 4, fontFamily: 'monospace' }}>
                      ±6 Pips
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Red (+) or Black (-)</div>
                  </div>
                </div>
              </div>

              {/* 29 Cards Point Matrix & Mechanics */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
                <div className="glass-panel" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Coins size={17} color="#D97706" />
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>32-Card Point Hierarchy</h3>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, fontSize: 12 }}>
                    <div style={{ background: '#FEF3C7', padding: '8px 10px', borderRadius: 6, border: '1px solid #FDE68A' }}>
                      <strong>🃏 Jacks: 3 Points</strong> (4 = 12 pts)
                    </div>
                    <div style={{ background: '#FEF3C7', padding: '8px 10px', borderRadius: 6, border: '1px solid #FDE68A' }}>
                      <strong>🂹 Nines: 2 Points</strong> (4 = 8 pts)
                    </div>
                    <div style={{ background: '#FEF3C7', padding: '8px 10px', borderRadius: 6, border: '1px solid #FDE68A' }}>
                      <strong>🂡 Aces: 1 Point</strong> (4 = 4 pts)
                    </div>
                    <div style={{ background: '#FEF3C7', padding: '8px 10px', borderRadius: 6, border: '1px solid #FDE68A' }}>
                      <strong>🔟 Tens: 1 Point</strong> (4 = 4 pts)
                    </div>
                  </div>
                  <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    Kings, Queens, 8s, and 7s hold 0 card points. 28 Card Points + 1 Last Trick Point = <strong>29 Total Points</strong>.
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Trophy size={17} color="#059669" />
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>Bidding, Trump & Royals</h3>
                  </div>
                  <ul style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.7, paddingLeft: 18 }}>
                    <li><strong>Bidding Auction:</strong> 16 to 28 points. Highest bidder secretly chooses the Trump card.</li>
                    <li><strong>Secret Trump:</strong> Placed face-down. Revealed only when a player cannot follow suit.</li>
                    <li><strong>Royals (Marriage Pair):</strong> Holding King & Queen in trump suit modifies target by ±4 points.</li>
                    <li><strong>Set Pips:</strong> Bidder win = +1 pip (+2 if bid &ge; 21). Failure = -2 pips (-3 if bid &ge; 21).</li>
                  </ul>
                </div>
              </div>

              {/* Live 29 Cards Tables */}
              <div className="glass-panel" style={{ padding: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-main)' }}>
                    Live 29 Cards Tables ({rooms.filter((r) => r.game === 'twenty_nine').length})
                  </h3>
                </div>

                <div style={{ overflowX: 'auto', borderRadius: 10, border: '1px solid var(--border-subtle)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, textAlign: 'left' }}>
                    <thead style={{ background: '#F8FAFC', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase' }}>
                      <tr>
                        <th style={{ padding: '10px 14px' }}>Room Code</th>
                        <th style={{ padding: '10px 14px' }}>Stake</th>
                        <th style={{ padding: '10px 14px' }}>Phase</th>
                        <th style={{ padding: '10px 14px' }}>High Bid</th>
                        <th style={{ padding: '10px 14px' }}>Players & Teams</th>
                        <th style={{ padding: '10px 14px' }}>Duration</th>
                        <th style={{ padding: '10px 14px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rooms.filter((r) => r.game === 'twenty_nine').length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', padding: '32px 14px', color: 'var(--text-dim)' }}>
                            No active 29 Cards tables currently. Players will appear here upon matchmaking.
                          </td>
                        </tr>
                      ) : (
                        rooms
                          .filter((r) => r.game === 'twenty_nine')
                          .map((rm) => (
                            <tr key={rm.code} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                              <td style={{ padding: '12px 14px' }}>
                                <span className="font-mono" style={{ fontWeight: 800, color: '#1E293B' }}>{rm.code}</span>
                                {rm.isPrivate && <span style={{ marginLeft: 6, fontSize: 10, color: 'var(--text-dim)' }}>(Private)</span>}
                              </td>
                              <td style={{ padding: '12px 14px', fontWeight: 600 }}>{rm.stake}</td>
                              <td style={{ padding: '12px 14px' }}>
                                <span style={{ background: '#FEF3C7', color: '#B45309', padding: '2px 7px', borderRadius: 4, fontSize: 11.5, fontWeight: 700 }}>
                                  {rm.phase}
                                </span>
                              </td>
                              <td style={{ padding: '12px 14px', fontWeight: 800, color: '#D97706', fontFamily: 'monospace' }}>
                                {rm.players.find((p) => p.bid && p.bid > 0)?.bid ?? 'None'}
                              </td>
                              <td style={{ padding: '12px 14px' }}>
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                  {rm.players.map((p, idx) => (
                                    <span key={idx} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '2px 6px', borderRadius: 4, fontSize: 11 }}>
                                      {p.name} {p.isHuman ? '👤' : '🤖'} {p.tricksWon ? `(${p.tricksWon} tricks)` : ''}
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td style={{ padding: '12px 14px', color: 'var(--text-muted)' }}>{rm.duration}</td>
                              <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                                <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                                  <button className="btn-outline" style={{ fontSize: 11, padding: '4px 8px' }} onClick={() => setSelectedRoomForInspection(rm)}>
                                    <Eye size={12} /> Inspect
                                  </button>
                                  <button className="btn-danger-outline" style={{ fontSize: 11, padding: '4px 8px' }} onClick={() => handleCloseRoom(rm.code)}>
                                    <Trash2 size={12} /> Close
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Direct 29 Cards Broadcaster */}
              <div className="glass-panel" style={{ padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Send size={16} color="#D97706" />
                  <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>Targeted 🂡 29 Cards Broadcast</h3>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                  Send an instant live banner announcement solely to players in 29 Cards auction rooms.
                </p>
                <div style={{ display: 'flex', gap: 10 }}>
                  <input
                    type="text"
                    placeholder="e.g. 29 Cards Tournament starting at 8:00 PM!..."
                    value={arenaBroadcast.twenty_nine}
                    onChange={(e) => setArenaBroadcast((prev) => ({ ...prev, twenty_nine: e.target.value }))}
                    style={{ flex: 1, background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: 8, padding: '8px 12px', fontSize: 12.5 }}
                  />
                  <button
                    className="btn-gold"
                    onClick={() => {
                      handleSendBroadcast(arenaBroadcast.twenty_nine, 'twenty_nine');
                      setArenaBroadcast((prev) => ({ ...prev, twenty_nine: '' }));
                    }}
                  >
                    Send to 29 Cards
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB: LUDO ARENA ──────────────────────────────────────────────── */}
          {(activeTab === 'ludo' ||
            ((activeTab === 'live_matches' || activeTab === 'live_monitoring') && platformScope === 'ludo')) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Header Banner */}
              <div className="glass-panel" style={{ padding: 24, borderTop: '4px solid #059669' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 16, flexWrap: 'wrap', gap: 14 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 26 }}>🎲</span>
                      <h2 style={{ fontSize: 20, fontWeight: 900, color: 'var(--text-main)' }}>
                        Ludo Real-Time Board Arena
                      </h2>
                      <span style={{ background: '#D1FAE5', color: '#047857', fontSize: 11, fontWeight: 800, padding: '3px 8px', borderRadius: 999, border: '1px solid #A7F3D0' }}>
                        2-4 PLAYERS • 57 STEPS • 8 SAFE ZONES
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                      Authoritative board engine with 57-step coordinate tracking, 8 safe star zones, 1-6 dice rolling, bonus rolls on six and pawn cuts, and 15s turn timers.
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="font-mono" style={{ fontSize: 11, background: '#F1F5F9', padding: '5px 10px', borderRadius: 6, fontWeight: 700, color: '#059669' }}>
                      ws://209.50.241.46:8089/ws/ludo
                    </span>
                    <button className="btn-outline" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => fetchData()}>
                      <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                      Refresh
                    </button>
                  </div>
                </div>

                {/* KPI Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Active Boards</div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#059669', marginTop: 4, fontFamily: 'monospace' }}>
                      {serverStats?.ludoRooms ?? rooms.filter((r) => r.game === 'ludo').length}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Live 2-4 player boards</div>
                  </div>
                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Active Players</div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#2563EB', marginTop: 4, fontFamily: 'monospace' }}>
                      {serverStats?.ludoPlayers ?? 0}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Tokens on board</div>
                  </div>
                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Matchmaking Queue</div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: '#D97706', marginTop: 4, fontFamily: 'monospace' }}>
                      {serverStats?.ludoQueue ?? 0}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Waiting for board fill</div>
                  </div>
                  <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Turn Timer</div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: '#7C3AED', marginTop: 4, fontFamily: 'monospace' }}>
                      15 Seconds
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>Auto-bot fallback</div>
                  </div>
                </div>
              </div>

              {/* Ludo Coordinates & Rules Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
                <div className="glass-panel" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Gamepad2 size={17} color="#059669" />
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>Track Coordinates & Colors</h3>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, fontSize: 12 }}>
                    <div style={{ background: '#ECFDF5', padding: '8px 10px', borderRadius: 6, border: '1px solid #A7F3D0' }}>
                      <strong>🟢 Green (Seat 0):</strong> Start 1, Home Gate 51
                    </div>
                    <div style={{ background: '#FEF3C7', padding: '8px 10px', borderRadius: 6, border: '1px solid #FDE68A' }}>
                      <strong>🟡 Yellow (Seat 1):</strong> Start 14, Home Gate 12
                    </div>
                    <div style={{ background: '#EFF6FF', padding: '8px 10px', borderRadius: 6, border: '1px solid #BFDBFE' }}>
                      <strong>🔵 Blue (Seat 2):</strong> Start 27, Home Gate 25
                    </div>
                    <div style={{ background: '#FEF2F2', padding: '8px 10px', borderRadius: 6, border: '1px solid #FECACA' }}>
                      <strong>🔴 Red (Seat 3):</strong> Start 40, Home Gate 38
                    </div>
                  </div>
                  <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    51 common track steps + 5 color home path steps + 1 center goal = <strong>57 total steps</strong> per pawn.
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Shield size={17} color="#2563EB" />
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>Safe Zones & Extra Turns</h3>
                  </div>
                  <ul style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.7, paddingLeft: 18 }}>
                    <li><strong>8 Safe Spots:</strong> 4 Starting Gates (1, 14, 27, 40) + 4 Star Spaces (9, 22, 35, 48). Tokens cannot be cut here.</li>
                    <li><strong>Six Rules:</strong> Rolling 6 releases pawn from yard and grants bonus roll. 3 consecutive sixes forfeits turn.</li>
                    <li><strong>Capture (Cut):</strong> Landing on opponent pawn returns it to yard and awards bonus roll!</li>
                    <li><strong>Home Finish:</strong> First player to guide all 4 pawns into center Home wins 1st place!</li>
                  </ul>
                </div>
              </div>

              {/* Live Ludo Tables */}
              <div className="glass-panel" style={{ padding: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-main)' }}>
                    Live Ludo Boards ({rooms.filter((r) => r.game === 'ludo').length})
                  </h3>
                </div>

                <div style={{ overflowX: 'auto', borderRadius: 10, border: '1px solid var(--border-subtle)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, textAlign: 'left' }}>
                    <thead style={{ background: '#F8FAFC', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase' }}>
                      <tr>
                        <th style={{ padding: '10px 14px' }}>Room Code</th>
                        <th style={{ padding: '10px 14px' }}>Stake</th>
                        <th style={{ padding: '10px 14px' }}>Phase</th>
                        <th style={{ padding: '10px 14px' }}>Players & Colors</th>
                        <th style={{ padding: '10px 14px' }}>Duration</th>
                        <th style={{ padding: '10px 14px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rooms.filter((r) => r.game === 'ludo').length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', padding: '32px 14px', color: 'var(--text-dim)' }}>
                            No active Ludo boards currently. Players will appear here upon matchmaking.
                          </td>
                        </tr>
                      ) : (
                        rooms
                          .filter((r) => r.game === 'ludo')
                          .map((rm) => (
                            <tr key={rm.code} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                              <td style={{ padding: '12px 14px' }}>
                                <span className="font-mono" style={{ fontWeight: 800, color: '#1E293B' }}>{rm.code}</span>
                                {rm.isPrivate && <span style={{ marginLeft: 6, fontSize: 10, color: 'var(--text-dim)' }}>(Private)</span>}
                              </td>
                              <td style={{ padding: '12px 14px', fontWeight: 600 }}>{rm.stake}</td>
                              <td style={{ padding: '12px 14px' }}>
                                <span style={{ background: '#D1FAE5', color: '#047857', padding: '2px 7px', borderRadius: 4, fontSize: 11.5, fontWeight: 700 }}>
                                  {rm.phase}
                                </span>
                              </td>
                              <td style={{ padding: '12px 14px' }}>
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                  {rm.players.map((p, idx) => {
                                    const dotColor =
                                      p.color?.toLowerCase() === 'green'
                                        ? '#10B981'
                                        : p.color?.toLowerCase() === 'yellow'
                                        ? '#F59E0B'
                                        : p.color?.toLowerCase() === 'blue'
                                        ? '#3B82F6'
                                        : '#EF4444';
                                    return (
                                      <span
                                        key={idx}
                                        style={{
                                          background: '#F8FAFC',
                                          border: '1px solid #E2E8F0',
                                          padding: '2px 8px',
                                          borderRadius: 4,
                                          fontSize: 11,
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: 5,
                                        }}
                                      >
                                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: dotColor }} />
                                        {p.name} {p.isHuman ? '👤' : '🤖'}
                                      </span>
                                    );
                                  })}
                                </div>
                              </td>
                              <td style={{ padding: '12px 14px', color: 'var(--text-muted)' }}>{rm.duration}</td>
                              <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                                <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                                  <button className="btn-outline" style={{ fontSize: 11, padding: '4px 8px' }} onClick={() => setSelectedRoomForInspection(rm)}>
                                    <Eye size={12} /> Inspect
                                  </button>
                                  <button className="btn-danger-outline" style={{ fontSize: 11, padding: '4px 8px' }} onClick={() => handleCloseRoom(rm.code)}>
                                    <Trash2 size={12} /> Close
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Direct Ludo Broadcaster */}
              <div className="glass-panel" style={{ padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Send size={16} color="#059669" />
                  <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>Targeted 🎲 Ludo Broadcast</h3>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                  Send an instant live banner announcement solely to players active on Ludo boards.
                </p>
                <div style={{ display: 'flex', gap: 10 }}>
                  <input
                    type="text"
                    placeholder="e.g. Double XP / coins weekend active on Ludo boards!..."
                    value={arenaBroadcast.ludo}
                    onChange={(e) => setArenaBroadcast((prev) => ({ ...prev, ludo: e.target.value }))}
                    style={{ flex: 1, background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: 8, padding: '8px 12px', fontSize: 12.5 }}
                  />
                  <button
                    className="btn-emerald"
                    onClick={() => {
                      handleSendBroadcast(arenaBroadcast.ludo, 'ludo');
                      setArenaBroadcast((prev) => ({ ...prev, ludo: '' }));
                    }}
                  >
                    Send to Ludo
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB: GAME TOP-UP API & PROVIDERS ────────────────────────────── */}
          {activeTab === 'game_topups' && (
            <GameTopUpAdminPanel serverUrl={serverUrl} showToast={showToast} />
          )}

          {/* ── TAB 5: SETTINGS ──────────────────────────────────────────────── */}
          {activeTab === 'settings' && (
            <div className="glass-panel" style={{ padding: 26, maxWidth: 640 }}>
              <h2 style={{ fontSize: 19, fontWeight: 900, marginBottom: 4, color: 'var(--text-main)' }}>API & Operations Settings</h2>
              <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 20 }}>
                Configure backend connection parameters and diagnostic health probes.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                    GAME SERVER HTTP API BASE URL
                  </label>
                  <input
                    type="text"
                    value={serverUrl}
                    onChange={(e) => setServerUrl(e.target.value)}
                    style={{
                      width: '100%',
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: 10,
                      padding: '11px 15px',
                      color: 'var(--text-main)',
                      fontSize: 13.5,
                      outline: 'none',
                    }}
                  />
                  <span style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4, display: 'block' }}>
                    Authoritative server URL (default: <code>http://209.50.241.46:8089</code>).
                  </span>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                    ADMIN API KEY (X-Admin-Key)
                  </label>
                  <input
                    type="password"
                    placeholder="Optional — matches ADMIN_API_KEY on server"
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    style={{
                      width: '100%',
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: 10,
                      padding: '11px 15px',
                      color: 'var(--text-main)',
                      fontSize: 13.5,
                      outline: 'none',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    className="btn-gold"
                    onClick={() => {
                      fetchData();
                      showToast('Backend URL applied and tested!');
                    }}
                  >
                    <RefreshCw size={14} /> Test & Connect
                  </button>
                  <button
                    className="btn-secondary"
                    onClick={() => {
                      setServerUrl('http://209.50.241.46:8089');
                      fetchData();
                      showToast('Reset to http://209.50.241.46:8089');
                    }}
                  >
                    Reset to Production
                  </button>
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '8px 0' }} />

                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 6, color: 'var(--text-main)' }}>
                    Device & Player Bans ({bans.length})
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                    <input
                      type="text"
                      placeholder="Device ID (e.g. android-device-uuid)"
                      value={banDeviceInput}
                      onChange={(e) => setBanDeviceInput(e.target.value)}
                      style={{ width: '100%', background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: 8, padding: '9px 12px', fontSize: 13 }}
                    />
                    <input
                      type="text"
                      placeholder="Player ID (optional)"
                      value={banPlayerInput}
                      onChange={(e) => setBanPlayerInput(e.target.value)}
                      style={{ width: '100%', background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: 8, padding: '9px 12px', fontSize: 13 }}
                    />
                    <input
                      type="text"
                      placeholder="Ban reason"
                      value={banReasonInput}
                      onChange={(e) => setBanReasonInput(e.target.value)}
                      style={{ width: '100%', background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: 8, padding: '9px 12px', fontSize: 13 }}
                    />
                    <button className="btn-gold" onClick={handleCreateBan}>
                      Ban Device / Player
                    </button>
                  </div>

                  {bans.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {bans.map((b) => (
                        <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: 8, background: '#F8FAFC' }}>
                          <div style={{ fontSize: 12 }}>
                            <div><strong>{b.deviceId || b.playerId}</strong></div>
                            <div style={{ color: 'var(--text-muted)' }}>{b.reason}</div>
                          </div>
                          <button className="btn-secondary" onClick={() => handleRemoveBan(b.id)}>
                            Unban
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ── 3. PROPER RIGHT SIDEBAR ────────────────────────────────────────── */}
      <aside
        style={{
          width: 290,
          minWidth: 290,
          height: '100vh',
          position: 'sticky',
          top: 0,
          display: 'flex',
          flexDirection: 'column',
          background: '#FFFFFF',
          borderLeft: '1px solid var(--border-subtle)',
          padding: '20px 18px',
          gap: 20,
          overflowY: 'auto',
          boxShadow: '-2px 0 10px rgba(0, 0, 0, 0.02)',
        }}
      >
        {/* Right Sidebar Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Server size={17} color="#2563EB" />
            <span style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--text-main)' }}>Live Operations</span>
          </div>
          <span style={{ fontSize: 10.5, fontWeight: 700, background: '#EFF6FF', color: '#1D4ED8', padding: '2px 7px', borderRadius: 5 }}>
            Real-Time
          </span>
        </div>

        {/* Quick Payment QR Card */}
        <div style={{ background: '#F8FAFC', borderRadius: 14, padding: 14, border: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
              In-Game Payment QR
            </span>
            <button
              onClick={() => setActiveTab('qr')}
              style={{ background: 'none', border: 'none', color: '#D97706', fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 3 }}
            >
              Edit <ArrowUpRight size={12} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 10,
                background: '#FFFFFF',
                padding: 4,
                display: 'grid',
                placeItems: 'center',
                border: '1px solid #CBD5E1',
                flexShrink: 0,
              }}
            >
              {config.qrImageBase64 ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={config.qrImageBase64}
                  alt="QR"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              ) : (
                <QrCode size={30} color="#059669" />
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {config.accountName}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {config.accountNumber}
              </div>
              <div style={{ fontSize: 10, color: '#059669', fontWeight: 700, marginTop: 2 }}>
                1 NPR = {config.coinRate} Coin
              </div>
            </div>
          </div>
        </div>

        {/* Quick Broadcast Announcement Tool */}
        <div style={{ background: '#F8FAFC', borderRadius: 14, padding: 14, border: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <Send size={14} color="#0284C7" />
            <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
              Quick Game Broadcast
            </span>
          </div>
          <select
            value={broadcastTarget}
            onChange={(e) => setBroadcastTarget(e.target.value as any)}
            style={{
              width: '100%',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: 8,
              padding: '6px 10px',
              fontSize: 11.5,
              color: 'var(--text-main)',
              outline: 'none',
              marginBottom: 6,
            }}
          >
            <option value="all">🌐 All 3 Games</option>
            <option value="callbreak">♠ Callbreak Only</option>
            <option value="twenty_nine">🂡 29 Cards Only</option>
            <option value="ludo">🎲 Ludo Only</option>
          </select>
          <input
            type="text"
            placeholder="Type player notice..."
            value={broadcastMsg}
            onChange={(e) => setBroadcastMsg(e.target.value)}
            style={{
              width: '100%',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: 8,
              padding: '7px 10px',
              fontSize: 12,
              color: 'var(--text-main)',
              outline: 'none',
              marginBottom: 8,
            }}
          />
          <button
            className="btn-gold"
            onClick={() => handleSendBroadcast()}
            style={{ width: '100%', fontSize: 11.5, padding: '6px 10px' }}
          >
            Send Notification
          </button>
        </div>

        {/* Matchmaking Rooms Summary */}
        <div style={{ background: '#F8FAFC', borderRadius: 14, padding: 14, border: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
            <Wallet size={14} color="#7C3AED" />
            <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
              Staked Game Tables
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 11.5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 8px', background: '#FFFFFF', borderRadius: 6, border: '1px solid #E2E8F0' }}>
              <span style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Medal size={14} color="#B45309" />
                Bronze
              </span>
              <span className="font-mono" style={{ color: '#D97706', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                50 <Coins size={13} color="#D97706" />
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 8px', background: '#FFFFFF', borderRadius: 6, border: '1px solid #E2E8F0' }}>
              <span style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Medal size={14} color="#64748B" />
                Silver
              </span>
              <span className="font-mono" style={{ color: '#0284C7', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                200 <Coins size={13} color="#D97706" />
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 8px', background: '#FFFFFF', borderRadius: 6, border: '1px solid #E2E8F0' }}>
              <span style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Medal size={14} color="#D97706" />
                Gold
              </span>
              <span className="font-mono" style={{ color: '#D97706', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                500 <Coins size={13} color="#D97706" />
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 8px', background: '#FFFFFF', borderRadius: 6, border: '1px solid #E2E8F0' }}>
              <span style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Gem size={14} color="#7C3AED" />
                Platinum
              </span>
              <span className="font-mono" style={{ color: '#7C3AED', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                2,000 <Coins size={13} color="#D97706" />
              </span>
            </div>
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 8, textAlign: 'center' }}>
            Unified coin escrow across all 3 games
          </div>
        </div>

        {/* Engine Diagnostics Mini-Footer */}
        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
            <span>Backend Protocol</span>
            <span className="font-mono" style={{ fontWeight: 600, color: '#059669' }}>HTTP + WS 8080</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
            <span>Last Synced</span>
            <span className="font-mono">
              {lastSynced ? lastSynced.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'Never'}
            </span>
          </div>
        </div>
      </aside>

      {/* ── Room Inspection Modal ───────────────────────────────────────────── */}
      {selectedRoomForInspection && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            display: 'grid',
            placeItems: 'center',
            zIndex: 110,
            backdropFilter: 'blur(5px)',
            padding: 20,
          }}
        >
          <div className="glass-panel" style={{ width: '100%', maxWidth: 560, padding: 26, background: '#FFFFFF' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 24 }}>
                  {selectedRoomForInspection.game === 'callbreak' ? '♠' : selectedRoomForInspection.game === 'twenty_nine' ? '🂡' : '🎲'}
                </span>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 900, color: 'var(--text-main)' }}>
                    Room #{selectedRoomForInspection.code}
                  </h3>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', gap: 8, marginTop: 2 }}>
                    <span>Game: <strong>{selectedRoomForInspection.game === 'callbreak' ? 'Callbreak' : selectedRoomForInspection.game === 'twenty_nine' ? '29 Cards' : 'Ludo'}</strong></span>
                    <span>•</span>
                    <span>Stake: <strong>{selectedRoomForInspection.stake}</strong></span>
                    <span>•</span>
                    <span>Phase: <strong>{selectedRoomForInspection.phase}</strong></span>
                  </div>
                </div>
              </div>
              <button
                className="btn-outline"
                style={{ padding: '4px 8px', fontSize: 12 }}
                onClick={() => setSelectedRoomForInspection(null)}
              >
                ✕ Close
              </button>
            </div>

            {/* Room Parameters */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
              <div style={{ background: '#F8FAFC', padding: 10, borderRadius: 8, textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Uptime</div>
                <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>{selectedRoomForInspection.duration}</div>
              </div>
              <div style={{ background: '#F8FAFC', padding: 10, borderRadius: 8, textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Created At</div>
                <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>{selectedRoomForInspection.createdAt}</div>
              </div>
              <div style={{ background: '#F8FAFC', padding: 10, borderRadius: 8, textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Type</div>
                <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>
                  {selectedRoomForInspection.isPrivate ? 'Private Room' : 'Public Match'}
                </div>
              </div>
            </div>

            {/* Seat & Player breakdown */}
            <h4 style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: 10 }}>
              Occupied Seats ({selectedRoomForInspection.players.length})
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
              {selectedRoomForInspection.players.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--text-dim)', padding: 12, textAlign: 'center' }}>
                  No players currently registered in this room.
                </div>
              ) : (
                selectedRoomForInspection.players.map((p, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 14px',
                      background: '#F8FAFC',
                      borderRadius: 10,
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 11, fontWeight: 800, background: '#E2E8F0', padding: '2px 6px', borderRadius: 4 }}>
                        Seat {p.seat + 1}
                      </span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-main)' }}>
                          {p.name} {p.isHuman ? '👤' : '🤖 (AI Bot)'}
                        </div>
                        {p.color && (
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                            Color: {p.color}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', fontSize: 12 }}>
                      {p.bid !== undefined && <div>Bid: <strong>{p.bid}</strong></div>}
                      {p.tricksWon !== undefined && <div>Tricks Won: <strong>{p.tricksWon}</strong></div>}
                      {p.totalScore !== undefined && <div>Score: <strong>{p.totalScore}</strong></div>}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
              <button className="btn-secondary" onClick={() => setSelectedRoomForInspection(null)}>
                Dismiss
              </button>
              <button
                className="btn-ruby"
                onClick={() => {
                  handleCloseRoom(selectedRoomForInspection.code);
                }}
              >
                <Trash2 size={13} />
                Force Close Room on Server
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Reject Modal ────────────────────────────────────────────────────── */}
      {rejectModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            display: 'grid',
            placeItems: 'center',
            zIndex: 100,
            backdropFilter: 'blur(4px)',
          }}
        >
          <div className="glass-panel" style={{ width: '90%', maxWidth: 430, padding: 22, background: '#FFFFFF' }}>
            <h3 style={{ fontSize: 17, fontWeight: 900, marginBottom: 6, color: 'var(--text-main)' }}>
              {rejectModal.type === 'topup' ? 'Reject Top-Up Request' : 'Reject Withdrawal Request'}
            </h3>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 14 }}>
              Provide a reason so the player understands why this transaction was declined:
            </p>
            <input
              type="text"
              placeholder="e.g. Invalid Transaction Reference / Name mismatch"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              style={{
                width: '100%',
                background: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderRadius: 8,
                padding: '9px 12px',
                color: 'var(--text-main)',
                fontSize: 13,
                outline: 'none',
                marginBottom: 18,
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="btn-secondary" onClick={() => setRejectModal(null)}>
                Cancel
              </button>
              <button className="btn-ruby" onClick={handleConfirmReject}>
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Payout Completed Modal ──────────────────────────────────────────── */}
      {payoutModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            display: 'grid',
            placeItems: 'center',
            zIndex: 100,
            backdropFilter: 'blur(4px)',
          }}
        >
          <div className="glass-panel" style={{ width: '90%', maxWidth: 430, padding: 22, background: '#FFFFFF' }}>
            <h3 style={{ fontSize: 17, fontWeight: 900, marginBottom: 6, color: 'var(--text-main)' }}>
              Mark Withdrawal as Completed
            </h3>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 14 }}>
              Optional: Enter the bank / eSewa payout transfer transaction ID:
            </p>
            <input
              type="text"
              placeholder="e.g. ESEWA-PAID-992144"
              value={payoutRef}
              onChange={(e) => setPayoutRef(e.target.value)}
              style={{
                width: '100%',
                background: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderRadius: 8,
                padding: '9px 12px',
                color: 'var(--text-main)',
                fontSize: 13,
                outline: 'none',
                marginBottom: 18,
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="btn-secondary" onClick={() => setPayoutModal(null)}>
                Cancel
              </button>
              <button className="btn-emerald" onClick={handleConfirmPayout}>
                Confirm Payout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast Notification ──────────────────────────────────────────────── */}
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background:
              toastMsg.type === 'error' ? '#DC2626' : toastMsg.type === 'info' ? '#2563EB' : '#059669',
            color: '#fff',
            padding: '11px 18px',
            borderRadius: 12,
            fontWeight: 700,
            fontSize: 13,
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            zIndex: 200,
            animation: 'fadeIn 0.2s ease',
          }}
        >
          <CheckCircle2 size={16} />
          {toastMsg.text}
        </div>
      )}
    </div>
  );
}
