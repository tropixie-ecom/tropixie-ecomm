import { Gift, Headphones, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest, optimizeImageUrl } from '../../services/api';

function formatMinutesHint(rawVal) {
  const mins = Number(rawVal);
  if (!Number.isFinite(mins) || mins < 0) return 'Enter 0 or more minutes';
  if (mins === 0) return 'Opens immediately when the website loads';
  const totalSec = Math.round(mins * 60);
  if (totalSec < 60) return `Opens strictly after ${totalSec} sec`;
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return s > 0 ? `Opens strictly after ${m} min ${s} sec` : `Opens strictly after ${m} min`;
}

export default function AdminSettings({ settings, onReload }) {
  const [form, setForm] = useState({
    shopName: '',
    whatsappNumber: '',
    contactEmail: '',
    instagramUrl: '',
    youtubeUrl: '',
    announcementText: '',
    isAnnouncementActive: true,
    shopAddress: '',
    footerNote: '',
    memberDiscountPercent: '10',
    currencySymbol: '₹',
    isHelpPopupActive: true,
    helpPopupDelayMinutes: '2',
    isSalePopupActive: false,
    offerPopupDelayMinutes: '5',
    helpBadge: 'Need Help Choosing?',
    helpTitle: 'Having trouble finding the right gift?',
    helpMessage:
      'Tell us the occasion, budget, or person — our customer service team will help you pick the perfect gift on WhatsApp!',
    helpCtaText: 'Chat with Customer Service',
    offerBadge: 'Limited-Time Offer',
    offerTitle: '',
    offerHighlight: '',
    offerDescription: '',
    offerPromoCode: '',
    offerEndsAt: '',
    offerCtaText: 'GET THE DEAL',
    offerImageUrl: '',
  });
  const [offerFile, setOfferFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (settings) {
      setForm({
        shopName: settings.shopName || '',
        whatsappNumber: settings.whatsappNumber || '',
        contactEmail: settings.contactEmail || '',
        instagramUrl: settings.instagramUrl || '',
        youtubeUrl: settings.youtubeUrl || '',
        announcementText: settings.announcementText || '',
        isAnnouncementActive: Boolean(settings.isAnnouncementActive),
        shopAddress: settings.shopAddress || '',
        footerNote: settings.footerNote || '',
        memberDiscountPercent: String(settings.memberDiscountPercent ?? 10),
        currencySymbol: settings.currencySymbol || '₹',
        isHelpPopupActive:
          settings.isHelpPopupActive !== undefined
            ? Boolean(settings.isHelpPopupActive)
            : Boolean(settings.isOfferPopupActive && settings.popupType !== 'sale'),
        helpPopupDelayMinutes: String(
          settings.helpPopupDelayMinutes !== undefined ? settings.helpPopupDelayMinutes : 2
        ),
        isSalePopupActive:
          settings.isSalePopupActive !== undefined
            ? Boolean(settings.isSalePopupActive)
            : Boolean(settings.isOfferPopupActive && settings.popupType === 'sale'),
        offerPopupDelayMinutes: String(
          settings.offerPopupDelayMinutes !== undefined ? settings.offerPopupDelayMinutes : 5
        ),
        helpBadge: settings.helpBadge || 'Need Help Choosing?',
        helpTitle: settings.helpTitle || 'Having trouble finding the right gift?',
        helpMessage:
          settings.helpMessage ||
          'Tell us the occasion, budget, or person — our customer service team will help you pick the perfect gift on WhatsApp!',
        helpCtaText: settings.helpCtaText || 'Chat with Customer Service',
        offerBadge: settings.offerBadge || 'Limited-Time Offer',
        offerTitle: settings.offerTitle || '',
        offerHighlight: settings.offerHighlight || '',
        offerDescription: settings.offerDescription || '',
        offerPromoCode: settings.offerPromoCode || '',
        offerEndsAt: settings.offerEndsAt
          ? new Date(settings.offerEndsAt).toISOString().slice(0, 16)
          : '',
        offerCtaText: settings.offerCtaText || 'GET THE DEAL',
        offerImageUrl: settings.offerImageUrl || '',
      });
    }
  }, [settings]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const fd = new FormData();
      fd.append('shopName', form.shopName);
      fd.append('whatsappNumber', form.whatsappNumber);
      fd.append('contactEmail', form.contactEmail);
      fd.append('instagramUrl', form.instagramUrl);
      fd.append('youtubeUrl', form.youtubeUrl);
      fd.append('announcementText', form.announcementText);
      fd.append('isAnnouncementActive', String(form.isAnnouncementActive));
      fd.append('shopAddress', form.shopAddress);
      fd.append('footerNote', form.footerNote);
      fd.append('memberDiscountPercent', String(Number(form.memberDiscountPercent) || 0));
      fd.append('currencySymbol', form.currencySymbol);

      const parsedHelpMins =
        form.helpPopupDelayMinutes === '' ? 0 : Math.min(1440, Math.max(0, Number(form.helpPopupDelayMinutes) || 0));
      const parsedSaleMins =
        form.offerPopupDelayMinutes === '' ? 0 : Math.min(1440, Math.max(0, Number(form.offerPopupDelayMinutes) || 0));

      fd.append('isHelpPopupActive', String(form.isHelpPopupActive));
      fd.append('helpPopupDelayMinutes', String(parsedHelpMins));
      fd.append('isSalePopupActive', String(form.isSalePopupActive));
      fd.append('offerPopupDelayMinutes', String(parsedSaleMins));
      fd.append('isOfferPopupActive', String(form.isHelpPopupActive || form.isSalePopupActive));
      fd.append('popupType', form.isSalePopupActive && !form.isHelpPopupActive ? 'sale' : 'help');
      fd.append('helpBadge', form.helpBadge);
      fd.append('helpTitle', form.helpTitle);
      fd.append('helpMessage', form.helpMessage);
      fd.append('helpCtaText', form.helpCtaText);
      fd.append('offerBadge', form.offerBadge);
      fd.append('offerTitle', form.offerTitle);
      fd.append('offerHighlight', form.offerHighlight);
      fd.append('offerDescription', form.offerDescription);
      fd.append('offerPromoCode', form.offerPromoCode);
      fd.append('offerEndsAt', form.offerEndsAt);
      fd.append('offerCtaText', form.offerCtaText);
      if (offerFile) {
        fd.append('offerImage', offerFile);
      } else {
        fd.append('offerImageUrl', form.offerImageUrl);
      }

      await apiRequest('/settings', {
        method: 'PUT',
        auth: true,
        isFormData: true,
        body: fd,
      });
      setOfferFile(null);
      window.dispatchEvent(new Event('tropixie:settings-updated'));
      await onReload();
      setSavedMsg('Store settings & both popup timers saved!');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-zinc-200 rounded-xl p-4 sm:p-5 space-y-5 max-w-3xl"
    >
      <h2 className="text-sm sm:text-base font-bold text-[#392063]">
        Store, Offer Popup &amp; WhatsApp Settings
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
          <label className="block text-xs font-semibold text-zinc-700 mb-1">Contact Email</label>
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
            Customer Login Discount (%)
          </label>
          <input
            type="number"
            min="0"
            max="90"
            step="any"
            value={form.memberDiscountPercent}
            onChange={(e) => setForm({ ...form, memberDiscountPercent: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
          <p className="text-[11px] text-zinc-500 mt-1">
            Extra % off for logged-in members (0 disables it). Also editable in Discounts &amp; Promos.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">Currency Symbol</label>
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
            YouTube Channel URL
          </label>
          <input
            type="url"
            value={form.youtubeUrl}
            onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
            placeholder="https://youtube.com"
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-zinc-700 mb-1">Shop Address</label>
          <input
            type="text"
            value={form.shopAddress}
            onChange={(e) => setForm({ ...form, shopAddress: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>
      </div>

      {/* Golden Top Information Bar Settings */}
      <div className="p-3.5 rounded-xl bg-[#FBEB59]/35 border border-[#FAE51E] space-y-2">
        <label className="inline-flex items-center gap-2 text-xs font-bold text-[#392063] cursor-pointer">
          <input
            type="checkbox"
            checked={form.isAnnouncementActive}
            onChange={(e) => setForm({ ...form, isAnnouncementActive: e.target.checked })}
            className="w-4 h-4 accent-[#A8358F]"
          />
          <span>Show Rolling Golden Announcement Bar Above Navbar</span>
        </label>

        <input
          type="text"
          value={form.announcementText}
          onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
          placeholder="e.g. Festive Sale Live! Login with Email OTP for extra 10% OFF"
          className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg"
        />
      </div>

      {/* Dual Independent Popup Settings (Support + Offer can both be active together) */}
      <div className="space-y-4">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold text-[#392063]">
            Timed Storefront Popups (Support &amp; Offer)
          </h3>
          <p className="text-xs text-zinc-500">
            Both popups can be turned ON together. Each uses its own strict countdown in{' '}
            <strong>minutes</strong> from when the website loads (resets on page refresh).
          </p>
        </div>

        {/* Popup 1: Support / Gift Help Popup */}
        <div className="p-4 rounded-xl bg-[#392063]/[0.03] border border-[#A8358F]/30 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#392063] cursor-pointer">
              <input
                type="checkbox"
                checked={form.isHelpPopupActive}
                onChange={(e) => setForm({ ...form, isHelpPopupActive: e.target.checked })}
                className="w-4 h-4 accent-[#A8358F]"
              />
              <Headphones className="w-4 h-4 text-[#A8358F]" />
              <span>Enable Support / Gift Help Popup</span>
            </label>

            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                form.isHelpPopupActive
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-zinc-200 text-zinc-600'
              }`}
            >
              {form.isHelpPopupActive ? 'Active' : 'Off'}
            </span>
          </div>

          <div className="bg-white p-3 rounded-lg border border-zinc-200 space-y-1.5 max-w-sm">
            <label className="block text-xs font-bold text-[#392063]">
              Show Support Popup After (Minutes)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                max="1440"
                step="any"
                value={form.helpPopupDelayMinutes}
                onChange={(e) => setForm({ ...form, helpPopupDelayMinutes: e.target.value })}
                placeholder="e.g. 20"
                className="w-28 px-3 py-2 text-sm font-bold text-[#392063] border border-zinc-300 rounded-lg"
              />
              <span className="text-xs font-semibold text-zinc-600">minutes</span>
            </div>
            <p className="text-[11px] text-[#A8358F] font-medium">
              {formatMinutesHint(form.helpPopupDelayMinutes)}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Help Badge Text
              </label>
              <input
                type="text"
                value={form.helpBadge}
                onChange={(e) => setForm({ ...form, helpBadge: e.target.value })}
                placeholder="Need Help Choosing?"
                className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Button Text
              </label>
              <input
                type="text"
                value={form.helpCtaText}
                onChange={(e) => setForm({ ...form, helpCtaText: e.target.value })}
                placeholder="Chat with Customer Service"
                className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Popup Heading
              </label>
              <input
                type="text"
                value={form.helpTitle}
                onChange={(e) => setForm({ ...form, helpTitle: e.target.value })}
                placeholder="Having trouble finding the right gift?"
                className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Support Message
              </label>
              <textarea
                rows={2}
                value={form.helpMessage}
                onChange={(e) => setForm({ ...form, helpMessage: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Popup 2: Offer / Sale Popup */}
        <div className="p-4 rounded-xl bg-[#FBEB59]/20 border border-[#F79535]/50 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#392063] cursor-pointer">
              <input
                type="checkbox"
                checked={form.isSalePopupActive}
                onChange={(e) => setForm({ ...form, isSalePopupActive: e.target.checked })}
                className="w-4 h-4 accent-[#F16526]"
              />
              <Gift className="w-4 h-4 text-[#F16526]" />
              <span>Enable Offer / Sale Popup</span>
            </label>

            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                form.isSalePopupActive
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-zinc-200 text-zinc-600'
              }`}
            >
              {form.isSalePopupActive ? 'Active' : 'Off'}
            </span>
          </div>

          <div className="bg-white p-3 rounded-lg border border-zinc-200 space-y-1.5 max-w-sm">
            <label className="block text-xs font-bold text-[#392063]">
              Show Offer Popup After (Minutes)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                max="1440"
                step="any"
                value={form.offerPopupDelayMinutes}
                onChange={(e) => setForm({ ...form, offerPopupDelayMinutes: e.target.value })}
                placeholder="e.g. 20"
                className="w-28 px-3 py-2 text-sm font-bold text-[#392063] border border-zinc-300 rounded-lg"
              />
              <span className="text-xs font-semibold text-zinc-600">minutes</span>
            </div>
            <p className="text-[11px] text-[#F16526] font-medium">
              {formatMinutesHint(form.offerPopupDelayMinutes)}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Badge Text
              </label>
              <input
                type="text"
                value={form.offerBadge}
                onChange={(e) => setForm({ ...form, offerBadge: e.target.value })}
                placeholder="Limited-Time Offer"
                className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Offer Heading
              </label>
              <input
                type="text"
                value={form.offerTitle}
                onChange={(e) => setForm({ ...form, offerTitle: e.target.value })}
                placeholder="e.g. Festive Gift Sale"
                className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Main Highlight Line
              </label>
              <input
                type="text"
                value={form.offerHighlight}
                onChange={(e) => setForm({ ...form, offerHighlight: e.target.value })}
                placeholder="e.g. Get up to 25% Off + Extra 10% Member Discount"
                className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Sub-description
              </label>
              <input
                type="text"
                value={form.offerDescription}
                onChange={(e) => setForm({ ...form, offerDescription: e.target.value })}
                placeholder="e.g. Apply code FLAT100 on orders ₹500+"
                className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Promo Code to Highlight (optional)
              </label>
              <input
                type="text"
                value={form.offerPromoCode}
                onChange={(e) =>
                  setForm({ ...form, offerPromoCode: e.target.value.toUpperCase() })
                }
                placeholder="e.g. FLAT100"
                className="w-full px-3 py-2 text-sm font-mono uppercase bg-white border border-zinc-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Offer Countdown Ends At (optional)
              </label>
              <input
                type="datetime-local"
                value={form.offerEndsAt}
                onChange={(e) => setForm({ ...form, offerEndsAt: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Offer Image Upload (Cloudinary)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setOfferFile(e.target.files?.[0] || null)}
                className="w-full text-xs bg-white border border-zinc-300 rounded-lg p-1.5"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Or Offer Image URL
              </label>
              <input
                type="url"
                value={form.offerImageUrl}
                onChange={(e) => setForm({ ...form, offerImageUrl: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Button Text
              </label>
              <input
                type="text"
                value={form.offerCtaText}
                onChange={(e) => setForm({ ...form, offerCtaText: e.target.value })}
                placeholder="GET THE DEAL"
                className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg"
              />
            </div>

            {form.offerImageUrl ? (
              <div className="flex items-center gap-2">
                <img
                  src={optimizeImageUrl(form.offerImageUrl, 160)}
                  alt="Offer preview"
                  className="w-16 h-12 rounded object-cover border border-zinc-200"
                />
                <span className="text-[11px] text-zinc-500">Current popup image</span>
              </div>
            ) : null}
          </div>
        </div>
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
        className="min-h-[42px] px-5 rounded-xl bg-[#392063] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'Saving...' : 'Save Settings'}</span>
      </button>
    </form>
  );
}
