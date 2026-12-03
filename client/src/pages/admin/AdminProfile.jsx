import React, { useState } from 'react';
import { UserCheck, Lock, Check, AlertCircle, KeyRound, Shirt, Sparkles } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useAuth } from '../../context/AuthContext';

export default function AdminProfile() {
  const { admin, token } = useAuth();

  const [fullName, setFullName] = useState(admin?.full_name || 'Business Owner');
  const [email, setEmail] = useState(admin?.email || 'admin@nanova.com');
  const [username, setUsername] = useState(admin?.username || 'admin');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Manager Store PIN Update States
  const [pinBrand, setPinBrand] = useState('nanova_tees');
  const [currentStorePin, setCurrentStorePin] = useState('');
  const [newStorePin, setNewStorePin] = useState('');

  const [toast, setToast] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ full_name: fullName, email, username })
      });
      const d = await res.json();
      if (!res.ok || !d.success) throw new Error(d.message);

      setToast('Profile updated successfully!');
      setTimeout(() => setToast(''), 3000);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (newPassword !== confirmPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ current_password: currentPassword, new_password: newPassword })
      });
      const d = await res.json();
      if (!res.ok || !d.success) throw new Error(d.message);

      setToast('Master login password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setToast(''), 3000);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleUpdateStorePin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/update-brand-pin', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          brand: pinBrand,
          current_pin: currentStorePin,
          new_pin: newStorePin
        })
      });
      const d = await res.json();
      if (!res.ok || !d.success) throw new Error(d.message || 'Failed to update store PIN');

      setToast(d.message);
      setCurrentStorePin('');
      setNewStorePin('');
      sessionStorage.removeItem(pinBrand === 'surprise_nanova' ? 'nanova_pin_gifts' : 'nanova_pin_tees');
      setTimeout(() => setToast(''), 4000);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="text-2xl font-black font-syne text-zinc-900 dark:text-white tracking-tight">
            Admin Profile &amp; Security
          </h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
            Update administrator details, master login password, and store manager PINs.
          </p>
        </div>

        {toast && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2 font-bold">
            <Check className="w-4 h-4" /> <span>{toast}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-200 text-xs rounded-xl flex items-center gap-2 font-bold">
            <AlertCircle className="w-4 h-4 text-red-500 dark:text-red-400" /> <span>{errorMsg}</span>
          </div>
        )}

        {/* Profile Details Form */}
        <form onSubmit={handleUpdateProfile} className="glass-panel p-6 sm:p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-sm">
          <h3 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Administrator Information</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full glass-input px-3.5 py-2.5 text-xs rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Username</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full glass-input px-3.5 py-2.5 text-xs rounded-xl font-mono"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Admin Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full glass-input px-3.5 py-2.5 text-xs rounded-xl"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-black font-bold text-xs transition shadow-sm"
            >
              Update Profile Details
            </button>
          </div>
        </form>

        {/* Manager Dashboard & Clear Data PINs */}
        <form onSubmit={handleUpdateStorePin} className="bg-[#0c0c11] border border-zinc-800 p-6 sm:p-8 rounded-3xl space-y-4 shadow-xl text-white">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-emerald-400" />
            <span>Manager Dashboard &amp; Clear Data PINs</span>
          </h3>
          <p className="text-xs text-zinc-400">
            Update the separate security PIN used by each store manager to unlock their Dashboard and Clear Data actions.
          </p>

          <div className="grid grid-cols-2 gap-3 max-w-md">
            <button
              type="button"
              onClick={() => setPinBrand('nanova_tees')}
              className={`p-3 rounded-2xl border text-left transition flex items-center gap-2.5 text-xs font-bold ${
                pinBrand === 'nanova_tees' ? 'bg-white text-black border-white' : 'bg-zinc-900 text-zinc-300 border-zinc-800'
              }`}
            >
              <Shirt className="w-4 h-4" />
              <span>T-Shirt Store PIN</span>
            </button>

            <button
              type="button"
              onClick={() => setPinBrand('surprise_nanova')}
              className={`p-3 rounded-2xl border text-left transition flex items-center gap-2.5 text-xs font-bold ${
                pinBrand === 'surprise_nanova' ? 'bg-amber-500 text-black border-amber-400' : 'bg-zinc-900 text-amber-300 border-zinc-800'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Gift Store PIN</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300">Current Store PIN *</label>
              <input
                type="password"
                required
                placeholder="Enter current PIN"
                value={currentStorePin}
                onChange={(e) => setCurrentStorePin(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300">New Store PIN (Min 4 chars) *</label>
              <input
                type="password"
                required
                placeholder="Enter new PIN"
                value={newStorePin}
                onChange={(e) => setNewStorePin(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-sm"
            >
              Update Store PIN
            </button>
          </div>
        </form>

        {/* Change Password Form */}
        <form onSubmit={handleChangePassword} className="glass-panel p-6 sm:p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-sm">
          <h3 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-500" />
            <span>Change Master Login Password</span>
          </h3>

          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Current Password *</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full glass-input px-3.5 py-2.5 text-xs rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">New Password (Min 6 chars) *</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full glass-input px-3.5 py-2.5 text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Confirm New Password *</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full glass-input px-3.5 py-2.5 text-xs rounded-xl"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-black font-bold text-xs transition shadow-sm"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
