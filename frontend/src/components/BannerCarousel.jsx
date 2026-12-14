import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { optimizeImageUrl } from '../services/api';

export default function BannerCarousel({ banners }) {
  const count = banners?.length || 0;
  const [trackIndex, setTrackIndex] = useState(0);
  const [animateSlide, setAnimateSlide] = useState(true);
  const touchStartX = useRef(null);

  // Seamless forward auto-slide (slides out old image, slides in next image)
  useEffect(() => {
    if (count <= 1) return undefined;
    const timer = setInterval(() => {
      setAnimateSlide(true);
      setTrackIndex((prev) => prev + 1);
    }, 4500);
    return () => clearInterval(timer);
  }, [count]);

  // Reset silently from cloned tail slide (index === count) back to 0
  useEffect(() => {
    if (count <= 1 || trackIndex < count) return undefined;
    const snapTimer = setTimeout(() => {
      setAnimateSlide(false);
      setTrackIndex(0);
    }, 520);
    return () => clearTimeout(snapTimer);
  }, [trackIndex, count]);

  useEffect(() => {
    if (count <= 1) {
      setAnimateSlide(false);
      setTrackIndex(0);
    }
  }, [count]);

  if (count === 0) return null;

  const slides = count > 1 ? [...banners, banners[0]] : banners;

  function handleTouchStart(e) {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  }

  function handleTouchEnd(e) {
    if (count <= 1 || touchStartX.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX;
    if (typeof endX !== 'number') return;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(diff) < 40) return;

    setAnimateSlide(true);
    if (diff > 0) {
      setTrackIndex((prev) => (prev >= count ? 1 : prev + 1));
    } else {
      setTrackIndex((prev) => (prev <= 0 ? count - 1 : prev - 1));
    }
  }

  return (
    <section className="w-full pt-2.5 sm:pt-3.5 bg-white">
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full aspect-[16/10] sm:aspect-[16/7] lg:aspect-[21/8] min-h-[220px] sm:min-h-[340px] lg:min-h-[480px] xl:min-h-[540px] bg-zinc-100 overflow-hidden border-b border-zinc-200"
      >
        <div
          style={{ transform: `translate3d(-${trackIndex * 100}%, 0, 0)` }}
          className={`flex w-full h-full ${
            animateSlide ? 'transition-transform duration-500 ease-out' : 'transition-none'
          }`}
        >
          {slides.map((banner, idx) => {
            const isExternal = banner.linkUrl && /^https?:\/\//i.test(banner.linkUrl);
            const imgEl = (
              <img
                src={optimizeImageUrl(banner.imageUrl, 1600)}
                alt={banner.title || `Promotional banner ${idx + 1}`}
                className="w-full h-full object-cover"
                decoding="async"
              />
            );

            return (
              <div key={`${banner._id || 'banner'}-${idx}`} className="w-full h-full shrink-0">
                {isExternal ? (
                  <a
                    href={banner.linkUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full h-full"
                  >
                    {imgEl}
                  </a>
                ) : (
                  <Link to={banner.linkUrl || '/shop'} className="block w-full h-full">
                    {imgEl}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
