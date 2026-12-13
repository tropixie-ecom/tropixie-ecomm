import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api';

export default function AdminSettings({ settings, onReload }) {
  const [form, setForm] = useState({
    shopName: '',
    whatsappNumber: '',
    contactEmail: '',
    instagramUrl: '',
    announcementText: '',
    isAnnouncementActive: false,
    shopAddress: '',
    footerNote: '',
    memberDiscountPercent: '10',
    currencySymbol: '₹',
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (settings) {
      setForm({
        shopName: settings.shopName || '',
        whatsappNumber: settings.whatsappNumber || '',
        contactEmail: settings.contactEmail || '',
        instagramUrl: settings.instagramUrl || '',
        announcementText: settings.announcementText || '',
        isAnnouncementActive: Boolean(settings.isAnnouncementActive),
        shopAddress: settings.shopAddress || '',
        footerNote: settings.footerNote || '',
        memberDiscountPercent: String(settings.memberDiscountPercent ?? 10),
        currencySymbol: settings.currencySymbol || '₹',
      });
    }
  }, [settings]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      await apiRequest('/settings', {
        method: 'PUT',
        auth: true,
        body: {
          ...form,
          memberDiscountPercent: Number(form.memberDiscountPercent) || 0,
        },
      });
      await onReload();
      setSavedMsg('Store settings saved!');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-zinc-200 rounded-xl p-4 space-y-4 max-w-2xl"
    >
      <h2 className="text-sm sm:text-base font-bold text-zinc-900">
        Store, Discount &amp; WhatsApp Settings
      </h2>

      {savedMsg ? (
        <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
          {savedMsg}
        </p>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">Shop Name</label>
          <input
            type="text"
            value={form.shopName}
            onChange={(e) => setForm({ ...form, shopName: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Owner WhatsApp Number (digits only)
          </label>
          <input
            type="text"
            value={form.whatsappNumber}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            placeholder="e.g. 918436601135"
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Contact Email
          </label>
          <input
            type="email"
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            placeholder="hello.tropixie@gmail.com"
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Extra Discount for Logged-In Members (%)
          </label>
          <input
            type="number"
            min="0"
            max="90"
            value={form.memberDiscountPercent}
            onChange={(e) => setForm({ ...form, memberDiscountPercent: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Currency Symbol
          </label>
          <input
            type="text"
            value={form.currencySymbol}
            onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Instagram Profile URL
          </label>
          <input
            type="url"
            value={form.instagramUrl}
            onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Shop Address
          </label>
          <input
            type="text"
            value={form.shopAddress}
            onChange={(e) => setForm({ ...form, shopAddress: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>
      </div>

      <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 space-y-2">
        <label className="inline-flex items-center gap-2 text-xs font-bold text-rose-900 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isAnnouncementActive}
            onChange={(e) => setForm({ ...form, isAnnouncementActive: e.target.checked })}
            className="w-4 h-4 accent-rose-600"
          />
          <span>Show Top Sale / Promotional Announcement Bar</span>
        </label>

        <input
          type="text"
          value={form.announcementText}
          onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
          placeholder="e.g. Festive Sale Live! Login with Email for extra 10% OFF"
          className="w-full px-3 py-2 text-sm bg-white border border-rose-200 rounded-lg"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-zinc-700 mb-1">
          Footer Description
        </label>
        <textarea
          rows={2}
          value={form.footerNote}
          onChange={(e) => setForm({ ...form, footerNote: e.target.value })}
          className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="min-h-[42px] px-5 rounded-xl bg-zinc-900 text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'Saving...' : 'Save Settings'}</span>
      </button>
    </form>
  );
}
