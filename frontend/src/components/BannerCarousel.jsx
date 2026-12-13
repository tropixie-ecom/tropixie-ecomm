import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { optimizeImageUrl } from '../services/api';

export default function BannerCarousel({ banners }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!banners || banners.length <= 1) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [banners]);

  useEffect(() => {
    if (index >= (banners?.length || 0)) {
      setIndex(0);
    }
  }, [banners, index]);

  if (!banners || banners.length === 0) {
    return (
      <section className="w-full">
        <div className="bg-white border-b border-zinc-200 px-4 sm:px-8 py-6 sm:py-8">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#811F69] bg-[#FDEA93]/60 px-2.5 py-0.5 rounded">
            <Sparkles className="w-3.5 h-3.5" /> Curated Gift Store
          </span>
          <h1 className="mt-2 text-lg sm:text-2xl font-bold text-zinc-900">
            Thoughtful Gifts for Every Occasion
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-zinc-600">
            Add gifts to your cart and send an instant verified invoice on WhatsApp.
          </p>
        </div>
      </section>
    );
  }

  const current = banners[index] || banners[0];

  function handlePrev() {
    setIndex((prev) => (prev - 1 + banners.length) % banners.length);
  }

  function handleNext() {
    setIndex((prev) => (prev + 1) % banners.length);
  }

  const content = (
    <div className="relative w-full aspect-[16/8] sm:aspect-[21/7] lg:aspect-[24/7] bg-zinc-200 overflow-hidden border-b border-zinc-200">
      <img
        src={optimizeImageUrl(current.imageUrl, 1600)}
        alt={current.title || 'Featured gift banner'}
        className="w-full h-full object-cover"
        decoding="async"
      />
      {(current.title || current.subtitle || current.promoBadge) && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3 sm:p-6 lg:px-10 text-white">
          {current.promoBadge ? (
            <span className="inline-block mb-1 px-2.5 py-0.5 text-[10px] sm:text-xs font-bold uppercase tracking-wide bg-[#FCD829] text-[#141628] rounded">
              {current.promoBadge}
            </span>
          ) : null}
          {current.title ? (
            <h2 className="text-base sm:text-2xl lg:text-3xl font-bold leading-snug">
              {current.title}
            </h2>
          ) : null}
          {current.subtitle ? (
            <p className="text-xs sm:text-sm lg:text-base text-zinc-200 mt-0.5 line-clamp-1">
              {current.subtitle}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );

  return (
    <section className="w-full">
      <div className="relative">
        {current.linkUrl ? (
          <a href={current.linkUrl} target="_blank" rel="noreferrer" className="block">
            {content}
          </a>
        ) : (
          content
        )}

        {banners.length > 1 ? (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous banner"
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-12 rounded bg-white/85 text-zinc-900 border border-zinc-200 flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next banner"
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-12 rounded bg-white/85 text-zinc-900 border border-zinc-200 flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 py-2 bg-white border-b border-zinc-200">
              {banners.map((b, i) => (
                <button
                  key={b._id || i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to banner ${i + 1}`}
                  className={`h-1.5 rounded-full ${
                    i === index ? 'w-6 bg-[#811F69]' : 'w-1.5 bg-zinc-300'
                  }`}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
