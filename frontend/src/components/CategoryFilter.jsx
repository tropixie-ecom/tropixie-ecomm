import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';
import { Link } from 'react-router-dom';
import { optimizeImageUrl } from '../services/api';
import SectionHeading from './SectionHeading';

export default function CategoryFilter({ categories = [], products = [] }) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollControls = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollControls();
    const el = scrollRef.current;
    const ro =
      el && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateScrollControls)
        : null;
    if (ro && el) ro.observe(el);
    window.addEventListener('resize', updateScrollControls);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateScrollControls);
    };
  }, [categories.length, updateScrollControls]);

  const scrollByStep = useCallback((dir) => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(240, Math.round(el.clientWidth * 0.65));
    el.scrollBy({ left: dir * distance, behavior: 'smooth' });
  }, []);

  if (!categories || categories.length === 0) return null;

  return (
    <section className="w-full bg-[#FAF8F4] border-b border-[#EBE5DC] py-6 sm:py-8">
      <div className="text-center mb-5 sm:mb-7 px-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#3B2115] tracking-tight">
          Shop by Category
        </h2>
        <div className="w-16 h-1.5 bg-gradient-to-r from-[#D4A373] via-[#9D7555] to-[#5C2C16] mx-auto mt-2 rounded-full" />
      </div>

      <div className="relative w-full">
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            aria-label="Scroll categories left"
            className="hidden md:flex items-center justify-center absolute left-2.5 sm:left-4 top-[38%] -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/95 hover:bg-[#5C2C16] text-[#3B2115] hover:text-white border border-[#D4B59A] shadow-md transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollByStep(1)}
            aria-label="Scroll categories right"
            className="hidden md:flex items-center justify-center absolute right-2.5 sm:right-4 top-[38%] -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/95 hover:bg-[#5C2C16] text-[#3B2115] hover:text-white border border-[#D4B59A] shadow-md transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        <div
          ref={scrollRef}
          onScroll={updateScrollControls}
          className="w-full overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory px-3 sm:px-5 lg:px-8 pt-1 pb-2"
        >
          <div className="flex flex-nowrap items-start gap-3 sm:gap-4 w-full">
            {categories.map((cat) => {
              const count = products.filter(
                (p) => (p.category?._id || p.category) === cat._id
              ).length;

              return (
                <Link
                  key={cat._id}
                  to={`/category/${cat.slug}`}
                  className="group flex flex-col items-center gap-2.5 text-center w-[126px] sm:w-[calc((100%-3rem-1px)/4)] lg:w-[calc((100%-5rem-1px)/6)] min-w-[126px] sm:min-w-[148px] lg:min-w-[165px] lg:max-w-[220px] shrink-0 first:ml-auto last:mr-auto snap-start select-none focus:outline-none"
                >
                  <div className="relative w-full aspect-square shrink-0 rounded-full tropixie-card-frame-interactive">
                    <div className="absolute inset-[2px] rounded-full p-1 bg-white overflow-hidden flex items-center justify-center">
                      {cat.imageUrl ? (
                        <img
                          src={optimizeImageUrl(cat.imageUrl, 500)}
                          alt={cat.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full rounded-full object-cover block transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <LayoutGrid className="w-10 h-10 text-[#9D7555]/50" />
                      )}
                    </div>
                  </div>

                  <div className="space-y-0.5 px-1">
                    <span className="block text-sm sm:text-base lg:text-lg font-extrabold text-[#3B2115] group-hover:text-[#7C4426] leading-snug line-clamp-2 transition-colors">
                      {cat.name}
                    </span>
                    <span className="block text-xs sm:text-sm font-semibold text-[#5A4438]">
                      {count} {count === 1 ? 'gift' : 'gifts'}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CategoryCardsSection({ categories, products = [] }) {
  const picked = (categories || []).filter((c) => Boolean(c.showInLowerShowcase));
  const displayCats = (picked.length > 0 ? picked : categories || []).slice(0, 6);
  if (displayCats.length === 0) return null;

  return (
    <section className="w-full bg-[#FAF8F4] border-b border-[#EBE5DC] px-3 sm:px-6 lg:px-10 py-7 sm:py-9">
      <SectionHeading
        title="Shop by Category"
        action={
          <Link
            to="/shop"
            className="inline-flex items-center px-5 py-2 rounded-full bg-[#5C2C16] hover:bg-white border-2 border-[#5C2C16] text-xs sm:text-sm font-extrabold text-[#FFF7EE] hover:text-[#5C2C16] shadow-sm hover:shadow-md transition-all duration-200"
          >
            See all &rarr;
          </Link>
        }
      />

      {/* Up to 6 admin-selected categories styled with the exact same cute card look as ProductCard */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4 auto-rows-fr">
        {displayCats.map((cat) => {
          const count = products.filter(
            (p) => (p.category?._id || p.category) === cat._id
          ).length;

          return (
            <Link
              key={cat._id}
              to={`/category/${cat.slug}`}
              className="group block h-full rounded-[18px] tropixie-card-frame-interactive"
            >
              <div className="h-full w-full bg-white rounded-[16px] overflow-hidden flex flex-col">
                <div className="relative aspect-square bg-[#FAF4EC] w-full shrink-0 overflow-hidden flex items-center justify-center">
                  {cat.imageUrl ? (
                    <img
                      src={optimizeImageUrl(cat.imageUrl, 600)}
                      alt={cat.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <LayoutGrid className="w-12 h-12 text-[#9D7555]/50" />
                  )}
                </div>

                <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-extrabold text-[#3B2115] line-clamp-2 leading-snug group-hover:text-[#7C4426]">
                      {cat.name}
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-[#5A4438]">
                      {count} {count === 1 ? 'gift' : 'gifts'}
                    </p>
                  </div>

                  <span className="w-full h-11 px-2.5 rounded-xl text-sm sm:text-base font-extrabold flex items-center justify-center bg-[#C29C77] group-hover:bg-white text-white group-hover:text-[#5C2C16] border-2 border-[#AE8762] group-hover:border-[#5C2C16] shadow-sm transition-all duration-200 whitespace-nowrap">
                    Explore &rarr;
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
