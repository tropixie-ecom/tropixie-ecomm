import { ExternalLink, Plus, Trash2, Youtube } from 'lucide-react';
import { useState } from 'react';
import { apiRequest, optimizeImageUrl } from '../../services/api';
import { parseShortMedia } from '../../utils/reelMedia';

export default function AdminInsta({ posts, onReload }) {
  const [postUrl, setPostUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const previewMedia = postUrl.trim() ? parseShortMedia(postUrl.trim()) : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!postUrl.trim() || !previewMedia?.isValid) {
      setError('Please enter a valid YouTube Shorts URL (e.g. https://youtube.com/shorts/...).');
      return;
    }

    setSaving(true);
    try {
      await apiRequest('/insta', {
        method: 'POST',
        auth: true,
        body: {
          postUrl: postUrl.trim(),
          caption: caption.trim(),
        },
      });

      setPostUrl('');
      setCaption('');
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not add YouTube Short.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Remove this Short?')) return;
    await apiRequest(`/insta/${id}`, { method: 'DELETE', auth: true });
    await onReload();
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-zinc-900">Add YouTube Short</h2>
            <p className="text-xs text-zinc-500">
              Shorts auto-play silently on your store cards and open with sound when tapped.
            </p>
          </div>

          {previewMedia?.isValid ? (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 bg-[#ED1C25]/10 text-[#AC1F23]">
              <Youtube className="w-3.5 h-3.5" />
              <span>Valid YouTube Short</span>
            </span>
          ) : null}
        </div>

        {error ? (
          <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
            {error}
          </p>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              YouTube Shorts URL *
            </label>
            <input
              type="url"
              required
              value={postUrl}
              onChange={(e) => setPostUrl(e.target.value)}
              placeholder="https://youtube.com/shorts/..."
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Short Title / Caption (optional)
            </label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g. Custom birthday hamper unboxing"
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
          <span>{saving ? 'Adding...' : 'Add YouTube Short'}</span>
        </button>
      </form>

      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-zinc-900">YouTube Shorts ({posts.length})</h3>
        {posts.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-6 text-center text-sm text-zinc-500">
            No YouTube Shorts added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {posts.map((post) => {
              const media = parseShortMedia(post);
              const thumb = media.thumbnailUrl || post.thumbnailUrl || '';
              return (
                <div
                  key={post._id}
                  className="bg-white border border-zinc-200 rounded-xl p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {thumb ? (
                      <img
                        src={optimizeImageUrl(thumb, 120)}
                        alt=""
                        className="w-14 h-14 rounded-lg object-cover bg-zinc-100 shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-lg bg-[#ED1C25]/10 text-[#ED1C25] flex items-center justify-center shrink-0">
                        <Youtube className="w-6 h-6" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {media.isValid ? (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#ED1C25]/10 text-[#AC1F23]">
                            Shorts
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-zinc-200 text-zinc-700">
                            Old Link (Hidden)
                          </span>
                        )}
                        <p className="text-xs font-semibold text-zinc-900 truncate">
                          {post.caption || 'YouTube Short'}
                        </p>
                      </div>
                      <a
                        href={post.postUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-[#AC1F23] inline-flex items-center gap-1 mt-0.5 truncate max-w-full"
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
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
