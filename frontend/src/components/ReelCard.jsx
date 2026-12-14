import { ExternalLink, Play, VolumeX, Youtube } from 'lucide-react';
import { parseShortMedia } from '../utils/reelMedia';

export default function ReelCard({ post, onPlay }) {
  const media = parseShortMedia(post);
  if (!media.isValid) return null;

  return (
    <div className="group relative h-full w-full bg-white rounded-lg border border-zinc-200 overflow-hidden flex flex-col justify-between">
      <div className="relative aspect-[9/16] w-full bg-black overflow-hidden">
        <iframe
          src={media.mutedPreviewUrl}
          title={post.caption || 'Tropixie Short'}
          loading="lazy"
          className="w-full h-full border-0 pointer-events-none bg-black scale-[1.03]"
          allow="autoplay; encrypted-media; picture-in-picture"
        />

        {/* Top-left Shorts Badge */}
        <span className="absolute top-2 left-2 z-20 pointer-events-none px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 bg-[#ED1C25] text-white shadow-xs">
          <Youtube className="w-3 h-3" />
          <span>Shorts</span>
        </span>

        {/* Top-right Sound Pill */}
        <span className="absolute top-2 right-2 z-20 pointer-events-none px-2 py-1 rounded-full bg-black/70 text-white text-[10px] font-semibold inline-flex items-center gap-1">
          <VolumeX className="w-3 h-3 text-[#FAE51E]" />
          <span>Sound</span>
        </span>

        {/* Full-card Click Overlay so tapping opens Popup Modal with sound */}
        <button
          type="button"
          onClick={() => onPlay(post)}
          aria-label={`Play ${post.caption || 'YouTube Short'}`}
          className="absolute inset-0 z-10 w-full h-full cursor-pointer bg-transparent"
        />
      </div>

      <button
        type="button"
        onClick={() => onPlay(post)}
        className="p-2 sm:p-2.5 flex flex-col gap-1 bg-white text-left"
      >
        {post.caption ? (
          <p className="text-xs font-medium text-[#392063] line-clamp-2 leading-snug">
            {post.caption}
          </p>
        ) : null}
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#A8358F]">
          <Play className="w-3 h-3 fill-[#A8358F]" />
          <span>Watch with Sound</span>
          <ExternalLink className="w-3 h-3 ml-auto text-zinc-400" />
        </span>
      </button>
    </div>
  );
}
