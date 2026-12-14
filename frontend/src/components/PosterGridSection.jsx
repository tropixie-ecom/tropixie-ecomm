import { Link } from 'react-router-dom';
import { optimizeImageUrl } from '../services/api';

function PosterCard({ poster, className = '' }) {
  const imageBox = (
    <div
      className={`relative rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100 h-full ${className}`}
    >
      <img
        src={optimizeImageUrl(poster.imageUrl, 900)}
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
      <a href={poster.linkUrl} target="_blank" rel="noreferrer" className="block h-full">
        {imageBox}
      </a>
    );
  }

  return (
    <Link to={poster.linkUrl || '/shop'} className="block h-full">
      {imageBox}
    </Link>
  );
}

export function PosterStripGrid({ posters }) {
  if (!posters || posters.length === 0) return null;

  return (
    <section className="w-full bg-white px-2 sm:px-6 lg:px-10 py-5 sm:py-6 border-b border-zinc-100">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
        {posters.map((poster) => (
          <div key={poster._id} className="aspect-[4/3]">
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
    <section className="w-full bg-white px-2 sm:px-6 lg:px-10 py-5 sm:py-6 border-b border-zinc-100">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 sm:gap-4">
        {/* Large Left Hero Poster */}
        <div
          className={`${
            sidePosters.length > 0 ? 'lg:col-span-2' : 'lg:col-span-3'
          } aspect-[16/10] lg:aspect-auto lg:min-h-[380px]`}
        >
          <PosterCard poster={lead} />
        </div>

        {/* Right Stacked Posters */}
        {sidePosters.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 sm:gap-4">
            {sidePosters.map((poster) => (
              <div key={poster._id} className="aspect-[4/3] lg:aspect-auto lg:min-h-[182px]">
                <PosterCard poster={poster} />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
