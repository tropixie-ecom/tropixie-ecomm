import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { apiRequest, optimizeImageUrl } from '../../services/api';

const PLACEMENT_LABELS = {
  hero: 'Top Hero Banner',
  poster_strip: 'Mid-Page 4-Poster Grid',
  poster_bento: 'Bento Collage Poster',
};

export default function AdminBanners({ banners, onReload }) {
  const [placement, setPlacement] = useState('hero');
  const [linkUrl, setLinkUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!file && !imageUrl.trim()) {
      setError('Please upload a banner/poster image or paste an image URL.');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('placement', placement);
      fd.append('linkUrl', linkUrl.trim());
      if (file) fd.append('image', file);
      if (imageUrl.trim()) fd.append('imageUrl', imageUrl.trim());

      await apiRequest('/banners', {
        method: 'POST',
        auth: true,
        isFormData: true,
        body: fd,
      });

      setPlacement('hero');
      setLinkUrl('');
      setImageUrl('');
      setFile(null);
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not upload banner.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(banner) {
    const fd = new FormData();
    fd.append('isActive', String(!banner.isActive));
    await apiRequest(`/banners/${banner._id}`, {
      method: 'PUT',
      auth: true,
      isFormData: true,
      body: fd,
    });
    await onReload();
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this banner/poster?')) return;
    await apiRequest(`/banners/${id}`, { method: 'DELETE', auth: true });
    await onReload();
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3"
      >
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#141628]">
            Upload Banner or Promo Poster (Image Only)
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Banners display pure images with no text overlay and link directly to All Gifts (`/shop`)
            by default.
          </p>
        </div>

        {error ? (
          <p className="text-xs font-medium text-[#F26727] bg-[#F26727]/10 border border-[#F26727]/30 rounded-lg p-2.5">
            {error}
          </p>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Display Section *
            </label>
            <select
              value={placement}
              onChange={(e) => setPlacement(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white font-medium"
            >
              <option value="hero">Top Hero Slider (Full Width Banner)</option>
              <option value="poster_strip">Mid-Page 4-Poster Grid</option>
              <option value="poster_bento">Bento Collage Poster Grid (1 Big + 2 Side)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Click Destination (optional — defaults to /shop)
            </label>
            <input
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="/shop or /category/gift-hampers"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Image File (Cloudinary) *
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-xs border border-zinc-300 rounded-lg p-1.5"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Or Image URL
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="min-h-[42px] px-5 rounded-xl bg-[#141628] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? 'Uploading...' : 'Add Banner / Poster'}</span>
        </button>
      </form>

      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-[#141628]">
          Active &amp; Saved Banners &amp; Posters ({banners.length})
        </h3>
        {banners.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-6 text-center text-sm text-zinc-500">
            No banners uploaded yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {banners.map((b) => (
              <div
                key={b._id}
                className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div className="relative">
                  <img
                    src={optimizeImageUrl(b.imageUrl, 700)}
                    alt="Banner"
                    className="w-full aspect-[16/9] object-cover bg-zinc-100"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#141628]/90 text-[#FCD829] text-[10px] font-bold">
                    {PLACEMENT_LABELS[b.placement || 'hero'] || 'Top Hero Banner'}
                  </span>
                </div>
                <div className="p-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-zinc-500 truncate">
                    Links to: {b.linkUrl || '/shop'}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleActive(b)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold border ${
                        b.isActive
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-zinc-100 text-zinc-600 border-zinc-300'
                      }`}
                    >
                      {b.isActive ? 'Shown' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(b._id)}
                      className="p-1.5 rounded border border-rose-200 text-[#F26727]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
