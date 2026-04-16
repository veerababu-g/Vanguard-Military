/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Package, 
  Truck, 
  LayoutDashboard, 
  LogOut, 
  Activity, 
  Plus, 
  ArrowRightLeft, 
  UserPlus,
  AlertTriangle,
  Search,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import api from './lib/api';
import { Asset, User, DashboardStats, AssetType } from './types';

// --- Authentication Components ---

function Login({ onLogin }: { onLogin: (user: User, token: string) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/api/auth/login', { username, password });
      onLogin(res.data.user, res.data.token);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-deep)] relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_-20%,rgba(74,222,128,0.1),transparent_70%)] pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md p-8 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-2xl relative z-10"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-12 h-12 bg-[var(--accent-green)] rounded flex items-center justify-center mb-4 text-[var(--bg-deep)] font-bold text-xl">
            V
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] uppercase">Tactical Ops System</h1>
          <p className="text-[var(--text-secondary)] text-xs uppercase tracking-widest mt-1 italic">Authorized Personnel Only</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold">Credential ID</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-[var(--bg-sidebar)] border border-[var(--border)] focus:border-[var(--accent-green)] outline-none px-4 py-3 rounded text-[var(--text-primary)] transition-all text-sm font-mono"
              placeholder="USERNAME"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold">Access Key</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[var(--bg-sidebar)] border border-[var(--border)] focus:border-[var(--accent-green)] outline-none px-4 py-3 rounded text-[var(--text-primary)] transition-all text-sm font-mono"
              placeholder="PASSWORD"
              required
            />
          </div>

          {error && (
            <div className="bg-[var(--accent-red)]/10 border border-[var(--accent-red)]/50 text-[var(--accent-red)] text-xs p-3 rounded flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[var(--accent-green)] hover:brightness-110 disabled:opacity-50 text-[var(--bg-deep)] font-bold py-3 rounded transition-all uppercase tracking-widest text-xs"
          >
            {loading ? 'AUTHENTICATING...' : 'SECURE LOGIN'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

// --- Dashboard Component ---

function Dashboard({ user }: { user: User }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedBase, setSelectedBase] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/api/dashboard/stats');
        setStats(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-8 text-[var(--text-secondary)] animate-pulse">SYNCHRONIZING GLOBAL DATA...</div>;
  if (!stats) return <div className="p-8 text-[var(--accent-red)] font-mono">ERROR: LINK FAILURE</div>;

  return (
    <div className="p-6 md:p-8 space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Command Dashboard</h1>
          <p className="text-[var(--text-secondary)] text-sm">{user.base} Sector Command &bull; Operational Status: Green</p>
        </div>
        <div className="flex items-center gap-3 bg-[var(--bg-sidebar)] border border-[var(--border)] px-4 py-2 rounded-full shadow-sm">
          <span className="text-[10px] font-mono text-[var(--accent-amber)] bg-[var(--accent-amber)]/15 px-1.5 py-0.5 rounded uppercase">{user.role}</span>
          <span className="text-sm font-medium">{user.username}</span>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card group hover:border-[var(--accent-green)] transition-all">
          <div className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">Total Assets</div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-[var(--accent-green)]">{stats.total.toLocaleString()}</span>
          </div>
          <div className="text-[11px] text-[var(--accent-green)] mt-3">+2% vs last cycle</div>
        </div>

        {stats.byType.map((t) => (
          <div key={t.type} className="stat-card group hover:border-[var(--accent-green)] transition-all">
            <div className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">{t.type}s</div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono">{t.total.toLocaleString()}</span>
            </div>
            <div className="text-[11px] text-[var(--text-secondary)] mt-3">Operational Ready</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-0">
        <div className="lg:col-span-2 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl overflow-hidden flex flex-col shadow-lg">
          <div className="p-5 border-b border-[var(--border)] flex items-center justify-between">
            <h2 className="text-base font-semibold">Recent Movements & Assignments</h2>
            <span className="text-xs text-[var(--text-secondary)] font-mono uppercase tracking-widest">Live Feed</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[var(--border)] text-[11px] uppercase font-bold text-[var(--text-secondary)] tracking-wider">
                  <th className="px-5 py-3">Operation</th>
                  <th className="px-5 py-3">Details</th>
                  <th className="px-5 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-sm">
                {stats.recentLogs.length === 0 ? (
                  <tr><td colSpan={3} className="px-5 py-10 text-center text-[var(--text-secondary)] uppercase italic">No movement detected</td></tr>
                ) : stats.recentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--bg-sidebar)] transition-colors group">
                    <td className="px-5 py-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        log.action === 'PURCHASE' ? 'bg-blue-500/15 text-blue-400' : 
                        log.action === 'TRANSFER' ? 'bg-[var(--accent-amber)]/15 text-[var(--accent-amber)]' : 
                        'bg-purple-500/15 text-purple-400'
                      }`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-[var(--text-primary)] font-medium">{log.details}</td>
                    <td className="px-5 py-4 text-xs font-mono text-[var(--text-secondary)]">{new Date(log.timestamp).toLocaleTimeString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-6 shadow-lg">
            <h2 className="text-sm font-bold uppercase text-[var(--text-secondary)] mb-6 flex items-center gap-2">
               <Activity className="w-4 h-4 text-[var(--accent-green)]" /> SECTOR DISTRIBUTION
            </h2>
            <div className="space-y-6">
              {stats.byBase.map((b) => (
                <button 
                  key={b.base} 
                  onClick={() => setSelectedBase(b.base)}
                  className="w-full text-left space-y-2 group"
                >
                  <div className="flex justify-between text-xs transition-colors group-hover:text-[var(--accent-green)]">
                    <span className="font-bold uppercase tracking-tight">{b.base}</span>
                    <span className="font-mono">{((b.total / stats.total) * 100).toFixed(0)}%</span>
                  </div>
                  <div className="h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(b.total / stats.total) * 100}%` }}
                      className="h-full bg-[var(--accent-green)]"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5 shadow-lg">
             <h3 className="text-xs font-bold uppercase text-[var(--text-secondary)] mb-4">Security Protocol</h3>
             <div className="p-3 bg-[var(--bg-sidebar)] border border-[var(--border)] rounded font-mono text-[10px] leading-relaxed">
                STATUS: ENCRYPTED<br />
                LOGS: ACTIVE<br />
                TRACE: 192.168.1.{Math.floor(Math.random() * 255)}
             </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedBase && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-deep)]/90 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--bg-card)] border border-[var(--border)] p-8 rounded-xl w-full max-w-lg shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                   <h2 className="text-xl font-bold">Sector Breakdown: {selectedBase}</h2>
                   <p className="text-[var(--text-secondary)] text-xs uppercase tracking-widest mt-1">Asset Movement Net Summary</p>
                </div>
                <button onClick={() => setSelectedBase(null)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="p-5 bg-[var(--bg-sidebar)] border border-[var(--border)] rounded-lg space-y-4">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)] uppercase text-[11px] font-bold">Net Inbound</span>
                    <span className="text-[var(--accent-green)] font-bold">+1,240 Units</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)] uppercase text-[11px] font-bold">Net Outbound</span>
                    <span className="text-[var(--accent-red)] font-bold">-482 Units</span>
                  </div>
                  <div className="h-px bg-[var(--border)]" />
                  <div className="flex justify-between">
                    <span className="text-[var(--text-primary)] uppercase font-bold text-xs tracking-wider">Projected Stability</span>
                    <span className="text-[var(--accent-green)] font-bold uppercase text-xs">STABLE</span>
                  </div>
                </div>
                <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed italic">Sector logistics are operating at peak efficiency. Recent transfers show high activity in heavy vehicle redistribution toward frontline sectors.</p>
              </div>

              <button 
                onClick={() => setSelectedBase(null)}
                className="w-full bg-[var(--accent-green)] text-[var(--bg-deep)] font-bold py-3.5 rounded-lg uppercase tracking-widest text-xs mt-8 hover:brightness-110 shadow-lg"
              >
                Acknowledge & Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Catalog Component ---

