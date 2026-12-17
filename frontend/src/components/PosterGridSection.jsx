import { Link } from 'react-router-dom';
import { optimizeImageUrl } from '../services/api';

function PosterCard({ poster, className = '' }) {
  const imageBox = (
    <div
      className={`relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[#f0e6f3] hover:border-[#A8358F]/50 bg-[#fdf7f2] h-full w-full shadow-[0_2px_10px_rgba(57,32,99,0.05)] ${className}`}
    >
      <img
        src={optimizeImageUrl(poster.imageUrl, 1100)}
        alt={poster.title || 'Promotional poster'}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover"
      />
    </div>
  );

  const isExternal = poster.linkUrl && /^https?:\/\//i.test(poster.linkUrl);

  if (isExternal) {
    return (
      <a href={poster.linkUrl} target="_blank" rel="noreferrer" className="block h-full w-full">
        {imageBox}
      </a>
    );
  }

  return (
    <Link to={poster.linkUrl || '/shop'} className="block h-full w-full">
      {imageBox}
    </Link>
  );
}

export function PosterStripGrid({ posters }) {
  if (!posters || posters.length === 0) return null;

  const stripPosters = posters.slice(0, 2);

  return (
    <section className="w-full bg-[#FFFBF5] px-3 sm:px-6 lg:px-10 py-6 sm:py-8 border-b border-[#f0e6f3]">
      {/* 2 equal boxes horizontally (same height & width, taller impact) */}
      <div className="flex flex-row gap-2 sm:gap-4 h-[200px] sm:h-[360px] lg:h-[520px] xl:h-[580px]">
        {stripPosters.map((poster) => (
          <div key={poster._id} className="flex-1 h-full min-w-0">
            <PosterCard poster={poster} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function PosterBentoGrid({ posters }) {
  if (!posters || posters.length === 0) return null;

  const [lead, side] = posters;

  return (
    <section className="w-full bg-[#FFFBF5] px-3 sm:px-6 lg:px-10 py-6 sm:py-8 border-b border-[#f0e6f3]">
      {/* 2 boxes horizontally: one wider on the left, one narrower on the right */}
      <div className="flex flex-row gap-2 sm:gap-4 h-[240px] sm:h-[400px] lg:h-[620px] xl:h-[680px]">
        <div className={`${side ? 'flex-[2]' : 'flex-1'} h-full min-w-0`}>
          <PosterCard poster={lead} />
        </div>

        {side ? (
          <div className="flex-1 h-full min-w-0">
            <PosterCard poster={side} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
