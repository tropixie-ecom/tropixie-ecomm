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

  const stripPosters = posters.slice(0, 3);
  const gridColsClass =
    stripPosters.length === 1
      ? 'grid grid-cols-1'
      : stripPosters.length === 2
      ? 'grid grid-cols-2 gap-2 sm:gap-4'
      : 'grid grid-cols-3 gap-1.5 sm:gap-4';

  return (
    <section className="w-full bg-[#FFFBF5] px-3 sm:px-6 lg:px-10 py-6 sm:py-8 border-b border-[#f0e6f3]">
      <div className={gridColsClass}>
        {stripPosters.map((poster) => (
          <div key={poster._id} className="aspect-square sm:aspect-[5/4]">
            <PosterCard poster={poster} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function PosterBentoGrid({ posters }) {
  if (!posters || posters.length === 0) return null;

  const [lead, ...rest] = posters;
  const sidePosters = rest.slice(0, 2);

  return (
    <section className="w-full bg-[#FFFBF5] px-3 sm:px-6 lg:px-10 py-6 sm:py-8 border-b border-[#f0e6f3]">
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-2 gap-3 sm:gap-4 lg:h-[560px] xl:h-[620px]">
        {/* Large Left Hero Poster */}
        <div
          className={`${
            sidePosters.length > 0 ? 'lg:col-span-8' : 'lg:col-span-12'
          } lg:row-span-2 aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto h-full`}
        >
          <PosterCard poster={lead} />
        </div>

        {/* Right Stacked Posters */}
        {sidePosters.length > 0 ? (
          <div className="lg:col-span-4 lg:row-span-2 grid grid-cols-2 lg:grid-cols-1 lg:grid-rows-2 gap-2.5 sm:gap-4 h-full">
            {sidePosters.map((poster) => (
              <div key={poster._id} className="aspect-[4/3] lg:aspect-auto h-full">
                <PosterCard poster={poster} />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
