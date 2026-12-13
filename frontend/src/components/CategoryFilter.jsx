import { LayoutGrid, Tag } from 'lucide-react';
import { optimizeImageUrl } from '../services/api';

export default function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
  onlySale,
  onToggleSale,
  productsSectionRef,
}) {
  function handlePick(categoryId) {
    onSelectCategory(categoryId);
    if (productsSectionRef?.current) {
      const y =
        productsSectionRef.current.getBoundingClientRect().top + window.scrollY - 115;
      window.scrollTo({ top: Math.max(0, y) });
    }
  }

  return (
    <section className="w-full px-3 sm:px-6 lg:px-8 pt-4">
      <div className="bg-white border border-zinc-200 rounded-xl p-4 sm:p-6">
        <div className="text-center mb-6">
          <h2 className="text-base sm:text-lg font-extrabold uppercase tracking-wider text-[#141628]">
            Shop by Category
          </h2>
          <div className="w-14 h-0.5 bg-[#811F69] mx-auto mt-1.5 rounded-full" />
        </div>

        {/* Bigger Circular Category Cards spanning full width */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-4 sm:gap-6 justify-items-center">
          {/* All Gifts Circle */}
          <button
            type="button"
            onClick={() => handlePick('all')}
            className="group flex flex-col items-center gap-2.5 text-center w-full"
          >
            <div
              className={`w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full border-2 flex items-center justify-center bg-[#faf8f5] ${
                selectedCategory === 'all' && !onlySale
                  ? 'border-[#811F69] ring-4 ring-[#811F69]/15'
                  : 'border-zinc-200 group-hover:border-[#FBBB33]'
              }`}
            >
              <LayoutGrid className="w-9 h-9 sm:w-10 sm:h-10 text-[#141628]" />
            </div>
            <span
              className={`text-xs sm:text-sm font-semibold leading-tight ${
                selectedCategory === 'all' && !onlySale
                  ? 'text-[#811F69] font-bold'
                  : 'text-zinc-800'
              }`}
            >
              All Gifts
            </span>
          </button>

          {/* Dynamic Categories with Large Circular Photos */}
          {categories.map((cat) => {
            const active = selectedCategory === cat._id;
            return (
              <button
                key={cat._id}
                type="button"
                onClick={() => handlePick(cat._id)}
                className="group flex flex-col items-center gap-2.5 text-center w-full"
              >
                <div
                  className={`w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full border-2 overflow-hidden bg-zinc-100 flex items-center justify-center ${
                    active
                      ? 'border-[#811F69] ring-4 ring-[#811F69]/15'
                      : 'border-zinc-200 group-hover:border-[#FBBB33]'
                  }`}
                >
                  {cat.imageUrl ? (
                    <img
                      src={optimizeImageUrl(cat.imageUrl, 320)}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <LayoutGrid className="w-9 h-9 text-zinc-400" />
                  )}
                </div>
                <span
                  className={`text-xs sm:text-sm font-semibold leading-tight line-clamp-2 ${
                    active ? 'text-[#811F69] font-bold' : 'text-zinc-800'
                  }`}
                >
                  {cat.name}
                </span>
              </button>
            );
          })}

          {/* On Sale / Deals Circle */}
          <button
            type="button"
            onClick={() => {
              onToggleSale();
              if (productsSectionRef?.current) {
                const y =
                  productsSectionRef.current.getBoundingClientRect().top + window.scrollY - 115;
                window.scrollTo({ top: Math.max(0, y) });
              }
            }}
            className="group flex flex-col items-center gap-2.5 text-center w-full"
          >
            <div
              className={`w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full border-2 flex items-center justify-center ${
                onlySale
                  ? 'bg-[#F26727] border-[#F26727] text-white ring-4 ring-[#F26727]/20'
                  : 'bg-[#FDEA93]/45 border-[#FBBB33] text-[#F26727]'
              }`}
            >
              <Tag className="w-9 h-9 sm:w-10 sm:h-10" />
            </div>
            <span
              className={`text-xs sm:text-sm font-semibold leading-tight ${
                onlySale ? 'text-[#F26727] font-bold' : 'text-zinc-800'
              }`}
            >
              On Sale
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
