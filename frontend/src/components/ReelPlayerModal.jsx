import { ExternalLink, X, Youtube } from 'lucide-react';
import { parseShortMedia } from '../utils/reelMedia';

export default function ReelPlayerModal({ post, onClose }) {
  if (!post) return null;

  const media = parseShortMedia(post);
  if (!media.embedUrl) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[390px] bg-[#392063] text-white rounded-2xl overflow-hidden border border-zinc-700 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-3.5 py-2.5 bg-[#392063] border-b border-zinc-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 shrink-0 bg-[#ED1C25] text-white">
              <Youtube className="w-3 h-3" />
              <span>YouTube Short</span>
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
        <div className="relative aspect-[9/16] max-h-[75vh] w-full bg-black">
          <iframe
            src={media.embedUrl}
            title={post.caption || 'YouTube Short'}
            className="w-full h-full border-0 bg-black"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>

        {/* Bottom Caption + Direct Link */}
        <div className="px-3.5 py-2.5 bg-[#392063] border-t border-zinc-800 flex items-center justify-between gap-2 text-xs">
          <p className="text-zinc-300 line-clamp-1">{post.caption || 'YouTube Short'}</p>
          <a
            href={post.postUrl}
            target="_blank"
            rel="noreferrer"
            className="text-[#FAE51E] hover:underline font-semibold inline-flex items-center gap-1 shrink-0"
          >
            <span>Open YouTube</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
