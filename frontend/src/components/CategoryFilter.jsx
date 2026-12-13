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
    <section className="max-w-7xl mx-auto px-3 sm:px-6 pt-5">
      <div className="bg-white border border-zinc-200 rounded-xl p-4 sm:p-6">
        <div className="text-center mb-5">
          <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-[#141628]">
            Shop by Category
          </h2>
          <div className="w-12 h-0.5 bg-[#811F69] mx-auto mt-1.5 rounded-full" />
        </div>

        {/* Circular Category Grid like reference */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-3 sm:gap-5 justify-items-center">
          {/* All Gifts Circle */}
          <button
            type="button"
            onClick={() => handlePick('all')}
            className="group flex flex-col items-center gap-2 text-center w-full max-w-[110px]"
          >
            <div
              className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 flex items-center justify-center bg-[#faf8f5] ${
                selectedCategory === 'all' && !onlySale
                  ? 'border-[#811F69] ring-2 ring-[#811F69]/25'
                  : 'border-zinc-200 group-hover:border-[#FBBB33]'
              }`}
            >
              <LayoutGrid className="w-7 h-7 text-[#141628]" />
            </div>
            <span
              className={`text-xs font-semibold leading-tight ${
                selectedCategory === 'all' && !onlySale
                  ? 'text-[#811F69] font-bold'
                  : 'text-zinc-800'
              }`}
            >
              All Gifts
            </span>
          </button>

          {/* Dynamic Categories with Circular Photos */}
          {categories.map((cat) => {
            const active = selectedCategory === cat._id;
            return (
              <button
                key={cat._id}
                type="button"
                onClick={() => handlePick(cat._id)}
                className="group flex flex-col items-center gap-2 text-center w-full max-w-[110px]"
              >
                <div
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 overflow-hidden bg-zinc-100 flex items-center justify-center ${
                    active
                      ? 'border-[#811F69] ring-2 ring-[#811F69]/25'
                      : 'border-zinc-200 group-hover:border-[#FBBB33]'
                  }`}
                >
                  {cat.imageUrl ? (
                    <img
                      src={optimizeImageUrl(cat.imageUrl, 240)}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <LayoutGrid className="w-7 h-7 text-zinc-400" />
                  )}
                </div>
                <span
                  className={`text-xs font-semibold leading-tight line-clamp-2 ${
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
            className="group flex flex-col items-center gap-2 text-center w-full max-w-[110px]"
          >
            <div
              className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 flex items-center justify-center ${
                onlySale
                  ? 'bg-[#F26727] border-[#F26727] text-white ring-2 ring-[#F26727]/25'
                  : 'bg-[#FDEA93]/45 border-[#FBBB33] text-[#F26727]'
              }`}
            >
              <Tag className="w-7 h-7" />
            </div>
            <span
              className={`text-xs font-semibold leading-tight ${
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
