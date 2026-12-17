'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, CheckCircle2, RotateCcw, Save, Zap, AlertCircle } from 'lucide-react';

interface TopUpPackageItem {
  id: string;
  game_id: string;
  name: string;
  item_quantity: string;
  price: number;
  badge?: string;
  sort_order: number;
  active: boolean;
  provider: string;
  provider_sku?: string;
}

interface GameCatalogItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  icon: string;
  active: boolean;
  delivery_method: string;
  packages: TopUpPackageItem[];
}

interface GameTopUpOrder {
  id: string;
  user_id: string;
  game_id: string;
  package_id: string;
  player_details: Record<string, string>;
  amount: number;
  payment_method: string;
  status: string;
  provider?: string;
  provider_tx_id?: string;
  delivery_error?: string;
  created_at: string;
  updated_at: string;
}

interface ProviderStatusMap {
  [name: string]: {
    configured: boolean;
    sandboxMode?: boolean;
  };
}

interface Props {
  serverUrl: string;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

export default function GameTopUpAdminPanel({ serverUrl, showToast }: Props) {
  const [providers, setProviders] = useState<ProviderStatusMap>({});
  const [orders, setOrders] = useState<GameTopUpOrder[]>([]);
  const [games, setGames] = useState<GameCatalogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [subView, setSubView] = useState<'orders' | 'routing'>('orders');
  const [statusFilter, setStatusFilter] = useState<'all' | 'DELIVERED' | 'PROCESSING' | 'FAILED' | 'PENDING_PAYMENT'>('all');
  const [editingPkg, setEditingPkg] = useState<Record<string, { provider: string; providerSku: string; price: string; active: boolean }>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [provRes, ordRes, gameRes] = await Promise.all([
        fetch(`${serverUrl}/api/topups/providers`).catch(() => null),
        fetch(`${serverUrl}/api/admin/topups/orders`).catch(() => null),
        fetch(`${serverUrl}/api/admin/topups/games`).catch(() => null),
      ]);

      if (provRes && provRes.ok) {
        const d = await provRes.json();
        setProviders(d.providers || {});
      }
      if (ordRes && ordRes.ok) {
        const d = await ordRes.json();
        setOrders(Array.isArray(d) ? d : []);
      }
      if (gameRes && gameRes.ok) {
        const d: GameCatalogItem[] = await gameRes.json();
        setGames(Array.isArray(d) ? d : []);
        const initEdit: Record<string, { provider: string; providerSku: string; price: string; active: boolean }> = {};
        for (const g of d || []) {
          for (const p of g.packages || []) {
            initEdit[p.id] = {
              provider: p.provider || 'sandbox',
              providerSku: p.provider_sku || '',
              price: String(p.price ?? 0),
              active: p.active !== false,
            };
          }
        }
        setEditingPkg(initEdit);
      }
    } finally {
      setLoading(false);
    }
  }, [serverUrl]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleOrderAction = async (orderId: string, action: 'retry' | 'mark-delivered') => {
    setBusyId(orderId);
    try {
      const res = await fetch(`${serverUrl}/api/admin/topups/orders/${orderId}/${action}`, {
        method: 'POST',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || `Failed to ${action} order`, 'error');
        return;
      }
      showToast(
        action === 'retry'
          ? `Order ${orderId} dispatched (${data.order?.status || 'updated'})`
          : `Order ${orderId} marked DELIVERED`,
        'success'
      );
      await loadAll();
    } catch {
      showToast('Network error contacting Go server', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleSavePackage = async (gameId: string, pkgId: string) => {
    const draft = editingPkg[pkgId];
    if (!draft) return;
    setBusyId(pkgId);
    try {
      const res = await fetch(`${serverUrl}/api/admin/topups/packages/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId,
          packageId: pkgId,
          provider: draft.provider,
          providerSku: draft.providerSku,
          price: parseFloat(draft.price) || undefined,
          active: draft.active,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || 'Failed to update package', 'error');
        return;
      }
      showToast(`Saved routing for ${pkgId} → ${draft.provider}`, 'success');
      await loadAll();
    } catch {
      showToast('Network error saving package', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const filteredOrders = orders.filter((o) => statusFilter === 'all' || o.status === statusFilter);

  const statusBadge = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      DELIVERED: { bg: '#D1FAE5', color: '#047857' },
      PROCESSING: { bg: '#DBEAFE', color: '#1D4ED8' },
      FAILED: { bg: '#FEE2E2', color: '#B91C1C' },
      PENDING_PAYMENT: { bg: '#FEF3C7', color: '#B45309' },
    };
    const st = map[status] || { bg: '#F1F5F9', color: '#475569' };
    return (
      <span
        style={{
          fontSize: 11,
          fontWeight: 800,
          padding: '3px 8px',
          borderRadius: 6,
          background: st.bg,
          color: st.color,
        }}
      >
        {status}
      </span>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Provider Status Strip */}
      <div className="glass-panel" style={{ padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={17} color="#D97706" />
            <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>
              Active Top-Up Provider Adapters
            </h3>
          </div>
          <button className="btn-secondary" onClick={loadAll} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
          {Object.entries(providers).map(([name, info]) => (
            <div
              key={name}
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid #E2E8F0',
                background: '#F8FAFC',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, textTransform: 'capitalize', color: 'var(--text-main)' }}>
                  {name}
                </div>
                {name === 'reloadly' && (
                  <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                    {info.sandboxMode ? 'Sandbox Mode' : 'Live Mode'}
                  </div>
                )}
              </div>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 800,
                  padding: '3px 8px',
                  borderRadius: 999,
                  background: info.configured ? '#D1FAE5' : '#FEF3C7',
                  color: info.configured ? '#047857' : '#B45309',
                }}
              >
                {info.configured ? 'Configured' : 'Sandbox Fallback'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-navigation */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          className={subView === 'orders' ? 'btn-emerald' : 'btn-secondary'}
          onClick={() => setSubView('orders')}
        >
          Top-Up Orders ({orders.length})
        </button>
        <button
          className={subView === 'routing' ? 'btn-emerald' : 'btn-secondary'}
          onClick={() => setSubView('routing')}
        >
          Catalog &amp; Provider Routing ({games.length} Games)
        </button>
      </div>

      {/* Orders View */}
      {subView === 'orders' && (
        <div className="glass-panel" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
            <h3 style={{ fontSize: 16, fontWeight: 900, color: 'var(--text-main)' }}>Game Top-Up Orders</h3>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {(['all', 'DELIVERED', 'PROCESSING', 'FAILED', 'PENDING_PAYMENT'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: 8,
                    fontSize: 11.5,
                    fontWeight: 700,
                    border: '1px solid #CBD5E1',
                    background: statusFilter === st ? '#0F172A' : '#FFFFFF',
                    color: statusFilter === st ? '#FFFFFF' : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div style={{ padding: 28, textAlign: 'center', color: 'var(--text-dim)', fontSize: 13 }}>
              No top-up orders found for this filter.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid #E2E8F0', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '8px 10px' }}>Order</th>
                    <th style={{ padding: '8px 10px' }}>Game / Package</th>
                    <th style={{ padding: '8px 10px' }}>Player Details</th>
                    <th style={{ padding: '8px 10px' }}>Provider / Tx</th>
                    <th style={{ padding: '8px 10px' }}>Status</th>
                    <th style={{ padding: '8px 10px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((ord) => (
                    <tr key={ord.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '10px' }}>
                        <div style={{ fontWeight: 800, color: 'var(--text-main)' }}>{ord.id}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>${ord.amount.toFixed(2)} · {ord.payment_method}</div>
                      </td>
                      <td style={{ padding: '10px' }}>
                        <div style={{ fontWeight: 700 }}>{ord.game_id}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{ord.package_id}</div>
                      </td>
                      <td style={{ padding: '10px', fontFamily: 'monospace', fontSize: 11.5 }}>
                        {Object.entries(ord.player_details || {}).map(([k, v]) => `${k}: ${v}`).join(' | ')}
                      </td>
                      <td style={{ padding: '10px' }}>
                        <div style={{ fontWeight: 700, textTransform: 'capitalize' }}>{ord.provider || '—'}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{ord.provider_tx_id || '—'}</div>
                      </td>
                      <td style={{ padding: '10px' }}>
                        {statusBadge(ord.status)}
                        {ord.delivery_error && (
                          <div style={{ fontSize: 11, color: '#B91C1C', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <AlertCircle size={12} /> {ord.delivery_error}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '10px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {ord.status !== 'DELIVERED' && (
                            <>
                              <button
                                className="btn-secondary"
                                disabled={busyId === ord.id}
                                onClick={() => handleOrderAction(ord.id, 'retry')}
                                title="Retry via provider adapter"
                              >
                                <RotateCcw size={13} /> Retry
                              </button>
                              <button
                                className="btn-emerald"
                                disabled={busyId === ord.id}
                                onClick={() => handleOrderAction(ord.id, 'mark-delivered')}
                                title="Mark manually delivered"
                              >
                                <CheckCircle2 size={13} /> Mark Delivered
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Catalog & Provider Routing View */}
      {subView === 'routing' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {games.map((g) => (
            <div key={g.id} className="glass-panel" style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--text-main)' }}>
                  {g.icon} {g.name} <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-dim)' }}>({g.id})</span>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#047857', background: '#D1FAE5', padding: '2px 8px', borderRadius: 6 }}>
                  {g.delivery_method}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {g.packages.map((p) => {
                  const draft = editingPkg[p.id] || {
                    provider: p.provider || 'sandbox',
                    providerSku: p.provider_sku || '',
                    price: String(p.price),
                    active: p.active,
                  };
                  return (
                    <div
                      key={p.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1.5fr 1fr 1.2fr 0.7fr auto auto',
                        gap: 8,
                        alignItems: 'center',
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{p.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{p.id} · {p.item_quantity}</div>
                      </div>

                      <select
                        value={draft.provider}
                        onChange={(e) =>
                          setEditingPkg((prev) => ({
                            ...prev,
                            [p.id]: { ...draft, provider: e.target.value },
                          }))
                        }
                        style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid #CBD5E1', fontSize: 12.5, background: '#fff' }}
                      >
                        <option value="sandbox">sandbox</option>
                        <option value="moogold">moogold</option>
                        <option value="smileone">smileone</option>
                        <option value="reloadly">reloadly</option>
                      </select>

                      <input
                        type="text"
                        placeholder="Provider SKU / Product ID"
                        value={draft.providerSku}
                        onChange={(e) =>
                          setEditingPkg((prev) => ({
                            ...prev,
                            [p.id]: { ...draft, providerSku: e.target.value },
                          }))
                        }
                        style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid #CBD5E1', fontSize: 12, background: '#fff' }}
                      />

                      <input
                        type="number"
                        step="0.01"
                        value={draft.price}
                        onChange={(e) =>
                          setEditingPkg((prev) => ({
                            ...prev,
                            [p.id]: { ...draft, price: e.target.value },
                          }))
                        }
                        style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid #CBD5E1', fontSize: 12.5, background: '#fff' }}
                      />

                      <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 700 }}>
                        <input
                          type="checkbox"
                          checked={draft.active}
                          onChange={(e) =>
                            setEditingPkg((prev) => ({
                              ...prev,
                              [p.id]: { ...draft, active: e.target.checked },
                            }))
                          }
                        />
                        Active
                      </label>

                      <button
                        className="btn-emerald"
                        disabled={busyId === p.id}
                        onClick={() => handleSavePackage(g.id, p.id)}
                      >
                        <Save size={13} /> Save
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
