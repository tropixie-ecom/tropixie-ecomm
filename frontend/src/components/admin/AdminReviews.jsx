import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { apiRequest, optimizeImageUrl } from '../../services/api';

export default function AdminReviews({ reviews, onReload }) {
  const [customerName, setCustomerName] = useState('');
  const [note, setNote] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!file && !imageUrl.trim()) {
      setError('Please upload a WhatsApp screenshot image or paste an image URL.');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('customerName', customerName.trim());
      fd.append('note', note.trim());
      if (file) fd.append('image', file);
      if (imageUrl.trim()) fd.append('imageUrl', imageUrl.trim());

      await apiRequest('/reviews', {
        method: 'POST',
        auth: true,
        isFormData: true,
        body: fd,
      });

      setCustomerName('');
      setNote('');
      setImageUrl('');
      setFile(null);
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not upload review screenshot.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this review screenshot?')) return;
    await apiRequest(`/reviews/${id}`, { method: 'DELETE', auth: true });
    await onReload();
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3"
      >
        <h2 className="text-sm sm:text-base font-bold text-zinc-900">
          Upload WhatsApp Review Screenshot (Cloudinary)
        </h2>

        {error ? (
          <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
            {error}
          </p>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              WhatsApp Screenshot Image *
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
              Or Screenshot Image URL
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
              Customer Name (optional)
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Priya S."
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Short Note (optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Loved the anniversary hamper!"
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
          <span>{saving ? 'Uploading...' : 'Upload Review'}</span>
        </button>
      </form>

      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-zinc-900">
          Uploaded Reviews ({reviews.length})
        </h3>
        {reviews.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-6 text-center text-sm text-zinc-500">
            No WhatsApp review screenshots uploaded yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {reviews.map((rev) => (
              <div
                key={rev._id}
                className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <img
                  src={optimizeImageUrl(rev.imageUrl, 400)}
                  alt={rev.customerName || 'Review'}
                  className="w-full aspect-[3/4] object-cover bg-zinc-100"
                />
                <div className="p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-900 truncate">
                      {rev.customerName || 'WhatsApp Review'}
                    </p>
                    {rev.note ? (
                      <p className="text-[11px] text-zinc-500 truncate">{rev.note}</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(rev._id)}
                    className="p-1.5 rounded border border-rose-200 text-rose-600 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
