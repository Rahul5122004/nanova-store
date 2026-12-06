import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Shirt,
  Sparkles,
  Package,
  ShoppingCart,
  CheckSquare,
  Receipt,
  TrendingUp,
  Bell,
  Settings,
  UserCheck,
  LogOut,
  Menu,
  X,
  Trash2,
  Volume2,
  ExternalLink,
  Instagram,
  Sun,
  Moon,
  Lock,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useTheme } from '../../context/ThemeContext';
import Logo from '../common/Logo';

export default function AdminLayout({ children, activeBrand, onSelectBrand }) {
  const { admin, token, logout } = useAuth();
  const { unreadCount, liveNotifications, markAllRead, playAlertChime } = useSocket();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetch('/api/settings/storage-status', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.isRender && !data.isPersistent) {
          setStorageWarning(true);
        } else {
          setStorageWarning(false);
        }
      })
      .catch(() => {});
  }, [token]);

  // Clean, Focused Menu (Exact items requested by owner)
  const navItems = [
    {
      id: 'tees-dashboard',
      label: 'T-Shirt Dashboard',
      path: '/admin/tees',
      icon: Shirt,
      badge: 'PIN',
      description: 'Nanova Tees Revenue & P&L'
    },
    {
      id: 'gifts-dashboard',
      label: 'Gift Dashboard',
      path: '/admin/gifts',
      icon: Sparkles,
      badge: 'PIN',
      description: 'Surprise Nanova Revenue & P&L'
    },
    {
      id: 'products',
      label: 'Products & Stock',
      path: '/admin/products',
      icon: Package,
      description: 'Add products & adjust units'
    },
    {
      id: 'orders',
      label: 'Orders & Delivery',
      path: '/admin/orders',
      icon: ShoppingCart,
      description: 'Orders, manual bills & invoices'
    },
    {
      id: 'settings',
      label: 'Store & QR Settings',
      path: '/admin/settings',
      icon: Settings,
      description: 'Website words, contacts & UPI QR'
    },
    {
      id: 'expenses',
      label: 'Expense & Overhead',
      path: '/admin/expenses',
      icon: TrendingUp,
      description: 'Record business expenses'
    },
    {
      id: 'payment-verification',
      label: 'Payment Approval',
      path: '/admin/payment-verification',
      icon: CheckSquare,
      description: 'Verify customer UPI payments'
    },
    {
      id: 'gallery',
      label: 'Moments Gallery',
      path: '/admin/gallery',
      icon: Instagram,
      description: 'Customer moments & Instagram'
    },
    {
      id: 'profile',
      label: 'Admin Profile',
      path: '/admin/profile',
      icon: UserCheck,
      description: 'Account, password & PINs'
    },
    {
      id: 'clear-data',
      label: 'Clear Data',
      path: '/admin/adjust',
      icon: Trash2,
      badge: 'PIN',
      description: 'Store-wise clear with PIN'
    }
  ];

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-canvas-pattern text-zinc-900 dark:text-zinc-100 flex flex-col md:flex-row transition-colors relative">
      {/* SIDEBAR (Desktop) */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 bg-[#0c0c11] border-r border-zinc-800 text-white flex-shrink-0 z-30 transition-colors shadow-2xl">
        {/* Sidebar Brand Header (Flush h-16 alignment with top bar) */}
        <div className="h-16 px-4 border-b border-zinc-800 flex items-center justify-between gap-2 overflow-hidden flex-shrink-0">
          <Logo variant="unified" size="small" showTagline={false} tone="dark" compact />
          <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wider bg-emerald-950 text-emerald-300 border border-emerald-800 whitespace-nowrap flex-shrink-0">
            ADMIN
          </span>
        </div>

        {/* Store Filter Switcher (Only on shared list pages like Products / Orders / Expenses) */}
        {onSelectBrand && (
          <div className="p-3 border-b border-zinc-800 bg-[#121218]">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5 px-1">
              Filter by Store
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-zinc-950 rounded-xl border border-zinc-800 text-[11px] font-bold text-center shadow-inner">
              <button
                onClick={() => onSelectBrand('all')}
                className={`py-1.5 rounded-lg transition ${
                  activeBrand === 'all' ? 'bg-white text-black shadow-sm font-extrabold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                All
              </button>
              <button
                onClick={() => onSelectBrand('nanova_tees')}
                className={`py-1.5 rounded-lg transition ${
                  activeBrand === 'nanova_tees' ? 'bg-white text-black shadow-sm font-extrabold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Tees
              </button>
              <button
                onClick={() => onSelectBrand('surprise_nanova')}
                className={`py-1.5 rounded-lg transition ${
                  activeBrand === 'surprise_nanova'
                    ? 'bg-amber-500 text-black shadow-sm font-extrabold'
                    : 'text-amber-400/90 hover:text-amber-300'
                }`}
              >
                Gifts
              </button>
            </div>
          </div>
        )}

        {/* Clean Single-Level Navigation List */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1.5 scrollbar-thin scrollbar-thumb-zinc-800">
          <div className="px-3 py-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
              Store Management
            </span>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            const isGiftItem = item.id === 'gifts-dashboard';
            const isDangerItem = item.id === 'clear-data';

            return (
              <Link
                key={item.id}
                to={item.path}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition ${
                  isActive
                    ? isGiftItem
                      ? 'bg-gradient-to-r from-amber-950/80 to-zinc-900 text-amber-200 font-black shadow-lg border border-amber-700/60'
                      : isDangerItem
                      ? 'bg-gradient-to-r from-red-950/80 to-zinc-900 text-red-200 font-black shadow-lg border border-red-800/60'
                      : 'bg-gradient-to-r from-zinc-800 to-zinc-900 text-white font-black shadow-lg border border-zinc-700'
                    : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      isActive
                        ? isGiftItem
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                          : isDangerItem
                          ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : 'bg-zinc-900 text-zinc-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block truncate font-bold text-xs">{item.label}</span>
                    <span className="block truncate text-[10px] text-zinc-500 font-normal">
                      {item.description}
                    </span>
                  </div>
                </div>

                {item.badge && (
                  <span
                    className={`text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-0.5 flex-shrink-0 ${
                      isGiftItem
                        ? 'bg-amber-950 text-amber-300 border border-amber-800'
                        : isDangerItem
                        ? 'bg-red-950 text-red-300 border border-red-800'
                        : 'bg-zinc-800 text-zinc-300 border border-zinc-700'
                    }`}
                  >
                    <Lock className="w-2.5 h-2.5" />
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          {/* Logout Button */}
          <div className="pt-3 mt-2 border-t border-zinc-800/80">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-red-400 hover:bg-red-950/40 hover:text-red-300 transition"
            >
              <div className="w-7 h-7 rounded-xl bg-red-950/50 border border-red-900/50 flex items-center justify-center">
                <LogOut className="w-4 h-4 flex-shrink-0" />
              </div>
              <span>Logout</span>
            </button>
          </div>
        </nav>

        {/* Sidebar Footer User Info */}
        <div className="p-4 border-t border-zinc-800 bg-[#08080c] flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{admin?.full_name || 'Business Owner'}</p>
            <p className="text-[10px] text-zinc-400 truncate">{admin?.email || 'admin@nanova.com'}</p>
          </div>
          <Link
            to="/"
            target="_blank"
            className="p-1.5 text-zinc-300 hover:text-white bg-zinc-800 rounded-lg border border-zinc-700 shadow-sm"
            title="View Live Storefront"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>

      {/* MAIN ADMIN CONTENT WRAPPER */}
      <div className="flex-1 flex flex-col min-w-0 bg-transparent">
        {/* Top Header */}
        <header className="h-16 bg-[#0c0c10] border-b border-zinc-800 px-4 sm:px-6 flex items-center justify-between gap-3 z-20 text-white shadow-sm flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="md:hidden p-2 rounded-xl text-zinc-300 hover:text-white bg-zinc-800 border border-zinc-700 flex-shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-sm font-bold text-white hidden sm:block tracking-wide truncate">
              Nanova Enterprise Admin
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Manual Bill Shortcut in Header */}
            <Link
              to="/admin/orders?tab=manual-bill"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-sm"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>+ Manual Bill</span>
            </Link>

            {/* Chime Sound Test */}
            <button
              onClick={playAlertChime}
              className="p-2 rounded-xl text-zinc-300 hover:text-white bg-zinc-800 border border-zinc-700 transition shadow-sm"
              title="Test Order Chime Sound"
            >
              <Volume2 className="w-4 h-4" />
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-zinc-300 hover:text-white bg-zinc-800 border border-zinc-700 transition shadow-sm"
              title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notification Bell Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="relative p-2 rounded-xl text-zinc-200 hover:text-white bg-zinc-800 border border-zinc-700 transition shadow-sm"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 text-white text-[10px] font-extrabold rounded-full flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-16 sm:top-auto sm:mt-2 sm:w-96 bg-[#121218] border border-zinc-800 rounded-2xl shadow-2xl p-4 z-50 animate-scaleUp text-white">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5 text-amber-400" /> Recent Alerts
                    </span>
                    <button
                      onClick={markAllRead}
                      className="text-[11px] font-semibold text-zinc-400 hover:text-white"
                    >
                      Mark all read
                    </button>
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-zinc-800/60 my-2">
                    {liveNotifications.length === 0 ? (
                      <p className="text-center py-6 text-xs text-zinc-400">No new notifications</p>
                    ) : (
                      liveNotifications.slice(0, 8).map((notif, i) => (
                        <div key={i} className="py-2.5 space-y-1">
                          <p className="text-xs font-bold text-white">{notif.title}</p>
                          <p className="text-[11px] text-zinc-300 line-clamp-2">{notif.message}</p>
                          <span className="text-[9px] text-zinc-400">{new Date(notif.created_at).toLocaleTimeString()}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Link to Store */}
            <Link
              to="/"
              target="_blank"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-semibold text-zinc-200 hover:text-white transition shadow-sm"
            >
              <span>View Store</span>
              <ExternalLink className="w-3 h-3 text-zinc-400" />
            </Link>
          </div>
        </header>

        {/* MOBILE SIDEBAR DRAWER */}
        {mobileSidebarOpen && (
          <div
            className="fixed inset-0 z-50 md:hidden bg-black/60 backdrop-blur-sm flex"
            onClick={() => setMobileSidebarOpen(false)}
          >
            <div
              className="w-72 max-w-[85vw] bg-[#0c0c10] h-full p-4 flex flex-col justify-between border-r border-zinc-800 shadow-2xl text-white overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800 gap-2">
                <Logo variant="unified" size="small" showTagline={false} tone="dark" compact />
                <button onClick={() => setMobileSidebarOpen(false)} className="p-1 text-zinc-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {onSelectBrand && (
                <div className="py-3 border-b border-zinc-800">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5 px-1">
                    Filter by Store
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-zinc-950 rounded-xl border border-zinc-800 text-[11px] font-bold text-center">
                    <button
                      onClick={() => { onSelectBrand('all'); setMobileSidebarOpen(false); }}
                      className={`py-1.5 rounded-lg transition ${activeBrand === 'all' ? 'bg-white text-black font-bold' : 'text-zinc-400'}`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => { onSelectBrand('nanova_tees'); setMobileSidebarOpen(false); }}
                      className={`py-1.5 rounded-lg transition ${activeBrand === 'nanova_tees' ? 'bg-white text-black font-bold' : 'text-zinc-400'}`}
                    >
                      Tees
                    </button>
                    <button
                      onClick={() => { onSelectBrand('surprise_nanova'); setMobileSidebarOpen(false); }}
                      className={`py-1.5 rounded-lg transition ${activeBrand === 'surprise_nanova' ? 'bg-amber-500 text-black font-bold' : 'text-amber-400/90'}`}
                    >
                      Gifts
                    </button>
                  </div>
                </div>
              )}

              {/* Mobile Nav */}
              <nav className="flex-1 py-3 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.id}
                      to={item.path}
                      onClick={() => setMobileSidebarOpen(false)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold ${
                        isActive ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-300 hover:text-white hover:bg-zinc-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700 flex items-center gap-0.5">
                          <Lock className="w-2.5 h-2.5" />
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-950/40 mt-4"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </nav>
            </div>
          </div>
        )}

        {/* Content Body */}
        <main className="flex-1 p-3 sm:p-6 lg:p-8 overflow-y-auto overflow-x-hidden bg-transparent relative space-y-5">
          {storageWarning && (
            <div className="p-4 rounded-2xl bg-red-950 border-2 border-red-600 text-red-100 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xl">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-black text-white text-xs sm:text-sm">
                    Warning: Temporary Disk Storage Active on Render
                  </p>
                  <p className="text-[11px] text-red-200 mt-0.5 leading-relaxed">
                    Uploaded products &amp; images will reset when Render restarts or redeploys until you add a persistent <strong>DATABASE_URL</strong> (Render PostgreSQL / Neon) or external MySQL in Render Environment Variables.
                  </p>
                </div>
              </div>
              <Link
                to="/admin/adjust"
                className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs whitespace-nowrap self-start sm:self-center shadow-sm"
              >
                Download Backup
              </Link>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
