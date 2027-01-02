import { Eye, EyeOff, ImagePlus, Link2, Monitor, Plus, Smartphone, Trash2, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { apiRequest, optimizeImageUrl } from '../../services/api';
import BannerCropModal from './BannerCropModal';

const HERO_PC_SPEC = {
  ratioText: '21:8',
  sizeHint: '1680 × 640 px',
  aspectRatio: 21 / 8,
  targetWidth: 1680,
};

const HERO_MOBILE_SPEC = {
  ratioText: '4:5 Portrait',
  sizeHint: '1080 × 1350 px',
  aspectRatio: 4 / 5,
  targetWidth: 1080,
};

const STRIP_SLOTS = [
  {
    order: 1,
    label: 'Slot 1 — Left Banner',
    ratioText: '1:1',
    sizeHint: '1000 × 1000 px',
    aspectRatio: 1,
    targetWidth: 1000,
    gridClass: 'flex-1 h-full min-w-0',
  },
  {
    order: 2,
    label: 'Slot 2 — Right Banner',
    ratioText: '1:1',
    sizeHint: '1000 × 1000 px',
    aspectRatio: 1,
    targetWidth: 1000,
    gridClass: 'flex-1 h-full min-w-0',
  },
];

const BENTO_SLOTS = [
  {
    order: 1,
    label: 'Slot 1 — Wider Left',
    ratioText: '3:2',
    sizeHint: '1500 × 1000 px',
    aspectRatio: 3 / 2,
    targetWidth: 1500,
    gridClass: 'flex-[2] h-full min-w-0',
  },
  {
    order: 2,
    label: 'Slot 2 — Smaller Right',
    ratioText: '3:4',
    sizeHint: '900 × 1200 px',
    aspectRatio: 3 / 4,
    targetWidth: 900,
    gridClass: 'flex-1 h-full min-w-0',
  },
];

function resolveSlots(sectionBanners, slotDefs) {
  const byOrder = new Map();
  const leftovers = [];

  for (const b of sectionBanners) {
    const ord = Number(b.order);
    if (ord >= 1 && ord <= slotDefs.length && !byOrder.has(ord)) {
      byOrder.set(ord, b);
    } else {
      leftovers.push(b);
    }
  }

  let extraIdx = 0;
  const resolved = slotDefs.map((slot) => {
    let banner = byOrder.get(slot.order) || null;
    if (!banner && extraIdx < leftovers.length) {
      banner = leftovers[extraIdx];
      extraIdx += 1;
    }
    return { ...slot, banner };
  });

  const extraBanners = leftovers.slice(extraIdx);
  return { resolved, extraBanners };
}

function BentoSlotCard({ slot, onPickFile, onToggleActive, onDelete, onEditLink, busy }) {
  const { banner, label, ratioText, sizeHint, gridClass } = slot;

  return (
    <div className={gridClass}>
      <div
        className={`group relative w-full h-full rounded-xl sm:rounded-2xl overflow-hidden border-2 ${
          banner
            ? banner.isActive
              ? 'border-zinc-200 bg-zinc-100'
              : 'border-zinc-300 bg-zinc-100 opacity-65'
            : 'border-dashed border-zinc-300 hover:border-[#A8358F] bg-zinc-50 hover:bg-fuchsia-50/40'
        }`}
      >
        {banner ? (
          <>
            <img
              src={optimizeImageUrl(banner.imageUrl, 1000)}
              alt={label}
              className="w-full h-full object-cover"
            />

            {/* Click image center or Replace button to pick new file + crop */}
            <button
              type="button"
              disabled={busy}
              onClick={onPickFile}
              className="absolute inset-0 bg-black/0 group-hover:bg-black/35 flex items-center justify-center cursor-pointer"
              aria-label={`Replace ${label}`}
            >
              <span className="opacity-0 group-hover:opacity-100 px-3 py-1.5 rounded-lg bg-white/95 text-[#392063] text-xs font-bold shadow inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-[#A8358F]" />
                <span>Replace &amp; Crop</span>
              </span>
            </button>

            {/* Top-left Slot Tag + Size Ratio */}
            <div className="absolute top-2 left-2 flex flex-wrap items-center gap-1 pointer-events-none">
              <span className="px-2 py-0.5 rounded bg-[#392063]/90 text-[#FAE51E] text-[10px] font-bold">
                {label}
              </span>
              <span className="px-2 py-0.5 rounded bg-black/75 text-white text-[10px] font-semibold">
                Ratio {ratioText} ({sizeHint})
              </span>
            </div>

            {/* Bottom Floating Controls */}
            <div className="absolute bottom-2 inset-x-2 flex items-center justify-between gap-1.5 z-10">
              <button
                type="button"
                onClick={onPickFile}
                disabled={busy}
                className="px-2.5 py-1 rounded-md bg-white/95 hover:bg-white text-[#392063] text-[11px] font-bold shadow inline-flex items-center gap-1"
              >
                <Upload className="w-3 h-3 text-[#A8358F]" />
                <span>Change</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onEditLink}
                  title={`Link: ${banner.linkUrl || '/shop'}`}
                  className="px-2 py-1 rounded-md bg-white/95 text-zinc-700 text-[11px] font-semibold shadow inline-flex items-center gap-1"
                >
                  <Link2 className="w-3 h-3" />
                  <span className="hidden sm:inline max-w-[85px] truncate">
                    {banner.linkUrl || '/shop'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleActive(banner)}
                  disabled={busy}
                  title={banner.isActive ? 'Hide from store' : 'Show in store'}
                  className={`p-1.5 rounded-md shadow ${
                    banner.isActive ? 'bg-emerald-600 text-white' : 'bg-zinc-700 text-white'
                  }`}
                >
                  {banner.isActive ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(banner._id)}
                  disabled={busy}
                  title="Delete"
                  className="p-1.5 rounded-md bg-white/95 text-[#F16526] hover:bg-rose-50 shadow"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={onPickFile}
            className="w-full h-full p-3 flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-[#A8358F] shadow-xs">
              <ImagePlus className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold text-[#392063]">{label}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#392063] text-[#FAE51E] text-[10px] font-bold">
              Ratio {ratioText} &bull; {sizeHint}
            </span>
            <span className="text-[11px] text-zinc-500">Click to choose image &amp; crop</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default function AdminBanners({ banners, onReload }) {
  const fileInputRef = useRef(null);
  const [pendingTarget, setPendingTarget] = useState(null);
  const [cropState, setCropState] = useState(null); // { file, target }
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const heroBanners = useMemo(
    () => banners.filter((b) => !b.placement || b.placement === 'hero'),
    [banners]
  );

  const stripResolved = useMemo(
    () => resolveSlots(banners.filter((b) => b.placement === 'poster_strip'), STRIP_SLOTS),
    [banners]
  );

  const bentoResolved = useMemo(
    () => resolveSlots(banners.filter((b) => b.placement === 'poster_bento'), BENTO_SLOTS),
    [banners]
  );

  function triggerFilePicker(target) {
    setError('');
    setPendingTarget(target);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  }

  function handleFileSelected(e) {
    const picked = e.target.files?.[0];
    if (!picked || !pendingTarget) return;
    setCropState({ file: picked, target: pendingTarget });
  }

  async function handleConfirmUpload(finalFile, chosenLinkUrl) {
    if (!cropState?.target || !finalFile) return;
    const { placement, order, existingBanner, fieldName } = cropState.target;

    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('placement', placement);
      fd.append('order', String(order || 0));
      fd.append('linkUrl', chosenLinkUrl || '');
      fd.append('isActive', 'true');
      fd.append(fieldName || 'image', finalFile);

      if (existingBanner?._id) {
        await apiRequest(`/banners/${existingBanner._id}`, {
          method: 'PUT',
          auth: true,
          isFormData: true,
          body: fd,
        });
      } else {
        await apiRequest('/banners', {
          method: 'POST',
          auth: true,
          isFormData: true,
          body: fd,
        });
      }

      setCropState(null);
      setPendingTarget(null);
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not upload banner.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSetHeroImageUrl(banner, isMobile) {
    const label = isMobile ? 'Mobile Banner (4:5 Portrait)' : 'PC / Desktop Banner (21:8)';
    const currentUrl = isMobile ? banner?.mobileImageUrl || '' : banner?.imageUrl || '';
    const entered = window.prompt(`Paste image URL for ${label}:`, currentUrl);
    if (entered === null || !entered.trim()) return;

    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      if (banner?._id) {
        fd.append(isMobile ? 'mobileImageUrl' : 'imageUrl', entered.trim());
        await apiRequest(`/banners/${banner._id}`, {
          method: 'PUT',
          auth: true,
          isFormData: true,
          body: fd,
        });
      } else {
        fd.append('placement', 'hero');
        fd.append('order', String(heroBanners.length + 1));
        fd.append('linkUrl', '/shop');
        fd.append('isActive', 'true');
        fd.append(isMobile ? 'mobileImageUrl' : 'imageUrl', entered.trim());
        await apiRequest('/banners', {
          method: 'POST',
          auth: true,
          isFormData: true,
          body: fd,
        });
      }
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not save banner URL.');
    } finally {
      setSaving(false);
    }
  }

  async function handleClearMobileImage(banner) {
    if (!banner?._id) return;
    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('clearMobileImage', 'true');
      await apiRequest(`/banners/${banner._id}`, {
        method: 'PUT',
        auth: true,
        isFormData: true,
        body: fd,
      });
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not remove mobile image.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(banner) {
    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('isActive', String(!banner.isActive));
      await apiRequest(`/banners/${banner._id}`, {
        method: 'PUT',
        auth: true,
        isFormData: true,
        body: fd,
      });
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not update visibility.');
    } finally {
      setSaving(false);
    }
  }

  async function handleEditLink(banner) {
    const next = window.prompt(
      'Where should clicking this banner open? (e.g. /shop or /category/gift-hampers)',
      banner.linkUrl || '/shop'
    );
    if (next === null) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('linkUrl', next.trim());
      await apiRequest(`/banners/${banner._id}`, {
        method: 'PUT',
        auth: true,
        isFormData: true,
        body: fd,
      });
      await onReload();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this banner/poster?')) return;
    setSaving(true);
    try {
      await apiRequest(`/banners/${id}`, { method: 'DELETE', auth: true });
      await onReload();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Shared Hidden File Picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelected}
        className="hidden"
      />

      {error ? (
        <p className="text-xs font-medium text-[#F16526] bg-[#F16526]/10 border border-[#F16526]/30 rounded-lg p-3">
          {error}
        </p>
      ) : null}

      {/* 1. Top Hero Slider Preview & Dual PC / Mobile Upload Forms */}
      <section className="bg-white border border-zinc-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#392063]">
              1. Top Hero Banner Slider ({heroBanners.length}) — PC &amp; Mobile Ratios
            </h2>
            <p className="text-xs text-zinc-500">
              Enter separate images for PC (<strong className="text-[#392063]">{HERO_PC_SPEC.ratioText}</strong> &bull; {HERO_PC_SPEC.sizeHint}) and Mobile (<strong className="text-[#4F6043]">{HERO_MOBILE_SPEC.ratioText}</strong> &bull; {HERO_MOBILE_SPEC.sizeHint}).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                triggerFilePicker({
                  placement: 'hero',
                  fieldName: 'image',
                  order: heroBanners.length + 1,
                  label: `New PC Hero Banner (${HERO_PC_SPEC.ratioText} • ${HERO_PC_SPEC.sizeHint})`,
                  aspectRatio: HERO_PC_SPEC.aspectRatio,
                  targetWidth: HERO_PC_SPEC.targetWidth,
                  existingBanner: null,
                })
              }
              className="px-3.5 py-2 rounded-xl bg-[#392063] hover:bg-[#A8358F] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <Monitor className="w-4 h-4" />
              <span>+ Add PC Slide ({HERO_PC_SPEC.ratioText})</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                triggerFilePicker({
                  placement: 'hero',
                  fieldName: 'mobileImage',
                  order: heroBanners.length + 1,
                  label: `New Mobile Hero Banner (${HERO_MOBILE_SPEC.ratioText} • ${HERO_MOBILE_SPEC.sizeHint})`,
                  aspectRatio: HERO_MOBILE_SPEC.aspectRatio,
                  targetWidth: HERO_MOBILE_SPEC.targetWidth,
                  existingBanner: null,
                })
              }
              className="px-3.5 py-2 rounded-xl bg-[#4F6043] hover:bg-[#3A4831] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <Smartphone className="w-4 h-4" />
              <span>+ Add Mobile Slide (4:5)</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {heroBanners.map((b, idx) => (
            <div
              key={b._id}
              className={`rounded-2xl border border-zinc-200 bg-zinc-50/70 p-3 sm:p-4 space-y-3 ${
                b.isActive ? '' : 'opacity-65'
              }`}
            >
              {/* Slide Header Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-zinc-200 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2.5 py-1 rounded-full bg-[#392063] text-[#FAE51E] text-[11px] font-bold shrink-0">
                    Hero Slide {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleEditLink(b)}
                    className="text-zinc-600 hover:text-[#4F6043] inline-flex items-center gap-1 truncate"
                  >
                    <Link2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{b.linkUrl || '/shop'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => toggleActive(b)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                      b.isActive
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-zinc-100 text-zinc-600 border-zinc-300'
                    }`}
                  >
                    {b.isActive ? 'Shown' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDelete(b._id)}
                    className="p-1.5 rounded-lg border border-rose-200 bg-white text-[#F16526]"
                    title="Delete slide"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Two Forms per Slide: PC (21:8) + Mobile (4:5 Portrait) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
                {/* Form A: PC Banner Image */}
                <div className="lg:col-span-8 bg-white border border-zinc-200 rounded-xl p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#392063]">
                      <Monitor className="w-4 h-4 text-[#A8358F]" />
                      <span>Desktop / PC Banner ({HERO_PC_SPEC.ratioText} • {HERO_PC_SPEC.sizeHint})</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          triggerFilePicker({
                            placement: 'hero',
                            fieldName: 'image',
                            order: idx + 1,
                            label: `Slide ${idx + 1} PC (${HERO_PC_SPEC.ratioText} • ${HERO_PC_SPEC.sizeHint})`,
                            aspectRatio: HERO_PC_SPEC.aspectRatio,
                            targetWidth: HERO_PC_SPEC.targetWidth,
                            existingBanner: b,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-[#392063] text-white text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Upload &amp; Crop PC</span>
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleSetHeroImageUrl(b, false)}
                        className="px-2 py-1 rounded-lg border border-zinc-300 text-zinc-700 text-[11px] font-semibold"
                      >
                        Paste URL
                      </button>
                    </div>
                  </div>

                  <div className="group relative aspect-[21/8] rounded-lg overflow-hidden border border-zinc-200 bg-zinc-100">
                    <img
                      src={optimizeImageUrl(b.imageUrl, 1200)}
                      alt={`Hero Slide ${idx + 1} PC`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        triggerFilePicker({
                          placement: 'hero',
                          fieldName: 'image',
                          order: idx + 1,
                          label: `Slide ${idx + 1} PC (${HERO_PC_SPEC.ratioText} • ${HERO_PC_SPEC.sizeHint})`,
                          aspectRatio: HERO_PC_SPEC.aspectRatio,
                          targetWidth: HERO_PC_SPEC.targetWidth,
                          existingBanner: b,
                        })
                      }
                      className="absolute inset-0 bg-black/0 group-hover:bg-black/35 flex items-center justify-center cursor-pointer"
                    >
                      <span className="opacity-0 group-hover:opacity-100 px-3 py-1.5 rounded-lg bg-white text-[#392063] text-xs font-bold shadow inline-flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5 text-[#A8358F]" />
                        <span>Replace &amp; Crop PC (21:8)</span>
                      </span>
                    </button>
                  </div>
                </div>

                {/* Form B: Mobile Banner Image (4:5 Portrait) */}
                <div className="lg:col-span-4 bg-white border border-zinc-200 rounded-xl p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4F6043]">
                      <Smartphone className="w-4 h-4" />
                      <span>Mobile Banner (4:5)</span>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          triggerFilePicker({
                            placement: 'hero',
                            fieldName: 'mobileImage',
                            order: idx + 1,
                            label: `Slide ${idx + 1} Mobile (${HERO_MOBILE_SPEC.ratioText} • ${HERO_MOBILE_SPEC.sizeHint})`,
                            aspectRatio: HERO_MOBILE_SPEC.aspectRatio,
                            targetWidth: HERO_MOBILE_SPEC.targetWidth,
                            existingBanner: b,
                          })
                        }
                        className="px-2 py-1 rounded-lg bg-[#4F6043] text-white text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <Upload className="w-3 h-3" />
                        <span>{b.mobileImageUrl ? 'Change' : 'Upload 4:5'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleSetHeroImageUrl(b, true)}
                        className="px-2 py-1 rounded-lg border border-zinc-300 text-zinc-700 text-[11px] font-semibold"
                      >
                        URL
                      </button>
                      {b.mobileImageUrl ? (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleClearMobileImage(b)}
                          className="px-2 py-1 rounded-lg border border-rose-200 text-rose-600 text-[11px] font-semibold"
                        >
                          Clear
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {b.mobileImageUrl ? (
                    <div className="group relative aspect-[4/5] max-w-[180px] mx-auto rounded-lg overflow-hidden border border-zinc-200 bg-zinc-100">
                      <img
                        src={optimizeImageUrl(b.mobileImageUrl, 800)}
                        alt={`Hero Slide ${idx + 1} Mobile`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          triggerFilePicker({
                            placement: 'hero',
                            fieldName: 'mobileImage',
                            order: idx + 1,
                            label: `Slide ${idx + 1} Mobile (${HERO_MOBILE_SPEC.ratioText} • ${HERO_MOBILE_SPEC.sizeHint})`,
                            aspectRatio: HERO_MOBILE_SPEC.aspectRatio,
                            targetWidth: HERO_MOBILE_SPEC.targetWidth,
                            existingBanner: b,
                          })
                        }
                        className="absolute inset-0 bg-black/0 group-hover:bg-black/35 flex items-center justify-center cursor-pointer"
                      >
                        <span className="opacity-0 group-hover:opacity-100 px-2.5 py-1 rounded-lg bg-white text-[#4F6043] text-[11px] font-bold shadow">
                          Replace 4:5
                        </span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        triggerFilePicker({
                          placement: 'hero',
                          fieldName: 'mobileImage',
                          order: idx + 1,
                          label: `Slide ${idx + 1} Mobile (${HERO_MOBILE_SPEC.ratioText} • ${HERO_MOBILE_SPEC.sizeHint})`,
                          aspectRatio: HERO_MOBILE_SPEC.aspectRatio,
                          targetWidth: HERO_MOBILE_SPEC.targetWidth,
                          existingBanner: b,
                        })
                      }
                      className="w-full aspect-[4/5] max-w-[180px] mx-auto rounded-lg border-2 border-dashed border-[#B5C2AA] hover:border-[#4F6043] bg-[#F4F7F1] flex flex-col items-center justify-center gap-1.5 p-3 text-center cursor-pointer"
                    >
                      <Smartphone className="w-5 h-5 text-[#4F6043]" />
                      <span className="text-[11px] font-bold text-[#26331F]">
                        Add Mobile Ratio
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#4F6043] text-white text-[10px] font-bold">
                        4:5 (1080×1350)
                      </span>
                      <span className="text-[10px] text-zinc-500">
                        Optional (uses PC image if empty)
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Click-to-upload Dual Quick Creator Slots */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50 p-4 flex flex-col items-center justify-center gap-2 text-center">
              <Monitor className="w-6 h-6 text-[#A8358F]" />
              <span className="text-xs font-bold text-[#392063]">
                New Hero Slide — PC Form ({HERO_PC_SPEC.ratioText})
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#392063] text-[#FAE51E] text-[10px] font-bold">
                {HERO_PC_SPEC.ratioText} &bull; {HERO_PC_SPEC.sizeHint}
              </span>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    triggerFilePicker({
                      placement: 'hero',
                      fieldName: 'image',
                      order: heroBanners.length + 1,
                      label: `New PC Hero Slide (${HERO_PC_SPEC.ratioText} • ${HERO_PC_SPEC.sizeHint})`,
                      aspectRatio: HERO_PC_SPEC.aspectRatio,
                      targetWidth: HERO_PC_SPEC.targetWidth,
                      existingBanner: null,
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#392063] text-white text-[11px] font-bold cursor-pointer"
                >
                  Choose &amp; Crop File
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSetHeroImageUrl(null, false)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-zinc-300 text-zinc-700 text-[11px] font-semibold cursor-pointer"
                >
                  Paste URL
                </button>
              </div>
            </div>

            <div className="rounded-xl border-2 border-dashed border-[#B5C2AA] bg-[#F4F7F1] p-4 flex flex-col items-center justify-center gap-2 text-center">
              <Smartphone className="w-6 h-6 text-[#4F6043]" />
              <span className="text-xs font-bold text-[#26331F]">
                New Hero Slide — Mobile Form (4:5)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#4F6043] text-white text-[10px] font-bold">
                4:5 Portrait &bull; {HERO_MOBILE_SPEC.sizeHint}
              </span>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    triggerFilePicker({
                      placement: 'hero',
                      fieldName: 'mobileImage',
                      order: heroBanners.length + 1,
                      label: `New Mobile Hero Slide (${HERO_MOBILE_SPEC.ratioText} • ${HERO_MOBILE_SPEC.sizeHint})`,
                      aspectRatio: HERO_MOBILE_SPEC.aspectRatio,
                      targetWidth: HERO_MOBILE_SPEC.targetWidth,
                      existingBanner: null,
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#4F6043] text-white text-[11px] font-bold cursor-pointer"
                >
                  Choose &amp; Crop File
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSetHeroImageUrl(null, true)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-[#B5C2AA] text-[#26331F] text-[11px] font-semibold cursor-pointer"
                >
                  Paste URL
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Exact Live Preview: 2 Equal Side-by-Side Banners (Above Best Sellers) */}
      <section className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#392063]">
            2. Above Best Sellers — 2 Equal Horizontal Banners
          </h2>
          <p className="text-xs text-zinc-500">
            Both boxes have the exact same width &amp; height. Recommended proportion:{' '}
            <strong className="text-[#392063]">1:1 (1000 × 1000 px)</strong> per banner.
          </p>
        </div>

        <div className="flex flex-row gap-2 sm:gap-4 h-[210px] sm:h-[300px] lg:h-[380px]">
          {stripResolved.resolved.map((slot) => (
            <BentoSlotCard
              key={slot.order}
              slot={slot}
              busy={saving}
              onPickFile={() =>
                triggerFilePicker({
                  placement: 'poster_strip',
                  order: slot.order,
                  label: `${slot.label} (${slot.ratioText} • ${slot.sizeHint})`,
                  aspectRatio: slot.aspectRatio,
                  targetWidth: slot.targetWidth,
                  existingBanner: slot.banner,
                })
              }
              onToggleActive={toggleActive}
              onDelete={handleDelete}
              onEditLink={() => slot.banner && handleEditLink(slot.banner)}
            />
          ))}
        </div>
      </section>

      {/* 3. Exact Live Preview: 2 Horizontal Banners — Wider Left + Smaller Right (Above Featured Gifts) */}
      <section className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#392063]">
            3. Above Featured Gifts — 2 Horizontal Banners (Wider Left + Smaller Right)
          </h2>
          <p className="text-xs text-zinc-500">
            Recommended proportions: <strong className="text-[#392063]">3:2 (1500 × 1000 px)</strong> left &bull;{' '}
            <strong className="text-[#392063]">3:4 (900 × 1200 px)</strong> right.
          </p>
        </div>

        <div className="flex flex-row gap-2 sm:gap-4 h-[200px] sm:h-[310px] lg:h-[380px]">
          {bentoResolved.resolved.map((slot) => (
            <BentoSlotCard
              key={slot.order}
              slot={slot}
              busy={saving}
              onPickFile={() =>
                triggerFilePicker({
                  placement: 'poster_bento',
                  order: slot.order,
                  label: `${slot.label} (${slot.ratioText} • ${slot.sizeHint})`,
                  aspectRatio: slot.aspectRatio,
                  targetWidth: slot.targetWidth,
                  existingBanner: slot.banner,
                })
              }
              onToggleActive={toggleActive}
              onDelete={handleDelete}
              onEditLink={() => slot.banner && handleEditLink(slot.banner)}
            />
          ))}
        </div>
      </section>

      {/* Any Extra Posters Beyond Bento Slots (so nothing is ever hidden) */}
      {stripResolved.extraBanners.length > 0 || bentoResolved.extraBanners.length > 0 ? (
        <section className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#392063]">Extra Posters</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[...stripResolved.extraBanners, ...bentoResolved.extraBanners].map((b) => (
              <div
                key={b._id}
                className="border border-zinc-200 rounded-xl overflow-hidden flex flex-col"
              >
                <img
                  src={optimizeImageUrl(b.imageUrl, 500)}
                  alt="Extra poster"
                  className="aspect-[4/3] w-full object-cover bg-zinc-100"
                />
                <div className="p-2 flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => toggleActive(b)}
                    className="text-[11px] font-semibold text-zinc-700"
                  >
                    {b.isActive ? 'Shown' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(b._id)}
                    className="p-1 text-[#F16526]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Crop Modal */}
      {cropState ? (
        <BannerCropModal
          file={cropState.file}
          slotLabel={cropState.target.label}
          aspectRatio={cropState.target.aspectRatio}
          targetWidth={cropState.target.targetWidth}
          initialLinkUrl={cropState.target.existingBanner?.linkUrl || '/shop'}
          onCancel={() => {
            setCropState(null);
            setPendingTarget(null);
          }}
          onConfirm={handleConfirmUpload}
        />
      ) : null}
    </div>
  );
}
