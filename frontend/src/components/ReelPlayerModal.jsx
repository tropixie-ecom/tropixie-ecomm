import { ExternalLink, Film, Instagram, X, Youtube } from 'lucide-react';
import { optimizeImageUrl } from '../services/api';
import { parseReelMedia } from '../utils/reelMedia';

export default function ReelPlayerModal({ post, onClose }) {
  if (!post) return null;

  const media = parseReelMedia(post);
  const thumb = post.thumbnailUrl || media.autoThumbnail || '';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[390px] bg-[#141628] text-white rounded-2xl overflow-hidden border border-zinc-700 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-3.5 py-2.5 bg-[#141628] border-b border-zinc-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 shrink-0 ${
                media.platform === 'youtube'
                  ? 'bg-red-600 text-white'
                  : media.platform === 'video'
                  ? 'bg-[#FBBB33] text-[#141628]'
                  : 'bg-[#811F69] text-white'
              }`}
            >
              {media.platform === 'youtube' ? (
                <Youtube className="w-3 h-3" />
              ) : media.platform === 'video' ? (
                <Film className="w-3 h-3" />
              ) : (
                <Instagram className="w-3 h-3" />
              )}
              <span>{media.label}</span>
            </span>
            {post.caption ? (
              <p className="text-xs font-medium text-zinc-200 truncate">{post.caption}</p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 9:16 Video Player with Sound & Controls */}
        <div
          className={`relative aspect-[9/16] max-h-[75vh] w-full ${
            media.isDirectVideo || media.platform === 'youtube' ? 'bg-black' : 'bg-white overflow-y-auto'
          }`}
        >
          {media.isDirectVideo ? (
            <video
              src={media.videoUrl}
              controls
              autoPlay
              playsInline
              className="w-full h-full object-contain bg-black"
            />
          ) : media.embedUrl ? (
            <iframe
              src={media.embedUrl}
              title={post.caption || media.label}
              className={`w-full border-0 ${
                media.platform === 'youtube'
                  ? 'h-full bg-black'
                  : 'h-full min-h-[520px] bg-white'
              }`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <div className="w-full h-full relative flex flex-col items-center justify-center p-6 text-center space-y-3">
              {thumb ? (
                <img
                  src={optimizeImageUrl(thumb, 700)}
                  alt={post.caption || media.label}
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
              ) : null}
              <div className="relative z-10 space-y-3">
                <p className="text-sm font-bold text-white">
                  {post.caption || 'Watch on ' + media.label}
                </p>
                <p className="text-xs text-zinc-300">
                  Paste a specific Reel (/reel/...) or Shorts (/shorts/...) link, or upload a short MP4 video for instant inline playback.
                </p>
                <a
                  href={post.postUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FBBB33] text-[#141628] text-xs font-extrabold"
                >
                  <span>Open Video</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Caption + Direct Link */}
        <div className="px-3.5 py-2.5 bg-[#141628] border-t border-zinc-800 flex items-center justify-between gap-2 text-xs">
          <p className="text-zinc-300 line-clamp-1">
            {post.caption || media.label}
          </p>
          <a
            href={post.postUrl}
            target="_blank"
            rel="noreferrer"
            className="text-[#FCD829] hover:underline font-semibold inline-flex items-center gap-1 shrink-0"
          >
            <span>Open App</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
