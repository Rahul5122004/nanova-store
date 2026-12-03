import React, { useState, useEffect } from 'react';
import {
  Settings,
  Save,
  Check,
  Type,
  PhoneCall,
  QrCode,
  Upload,
  Shirt,
  Sparkles,
  Mail
} from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

export default function AdminSettings() {
  const { token } = useAuth();
  const { refreshSettings } = useSettings();

  const [activeTab, setActiveTab] = useState('words'); // 'words' | 'contacts' | 'qr'
  const [settings, setSettings] = useState({});
  const [brands, setBrands] = useState([]);
  const [paySettings, setPaySettings] = useState(null);

  const [qrFile, setQrFile] = useState(null);
  const [qrPreview, setQrPreview] = useState('/default-qr.png');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/settings').then((r) => r.json()),
      fetch('/api/payments/settings').then((r) => r.json())
    ])
      .then(([siteRes, payRes]) => {
        if (siteRes.success) {
          setSettings(siteRes.settings || {});
          setBrands(siteRes.brands || []);
        }
        if (payRes.success && payRes.settings) {
          setPaySettings(payRes.settings);
          setQrPreview(payRes.settings.qr_image_url || '/default-qr.png');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handleWordChange = (key, val) => {
    setSettings({ ...settings, [key]: val });
  };

  // Save Section 1: Website Words & Headings
  const handleSaveWords = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ settings })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to save website text');
      showToast('Website words & headings updated across the live site!');
      if (refreshSettings) refreshSettings();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Save Section 2: Brand Contact Details & Official Email
  const handleSaveBrandContact = async (brand) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/settings/brands/${brand.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          tagline: brand.tagline,
          phone: brand.phone,
          whatsapp: brand.whatsapp,
          instagram_handle: brand.instagram_handle,
          instagram_url: brand.instagram_url
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to update contact details');
      showToast(`${brand.name} contact details updated!`);
      if (refreshSettings) refreshSettings();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEmail = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          settings: { contact_email: settings.contact_email || 'novaenterprises003@gmail.com' }
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to update email');
      showToast('Official business email updated!');
      if (refreshSettings) refreshSettings();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Save Section 3: Payment QR & Delivery Configuration
  const handleSaveQR = async (e) => {
    e.preventDefault();
    if (!paySettings) return;
    setSaving(true);
    try {
      const fd = new FormData();
      if (qrFile) fd.append('qr_image', qrFile);
      fd.append('upi_id', paySettings.upi_id || '');
      fd.append('account_name', paySettings.account_name || '');
      fd.append('instructions', paySettings.instructions || '');
      fd.append('qr_enabled', paySettings.qr_enabled ? 1 : 0);
      fd.append('cod_enabled', paySettings.cod_enabled ? 1 : 0);
      fd.append('delivery_charge_flat', paySettings.delivery_charge_flat ?? 60);
      fd.append('free_delivery_threshold', paySettings.free_delivery_threshold ?? 999);

      const res = await fetch('/api/payments/settings', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || 'Failed to save QR settings');
      showToast('Payment QR & delivery configuration saved!');
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="py-20 text-center text-xs text-zinc-500">Loading Store &amp; QR Settings...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-5xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black font-syne text-zinc-900 dark:text-white tracking-tight flex items-center gap-2.5">
              <Settings className="w-6 h-6 text-indigo-400" />
              <span>Store &amp; QR Settings</span>
            </h1>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
              Customize website headings &amp; words, store contact details, and UPI Payment QR setup.
            </p>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#0c0c11] border border-zinc-800 rounded-2xl w-fit shadow-lg">
          <button
            onClick={() => setActiveTab('words')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'words' ? 'bg-white text-black shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Type className="w-4 h-4" />
            <span>1. Website Words</span>
          </button>

          <button
            onClick={() => setActiveTab('contacts')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'contacts' ? 'bg-white text-black shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <PhoneCall className="w-4 h-4" />
            <span>2. Contact Details</span>
          </button>

          <button
            onClick={() => setActiveTab('qr')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'qr' ? 'bg-amber-500 text-black shadow' : 'text-zinc-400 hover:text-amber-300'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>3. Paying QR Setup</span>
          </button>
        </div>

        {toast && (
          <div className="p-3.5 bg-emerald-950/80 border border-emerald-700 text-emerald-200 text-xs font-bold rounded-2xl flex items-center gap-2 shadow">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{toast}</span>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 1: ADJUST WEBSITE WORDS */}
        {/* ============================================================ */}
        {activeTab === 'words' && (
          <form onSubmit={handleSaveWords} className="bg-[#0c0c11] border border-zinc-800 p-6 sm:p-8 rounded-3xl space-y-6 text-white shadow-2xl">
            <div className="border-b border-zinc-800 pb-3">
              <h2 className="text-base font-bold text-white">Adjust Website Words &amp; Headings</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Every heading, announcement, banner text, and footer description shown to your customers can be edited right here.
              </p>
            </div>

            {/* Top Bar Announcements */}
            <div className="space-y-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 block">
                Top Announcements &amp; Hero Gateway
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-300">Main Top Bar Welcome Text</label>
                  <input
                    type="text"
                    value={settings.site_top_announcement ?? '✨ Welcome to NANOVA • Premium Dual-Brand Platform'}
                    onChange={(e) => handleWordChange('site_top_announcement', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-300">Homepage Top Badge Word</label>
                  <input
                    type="text"
                    value={settings.home_hero_badge ?? 'Original N Brand Identity • Two Specialized Stores'}
                    onChange={(e) => handleWordChange('home_hero_badge', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-zinc-300">Homepage Main Hero Heading</label>
                  <input
                    type="text"
                    value={settings.home_hero_title ?? 'ONE DESTINATION. TWO DIFFERENT EXPERIENCES.'}
                    onChange={(e) => handleWordChange('home_hero_title', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white font-bold"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-zinc-300">Homepage Hero Subtitle</label>
                  <input
                    type="text"
                    value={settings.home_hero_subtitle ?? 'Discover your style. Celebrate your special moments.'}
                    onChange={(e) => handleWordChange('home_hero_subtitle', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white"
                  />
                </div>
              </div>
            </div>

            {/* T-Shirt Store Words */}
            <div className="space-y-4 pt-4 border-t border-zinc-800">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300 block">
                Nanova Tees (T-Shirt Store) Words
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-300">Tees Top Announcement Banner</label>
                  <input
                    type="text"
                    placeholder="Optional top banner message for Tees page"
                    value={settings.nanova_tees_announcement ?? ''}
                    onChange={(e) => handleWordChange('nanova_tees_announcement', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-300">Tees Store Banner Heading</label>
                  <input
                    type="text"
                    value={settings.tees_banner_title ?? 'WEAR YOUR VIBE.'}
                    onChange={(e) => handleWordChange('tees_banner_title', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white font-bold"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-zinc-300">Tees Store Banner Description</label>
                  <textarea
                    rows={2}
                    value={
                      settings.tees_banner_subtitle ??
                      'Heavyweight 240+ GSM dropped shoulder silhouettes, bio-washed combed cotton, puff-print graphics, and bespoke custom tees with interactive 3D inspection.'
                    }
                    onChange={(e) => handleWordChange('tees_banner_subtitle', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2 text-xs rounded-xl text-white"
                  />
                </div>
              </div>
            </div>

            {/* Gift Store Words */}
            <div className="space-y-4 pt-4 border-t border-zinc-800">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 block">
                Surprise Nanova (Gift Store) Words
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-300">Gifts Top Announcement Banner</label>
                  <input
                    type="text"
                    placeholder="Optional top banner message for Gifts page"
                    value={settings.surprise_nanova_announcement ?? ''}
                    onChange={(e) => handleWordChange('surprise_nanova_announcement', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-300">Gifts Store Banner Heading</label>
                  <input
                    type="text"
                    value={settings.gifts_banner_title ?? 'MAKE EVERY MOMENT SPECIAL.'}
                    onChange={(e) => handleWordChange('gifts_banner_title', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white font-bold"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-zinc-300">Gifts Store Banner Description</label>
                  <textarea
                    rows={2}
                    value={
                      settings.gifts_banner_subtitle ??
                      'Handcrafted surprise hampers, bespoke exploding photo boxes, couple keepsakes, customized milestone gifts, and unforgettable emotional experiences.'
                    }
                    onChange={(e) => handleWordChange('gifts_banner_subtitle', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2 text-xs rounded-xl text-white"
                  />
                </div>
              </div>
            </div>

            {/* Footer & Support Section Words */}
            <div className="space-y-4 pt-4 border-t border-zinc-800">
              <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400 block">
                Why Shop, Contact &amp; Footer Text
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-300">Why Shop Section Heading</label>
                  <input
                    type="text"
                    value={settings.why_shop_title ?? 'WHY SHOP WITH NANOVA?'}
                    onChange={(e) => handleWordChange('why_shop_title', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-300">Contact Section Heading</label>
                  <input
                    type="text"
                    value={settings.contact_heading ?? 'WE ARE HERE FOR YOU'}
                    onChange={(e) => handleWordChange('contact_heading', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white font-bold"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-zinc-300">Why Shop Subtitle</label>
                  <input
                    type="text"
                    value={
                      settings.why_shop_subtitle ??
                      'A single platform powering two dedicated storefronts with precision quality control, 3D previews, and verified manual UPI payments.'
                    }
                    onChange={(e) => handleWordChange('why_shop_subtitle', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-zinc-300">Contact Section Subtitle</label>
                  <input
                    type="text"
                    value={
                      settings.contact_subtitle ??
                      'Reach out directly for order assistance, sizing guidance, custom t-shirt prints, or bespoke surprise gift hampers.'
                    }
                    onChange={(e) => handleWordChange('contact_subtitle', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-zinc-300">Footer About Paragraph</label>
                  <textarea
                    rows={2}
                    value={
                      settings.footer_about_text ??
                      'One destination. Two distinct experiences. Premium streetwear fashion and handcrafted surprise gifting united by one visionary standard.'
                    }
                    onChange={(e) => handleWordChange('footer_about_text', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2 text-xs rounded-xl text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-zinc-800">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-white hover:bg-zinc-200 text-black font-black text-xs rounded-xl flex items-center gap-2 transition shadow-lg disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Website Words'}</span>
              </button>
            </div>
          </form>
        )}

        {/* ============================================================ */}
        {/* TAB 2: CONTACT DETAILS */}
        {/* ============================================================ */}
        {activeTab === 'contacts' && (
          <div className="space-y-6">
            {/* Official Email */}
            <div className="bg-[#0c0c11] border border-zinc-800 p-6 rounded-3xl space-y-4 text-white shadow-xl">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-zinc-800 text-white">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">Official Business Email</h3>
                  <p className="text-xs text-zinc-400">Shown in footer, contact sections, and customer links.</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  value={settings.contact_email || 'novaenterprises003@gmail.com'}
                  onChange={(e) => handleWordChange('contact_email', e.target.value)}
                  className="flex-1 bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white font-bold"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveEmail}
                  className="px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-bold text-xs transition"
                >
                  Save Email
                </button>
              </div>
            </div>

            {/* Dual Brand Contact Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {brands.map((b) => {
                const isGifts = b.code === 'surprise_nanova';
                return (
                  <div
                    key={b.id}
                    className={`p-6 rounded-3xl border space-y-4 text-white shadow-xl ${
                      isGifts
                        ? 'bg-gradient-to-b from-[#1a1120] to-[#0c0c11] border-amber-800/70'
                        : 'bg-[#0c0c11] border-zinc-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 pb-2 border-b border-zinc-800">
                      <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-700">
                        {isGifts ? <Sparkles className="w-5 h-5 text-amber-400" /> : <Shirt className="w-5 h-5 text-white" />}
                      </div>
                      <div>
                        <h3 className={`font-bold text-base ${isGifts ? 'text-amber-300' : 'text-white'}`}>{b.name}</h3>
                        <p className="text-[11px] text-zinc-400">Store Contact &amp; Social Details</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-zinc-300">Brand Tagline</label>
                        <input
                          type="text"
                          value={b.tagline || ''}
                          onChange={(e) => setBrands(brands.map((x) => (x.id === b.id ? { ...x, tagline: e.target.value } : x)))}
                          className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white font-bold"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-zinc-300">Phone Number</label>
                        <input
                          type="text"
                          value={b.phone || ''}
                          onChange={(e) => setBrands(brands.map((x) => (x.id === b.id ? { ...x, phone: e.target.value } : x)))}
                          className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-zinc-300">WhatsApp Number</label>
                        <input
                          type="text"
                          value={b.whatsapp || ''}
                          onChange={(e) => setBrands(brands.map((x) => (x.id === b.id ? { ...x, whatsapp: e.target.value } : x)))}
                          className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-zinc-300">Instagram Handle</label>
                        <input
                          type="text"
                          value={b.instagram_handle || ''}
                          onChange={(e) => setBrands(brands.map((x) => (x.id === b.id ? { ...x, instagram_handle: e.target.value } : x)))}
                          className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-zinc-300">Instagram Link URL</label>
                        <input
                          type="text"
                          value={b.instagram_url || ''}
                          onChange={(e) => setBrands(brands.map((x) => (x.id === b.id ? { ...x, instagram_url: e.target.value } : x)))}
                          className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white"
                        />
                      </div>
                    </div>

                    <div className="pt-2 text-right">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleSaveBrandContact(b)}
                        className={`px-5 py-2.5 rounded-xl font-bold text-xs transition shadow ${
                          isGifts
                            ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black hover:from-amber-400 hover:to-amber-500'
                            : 'bg-white text-black hover:bg-zinc-200'
                        }`}
                      >
                        Save {b.name} Contacts
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: PAYING QR & DELIVERY SETTINGS */}
        {/* ============================================================ */}
        {activeTab === 'qr' && paySettings && (
          <form onSubmit={handleSaveQR} className="bg-[#0c0c11] border border-zinc-800 p-6 sm:p-8 rounded-3xl space-y-6 text-white shadow-2xl">
            <div className="border-b border-zinc-800 pb-3">
              <h2 className="text-base font-bold text-white">Paying QR &amp; Checkout Configuration</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Upload your UPI QR image, edit UPI ID / account name, set delivery fees, and toggle payment options.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              {/* Left: QR Image Preview & Upload */}
              <div className="md:col-span-5 space-y-4">
                <span className="text-xs font-bold text-zinc-300 uppercase block text-center">Active Payment QR Code</span>
                <div className="w-56 h-56 bg-white p-3 rounded-2xl border border-zinc-700 shadow-lg mx-auto flex items-center justify-center">
                  <img src={qrPreview} alt="Payment QR" className="w-full h-full object-contain" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-amber-400" />
                    <span>Upload / Change QR Code Image</span>
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setQrFile(f);
                        setQrPreview(URL.createObjectURL(f));
                      }
                    }}
                    className="w-full text-xs text-zinc-300 file:mr-2 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-white file:text-black hover:file:bg-zinc-200 cursor-pointer"
                  />
                </div>
              </div>

              {/* Right: UPI & Delivery Fields */}
              <div className="md:col-span-7 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-300">Account Display Name</label>
                  <input
                    type="text"
                    value={paySettings.account_name || ''}
                    onChange={(e) => setPaySettings({ ...paySettings, account_name: e.target.value })}
                    placeholder="e.g. NANOVA ENTERPRISES"
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-300">UPI ID / VPA</label>
                  <input
                    type="text"
                    value={paySettings.upi_id || ''}
                    onChange={(e) => setPaySettings({ ...paySettings, upi_id: e.target.value })}
                    placeholder="e.g. nanova@oksbi"
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2.5 text-xs rounded-xl text-white font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-300">Payment Instructions for Customers</label>
                  <textarea
                    rows={3}
                    value={paySettings.instructions || ''}
                    onChange={(e) => setPaySettings({ ...paySettings, instructions: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2 text-xs rounded-xl text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-300">Flat Delivery Fee (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={paySettings.delivery_charge_flat ?? 60}
                      onChange={(e) => setPaySettings({ ...paySettings, delivery_charge_flat: Number(e.target.value) })}
                      className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2 text-xs rounded-xl text-white font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-300">Free Delivery Above (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={paySettings.free_delivery_threshold ?? 999}
                      onChange={(e) => setPaySettings({ ...paySettings, free_delivery_threshold: Number(e.target.value) })}
                      className="w-full bg-zinc-900 border border-zinc-700 px-3.5 py-2 text-xs rounded-xl text-white font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-zinc-800">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!paySettings.qr_enabled}
                      onChange={(e) => setPaySettings({ ...paySettings, qr_enabled: e.target.checked })}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-xs font-semibold text-white">Enable UPI QR Payments at Checkout</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!paySettings.cod_enabled}
                      onChange={(e) => setPaySettings({ ...paySettings, cod_enabled: e.target.checked })}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-xs font-semibold text-white">Enable Cash on Delivery (COD)</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-zinc-800">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center gap-2 transition shadow-lg disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Paying QR Settings'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
}
