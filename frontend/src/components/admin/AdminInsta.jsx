import { ExternalLink, Film, Instagram, Plus, Trash2, Youtube } from 'lucide-react';
import { useState } from 'react';
import { apiRequest, optimizeImageUrl } from '../../services/api';
import { parseReelMedia } from '../../utils/reelMedia';

export default function AdminInsta({ posts, onReload }) {
  const [postUrl, setPostUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const previewMedia =
    postUrl.trim() || videoUrl.trim()
      ? parseReelMedia({ postUrl: postUrl.trim(), videoUrl: videoUrl.trim() })
      : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!postUrl.trim() && !videoUrl.trim() && !videoFile) {
      setError('Provide an Instagram Reel / YouTube Shorts URL, or upload an MP4 video.');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      if (postUrl.trim()) fd.append('postUrl', postUrl.trim());
      if (videoUrl.trim()) fd.append('videoUrl', videoUrl.trim());
      if (videoFile) fd.append('video', videoFile);
      fd.append('caption', caption.trim());
      if (previewMedia?.platform) {
        fd.append('platform', previewMedia.platform);
      }
      if (file) fd.append('image', file);
      if (imageUrl.trim()) fd.append('imageUrl', imageUrl.trim());

      await apiRequest('/insta', {
        method: 'POST',
        auth: true,
        isFormData: true,
        body: fd,
      });

      setPostUrl('');
      setVideoUrl('');
      setVideoFile(null);
      setCaption('');
      setImageUrl('');
      setFile(null);
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not add Reel / Short.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Remove this Reel / Short?')) return;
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
            <h2 className="text-sm sm:text-base font-bold text-zinc-900">
              Add Instagram Reel, YouTube Short, or Auto-Play Video
            </h2>
            <p className="text-xs text-zinc-500">
              For silent auto-play on the homepage, upload the short MP4 clip above or paste a YouTube Shorts URL (Instagram blocks third-party auto-play on embed links).
            </p>
          </div>
          {previewMedia ? (
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${
                previewMedia.platform === 'youtube'
                  ? 'bg-red-100 text-red-700'
                  : previewMedia.platform === 'video'
                  ? 'bg-zinc-900 text-[#FCD829]'
                  : 'bg-pink-100 text-[#811F69]'
              }`}
            >
              {previewMedia.platform === 'youtube' ? (
                <Youtube className="w-3.5 h-3.5" />
              ) : previewMedia.platform === 'video' ? (
                <Film className="w-3.5 h-3.5" />
              ) : (
                <Instagram className="w-3.5 h-3.5" />
              )}
              <span>Detected: {previewMedia.label}</span>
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
              Instagram Reel or YouTube Shorts URL
            </label>
            <input
              type="url"
              value={postUrl}
              onChange={(e) => setPostUrl(e.target.value)}
              placeholder="https://youtube.com/shorts/... or https://instagram.com/reel/..."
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
              Upload MP4/WebM Clip (plays muted on homepage, optional)
            </label>
            <input
              type="file"
              accept="video/*"
              onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
              className="w-full text-xs border border-zinc-300 rounded-lg p-1.5"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Or Direct MP4 / Video URL (optional)
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://.../reel.mp4"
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
              Or Thumbnail URL (optional — auto for YouTube)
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
          <span>{saving ? 'Uploading...' : 'Add Reel / Short'}</span>
        </button>
      </form>

      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-zinc-900">
          Reels &amp; YouTube Shorts ({posts.length})
        </h3>
        {posts.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-6 text-center text-sm text-zinc-500">
            No reels or YouTube Shorts added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {posts.map((post) => {
              const media = parseReelMedia(post);
              const thumb = post.thumbnailUrl || media.autoThumbnail || '';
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
                      <div
                        className={`w-14 h-14 rounded-lg flex items-center justify-center shrink-0 ${
                          media.platform === 'youtube'
                            ? 'bg-red-100 text-red-600'
                            : media.isDirectVideo
                            ? 'bg-zinc-900 text-[#FCD829]'
                            : 'bg-pink-100 text-pink-600'
                        }`}
                      >
                        {media.platform === 'youtube' ? (
                          <Youtube className="w-6 h-6" />
                        ) : media.isDirectVideo ? (
                          <Film className="w-6 h-6" />
                        ) : (
                          <Instagram className="w-6 h-6" />
                        )}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            media.platform === 'youtube'
                              ? 'bg-red-100 text-red-700'
                              : media.platform === 'video'
                              ? 'bg-zinc-900 text-[#FCD829]'
                              : 'bg-pink-100 text-[#811F69]'
                          }`}
                        >
                          {media.shortLabel}
                        </span>
                        <p className="text-xs font-semibold text-zinc-900 truncate">
                          {post.caption || media.label}
                        </p>
                      </div>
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
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
