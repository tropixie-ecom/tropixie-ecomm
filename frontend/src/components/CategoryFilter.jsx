import { LayoutGrid } from 'lucide-react';
import { Link } from 'react-router-dom';
import { optimizeImageUrl } from '../services/api';
import SectionHeading from './SectionHeading';

export default function CategoryFilter({ categories, products = [] }) {
  return (
    <section className="w-full bg-[#EAE5E8] border-b border-[#dcd4de] px-3 sm:px-6 lg:px-10 py-8 sm:py-10">
      <div className="text-center mb-6">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#392063] tracking-tight">
          Shop by Category
        </h2>
        <div className="w-12 h-1 bg-gradient-to-r from-[#FAE51E] via-[#F79535] to-[#A8358F] mx-auto mt-2 rounded-full" />
      </div>

      {/* Cute circular gift category tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5 justify-items-center">
        {categories.map((cat) => {
          const count = products.filter(
            (p) => (p.category?._id || p.category) === cat._id
          ).length;

          return (
            <Link
              key={cat._id}
              to={`/category/${cat.slug}`}
              className="group flex flex-col items-center gap-2 text-center w-full"
            >
              <div className="w-full max-w-[230px] aspect-square rounded-full tropixie-card-frame-interactive">
                <div className="w-full h-full rounded-full p-1 bg-white overflow-hidden flex items-center justify-center">
                  {cat.imageUrl ? (
                    <img
                      src={optimizeImageUrl(cat.imageUrl, 600)}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <LayoutGrid className="w-12 h-12 text-[#A3529F]/40" />
                  )}
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="block text-sm sm:text-base font-bold text-[#392063] group-hover:text-[#A8358F] leading-snug line-clamp-2">
                  {cat.name}
                </span>
                <span className="block text-xs sm:text-sm text-[#5e5266]">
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
    <section className="w-full bg-[#EAE5E8] border-b border-[#dcd4de] px-3 sm:px-6 lg:px-10 py-7 sm:py-9">
      <SectionHeading
        title="Shop by Category"
        action={
          <Link
            to="/shop"
            className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border border-[#dcd2e0] text-xs font-bold text-[#A8358F] hover:bg-[#A8358F] hover:text-white transition-colors duration-200 shadow-xs"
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
                <div className="relative aspect-square bg-[#fdf8f3] w-full shrink-0 overflow-hidden flex items-center justify-center">
                  {cat.imageUrl ? (
                    <img
                      src={optimizeImageUrl(cat.imageUrl, 600)}
                      alt={cat.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <LayoutGrid className="w-12 h-12 text-[#A3529F]/40" />
                  )}
                </div>

                <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
                  <div className="space-y-1">
                    <h3 className="text-sm sm:text-base font-bold text-[#392063] line-clamp-2 leading-snug group-hover:text-[#A8358F]">
                      {cat.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5e5266]">
                      {count} {count === 1 ? 'gift' : 'gifts'}
                    </p>
                  </div>

                  <span className="w-full h-10 sm:h-11 px-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center bg-[#FFE01B] group-hover:bg-[#FFAE00] text-[#1A0833] border border-[#EBC000] group-hover:border-[#DE8800] shadow-xs transition-all duration-200 whitespace-nowrap">
                    Explore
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
