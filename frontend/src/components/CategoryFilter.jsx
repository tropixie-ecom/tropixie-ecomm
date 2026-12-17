import { LayoutGrid } from 'lucide-react';
import { Link } from 'react-router-dom';
import { optimizeImageUrl } from '../services/api';

export default function CategoryFilter({ categories, products = [] }) {
  return (
    <section className="w-full bg-[#FFFBF5] border-b border-[#f0e6f3] px-3 sm:px-6 lg:px-10 py-8 sm:py-10">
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
              <div className="w-full max-w-[230px] aspect-square rounded-full p-1 border-2 border-[#f0e6f3] group-hover:border-dashed group-hover:border-[#F79535] overflow-hidden bg-white shadow-[0_2px_10px_rgba(57,32,99,0.06)] flex items-center justify-center transition-colors duration-200">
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

              <div className="space-y-0.5">
                <span className="block text-xs sm:text-sm font-bold text-[#392063] group-hover:text-[#A8358F] leading-snug line-clamp-2">
                  {cat.name}
                </span>
                <span className="block text-[11px] text-zinc-500">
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
