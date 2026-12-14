import { ExternalLink, Film, Instagram, Play, VolumeX, Youtube } from 'lucide-react';
import { optimizeImageUrl } from '../services/api';
import { parseReelMedia } from '../utils/reelMedia';

export default function ReelCard({ post, onPlay }) {
  const media = parseReelMedia(post);
  const thumb = post.thumbnailUrl || media.autoThumbnail || '';
  const playsMutedInCard = Boolean(media.isDirectVideo || media.mutedPreviewUrl);

  return (
    <div className="group relative h-full w-full bg-white rounded-lg border border-zinc-200 overflow-hidden flex flex-col justify-between">
      <div className="relative aspect-[9/16] w-full bg-zinc-900 overflow-hidden">
        {media.isDirectVideo ? (
          <video
            src={media.videoUrl}
            poster={thumb ? optimizeImageUrl(thumb, 600) : undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="w-full h-full object-cover"
          />
        ) : media.mutedPreviewUrl ? (
          <iframe
            src={media.mutedPreviewUrl}
            title={post.caption || media.label}
            loading="lazy"
            className="w-full h-full border-0 pointer-events-none bg-black scale-[1.03]"
            allow="autoplay; encrypted-media; picture-in-picture"
          />
        ) : thumb ? (
          <img
            src={optimizeImageUrl(thumb, 600)}
            alt={post.caption || media.label}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        ) : media.embedUrl ? (
          <iframe
            src={media.embedUrl}
            title={post.caption || media.label}
            loading="lazy"
            scrolling="no"
            className="w-full h-[calc(100%+160px)] -mt-[54px] border-0 pointer-events-none bg-white"
            allow="autoplay; encrypted-media; picture-in-picture"
          />
        ) : (
          <div
            className={`w-full h-full flex flex-col items-center justify-center p-4 text-white text-center gap-2 ${
              media.platform === 'youtube'
                ? 'bg-gradient-to-br from-red-600 via-rose-600 to-zinc-900'
                : 'bg-gradient-to-br from-[#811F69] via-rose-500 to-amber-500'
            }`}
          >
            <span className="w-12 h-12 rounded-full bg-white/95 text-[#141628] shadow-md flex items-center justify-center">
              <Play className="w-5 h-5 fill-[#141628] ml-0.5" />
            </span>
            <span className="text-xs font-bold">{media.label}</span>
          </div>
        )}

        {/* Top-left Platform Pill */}
        <span
          className={`absolute top-2 left-2 z-20 pointer-events-none px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 shadow-xs ${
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

        {/* Top-right Compact Play / Muted Pill */}
        <span className="absolute top-2 right-2 z-20 pointer-events-none px-2 py-1 rounded-full bg-black/70 text-white text-[10px] font-semibold inline-flex items-center gap-1">
          {playsMutedInCard ? (
            <>
              <VolumeX className="w-3 h-3 text-[#FCD829]" />
              <span>Sound</span>
            </>
          ) : (
            <Play className="w-3 h-3 fill-white" />
          )}
        </span>

        {/* Full-card Click Overlay so tapping muted preview or iframe opens Popup Modal */}
        <button
          type="button"
          onClick={() => onPlay(post)}
          aria-label={`Play ${post.caption || media.label}`}
          className="absolute inset-0 z-10 w-full h-full cursor-pointer bg-transparent"
        />
      </div>

      <button
        type="button"
        onClick={() => onPlay(post)}
        className="p-2 sm:p-2.5 flex flex-col gap-1 bg-white text-left"
      >
        {post.caption ? (
          <p className="text-xs font-medium text-[#141628] line-clamp-2 leading-snug">
            {post.caption}
          </p>
        ) : null}
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#811F69]">
          <Play className="w-3 h-3 fill-[#811F69]" />
          <span>Watch with Sound</span>
          <ExternalLink className="w-3 h-3 ml-auto text-zinc-400" />
        </span>
      </button>
    </div>
  );
}
