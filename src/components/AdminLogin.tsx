'use client';

import React, { useState } from 'react';
import {
  Lock,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  Server,
  AlertCircle,
} from 'lucide-react';

export interface AdminSession {
  token: string;
  name: string;
  email: string;
  role: string;
}

interface AdminLoginProps {
  authEmail: string;
  onChangeEmail: (val: string) => void;
  authPassword: string;
  onChangePassword: (val: string) => void;
  adminKey: string;
  onChangeAdminKey: (val: string) => void;
  authError: string;
  authLoading: boolean;
  serverUrl: string;
  onChangeServerUrl: (url: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function AdminLogin({
  authEmail,
  onChangeEmail,
  authPassword,
  onChangePassword,
  adminKey,
  onChangeAdminKey,
  authError,
  authLoading,
  serverUrl,
  onChangeServerUrl,
  onSubmit,
}: AdminLoginProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showAdminKey, setShowAdminKey] = useState(false);
  const [showServerField, setShowServerField] = useState(false);

  const connectedApps = [
    { name: 'Callbreak', icon: '/icons/callbreak.png' },
    { name: '29 Cards', icon: '/icons/twenty-nine.png' },
    { name: 'Ludo Arena', icon: '/icons/ludo.png' },
    { name: 'Top-Up & Tourney', icon: '/icons/topup-tournament.png' },
    { name: 'Blocky Quest', icon: '/icons/blocky-quest.png' },
  ];

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
        background: '#F4F6FA',
      }}
    >
      {/* Left Brand Showcase Panel */}
      <div
        style={{
          position: 'relative',
          background: '#0F172A',
          color: '#FFFFFF',
          padding: '48px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'hidden',
          minHeight: 360,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/arena-hero.png"
          alt="Tri-Game Arena"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.42,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(160deg, rgba(15, 23, 42, 0.92) 0%, rgba(30, 27, 75, 0.84) 55%, rgba(15, 23, 42, 0.95) 100%)',
          }}
        />

        {/* Top Brand Identity */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/admin_icon.png"
              alt="Tri-Game Arena Admin"
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                objectFit: 'cover',
                border: '2px solid rgba(255, 255, 255, 0.24)',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
              }}
            />
            <div>
              <div style={{ fontSize: 19, fontWeight: 900, letterSpacing: '0.4px', fontFamily: 'var(--font-display)' }}>
                TRI-GAME ARENA
              </div>
              <div style={{ fontSize: 12.5, color: '#94A3B8', fontWeight: 500 }}>
                Enterprise Operations &amp; Telemetry Hub
              </div>
            </div>
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 32,
              fontWeight: 800,
              lineHeight: 1.18,
              letterSpacing: '-0.02em',
              maxWidth: 460,
              marginBottom: 14,
            }}
          >
            Unified Control Across Every Gaming Platform.
          </h1>
          <p style={{ color: '#CBD5E1', fontSize: 14.5, lineHeight: 1.6, maxWidth: 460 }}>
            Monitor live game tables, approve deposits &amp; payouts, route top-up APIs, and inspect real-time crashes and analytics from one secure command center.
          </p>
        </div>

        {/* Connected Apps Strip */}
        <div style={{ position: 'relative', zIndex: 2, marginTop: 32 }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.8px',
              textTransform: 'uppercase',
              color: '#94A3B8',
              marginBottom: 12,
            }}
          >
            Connected Applications
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {connectedApps.map((app) => (
              <div
                key={app.name}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '7px 11px',
                  borderRadius: 10,
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={app.icon}
                  alt={app.name}
                  style={{ width: 22, height: 22, borderRadius: 6, objectFit: 'cover' }}
                />
                <span style={{ fontSize: 12, fontWeight: 600, color: '#F1F5F9' }}>{app.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Sign-In Form Panel */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px 24px',
        }}
      >
        <div
          className="glass-panel"
          style={{
            width: '100%',
            maxWidth: 440,
            padding: '34px 30px',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/admin_icon.png"
              alt="Admin Icon"
              style={{
                width: 46,
                height: 46,
                borderRadius: 12,
                objectFit: 'cover',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-sm)',
              }}
            />
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-main)', fontFamily: 'var(--font-display)' }}>
                Admin Panel Sign In
              </h2>
              <p style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                Firebase Admin (<span className="font-mono">games-efa2f</span>) &amp; Server Key
              </p>
            </div>
          </div>

          {authError && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 9,
                padding: '10px 12px',
                borderRadius: 10,
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#B91C1C',
                fontSize: 12.5,
                fontWeight: 600,
                marginBottom: 18,
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            <div>
              <label
                htmlFor="login-email"
                style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}
              >
                Admin Email
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}
                />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => onChangeEmail(e.target.value)}
                  placeholder="Admin Email"
                  autoComplete="email"
                  style={{
                    width: '100%',
                    padding: '11px 12px 11px 38px',
                    borderRadius: 10,
                    border: '1px solid var(--border-highlight)',
                    fontSize: 13.5,
                    outline: 'none',
                    background: '#FFFFFF',
                  }}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}
              >
                Firebase Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={authPassword}
                  onChange={(e) => onChangePassword(e.target.value)}
                  placeholder="Firebase Password"
                  autoComplete="current-password"
                  style={{
                    width: '100%',
                    padding: '11px 40px 11px 38px',
                    borderRadius: 10,
                    border: '1px solid var(--border-highlight)',
                    fontSize: 13.5,
                    outline: 'none',
                    background: '#FFFFFF',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-dim)',
                    padding: 4,
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="login-admin-key"
                style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}
              >
                Server Admin Key (<span className="font-mono">X-Admin-Key</span>)
              </label>
              <div style={{ position: 'relative' }}>
                <KeyRound
                  size={16}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}
                />
                <input
                  id="login-admin-key"
                  type={showAdminKey ? 'text' : 'password'}
                  value={adminKey}
                  onChange={(e) => onChangeAdminKey(e.target.value)}
                  placeholder="Server Admin Key (X-Admin-Key)"
                  style={{
                    width: '100%',
                    padding: '11px 40px 11px 38px',
                    borderRadius: 10,
                    border: '1px solid var(--border-highlight)',
                    fontSize: 13.5,
                    outline: 'none',
                    background: '#FFFFFF',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowAdminKey(!showAdminKey)}
                  aria-label={showAdminKey ? 'Hide key' : 'Show key'}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-dim)',
                    padding: 4,
                  }}
                >
                  {showAdminKey ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 12.5 }}>
              <button
                type="button"
                onClick={() => setShowServerField(!showServerField)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#4F46E5',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Server size={12} /> {showServerField ? 'Hide Server URL' : 'Server URL'}
              </button>
            </div>

            {showServerField && (
              <div>
                <label
                  htmlFor="login-server-url"
                  style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--text-dim)', marginBottom: 4 }}
                >
                  Master Server Endpoint
                </label>
                <input
                  id="login-server-url"
                  type="url"
                  value={serverUrl}
                  onChange={(e) => onChangeServerUrl(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: 8,
                    border: '1px solid var(--border-subtle)',
                    fontSize: 12.5,
                    fontFamily: 'var(--font-mono)',
                  }}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="btn-gold"
              style={{
                width: '100%',
                padding: '12px 16px',
                fontSize: 14,
                justifyContent: 'center',
                borderRadius: 10,
                marginTop: 4,
              }}
            >
              {authLoading ? 'Verifying Credentials...' : 'Sign In & Unlock Panel'}
              {!authLoading && <ArrowRight size={16} />}
            </button>
          </form>

          <div
            style={{
              marginTop: 22,
              paddingTop: 16,
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 11.5,
              color: 'var(--text-dim)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <ShieldCheck size={14} color="#059669" /> Firebase + Key Protected
            </span>
            <span className="font-mono">v2.0.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
