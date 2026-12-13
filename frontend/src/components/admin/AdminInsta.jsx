import { ExternalLink, Instagram, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { apiRequest, optimizeImageUrl } from '../../services/api';

export default function AdminInsta({ posts, onReload }) {
  const [postUrl, setPostUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!postUrl.trim()) {
      setError('Instagram link is required.');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('postUrl', postUrl.trim());
      fd.append('caption', caption.trim());
      if (file) fd.append('image', file);
      if (imageUrl.trim()) fd.append('imageUrl', imageUrl.trim());

      await apiRequest('/insta', {
        method: 'POST',
        auth: true,
        isFormData: true,
        body: fd,
      });

      setPostUrl('');
      setCaption('');
      setImageUrl('');
      setFile(null);
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not add Instagram link.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Remove this Instagram link?')) return;
    await apiRequest(`/insta/${id}`, { method: 'DELETE', auth: true });
    await onReload();
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3"
      >
        <h2 className="text-sm sm:text-base font-bold text-zinc-900">
          Add Instagram Post / Reel Link
        </h2>

        {error ? (
          <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
            {error}
          </p>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Instagram Post / Reel URL *
            </label>
            <input
              type="url"
              required
              value={postUrl}
              onChange={(e) => setPostUrl(e.target.value)}
              placeholder="https://www.instagram.com/reel/..."
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Short Caption (optional)
            </label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g. Custom birthday hamper unboxing"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Cover Thumbnail Image (optional, Cloudinary)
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
              Or Thumbnail URL (optional)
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
          className="min-h-[42px] px-5 rounded-xl bg-zinc-900 text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? 'Adding...' : 'Add Instagram Link'}</span>
        </button>
      </form>

      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-zinc-900">
          Instagram Links ({posts.length})
        </h3>
        {posts.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-6 text-center text-sm text-zinc-500">
            No Instagram links added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {posts.map((post) => (
              <div
                key={post._id}
                className="bg-white border border-zinc-200 rounded-xl p-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {post.thumbnailUrl ? (
                    <img
                      src={optimizeImageUrl(post.thumbnailUrl, 120)}
                      alt=""
                      className="w-14 h-14 rounded-lg object-cover bg-zinc-100 shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center shrink-0">
                      <Instagram className="w-6 h-6" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-900 truncate">
                      {post.caption || 'Instagram Post'}
                    </p>
                    <a
                      href={post.postUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-pink-600 inline-flex items-center gap-1 mt-0.5 truncate max-w-full"
                    >
                      <span className="truncate">{post.postUrl}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(post._id)}
                  className="p-2 rounded-lg border border-rose-200 text-rose-600 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
