import { ExternalLink, Play, VolumeX, Youtube } from 'lucide-react';
import { parseShortMedia } from '../utils/reelMedia';

export default function ReelCard({ post, onPlay }) {
  const media = parseShortMedia(post);
  if (!media.isValid) return null;

  return (
    <div className="group relative h-full w-full rounded-[18px] tropixie-card-frame-interactive">
      <div className="h-full w-full bg-white rounded-[16px] overflow-hidden flex flex-col justify-between">
        <div className="relative aspect-[9/16] w-full bg-black overflow-hidden">
        <iframe
          src={media.mutedPreviewUrl}
          title={post.caption || 'Tropixie Short'}
          loading="lazy"
          className="w-full h-full border-0 pointer-events-none bg-black scale-[1.03]"
          allow="autoplay; encrypted-media; picture-in-picture"
        />

        {/* Top-left Shorts Badge */}
        <span className="absolute top-2.5 left-2.5 z-20 pointer-events-none px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 bg-[#ED1C25] text-white shadow-md ring-1 ring-white/50">
          <Youtube className="w-3.5 h-3.5" />
          <span>Shorts</span>
        </span>

        {/* Top-right Sound Pill */}
        <span className="absolute top-2.5 right-2.5 z-20 pointer-events-none px-2.5 py-1 rounded-full bg-black/75 text-white text-xs font-semibold inline-flex items-center gap-1 shadow-md">
          <VolumeX className="w-3.5 h-3.5 text-[#FAE51E]" />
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
        className="p-3 sm:p-3.5 flex flex-col gap-1.5 bg-white text-left"
      >
        {post.caption ? (
          <p className="text-sm font-semibold text-[#3B2115] line-clamp-2 leading-snug">
            {post.caption}
          </p>
        ) : null}
        <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#7C4426]">
          <Play className="w-3.5 h-3.5 fill-[#7C4426]" />
          <span>Watch with Sound</span>
          <ExternalLink className="w-3.5 h-3.5 ml-auto text-zinc-400" />
        </span>
      </button>
      </div>
    </div>
  );
}
