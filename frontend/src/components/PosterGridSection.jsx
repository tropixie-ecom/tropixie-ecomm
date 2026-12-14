import { Link } from 'react-router-dom';
import { optimizeImageUrl } from '../services/api';

function PosterCard({ poster, className = '' }) {
  const imageBox = (
    <div
      className={`relative rounded-xl sm:rounded-2xl overflow-hidden border border-zinc-200 hover:border-[#A8358F]/50 bg-zinc-100 h-full w-full shadow-xs ${className}`}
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

  const count = posters.length;
  const extraPosters = count > 4 ? posters.slice(4) : [];

  return (
    <section className="w-full bg-white px-2 sm:px-6 lg:px-10 py-5 sm:py-7 border-b border-zinc-100 space-y-2.5 sm:space-y-4">
      {count === 1 ? (
        <div className="aspect-[16/10] sm:aspect-[21/9]">
          <PosterCard poster={posters[0]} />
        </div>
      ) : count === 2 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
          {posters.map((poster) => (
            <div key={poster._id} className="aspect-[4/3]">
              <PosterCard poster={poster} />
            </div>
          ))}
        </div>
      ) : count === 3 ? (
        <div className="grid grid-cols-2 lg:grid-cols-12 lg:grid-rows-2 gap-2.5 sm:gap-4 lg:h-[500px] xl:h-[540px]">
          <div className="col-span-2 lg:col-span-7 lg:row-span-2 aspect-[4/3] lg:aspect-auto h-full">
            <PosterCard poster={posters[0]} />
          </div>
          <div className="col-span-1 lg:col-span-5 lg:row-span-1 aspect-[4/3] lg:aspect-auto h-full">
            <PosterCard poster={posters[1]} />
          </div>
          <div className="col-span-1 lg:col-span-5 lg:row-span-1 aspect-[4/3] lg:aspect-auto h-full">
            <PosterCard poster={posters[2]} />
          </div>
        </div>
      ) : (
        /* 4-Tile Editorial Magazine Bento Grid:
           Mobile: Hero wide -> 2 side-by-side -> Hero wide
           Desktop (12-col x 2-row): 5-col tall left + (4-col & 3-col top right) + 7-col wide bottom right */
        <div className="grid grid-cols-2 lg:grid-cols-12 lg:grid-rows-2 gap-2.5 sm:gap-4 lg:h-[520px] xl:h-[560px]">
          <div className="col-span-2 lg:col-span-5 lg:row-span-2 aspect-[4/3] lg:aspect-auto h-full">
            <PosterCard poster={posters[0]} />
          </div>
          <div className="col-span-1 lg:col-span-4 lg:row-span-1 aspect-[4/3] lg:aspect-auto h-full">
            <PosterCard poster={posters[1]} />
          </div>
          <div className="col-span-1 lg:col-span-3 lg:row-span-1 aspect-[4/3] lg:aspect-auto h-full">
            <PosterCard poster={posters[2]} />
          </div>
          <div className="col-span-2 lg:col-span-7 lg:row-span-1 aspect-[16/9] lg:aspect-auto h-full">
            <PosterCard poster={posters[3]} />
          </div>
        </div>
      )}

      {extraPosters.length > 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {extraPosters.map((poster) => (
            <div key={poster._id} className="aspect-[4/3]">
              <PosterCard poster={poster} />
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function PosterBentoGrid({ posters }) {
  if (!posters || posters.length === 0) return null;

  const [lead, ...rest] = posters;
  const sidePosters = rest.slice(0, 2);

  return (
    <section className="w-full bg-white px-2 sm:px-6 lg:px-10 py-5 sm:py-7 border-b border-zinc-100">
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-2 gap-2.5 sm:gap-4 lg:h-[560px] xl:h-[620px]">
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
