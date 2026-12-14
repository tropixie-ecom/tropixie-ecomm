import { Gift, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest, optimizeImageUrl } from '../../services/api';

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
    isOfferPopupActive: false,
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
        isOfferPopupActive: Boolean(settings.isOfferPopupActive),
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

      fd.append('isOfferPopupActive', String(form.isOfferPopupActive));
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
      await onReload();
      setSavedMsg('Store settings & Offer Popup saved!');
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
          <span>Show Golden Information Bar Above Navbar (with Insta &amp; WhatsApp icons)</span>
        </label>

        <input
          type="text"
          value={form.announcementText}
          onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
          placeholder="e.g. Festive Sale Live! Login with Email OTP for extra 10% OFF"
          className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg"
        />
      </div>

      {/* Special Offer Popup & Floating Gift Button Settings */}
      <div className="p-4 rounded-xl bg-[#392063]/[0.03] border border-[#A8358F]/30 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#A8358F] cursor-pointer">
            <input
              type="checkbox"
              checked={form.isOfferPopupActive}
              onChange={(e) => setForm({ ...form, isOfferPopupActive: e.target.checked })}
              className="w-4 h-4 accent-[#A8358F]"
            />
            <Gift className="w-4 h-4" />
            <span>Enable Special Offer Popup &amp; Floating Offer Button</span>
          </label>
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