function Catalog({ user }: { user: User }) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [filter, setFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [newAsset, setNewAsset] = useState({ name: '', type: 'VEHICLE' as AssetType, quantity: 1, base: user.base });

  const fetchAssets = async () => {
    try {
      const res = await api.get('/api/assets');
      setAssets(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const filteredAssets = assets.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(filter.toLowerCase()) || a.base.toLowerCase().includes(filter.toLowerCase());
    const matchesType = typeFilter === 'ALL' || a.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/api/assets/purchase', newAsset);
      setIsPurchasing(false);
      setNewAsset({ name: '', type: 'VEHICLE', quantity: 1, base: user.base });
      fetchAssets();
    } catch (err) {
      alert('Inventory update failure');
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Global Inventory</h1>
          <p className="text-[var(--text-secondary)] text-sm">{user.base} Sector Command &bull; Material Registry</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)] group-focus-within:text-[var(--accent-green)] transition-colors" />
            <input 
              type="text"
              placeholder="SEARCH NOMENCLATURE..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-[var(--bg-card)] border border-[var(--border)] focus:border-[var(--accent-green)] outline-none pl-10 pr-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest w-64 transition-all"
            />
          </div>
          <select 
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-[var(--bg-card)] border border-[var(--border)] focus:border-[var(--accent-green)] outline-none px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest appearance-none cursor-pointer text-[var(--text-primary)]"
          >
            <option value="ALL">ALL TYPES</option>
            <option value="VEHICLE">VEHICLES</option>
            <option value="WEAPON">WEAPONS</option>
            <option value="AMMO">AMMUNITION</option>
          </select>
          {(user.role === 'ADMIN' || user.role === 'LOGISTICS') && (
            <button 
              onClick={() => setIsPurchasing(true)}
              className="bg-[var(--accent-green)] hover:brightness-110 text-[var(--bg-deep)] font-bold px-6 py-2 rounded-lg flex items-center gap-2 uppercase tracking-widest text-xs transition-all shadow-lg shadow-[var(--accent-green)]/10"
            >
              <Plus className="w-4 h-4" /> Procure Assets
            </button>
          )}
        </div>
      </header>

      <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[var(--bg-sidebar)] border-b border-[var(--border)]">
                <th className="px-6 py-4 text-[11px] uppercase font-bold text-[var(--text-secondary)] tracking-widest">Asset Nomenclature</th>
                <th className="px-6 py-4 text-[11px] uppercase font-bold text-[var(--text-secondary)] tracking-widest">Classification</th>
                <th className="px-6 py-4 text-[11px] uppercase font-bold text-[var(--text-secondary)] tracking-widest text-center">In-Stock</th>
                <th className="px-6 py-4 text-[11px] uppercase font-bold text-[var(--text-secondary)] tracking-widest">Stationed At</th>
                <th className="px-6 py-4 text-[11px] uppercase font-bold text-[var(--text-secondary)] tracking-widest">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-[var(--text-secondary)] animate-pulse uppercase text-xs font-bold">Querying Central Registry...</td></tr>
              ) : filteredAssets.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-[var(--text-secondary)] font-bold uppercase text-xs">No matching operational assets found</td></tr>
              ) : filteredAssets.map((asset) => (
                <tr key={asset.id} className="hover:bg-[var(--bg-sidebar)] transition-colors group">
                  <td className="px-6 py-4 font-bold tracking-tight text-[var(--text-primary)]">{asset.name}</td>
                  <td className="px-6 py-4 text-xs font-mono text-[var(--text-secondary)] uppercase">{asset.type}</td>
                  <td className="px-6 py-4 text-center font-mono font-bold text-[var(--text-primary)]">{asset.quantity}</td>
                  <td className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">{asset.base}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[var(--accent-green)] bg-[var(--accent-green)]/10 px-2.5 py-0.5 rounded-full border border-[var(--accent-green)]/20 uppercase">
                      <div className="w-1 h-1 bg-[var(--accent-green)] rounded-full animate-pulse" /> Operational
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isPurchasing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-deep)]/90 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--bg-card)] border border-[var(--border)] p-8 rounded-xl w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold uppercase tracking-tight">New Asset Procurement</h2>
                <button onClick={() => setIsPurchasing(false)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handlePurchase} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-bold">Nomenclature</label>
                  <input 
                    type="text" 
                    value={newAsset.name}
                    onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
                    className="w-full bg-[var(--bg-sidebar)] border border-[var(--border)] focus:border-[var(--accent-green)] outline-none px-4 py-2.5 rounded-lg text-[var(--text-primary)] text-sm"
                    placeholder="e.g. M1A2 ABRAMS"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-bold">Category</label>
                    <select 
                      value={newAsset.type}
                      onChange={(e) => setNewAsset({ ...newAsset, type: e.target.value as AssetType })}
                      className="w-full bg-[var(--bg-sidebar)] border border-[var(--border)] focus:border-[var(--accent-green)] outline-none px-4 py-2.5 rounded-lg text-[var(--text-primary)] text-sm uppercase font-bold"
                    >
                      <option value="VEHICLE">Vehicle</option>
                      <option value="WEAPON">Weapon</option>
                      <option value="AMMO">Ammunition</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-bold">Units</label>
                    <input 
                      type="number" 
                      value={newAsset.quantity}
                      onChange={(e) => setNewAsset({ ...newAsset, quantity: parseInt(e.target.value) })}
                      className="w-full bg-[var(--bg-sidebar)] border border-[var(--border)] focus:border-[var(--accent-green)] outline-none px-4 py-2.5 rounded-lg text-[var(--text-primary)] text-sm font-mono"
                      min="1"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-bold">Target Command/Base</label>
                  <input 
                    type="text" 
                    value={newAsset.base}
                    onChange={(e) => setNewAsset({ ...newAsset, base: e.target.value })}
                    className="w-full bg-[var(--bg-sidebar)] border border-[var(--border)] focus:border-[var(--accent-green)] outline-none px-4 py-2.5 rounded-lg text-[var(--text-primary)] text-sm"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-[var(--accent-green)] text-[var(--bg-deep)] font-bold py-3.5 rounded-lg uppercase tracking-widest text-xs flex items-center justify-center gap-2 mt-4 hover:brightness-110 shadow-lg"
                >
                  <Package className="w-4 h-4" /> AUTHORIZE SHIPMENT
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Transfer Component ---

