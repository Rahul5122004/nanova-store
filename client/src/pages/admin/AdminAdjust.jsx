import React, { useState } from 'react';
import {
  AlertTriangle,
  Trash2,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
  Shirt,
  Sparkles,
  Lock,
  KeyRound,
  X,
  Check,
  AlertOctagon,
  Download,
  Upload,
  Database
} from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useAuth } from '../../context/AuthContext';

export default function AdminAdjust() {
  const { token } = useAuth();

  const [confirmModal, setConfirmModal] = useState({
    open: false,
    brand: 'nanova_tees',
    target: 'products',
    storeTitle: '',
    actionTitle: '',
    description: ''
  });
  const [pinInput, setPinInput] = useState('');
  const [modalError, setModalError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [backupBusy, setBackupBusy] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);

  const handleExportBackup = async () => {
    setBackupBusy(true);
    try {
      const res = await fetch('/api/settings/export-backup', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to download backup.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nanova-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusBanner({ type: 'success', text: 'Full store backup (.json) downloaded with all products & images!' });
    } catch (err) {
      alert(err.message);
    } finally {
      setBackupBusy(false);
    }
  };

  const handleImportBackup = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBackupBusy(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch('/api/settings/import-backup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ data: parsed.data || parsed })
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || 'Restore failed.');
      setStatusBanner({ type: 'success', text: json.message });
    } catch (err) {
      alert(err.message || 'Invalid backup file.');
    } finally {
      setBackupBusy(false);
    }
  };

  const openClearPrompt = (brand, target, storeTitle, actionTitle, description) => {
    setPinInput('');
    setModalError('');
    setConfirmModal({
      open: true,
      brand,
      target,
      storeTitle,
      actionTitle,
      description
    });
  };

  const handleExecuteClear = async (e) => {
    e.preventDefault();
    if (!pinInput.trim()) {
      setModalError('Manager PIN is required to clear data.');
      return;
    }

    setProcessing(true);
    setModalError('');

    try {
      const res = await fetch('/api/settings/clear-brand-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          brand: confirmModal.brand,
          target: confirmModal.target,
          pin: pinInput.trim()
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Incorrect Manager PIN or failed to clear data.');
      }

      setConfirmModal({ ...confirmModal, open: false });
      setPinInput('');
      setStatusBanner({ type: 'success', text: data.message });
      setTimeout(() => setStatusBanner(null), 5000);
    } catch (err) {
      setModalError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const renderStoreCard = ({ brand, title, badge, icon: Icon, isGifts }) => (
    <div
      className={`rounded-3xl p-6 sm:p-8 border shadow-2xl space-y-5 text-white ${
        isGifts
          ? 'bg-gradient-to-b from-[#1a1120] to-[#0c0c11] border-amber-800/70'
          : 'bg-[#0c0c11] border-zinc-800'
      }`}
    >
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center border ${
              isGifts
                ? 'bg-amber-950/60 border-amber-700/70 text-amber-300'
                : 'bg-zinc-900 border-zinc-700 text-white'
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <span className={`text-[10px] font-black uppercase tracking-widest block ${isGifts ? 'text-amber-400' : 'text-zinc-400'}`}>
              {badge}
            </span>
            <h2 className={`text-xl font-black font-syne ${isGifts ? 'text-amber-300' : 'text-white'}`}>
              {title}
            </h2>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-950/80 text-red-300 border border-red-800 flex items-center gap-1">
          <Lock className="w-3 h-3" /> PIN Required
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() =>
            openClearPrompt(
              brand,
              'products',
              title,
              'Clear Products & Stock',
              `Permanently delete all ${title} products, variants, and stock records.`
            )
          }
          className="p-4 rounded-2xl bg-zinc-950/70 hover:bg-red-950/50 border border-zinc-800 hover:border-red-800 text-left space-y-1.5 transition group"
        >
          <div className="flex items-center justify-between text-red-400 text-xs font-bold">
            <span className="flex items-center gap-1.5">
              <Package className="w-4 h-4" /> Products &amp; Stock
            </span>
            <Trash2 className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
          </div>
          <p className="text-[11px] text-zinc-400">Delete all {title} products &amp; stock quantities.</p>
        </button>

        <button
          onClick={() =>
            openClearPrompt(
              brand,
              'orders',
              title,
              'Clear Orders & Manual Bills',
              `Permanently delete all ${title} customer orders, manual bills, invoices, and payment records.`
            )
          }
          className="p-4 rounded-2xl bg-zinc-950/70 hover:bg-red-950/50 border border-zinc-800 hover:border-red-800 text-left space-y-1.5 transition group"
        >
          <div className="flex items-center justify-between text-red-400 text-xs font-bold">
            <span className="flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4" /> Orders &amp; Bills
            </span>
            <Trash2 className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
          </div>
          <p className="text-[11px] text-zinc-400">Delete all {title} orders, bills &amp; revenue records.</p>
        </button>

        <button
          onClick={() =>
            openClearPrompt(
              brand,
              'expenses',
              title,
              'Clear Expenses',
              `Permanently delete all recorded overhead expenses for ${title}.`
            )
          }
          className="p-4 rounded-2xl bg-zinc-950/70 hover:bg-red-950/50 border border-zinc-800 hover:border-red-800 text-left space-y-1.5 transition group"
        >
          <div className="flex items-center justify-between text-red-400 text-xs font-bold">
            <span className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" /> Operating Expenses
            </span>
            <Trash2 className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
          </div>
          <p className="text-[11px] text-zinc-400">Delete all {title} expense entries.</p>
        </button>

        <button
          onClick={() =>
            openClearPrompt(
              brand,
              'all',
              title,
              `Clear ALL ${title} Data`,
              `Permanently wipe ALL products, stock, orders, bills, invoices, and expenses for ${title}.`
            )
          }
          className="p-4 rounded-2xl bg-red-950/40 hover:bg-red-900/60 border border-red-800 text-left space-y-1.5 transition group"
        >
          <div className="flex items-center justify-between text-rose-300 text-xs font-black uppercase">
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-400" /> Clear All Data
            </span>
            <Trash2 className="w-3.5 h-3.5" />
          </div>
          <p className="text-[11px] text-red-200/80">Reset entire {title} store to blank.</p>
        </button>
      </div>
    </div>
  );

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-6xl">
        {/* Header */}
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-red-500 flex items-center gap-1.5 mb-1">
            <AlertOctagon className="w-4 h-4" />
            <span>PIN-PROTECTED DATA MANAGEMENT</span>
          </span>
          <h1 className="text-2xl font-black font-syne text-zinc-900 dark:text-white tracking-tight">
            Clear Store Data Separately
          </h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
            Each business store has its own Manager PIN. Clearing T-Shirt data will never affect Gift data, and vice versa.
          </p>
        </div>

        {statusBanner && (
          <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-700 text-emerald-200 text-xs font-bold flex items-center justify-between shadow-lg">
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" />
              {statusBanner.text}
            </span>
            <button onClick={() => setStatusBanner(null)} className="p-1 text-emerald-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Two Store Clear Data Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {renderStoreCard({
            brand: 'nanova_tees',
            title: 'Nanova Tees (T-Shirts)',
            badge: 'T-SHIRT STORE CLEAR DATA',
            icon: Shirt,
            isGifts: false
          })}

          {renderStoreCard({
            brand: 'surprise_nanova',
            title: 'Surprise Nanova (Gifts)',
            badge: 'GIFT STORE CLEAR DATA',
            icon: Sparkles,
            isGifts: true
          })}
        </div>

        {/* Customer Directory Clear Card */}
        <div className="bg-[#0c0c11] border border-zinc-800 rounded-3xl p-6 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center justify-center text-red-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Clear Saved Customer Directory</h3>
              <p className="text-xs text-zinc-400">Removes saved customer phone &amp; address list (requires Manager PIN).</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() =>
                openClearPrompt(
                  'nanova_tees',
                  'customers',
                  'Nanova Tees / Customer CRM',
                  'Clear Saved Customer Profiles',
                  'Permanently delete saved customer phone numbers & addresses (enter T-Shirt Manager PIN).'
                )
              }
              className="px-4 py-2 rounded-xl bg-red-950/70 hover:bg-red-900 border border-red-800 text-red-200 text-xs font-bold transition"
            >
              Clear Customers (T-Shirt PIN)
            </button>
            <button
              onClick={() =>
                openClearPrompt(
                  'surprise_nanova',
                  'customers',
                  'Surprise Nanova / Customer CRM',
                  'Clear Saved Customer Profiles',
                  'Permanently delete saved customer phone numbers & addresses (enter Gift Manager PIN).'
                )
              }
              className="px-4 py-2 rounded-xl bg-red-950/70 hover:bg-red-900 border border-red-800 text-red-200 text-xs font-bold transition"
            >
              Clear Customers (Gift PIN)
            </button>
          </div>
        </div>

        {/* Full Store Backup & Restore Card */}
        <div className="bg-[#0c0c11] border border-emerald-900/60 rounded-3xl p-6 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-950/60 border border-emerald-700/60 flex items-center justify-center text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Download &amp; Restore Store Backup (.json)</h3>
              <p className="text-xs text-zinc-400">Save a complete snapshot of all products, uploaded photos, orders, customers &amp; settings.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportBackup}
              disabled={backupBusy}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{backupBusy ? 'Working...' : 'Download Full Backup'}</span>
            </button>

            <label className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-zinc-100 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer">
              <Upload className="w-4 h-4 text-amber-400" />
              <span>Restore Backup (.json)</span>
              <input type="file" accept="application/json,.json" onChange={handleImportBackup} className="hidden" />
            </label>
          </div>
        </div>

        {/* PIN VERIFICATION & DANGER CONFIRMATION MODAL */}
        {confirmModal.open && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#0e0a0b] border-2 border-red-700/80 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl text-white">
              <div className="flex items-center justify-between border-b border-red-900/50 pb-3">
                <div className="flex items-center gap-2 text-red-400 text-xs font-black uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <span>Confirm Clear Data</span>
                </div>
                <button onClick={() => setConfirmModal({ ...confirmModal, open: false })} className="p-1 text-zinc-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                <span className="text-[11px] font-bold text-zinc-400 uppercase block">{confirmModal.storeTitle}</span>
                <h3 className="text-lg font-black text-white">{confirmModal.actionTitle}</h3>
                <p className="text-xs text-red-200/90 bg-red-950/50 border border-red-900/60 p-3 rounded-xl leading-relaxed">
                  {confirmModal.description} This action cannot be undone.
                </p>
              </div>

              {modalError && (
                <div className="p-3 bg-red-950 border border-red-700 text-red-200 text-xs rounded-xl font-bold">
                  {modalError}
                </div>
              )}

              <form onSubmit={handleExecuteClear} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      Enter {confirmModal.brand === 'surprise_nanova' ? 'Gift Store' : 'T-Shirt Store'} Manager PIN *
                    </span>
                  </label>
                  <input
                    type="password"
                    autoFocus
                    required
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder={confirmModal.brand === 'surprise_nanova' ? 'Enter Gift Manager PIN' : 'Enter T-Shirt Manager PIN'}
                    className="w-full bg-zinc-950 border border-zinc-700 focus:border-red-500 text-white px-4 py-2.5 text-sm rounded-xl font-mono focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setConfirmModal({ ...confirmModal, open: false })}
                    className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={processing}
                    className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs transition active:scale-95 disabled:opacity-50 shadow-lg"
                  >
                    {processing ? 'Clearing...' : 'Verify PIN & Delete Data'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
