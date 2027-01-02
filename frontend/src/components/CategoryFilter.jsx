import { LayoutGrid } from 'lucide-react';
import { Link } from 'react-router-dom';
import { optimizeImageUrl } from '../services/api';
import SectionHeading from './SectionHeading';

export default function CategoryFilter({ categories = [], products = [] }) {
  const picked = (categories || []).filter((c) => Boolean(c.showInLowerShowcase));
  const displayCats = (picked.length > 0 ? picked : categories || []).slice(0, 6);
  if (displayCats.length === 0) return null;

  return (
    <section className="w-full bg-[#FAF8F4] border-b border-[#EBE5DC] px-3 sm:px-6 lg:px-10 py-6 sm:py-8">
      <div className="text-center mb-5 sm:mb-7">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#3B2115] tracking-tight">
          Shop by Category
        </h2>
        <div className="w-16 h-1.5 bg-gradient-to-r from-[#D4A373] via-[#9D7555] to-[#5C2C16] mx-auto mt-2 rounded-full" />
      </div>

      {/* Non-scrolling 3x2 circular grid on mobile (6 items total); 6 in 1 row on desktop */}
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-5 lg:gap-6 items-start justify-items-center">
        {displayCats.map((cat) => {
          const count = products.filter(
            (p) => (p.category?._id || p.category) === cat._id
          ).length;

          return (
            <Link
              key={cat._id}
              to={`/category/${cat.slug}`}
              className="group flex flex-col items-center gap-2 sm:gap-2.5 text-center w-full"
            >
              <div className="relative w-full max-w-[118px] sm:max-w-[175px] lg:max-w-[210px] aspect-square shrink-0 rounded-full tropixie-card-frame-interactive">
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
                    <LayoutGrid className="w-9 h-9 sm:w-10 sm:h-10 text-[#9D7555]/50" />
                  )}
                </div>
              </div>

              <div className="space-y-0.5 px-0.5">
                <span className="block text-xs sm:text-base lg:text-lg font-extrabold text-[#3B2115] group-hover:text-[#7C4426] leading-snug line-clamp-2 transition-colors">
                  {cat.name}
                </span>
                <span className="block text-[11px] sm:text-xs font-semibold text-[#5A4438]">
                  {count} {count === 1 ? 'gift' : 'gifts'}
                </span>
              </div>
            </Link>
          );
        })}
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

      {/* Non-scrolling 3x2 grid on mobile (6 items total); 6-column row on desktop */}
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-4 auto-rows-fr">
        {displayCats.map((cat) => {
          const count = products.filter(
            (p) => (p.category?._id || p.category) === cat._id
          ).length;

          return (
            <Link
              key={cat._id}
              to={`/category/${cat.slug}`}
              className="group flex flex-col rounded-[14px] sm:rounded-[18px] tropixie-card-frame-interactive"
            >
              <div className="flex-1 h-full w-full bg-white rounded-[12px] sm:rounded-[16px] overflow-hidden flex flex-col">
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
                    <LayoutGrid className="w-9 h-9 sm:w-12 sm:h-12 text-[#9D7555]/50" />
                  )}
                </div>

                <div className="p-2 sm:p-4 flex-1 flex flex-col justify-between gap-2">
                  <div className="space-y-0.5 sm:space-y-1">
                    <h3 className="text-xs sm:text-base lg:text-lg font-extrabold text-[#3B2115] line-clamp-2 leading-snug group-hover:text-[#7C4426]">
                      {cat.name}
                    </h3>
                    <p className="text-[10px] sm:text-xs font-semibold text-[#5A4438]">
                      {count} {count === 1 ? 'gift' : 'gifts'}
                    </p>
                  </div>

                  <span className="w-full h-8 sm:h-11 px-2 sm:px-2.5 rounded-lg sm:rounded-xl text-[11px] sm:text-sm font-extrabold flex items-center justify-center bg-[#C29C77] group-hover:bg-white text-white group-hover:text-[#5C2C16] border-2 border-[#AE8762] group-hover:border-[#5C2C16] shadow-sm transition-all duration-200 whitespace-nowrap">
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
