import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { apiRequest, optimizeImageUrl } from '../../services/api';

export default function AdminBanners({ banners, onReload }) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [promoBadge, setPromoBadge] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!file && !imageUrl.trim()) {
      setError('Please upload a banner image or paste an image URL.');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('subtitle', subtitle.trim());
      fd.append('promoBadge', promoBadge.trim());
      fd.append('linkUrl', linkUrl.trim());
      if (file) fd.append('image', file);
      if (imageUrl.trim()) fd.append('imageUrl', imageUrl.trim());

      await apiRequest('/banners', {
        method: 'POST',
        auth: true,
        isFormData: true,
        body: fd,
      });

      setTitle('');
      setSubtitle('');
      setPromoBadge('');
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
    if (!window.confirm('Delete this banner?')) return;
    await apiRequest(`/banners/${id}`, { method: 'DELETE', auth: true });
    await onReload();
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3"
      >
        <h2 className="text-sm sm:text-base font-bold text-zinc-900">
          Upload Homepage Banner (Cloudinary)
        </h2>

        {error ? (
          <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
            {error}
          </p>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Banner Image File *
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
              Or Banner Image URL
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Promo Badge (optional)
            </label>
            <input
              type="text"
              value={promoBadge}
              onChange={(e) => setPromoBadge(e.target.value)}
              placeholder="e.g. 50% OFF FESTIVE SALE"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Heading Title (optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Diwali Gift Hampers"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Subtitle (optional)
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Short promo line"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Click Link URL (optional)
            </label>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="min-h-[42px] px-5 rounded-xl bg-zinc-900 text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? 'Uploading...' : 'Add Banner'}</span>
        </button>
      </form>

      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-zinc-900">Active &amp; Saved Banners ({banners.length})</h3>
        {banners.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-6 text-center text-sm text-zinc-500">
            No banners uploaded yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {banners.map((b) => (
              <div
                key={b._id}
                className="bg-white border border-zinc-200 rounded-xl overflow-hidden"
              >
                <img
                  src={optimizeImageUrl(b.imageUrl, 700)}
                  alt={b.title || 'Banner'}
                  className="w-full aspect-[16/9] object-cover bg-zinc-100"
                />
                <div className="p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-zinc-900 truncate">
                      {b.title || 'Banner Slide'}
                    </p>
                    {b.promoBadge ? (
                      <p className="text-xs font-semibold text-rose-600">{b.promoBadge}</p>
                    ) : null}
                  </div>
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
                      className="p-1.5 rounded border border-rose-200 text-rose-600"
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
