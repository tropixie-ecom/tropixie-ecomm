import { optimizeImageUrl } from '../services/api';

function PosterCard({ poster, className = '' }) {
  const inner = (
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
      {(poster.promoBadge || poster.title || poster.subtitle) && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3 sm:p-4 text-white">
          {poster.promoBadge ? (
            <span className="inline-block mb-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide bg-[#FCD829] text-[#141628] rounded">
              {poster.promoBadge}
            </span>
          ) : null}
          {poster.title ? (
            <h3 className="text-sm sm:text-base font-bold leading-snug line-clamp-1">
              {poster.title}
            </h3>
          ) : null}
          {poster.subtitle ? (
            <p className="text-[11px] sm:text-xs text-zinc-200 line-clamp-1 mt-0.5">
              {poster.subtitle}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );

  if (poster.linkUrl) {
    return (
      <a href={poster.linkUrl} target="_blank" rel="noreferrer" className="block h-full">
        {inner}
      </a>
    );
  }
  return inner;
}

export function PosterStripGrid({ posters }) {
  if (!posters || posters.length === 0) return null;

  return (
    <section className="w-full bg-white px-4 sm:px-8 lg:px-10 py-6 border-b border-zinc-100">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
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
    <section className="w-full bg-white px-4 sm:px-8 lg:px-10 py-6 border-b border-zinc-100">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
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
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-4">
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
