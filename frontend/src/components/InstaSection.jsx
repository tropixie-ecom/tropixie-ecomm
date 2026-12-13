import { ExternalLink, Instagram } from 'lucide-react';
import { optimizeImageUrl } from '../services/api';
import SectionHeading from './SectionHeading';

export default function InstaSection({ posts, shopInstaUrl }) {
  if (!posts || posts.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 pt-4">
      <div className="bg-white border border-zinc-200 rounded-xl p-3 sm:p-5">
        <SectionHeading
          title="Follow Us on Instagram"
          subtitle="Reels, unboxings & latest gift ideas"
          action={
            shopInstaUrl ? (
              <a
                href={shopInstaUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-[#811F69] hover:text-[#BF5898] inline-flex items-center gap-1"
              >
                <span>Follow</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : null
          }
        />

        <div className="flex md:grid md:grid-cols-4 gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar pb-1">
          {posts.map((post) => (
            <a
              key={post._id}
              href={post.postUrl}
              target="_blank"
              rel="noreferrer"
              className="w-[58%] sm:w-[38%] md:w-auto shrink-0 bg-white rounded-lg border border-zinc-200 overflow-hidden flex flex-col justify-between"
            >
              {post.thumbnailUrl ? (
                <div className="aspect-[4/5] bg-zinc-100">
                  <img
                    src={optimizeImageUrl(post.thumbnailUrl, 500)}
                    alt={post.caption || 'Instagram post'}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-[4/3] bg-gradient-to-br from-pink-500 via-rose-500 to-amber-500 p-4 flex flex-col items-center justify-center text-white text-center">
                  <Instagram className="w-8 h-8 mb-2" />
                  <span className="text-xs font-semibold">Watch on Instagram</span>
                </div>
              )}

              <div className="p-2.5 flex flex-col gap-1">
                {post.caption ? (
                  <p className="text-xs text-zinc-700 line-clamp-2">{post.caption}</p>
                ) : null}
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#811F69]">
                  <span>Open on Instagram</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
