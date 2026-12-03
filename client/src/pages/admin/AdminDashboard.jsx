import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  DollarSign,
  Package,
  Layers,
  ShoppingBag,
  CreditCard,
  Clock,
  CheckCircle,
  FileSpreadsheet,
  Calendar,
  AlertTriangle,
  Shirt,
  Sparkles,
  RefreshCw,
  Phone,
  Instagram,
  ArrowRight,
  Lock,
  Unlock,
  KeyRound,
  AlertCircle
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import AdminLayout from '../../components/admin/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

export default function AdminDashboard() {
  const { token } = useAuth();
  const { teesBrand, giftsBrand } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();

  const isTeesRoute = location.pathname === '/admin/tees';
  const isGiftsRoute = location.pathname === '/admin/gifts';
  const isSelectorRoute = !isTeesRoute && !isGiftsRoute;

  const activeBrand = isGiftsRoute ? 'surprise_nanova' : 'nanova_tees';
  const storageKey = isGiftsRoute ? 'nanova_pin_gifts' : 'nanova_pin_tees';

  const [unlockedTees, setUnlockedTees] = useState(() => sessionStorage.getItem('nanova_pin_tees') === '1');
  const [unlockedGifts, setUnlockedGifts] = useState(() => sessionStorage.getItem('nanova_pin_gifts') === '1');

  const isCurrentUnlocked = isTeesRoute ? unlockedTees : isGiftsRoute ? unlockedGifts : false;

  const [pinInput, setPinInput] = useState('');
  const [verifyingPin, setVerifyingPin] = useState(false);
  const [pinError, setPinError] = useState('');

  const [timeframe, setTimeframe] = useState('all');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Reset PIN input when switching between dashboards
  useEffect(() => {
    setPinInput('');
    setPinError('');
    setUnlockedTees(sessionStorage.getItem('nanova_pin_tees') === '1');
    setUnlockedGifts(sessionStorage.getItem('nanova_pin_gifts') === '1');
  }, [location.pathname]);

  // Verify PIN with Backend
  const handleVerifyPin = async (e, targetBrand) => {
    e.preventDefault();
    if (!pinInput.trim()) {
      setPinError('Please enter the Manager PIN.');
      return;
    }

    setVerifyingPin(true);
    setPinError('');

    try {
      const res = await fetch('/api/auth/verify-pin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ brand: targetBrand, pin: pinInput.trim() })
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Incorrect Manager PIN.');
      }

      if (targetBrand === 'surprise_nanova') {
        sessionStorage.setItem('nanova_pin_gifts', '1');
        setUnlockedGifts(true);
      } else {
        sessionStorage.setItem('nanova_pin_tees', '1');
        setUnlockedTees(true);
      }
      setPinInput('');
    } catch (err) {
      setPinError(err.message);
    } finally {
      setVerifyingPin(false);
    }
  };

  const handleLockDashboard = () => {
    sessionStorage.removeItem(storageKey);
    if (isGiftsRoute) setUnlockedGifts(false);
    else setUnlockedTees(false);
    setData(null);
    setPinInput('');
    setPinError('');
  };

  // Load Single-Brand Dashboard Metrics ONLY when unlocked
  useEffect(() => {
    if (isSelectorRoute || !isCurrentUnlocked) {
      setData(null);
      return;
    }

    setLoading(true);
    fetch(`/api/reports/dashboard?brand=${activeBrand}&timeframe=${timeframe}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success) {
          setData(res);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, [activeBrand, timeframe, token, isCurrentUnlocked, isSelectorRoute]);

  const metrics = data?.metrics || {};
  const statusCounts = data?.statusCounts || {};
  const salesTrend = data?.salesTrend || [];

  const handleExportSales = async () => {
    try {
      setExporting(true);
      const brandId = isGiftsRoute ? 2 : 1;
      const res = await fetch(`/api/reports/export/sales?brand_id=${brandId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to generate export file.');
      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `nanova-sales-${activeBrand}-${Date.now()}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      alert('Export failed: ' + err.message);
    } finally {
      setExporting(false);
    }
  };

  // =========================================================================
  // VIEW 1: /admin Selector Screen (NO Combined Numbers, Two Separate Doors)
  // =========================================================================
  if (isSelectorRoute) {
    return (
      <AdminLayout>
        <div className="max-w-4xl mx-auto py-6 space-y-8">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-zinc-900 text-white border border-zinc-700">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>MANAGER PIN PROTECTED DASHBOARDS</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black font-syne text-zinc-950 dark:text-white tracking-tight">
              Select Store Dashboard
            </h1>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
              Each store manager has an isolated dashboard protected by their store PIN. Choose your business below to continue.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card 1: T-Shirt Dashboard */}
            <div className="bg-[#0c0c11] border border-zinc-800 rounded-3xl p-6 sm:p-8 text-white shadow-2xl flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-[10px] font-black bg-zinc-800 text-zinc-200 border border-zinc-700 flex items-center gap-1.5">
                    <Shirt className="w-3.5 h-3.5" />
                    <span>T-SHIRT STORE MANAGER</span>
                  </span>
                  {unlockedTees ? (
                    <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                      <Unlock className="w-3 h-3" /> Unlocked
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-zinc-400 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> PIN Required
                    </span>
                  )}
                </div>

                <h2 className="text-2xl font-black font-syne text-white">{teesBrand.name}</h2>
                <p className="text-xs text-zinc-400">"{teesBrand.tagline}"</p>
                <p className="text-xs text-zinc-300 leading-relaxed pt-1">
                  View T-Shirt revenue, COGS, operating expenses, profit &amp; loss, stock assets, and fulfillment metrics.
                </p>
              </div>

              <button
                onClick={() => navigate('/admin/tees')}
                className="w-full py-3.5 rounded-2xl bg-white hover:bg-zinc-200 text-black font-black text-xs flex items-center justify-center gap-2 transition active:scale-95 shadow-lg"
              >
                <span>Open T-Shirt Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Card 2: Gift Dashboard */}
            <div className="bg-gradient-to-br from-[#1c121e] via-[#120a14] to-[#0c0c11] border border-amber-800/80 rounded-3xl p-6 sm:p-8 text-white shadow-2xl flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-[10px] font-black bg-amber-950/80 text-amber-300 border border-amber-700/80 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>GIFT STORE MANAGER</span>
                  </span>
                  {unlockedGifts ? (
                    <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                      <Unlock className="w-3 h-3" /> Unlocked
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-amber-300/80 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> PIN Required
                    </span>
                  )}
                </div>

                <h2 className="text-2xl font-black font-syne text-amber-300">{giftsBrand.name}</h2>
                <p className="text-xs text-amber-200/70">"{giftsBrand.tagline}"</p>
                <p className="text-xs text-zinc-300 leading-relaxed pt-1">
                  View Gift store revenue, COGS, operating expenses, profit &amp; loss, hamper inventory, and order metrics.
                </p>
              </div>

              <button
                onClick={() => navigate('/admin/gifts')}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black text-xs flex items-center justify-center gap-2 transition active:scale-95 shadow-lg"
              >
                <span>Open Gift Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  // =========================================================================
  // VIEW 2: PIN LOCK GATE FOR THIS DASHBOARD
  // =========================================================================
  if (!isCurrentUnlocked) {
    return (
      <AdminLayout>
        <div className="max-w-md mx-auto py-12">
          <div
            className={`rounded-3xl p-8 shadow-2xl text-white border space-y-6 ${
              isGiftsRoute
                ? 'bg-gradient-to-b from-[#1a1120] to-[#0c0c11] border-amber-800/80'
                : 'bg-[#0c0c11] border-zinc-800'
            }`}
          >
            <div className="text-center space-y-2">
              <div
                className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center border ${
                  isGiftsRoute
                    ? 'bg-amber-950/60 border-amber-700 text-amber-300'
                    : 'bg-zinc-900 border-zinc-700 text-white'
                }`}
              >
                <Lock className="w-6 h-6" />
              </div>

              <span
                className={`text-[10px] font-black uppercase tracking-widest block ${
                  isGiftsRoute ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {isGiftsRoute ? 'GIFT STORE MANAGER ACCESS' : 'T-SHIRT STORE MANAGER ACCESS'}
              </span>

              <h1 className="text-2xl font-black font-syne text-white">
                {isGiftsRoute ? giftsBrand.name : teesBrand.name}
              </h1>

              <p className="text-xs text-zinc-400">
                Enter the manager PIN to unlock {isGiftsRoute ? 'Gift' : 'T-Shirt'} Dashboard metrics &amp; Profit/Loss.
              </p>
            </div>

            {pinError && (
              <div className="p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span>{pinError}</span>
              </div>
            )}

            <form onSubmit={(e) => handleVerifyPin(e, activeBrand)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Manager PIN / Password</span>
                </label>
                <input
                  type="password"
                  autoFocus
                  required
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter manager PIN"
                  className="w-full bg-zinc-950 border border-zinc-700 focus:border-white text-white px-4 py-3 text-sm rounded-xl font-mono tracking-wider focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={verifyingPin}
                className={`w-full py-3.5 rounded-xl font-black text-xs flex items-center justify-center gap-2 transition active:scale-95 shadow-lg disabled:opacity-50 ${
                  isGiftsRoute
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black'
                    : 'bg-white hover:bg-zinc-200 text-black'
                }`}
              >
                <Unlock className="w-4 h-4" />
                <span>{verifyingPin ? 'Verifying PIN...' : `Unlock ${isGiftsRoute ? 'Gift' : 'T-Shirt'} Dashboard`}</span>
              </button>
            </form>
          </div>
        </div>
      </AdminLayout>
    );
  }

  // =========================================================================
  // VIEW 3: DEDICATED UNLOCKED SINGLE-BRAND DASHBOARD
  // =========================================================================
  return (
    <AdminLayout>
      <div className="space-y-6 transition-colors">
        {/* BRAND SPECIFIC HERO BANNER */}
        {isTeesRoute && (
          <div className="relative rounded-3xl p-6 sm:p-8 overflow-hidden bg-[#0c0c11] border border-zinc-800 text-white shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-widest">
                  <Shirt className="w-4 h-4 text-white" />
                  <span>T-SHIRT MANAGER DASHBOARD</span>
                </div>
                <h1 className="text-3xl font-black font-syne text-white tracking-tight">
                  {teesBrand.name}
                </h1>
                <p className="text-xs text-zinc-300 font-medium">
                  "{teesBrand.tagline}" • Heavyweight Oversized &amp; Regular Streetwear Apparel
                </p>
                <div className="flex flex-wrap items-center gap-4 text-[11px] text-zinc-400 pt-2 font-mono">
                  <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-zinc-300" /> {teesBrand.phone}</span>
                  <a href={teesBrand.instagram_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-white transition"><Instagram className="w-3.5 h-3.5 text-zinc-300" /> {teesBrand.instagram_handle}</a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to="/admin/products"
                  className="px-4 py-2 bg-white text-black hover:bg-zinc-200 text-xs font-bold rounded-xl shadow-md transition"
                >
                  Manage Tees Stock
                </Link>
                <button
                  onClick={handleLockDashboard}
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-bold rounded-xl border border-zinc-700 flex items-center gap-1.5 transition"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Lock Dashboard</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {isGiftsRoute && (
          <div className="relative rounded-3xl p-6 sm:p-8 overflow-hidden bg-gradient-to-r from-[#1c121e] via-[#140b17] to-[#0c0c11] border border-amber-800/80 text-white shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-widest">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>GIFT MANAGER DASHBOARD</span>
                </div>
                <h1 className="text-3xl font-black font-syne text-amber-300 tracking-tight">
                  {giftsBrand.name}
                </h1>
                <p className="text-xs text-zinc-300 font-medium">
                  "{giftsBrand.tagline}" • Curated Gift Hampers &amp; Bespoke Customized Treasures
                </p>
                <div className="flex flex-wrap items-center gap-4 text-[11px] text-zinc-400 pt-2 font-mono">
                  <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-amber-300" /> {giftsBrand.phone}</span>
                  <a href={giftsBrand.instagram_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-amber-200 transition"><Instagram className="w-3.5 h-3.5 text-amber-300" /> {giftsBrand.instagram_handle}</a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to="/admin/products"
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black text-xs font-black rounded-xl shadow-md transition"
                >
                  Manage Gift Stock
                </Link>
                <button
                  onClick={handleLockDashboard}
                  className="px-4 py-2 bg-[#221626] hover:bg-[#2c1d31] text-amber-200 text-xs font-bold rounded-xl border border-amber-700/60 flex items-center gap-1.5 transition"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Lock Dashboard</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Controls Bar: Timeframe & Export Sales Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black font-syne text-zinc-950 dark:text-white tracking-tight">
              {isTeesRoute ? 'Nanova Tees Analytics & P&L' : 'Surprise Nanova Analytics & P&L'}
            </h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {isTeesRoute
                ? 'Isolated revenue, COGS, operating expenses, stock value & fulfillment for T-Shirts.'
                : 'Isolated revenue, COGS, operating expenses, stock value & fulfillment for Gifts.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Timeframe Filter */}
            <div className="flex items-center gap-1 bg-[#111116] border border-zinc-800 p-1 rounded-xl text-xs font-semibold shadow-md text-white">
              <Calendar className="w-3.5 h-3.5 text-zinc-400 ml-2" />
              {[
                { key: 'today', label: 'Today' },
                { key: 'week', label: '7 Days' },
                { key: 'month', label: '30 Days' },
                { key: 'all', label: 'All Time' }
              ].map((tf) => (
                <button
                  key={tf.key}
                  onClick={() => setTimeframe(tf.key)}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    timeframe === tf.key ? 'bg-white text-black font-bold shadow-sm' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>

            {/* Export Sales Excel */}
            <button
              onClick={handleExportSales}
              disabled={exporting}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111116] hover:bg-zinc-900 border border-zinc-800 text-xs font-bold text-emerald-400 transition shadow-md disabled:opacity-50 active:scale-95 cursor-pointer"
            >
              {exporting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Export Sales (Excel)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 11 KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#111116] border border-zinc-800 p-5 rounded-2xl space-y-2 shadow-xl text-white">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
              <span>Total Revenue</span>
              <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 font-bold">₹</span>
            </div>
            <p className="text-2xl font-black font-outfit text-white">
              ₹{Number(metrics.totalRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-zinc-500">Confirmed &amp; fulfilled orders</p>
          </div>

          <div className="bg-[#111116] border border-zinc-800 p-5 rounded-2xl space-y-2 shadow-xl text-white">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
              <span>Total Orders</span>
              <ShoppingBag className="w-4 h-4 text-cyan-400" />
            </div>
            <p className="text-2xl font-black font-outfit text-white">
              {metrics.totalOrders || 0}
            </p>
            <p className="text-[11px] text-zinc-500">Customer orders &amp; manual bills</p>
          </div>

          <div className="bg-[#111116] border border-zinc-800 p-5 rounded-2xl space-y-2 shadow-xl text-white">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
              <span>Cost of Goods Sold (COGS)</span>
              <DollarSign className="w-4 h-4 text-orange-400" />
            </div>
            <p className="text-2xl font-black font-outfit text-white">
              ₹{Number(metrics.costOfGoodsSold || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-zinc-500">Cost of sold units</p>
          </div>

          <div className="bg-[#111116] border border-zinc-800 p-5 rounded-2xl space-y-2 shadow-xl text-white">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
              <span>Gross Profit</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-black font-outfit text-emerald-400">
              ₹{Number(metrics.grossProfit || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-zinc-500">Sales Revenue - COGS</p>
          </div>

          <div className="bg-[#111116] border border-zinc-800 p-5 rounded-2xl space-y-2 shadow-xl text-white">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
              <span>Operating Expenses</span>
              <DollarSign className="w-4 h-4 text-red-400" />
            </div>
            <p className="text-2xl font-black font-outfit text-zinc-200">
              ₹{Number(metrics.operatingExpenses || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <Link to="/admin/expenses" className="text-[11px] text-zinc-400 hover:text-white underline block">
              View &amp; Record Expenses →
            </Link>
          </div>

          <div className="bg-[#111116] border border-emerald-900/40 p-5 rounded-2xl space-y-2 shadow-xl text-white">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
              <span>Net Profit</span>
              <CheckCircle className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-black font-outfit text-emerald-300">
              ₹{Number(metrics.netProfit || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-zinc-500">Gross Profit - Operating Expenses</p>
          </div>

          <div className="bg-[#111116] border border-zinc-800 p-5 rounded-2xl space-y-2 shadow-xl text-white">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
              <span>Purchase Investment</span>
              <CreditCard className="w-4 h-4 text-blue-400" />
            </div>
            <p className="text-2xl font-black font-outfit text-white">
              ₹{Number(metrics.totalPurchaseInvestment || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-zinc-500">Cumulative inventory cost</p>
          </div>

          <div className="bg-[#111116] border border-zinc-800 p-5 rounded-2xl space-y-2 shadow-xl text-white">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
              <span>Stock Asset Value</span>
              <Layers className="w-4 h-4 text-purple-400" />
            </div>
            <p className="text-2xl font-black font-outfit text-white">
              ₹{Number(metrics.currentInventoryAssetValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-zinc-500">{metrics.totalAvailableStock || 0} units in stock</p>
          </div>

          <div className="bg-[#111116] border border-zinc-800 p-5 rounded-2xl space-y-2 shadow-xl text-white">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
              <span>Total Available Stock</span>
              <Package className="w-4 h-4 text-zinc-300" />
            </div>
            <p className="text-2xl font-black font-outfit text-white">
              {metrics.totalAvailableStock || 0} <span className="text-xs text-zinc-500 font-normal">Units</span>
            </p>
            <p className="text-[11px] text-zinc-500">Ready for fulfillment</p>
          </div>

          <div className="bg-[#111116] border border-zinc-800 p-5 rounded-2xl space-y-2 shadow-xl text-white">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
              <span>Pending Orders</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-black font-outfit text-amber-300">
              {statusCounts['NEW'] || 0}
            </p>
            <p className="text-[11px] text-zinc-500">Awaiting processing &amp; dispatch</p>
          </div>

          <div className="bg-[#111116] border border-amber-900/50 p-5 rounded-2xl space-y-2 shadow-xl text-white">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
              <span>Pending Payments</span>
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-black font-outfit text-amber-300">
              {metrics.pendingPaymentsCount || 0} <span className="text-xs text-zinc-500 font-normal">(₹{Number(metrics.pendingPaymentsAmount || 0).toFixed(0)})</span>
            </p>
            <Link
              to="/admin/payment-verification"
              className="text-[11px] text-amber-400 hover:underline flex items-center gap-1 font-bold pt-1"
            >
              Verify UPI Queue →
            </Link>
          </div>
        </div>

        {/* Charts & Status Breakdown Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-[#111116] border border-zinc-800 p-6 rounded-3xl shadow-xl space-y-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white font-syne">Sales Revenue Performance</h3>
                <p className="text-xs text-zinc-400">Daily transaction trend</p>
              </div>
              <span className="text-xs text-zinc-400 font-mono">{loading ? 'Syncing...' : 'Live Sync'}</span>
            </div>

            <div className="h-72 w-full pt-4">
              {salesTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesTrend}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={isGiftsRoute ? '#f59e0b' : '#10b981'} stopOpacity={0.4} />
                        <stop offset="95%" stopColor={isGiftsRoute ? '#f59e0b' : '#10b981'} stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="order_date" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#181822', borderColor: '#27273a', borderRadius: '12px', fontSize: '12px', color: '#ffffff' }}
                      formatter={(val) => [`₹${Number(val).toFixed(2)}`, 'Revenue']}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke={isGiftsRoute ? '#f59e0b' : '#10b981'}
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#colorRev)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-zinc-500">
                  No sales trends recorded yet
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#111116] border border-zinc-800 p-6 rounded-3xl shadow-xl space-y-4 text-white">
            <h3 className="text-base font-bold text-white font-syne">Fulfillment Pipeline</h3>
            <div className="space-y-3">
              {[
                { label: 'New Orders', key: 'NEW', color: 'bg-blue-500' },
                { label: 'Confirmed', key: 'CONFIRMED', color: 'bg-emerald-500' },
                { label: 'Processing', key: 'PROCESSING', color: 'bg-purple-500' },
                { label: 'Ready to Ship', key: 'READY_TO_SHIP', color: 'bg-amber-500' },
                { label: 'Shipped', key: 'SHIPPED', color: 'bg-cyan-500' },
                { label: 'Delivered', key: 'DELIVERED', color: 'bg-emerald-400' },
                { label: 'Cancelled', key: 'CANCELLED', color: 'bg-red-500' }
              ].map((st) => (
                <div key={st.key} className="flex items-center justify-between text-xs py-1 border-b border-zinc-800/80 last:border-0">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${st.color}`}></span>
                    <span className="text-zinc-300 font-medium">{st.label}</span>
                  </div>
                  <span className="font-bold text-white font-mono">{statusCounts[st.key] || 0}</span>
                </div>
              ))}
            </div>

            <Link
              to="/admin/orders"
              className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold text-center block text-white transition shadow-sm"
            >
              Manage Orders &amp; Delivery →
            </Link>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