function Transfers({ user }: { user: User }) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [transfer, setTransfer] = useState({ assetId: '', fromBase: user.base, toBase: '', quantity: 1 });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchAssets = async () => {
      const res = await api.get('/api/assets');
      setAssets(res.data);
    };
    fetchAssets();
  }, []);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      await api.post('/api/transfers', {
        ...transfer,
        assetId: parseInt(transfer.assetId),
        quantity: parseInt(transfer.quantity.toString())
      });
      setMessage({ type: 'success', text: 'Transfer successfully authorized and logged.' });
      setTransfer({ ...transfer, assetId: '', toBase: '', quantity: 1 });
      const res = await api.get('/api/assets');
      setAssets(res.data);
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Transfer authorization failed.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Asset Transfers</h1>
        <p className="text-[var(--text-secondary)] text-sm">{user.base} Sector Command &bull; Tactical Redistribution</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[var(--bg-card)] border border-[var(--border)] p-8 rounded-xl shadow-lg">
          <h2 className="text-sm font-bold uppercase text-[var(--accent-green)] mb-8 flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 shrink-0" /> Initiate Redistribution Protocol
          </h2>

          <form onSubmit={handleTransfer} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-bold">Select Asset</label>
              <select 
                value={transfer.assetId}
                onChange={(e) => {
                   const asset = assets.find(a => a.id.toString() === e.target.value);
                   setTransfer({ ...transfer, assetId: e.target.value, fromBase: asset?.base || '' });
                }}
                className="w-full bg-[var(--bg-sidebar)] border border-[var(--border)] focus:border-[var(--accent-green)] outline-none px-4 py-2.5 rounded-lg text-[var(--text-primary)] text-sm"
                required
              >
                <option value="">-- SELECT ASSET FROM INVENTORY --</option>
                {assets.map(a => (
                  <option key={a.id} value={a.id.toString()}>
                    {a.name} ({a.base} - {a.quantity} available)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 opacity-60">
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-bold">Origin Sector</label>
                <input 
                  type="text" 
                  value={transfer.fromBase}
                  readOnly
                  className="w-full bg-[var(--bg-sidebar)] border border-[var(--border)] px-4 py-2.5 rounded-lg text-[var(--text-secondary)] text-sm font-bold uppercase cursor-not-allowed"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-bold">Destination Sector</label>
                <input 
                  type="text" 
                  value={transfer.toBase}
                  onChange={(e) => setTransfer({ ...transfer, toBase: e.target.value })}
                  className="w-full bg-[var(--bg-sidebar)] border border-[var(--border)] focus:border-[var(--accent-green)] outline-none px-4 py-2.5 rounded-lg text-[var(--text-primary)] text-sm"
                  placeholder="e.g. BRAVO BASE"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-bold">Unit Quantity</label>
              <input 
                type="number" 
                value={transfer.quantity}
                onChange={(e) => setTransfer({ ...transfer, quantity: parseInt(e.target.value) })}
                className="w-full bg-[var(--bg-sidebar)] border border-[var(--border)] focus:border-[var(--accent-green)] outline-none px-4 py-2.5 rounded-lg text-[var(--text-primary)] text-sm font-mono"
                min="1"
                required
              />
            </div>

            {message.text && (
              <div className={`p-4 rounded-lg text-xs flex items-center gap-3 font-mono shadow-sm ${
                message.type === 'success' ? 'bg-green-500/15 text-green-400 border border-green-500/30' : 'bg-red-500/15 text-red-400 border border-red-500/30'
              }`}>
                {message.type === 'success' ? <Activity className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4 font-bold" />}
                {message.text}
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[var(--accent-green)] text-[var(--bg-deep)] font-bold py-4 rounded-lg uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all hover:brightness-110 shadow-lg shadow-[var(--accent-green)]/10"
            >
              {loading ? 'PROCESSING...' : <><Truck className="w-4 h-4" /> INITIATE MOVEMENT</>}
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="bg-[var(--bg-card)] border border-[var(--border)] p-6 rounded-xl shadow-lg">
             <h3 className="text-[11px] font-bold uppercase text-[var(--text-secondary)] mb-4 tracking-widest">Supply Chain Protocol</h3>
             <ul className="space-y-4 text-xs text-[var(--text-secondary)]">
               <li className="flex gap-3"><ArrowRightLeft className="w-4 h-4 text-[var(--accent-green)] shrink-0" /> Only authorized bases can receive restricted weaponry.</li>
               <li className="flex gap-3"><ArrowRightLeft className="w-4 h-4 text-[var(--accent-green)] shrink-0" /> Movements are tracked in real-time across the encrypted link.</li>
               <li className="flex gap-3"><ArrowRightLeft className="w-4 h-4 text-[var(--accent-green)] shrink-0" /> Ensure unit verification upon arrival at destination.</li>
             </ul>
          </div>
          
          <div className="bg-[var(--bg-sidebar)] border border-dashed border-[var(--border)] p-10 rounded-xl flex flex-col items-center justify-center text-center space-y-4 shadow-inner">
             <Truck className="w-12 h-12 text-[var(--border)]" />
             <p className="text-[10px] uppercase font-bold text-[var(--text-secondary)] tracking-[0.2em] max-w-[200px] leading-loose">Waiting for active movement authorization...</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Main Sidebar Layout ---

function SidebarLayout({ user, onLogout, activeTab, onTabClick }: { 
  user: User, 
  onLogout: () => void, 
  activeTab: string, 
  onTabClick: (t: string) => void 
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'catalog', label: 'Global Inventory', icon: Package },
    { id: 'transfers', label: 'Asset Transfers', icon: Truck },
    { id: 'assignments', label: 'Personnel Access', icon: UserPlus },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-deep)] text-[var(--text-primary)] font-sans flex flex-col md:flex-row h-screen">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-[var(--border)] bg-[var(--bg-sidebar)]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[var(--accent-green)] rounded flex items-center justify-center font-bold text-[var(--bg-deep)]">M</div>
          <span className="font-bold tracking-wide uppercase text-sm">Tactical Ops</span>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-[var(--text-secondary)]">
          {isSidebarOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        fixed md:relative z-40 w-[240px] h-full bg-[var(--bg-sidebar)] border-r border-[var(--border)] flex flex-col transition-transform duration-300
      `}>
        <div className="flex items-center gap-3 p-6 mb-4">
          <div className="w-8 h-8 bg-[var(--accent-green)] rounded flex items-center justify-center font-bold text-[var(--bg-deep)]">M</div>
          <div className="brand-title font-bold text-sm tracking-widest uppercase">Tactical Ops</div>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onTabClick(item.id);
                setIsSidebarOpen(false);
              }}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium
                ${activeTab === item.id ? 'bg-[var(--accent-green)]/10 text-[var(--accent-green)]' : 'hover:bg-[var(--bg-card)] text-[var(--text-secondary)]'}
              `}
            >
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 space-y-4">
          <button 
            onClick={() => onTabClick('transfers')}
            className="w-full bg-[var(--accent-green)] text-[var(--bg-deep)] py-2.5 rounded-lg text-sm font-bold shadow-lg shadow-[var(--accent-green)]/10 hover:brightness-110 active:scale-95 transition-all"
          >
            Initiate Transfer
          </button>
          
          <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
               <div className="w-7 h-7 rounded-full bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-center text-[10px] font-bold">
                 {user.username[0].toUpperCase()}
               </div>
               <span className="text-xs font-medium truncate text-[var(--text-secondary)]">{user.username}</span>
            </div>
            <button onClick={onLogout} className="text-[var(--text-secondary)] hover:text-[var(--accent-red)] transition-colors p-1">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto min-h-0 bg-[var(--bg-deep)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="h-full"
          >
            {activeTab === 'dashboard' && <Dashboard user={user} />}
            {activeTab === 'catalog' && <Catalog user={user} />}
            {activeTab === 'transfers' && <Transfers user={user} />}
            {activeTab === 'assignments' && (
              <div className="p-10 flex flex-col items-center justify-center h-full text-center space-y-6">
                 <UserPlus className="w-16 h-16 text-[var(--border)]" />
                 <div className="max-w-md space-y-3">
                   <h2 className="text-2xl font-bold italic uppercase tracking-tighter">Personnel Access Restricted</h2>
                   <p className="text-[var(--text-secondary)] text-sm leading-relaxed">System logs indicate your security clearance level is pending verification for this sector. Please contact command HQ for access protocols.</p>
                 </div>
                 <div className="w-full max-w-xs h-1 px-1 bg-[var(--border)] rounded-full overflow-hidden">
                   <motion.div 
                     animate={{ x: [-200, 400] }}
                     transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                     className="w-20 h-full bg-[var(--accent-amber)]"
                   />
                 </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

// --- Root Application ---

export default function App() {
  const [user, setUser] = useState<User | null>({
    id: 1,
    username: 'admin',
    role: 'ADMIN' as any,
    base: 'HQ'
  });
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleLogout = () => {
    // Session termination disabled as login access is removed
    console.log('Logout attempted');
  };

  return (
    <SidebarLayout 
      user={user!} 
      onLogout={handleLogout} 
      activeTab={activeTab}
      onTabClick={setActiveTab}
    />
  );
}
