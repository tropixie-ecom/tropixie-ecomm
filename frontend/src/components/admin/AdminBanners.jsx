import { Eye, EyeOff, ImagePlus, Link2, Plus, Trash2, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { apiRequest, optimizeImageUrl } from '../../services/api';
import BannerCropModal from './BannerCropModal';

const HERO_SPEC = {
  ratioText: '21:8',
  sizeHint: '1680 × 640 px',
  aspectRatio: 21 / 8,
  targetWidth: 1680,
};

const STRIP_SLOTS = [
  {
    order: 1,
    label: 'Slot 1 — Left Banner',
    ratioText: '5:4',
    sizeHint: '1000 × 800 px',
    aspectRatio: 5 / 4,
    targetWidth: 1000,
    gridClass: 'aspect-square sm:aspect-[5/4]',
  },
  {
    order: 2,
    label: 'Slot 2 — Middle Banner',
    ratioText: '5:4',
    sizeHint: '1000 × 800 px',
    aspectRatio: 5 / 4,
    targetWidth: 1000,
    gridClass: 'aspect-square sm:aspect-[5/4]',
  },
  {
    order: 3,
    label: 'Slot 3 — Right Banner',
    ratioText: '5:4',
    sizeHint: '1000 × 800 px',
    aspectRatio: 5 / 4,
    targetWidth: 1000,
    gridClass: 'aspect-square sm:aspect-[5/4]',
  },
];

const BENTO_SLOTS = [
  {
    order: 1,
    label: 'Slot 1 — Big Hero Left',
    ratioText: '16:10',
    sizeHint: '1280 × 800 px',
    aspectRatio: 16 / 10,
    targetWidth: 1280,
    gridClass: 'lg:col-span-8 lg:row-span-2 aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto h-full',
  },
  {
    order: 2,
    label: 'Slot 2 — Top Right',
    ratioText: '16:10',
    sizeHint: '960 × 600 px',
    aspectRatio: 16 / 10,
    targetWidth: 960,
    gridClass: 'aspect-[4/3] lg:aspect-auto h-full',
  },
  {
    order: 3,
    label: 'Slot 3 — Bottom Right',
    ratioText: '16:10',
    sizeHint: '960 × 600 px',
    aspectRatio: 16 / 10,
    targetWidth: 960,
    gridClass: 'aspect-[4/3] lg:aspect-auto h-full',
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
    const { placement, order, existingBanner } = cropState.target;

    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('placement', placement);
      fd.append('order', String(order || 0));
      fd.append('linkUrl', chosenLinkUrl || '');
      fd.append('isActive', 'true');
      fd.append('image', finalFile);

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

      {/* 1. Top Hero Slider Preview & Upload */}
      <section className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#392063]">
              1. Top Hero Banner Slider ({heroBanners.length})
            </h2>
            <p className="text-xs text-zinc-500">
              Recommended proportion: <strong className="text-[#392063]">{HERO_SPEC.ratioText}</strong> ({HERO_SPEC.sizeHint}). Click any slide to replace &amp; crop.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() =>
              triggerFilePicker({
                placement: 'hero',
                order: heroBanners.length + 1,
                label: `Top Hero Banner (${HERO_SPEC.ratioText} • ${HERO_SPEC.sizeHint})`,
                aspectRatio: HERO_SPEC.aspectRatio,
                targetWidth: HERO_SPEC.targetWidth,
                existingBanner: null,
              })
            }
            className="px-3.5 py-2 rounded-xl bg-[#392063] hover:bg-[#A8358F] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>Add Hero Slide</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {heroBanners.map((b, idx) => (
            <div
              key={b._id}
              className={`group relative rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100 ${
                b.isActive ? '' : 'opacity-65'
              }`}
            >
              <div className="relative aspect-[21/8]">
                <img
                  src={optimizeImageUrl(b.imageUrl, 1200)}
                  alt={`Hero Slide ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    triggerFilePicker({
                      placement: 'hero',
                      order: idx + 1,
                      label: `Hero Slide ${idx + 1} (${HERO_SPEC.ratioText} • ${HERO_SPEC.sizeHint})`,
                      aspectRatio: HERO_SPEC.aspectRatio,
                      targetWidth: HERO_SPEC.targetWidth,
                      existingBanner: b,
                    })
                  }
                  className="absolute inset-0 bg-black/0 group-hover:bg-black/35 flex items-center justify-center cursor-pointer"
                >
                  <span className="opacity-0 group-hover:opacity-100 px-3 py-1.5 rounded-lg bg-white text-[#392063] text-xs font-bold shadow inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-[#A8358F]" />
                    <span>Replace &amp; Crop</span>
                  </span>
                </button>
                <div className="absolute top-2 left-2 flex items-center gap-1 pointer-events-none">
                  <span className="px-2 py-0.5 rounded bg-[#392063]/90 text-[#FAE51E] text-[10px] font-bold">
                    Slide {idx + 1}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-black/75 text-white text-[10px] font-semibold">
                    {HERO_SPEC.ratioText} ({HERO_SPEC.sizeHint})
                  </span>
                </div>
              </div>

              <div className="p-2.5 bg-white flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleEditLink(b)}
                  className="text-zinc-600 hover:text-[#A8358F] inline-flex items-center gap-1 truncate"
                >
                  <Link2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{b.linkUrl || '/shop'}</span>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      triggerFilePicker({
                        placement: 'hero',
                        order: idx + 1,
                        label: `Hero Slide ${idx + 1} (${HERO_SPEC.ratioText} • ${HERO_SPEC.sizeHint})`,
                        aspectRatio: HERO_SPEC.aspectRatio,
                        targetWidth: HERO_SPEC.targetWidth,
                        existingBanner: b,
                      })
                    }
                    className="px-2 py-1 rounded text-[11px] font-semibold border border-zinc-300 text-[#392063] inline-flex items-center gap-1"
                  >
                    <Upload className="w-3 h-3 text-[#A8358F]" />
                    <span>Change</span>
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => toggleActive(b)}
                    className={`px-2 py-1 rounded text-[11px] font-semibold border ${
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
                    className="p-1.5 rounded border border-rose-200 text-[#F16526]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Click-to-upload new Hero Banner Slot */}
          <button
            type="button"
            disabled={saving}
            onClick={() =>
              triggerFilePicker({
                placement: 'hero',
                order: heroBanners.length + 1,
                label: `New Hero Slide (${HERO_SPEC.ratioText} • ${HERO_SPEC.sizeHint})`,
                aspectRatio: HERO_SPEC.aspectRatio,
                targetWidth: HERO_SPEC.targetWidth,
                existingBanner: null,
              })
            }
            className="aspect-[21/8] rounded-xl border-2 border-dashed border-zinc-300 hover:border-[#A8358F] bg-zinc-50 hover:bg-fuchsia-50/40 flex flex-col items-center justify-center gap-1.5 text-center p-4 cursor-pointer"
          >
            <ImagePlus className="w-6 h-6 text-[#A8358F]" />
            <span className="text-xs font-bold text-[#392063]">
              Click to Upload New Hero Slide
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#392063] text-[#FAE51E] text-[10px] font-bold">
              Ratio {HERO_SPEC.ratioText} &bull; {HERO_SPEC.sizeHint}
            </span>
          </button>
        </div>
      </section>

      {/* 2. Exact Live Preview: 3 Equal Side-by-Side Banners (Above Best Sellers) */}
      <section className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#392063]">
            2. Above Best Sellers — 3 Equal Banners Side by Side
          </h2>
          <p className="text-xs text-zinc-500">
            Recommended proportion: <strong className="text-[#392063]">5:4 (1000 × 800 px)</strong> per card. Click any box below to choose an image &amp; crop.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4">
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

      {/* 3. Exact Live Bento Preview: Poster Bento Collage (Below Best Sellers) */}
      <section className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#392063]">
            3. Below Best Sellers — 3-Box Bento Collage
          </h2>
          <p className="text-xs text-zinc-500">
            Recommended proportions: <strong className="text-[#392063]">16:10 (1280 × 800 px)</strong> left &bull; <strong className="text-[#392063]">16:10 (960 × 600 px)</strong> right stack.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-2 gap-2.5 sm:gap-4 lg:h-[360px]">
          <BentoSlotCard
            slot={bentoResolved.resolved[0]}
            busy={saving}
            onPickFile={() =>
              triggerFilePicker({
                placement: 'poster_bento',
                order: 1,
                label: `${bentoResolved.resolved[0].label} (${bentoResolved.resolved[0].ratioText} • ${bentoResolved.resolved[0].sizeHint})`,
                aspectRatio: bentoResolved.resolved[0].aspectRatio,
                targetWidth: bentoResolved.resolved[0].targetWidth,
                existingBanner: bentoResolved.resolved[0].banner,
              })
            }
            onToggleActive={toggleActive}
            onDelete={handleDelete}
            onEditLink={() =>
              bentoResolved.resolved[0].banner &&
              handleEditLink(bentoResolved.resolved[0].banner)
            }
          />

          <div className="lg:col-span-4 lg:row-span-2 grid grid-cols-2 lg:grid-cols-1 lg:grid-rows-2 gap-2.5 sm:gap-4 h-full">
            {bentoResolved.resolved.slice(1, 3).map((slot) => (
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
