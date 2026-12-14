import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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

  if (!banners || banners.length === 0) return null;

  const current = banners[index] || banners[0];

  function handlePrev() {
    setIndex((prev) => (prev - 1 + banners.length) % banners.length);
  }

  function handleNext() {
    setIndex((prev) => (prev + 1) % banners.length);
  }

  const imageBox = (
    <div className="relative w-full aspect-[16/10] sm:aspect-[16/7] lg:aspect-[21/8] min-h-[220px] sm:min-h-[340px] lg:min-h-[480px] xl:min-h-[540px] bg-zinc-100 overflow-hidden border-b border-zinc-200">
      <img
        src={optimizeImageUrl(current.imageUrl, 1600)}
        alt={current.title || 'Promotional banner'}
        className="w-full h-full object-cover"
        decoding="async"
      />
    </div>
  );

  const isExternal = current.linkUrl && /^https?:\/\//i.test(current.linkUrl);

  return (
    <section className="w-full pt-2.5 sm:pt-3.5 bg-white">
      <div className="relative">
        {isExternal ? (
          <a href={current.linkUrl} target="_blank" rel="noreferrer" className="block">
            {imageBox}
          </a>
        ) : (
          <Link to={current.linkUrl || '/shop'} className="block">
            {imageBox}
          </Link>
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
