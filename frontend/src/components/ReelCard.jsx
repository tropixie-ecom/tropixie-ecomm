import { ExternalLink, Film, Instagram, Play, Youtube } from 'lucide-react';
import { optimizeImageUrl } from '../services/api';
import { parseReelMedia } from '../utils/reelMedia';

export default function ReelCard({ post, onPlay }) {
  const media = parseReelMedia(post.postUrl, post.platform);
  const thumb = post.thumbnailUrl || media.autoThumbnail || '';

  return (
    <button
      type="button"
      onClick={() => onPlay(post)}
      className="group h-full w-full text-left bg-white rounded-lg border border-zinc-200 overflow-hidden flex flex-col justify-between"
    >
      <div className="relative aspect-[9/16] w-full bg-zinc-900 overflow-hidden">
        {thumb ? (
          <img
            src={optimizeImageUrl(thumb, 600)}
            alt={post.caption || media.label}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        ) : media.isDirectVideo ? (
          <video
            src={media.videoUrl}
            muted
            playsInline
            preload="metadata"
            className="w-full h-full object-cover"
          />
        ) : (
          <div
            className={`w-full h-full flex flex-col items-center justify-center p-4 text-white text-center ${
              media.platform === 'youtube'
                ? 'bg-gradient-to-br from-red-600 via-rose-600 to-zinc-900'
                : 'bg-gradient-to-br from-[#811F69] via-rose-500 to-amber-500'
            }`}
          >
            {media.platform === 'youtube' ? (
              <Youtube className="w-10 h-10 mb-2 opacity-90" />
            ) : (
              <Instagram className="w-10 h-10 mb-2 opacity-90" />
            )}
            <span className="text-xs font-bold">{media.label}</span>
          </div>
        )}

        {/* Top-left Platform Pill */}
        <span
          className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 shadow-xs ${
            media.platform === 'youtube'
              ? 'bg-red-600 text-white'
              : media.platform === 'video'
              ? 'bg-[#141628] text-[#FCD829]'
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
          <span>{media.shortLabel}</span>
        </span>

        {/* Center Play Overlay */}
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 flex items-center justify-center">
          <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/95 text-[#141628] shadow-lg flex items-center justify-center">
            <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-[#141628] ml-0.5" />
          </span>
        </div>
      </div>

      <div className="p-2 sm:p-2.5 flex flex-col gap-1 bg-white">
        {post.caption ? (
          <p className="text-xs font-medium text-[#141628] line-clamp-2 leading-snug">
            {post.caption}
          </p>
        ) : null}
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#811F69]">
          <Play className="w-3 h-3 fill-[#811F69]" />
          <span>Play {media.shortLabel}</span>
          <ExternalLink className="w-3 h-3 ml-auto text-zinc-400" />
        </span>
      </div>
    </button>
  );
}
