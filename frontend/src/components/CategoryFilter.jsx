import { LayoutGrid } from 'lucide-react';
import { Link } from 'react-router-dom';
import { optimizeImageUrl } from '../services/api';

export default function CategoryFilter({ categories, products = [] }) {
  return (
    <section className="w-full bg-white border-b border-zinc-100 px-4 sm:px-8 lg:px-12 py-8 sm:py-10">
      <div className="text-center mb-7">
        <h2 className="text-xl sm:text-2xl font-bold text-[#141628] tracking-tight">
          Shop by Category
        </h2>
        <div className="w-12 h-0.5 bg-[#FBBB33] mx-auto mt-2 rounded-full" />
      </div>

      {/* Exact TohfaRiwaz style: clean circular photo grid, dashed gold hover ring, uppercase title + product count */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 sm:gap-7 justify-items-center">
        {categories.map((cat) => {
          const count = products.filter(
            (p) => (p.category?._id || p.category) === cat._id
          ).length;

          return (
            <Link
              key={cat._id}
              to={`/category/${cat.slug}`}
              className="group flex flex-col items-center gap-2.5 text-center w-full"
            >
              <div className="w-full max-w-[140px] sm:max-w-[165px] lg:max-w-[185px] aspect-square rounded-full p-1 border-2 border-transparent group-hover:border-dashed group-hover:border-[#FBBB33] overflow-hidden bg-zinc-50 flex items-center justify-center">
                {cat.imageUrl ? (
                  <img
                    src={optimizeImageUrl(cat.imageUrl, 480)}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <LayoutGrid className="w-12 h-12 text-zinc-400" />
                )}
              </div>

              <div className="space-y-0.5">
                <span className="block text-xs sm:text-[13px] font-extrabold uppercase tracking-wide text-[#141628] group-hover:text-[#F48F30] leading-snug line-clamp-2">
                  {cat.name}
                </span>
                <span className="block text-[11px] text-zinc-500">
                  {count} {count === 1 ? 'product' : 'products'}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
