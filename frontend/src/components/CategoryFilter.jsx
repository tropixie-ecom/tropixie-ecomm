import { LayoutGrid, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { optimizeImageUrl } from '../services/api';

export default function CategoryFilter({ categories }) {
  return (
    <section className="w-full px-3 sm:px-6 lg:px-8 pt-4">
      <div className="bg-white border border-zinc-200 rounded-xl p-4 sm:p-6">
        <div className="text-center mb-6">
          <h2 className="text-base sm:text-xl font-extrabold uppercase tracking-wider text-[#141628]">
            Shop by Category
          </h2>
          <div className="w-16 h-0.5 bg-[#811F69] mx-auto mt-1.5 rounded-full" />
        </div>

        {/* Large Responsive Circular Category Cards linking directly to category pages */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-3 sm:gap-5 lg:gap-6 justify-items-center">
          {/* All Gifts Circle */}
          <Link
            to="/shop"
            className="group flex flex-col items-center gap-2.5 text-center w-full"
          >
            <div className="w-full max-w-[116px] sm:max-w-[148px] lg:max-w-[180px] aspect-square rounded-full border-2 border-zinc-200 group-hover:border-[#811F69] flex items-center justify-center bg-[#faf8f5]">
              <LayoutGrid className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-[#141628]" />
            </div>
            <span className="text-xs sm:text-sm lg:text-base font-semibold leading-tight text-zinc-800 group-hover:text-[#811F69]">
              All Gifts
            </span>
          </Link>

          {/* Dynamic Categories with Large Circular Photos */}
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/category/${cat.slug}`}
              className="group flex flex-col items-center gap-2.5 text-center w-full"
            >
              <div className="w-full max-w-[116px] sm:max-w-[148px] lg:max-w-[180px] aspect-square rounded-full border-2 border-zinc-200 group-hover:border-[#811F69] overflow-hidden bg-zinc-100 flex items-center justify-center">
                {cat.imageUrl ? (
                  <img
                    src={optimizeImageUrl(cat.imageUrl, 480)}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <LayoutGrid className="w-10 h-10 sm:w-12 sm:h-12 text-zinc-400" />
                )}
              </div>
              <span className="text-xs sm:text-sm lg:text-base font-semibold leading-tight line-clamp-2 text-zinc-800 group-hover:text-[#811F69]">
                {cat.name}
              </span>
            </Link>
          ))}

          {/* On Sale / Deals Circle */}
          <Link
            to="/shop?sale=true"
            className="group flex flex-col items-center gap-2.5 text-center w-full"
          >
            <div className="w-full max-w-[116px] sm:max-w-[148px] lg:max-w-[180px] aspect-square rounded-full border-2 bg-[#FDEA93]/45 border-[#FBBB33] group-hover:border-[#F26727] text-[#F26727] flex items-center justify-center">
              <Tag className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14" />
            </div>
            <span className="text-xs sm:text-sm lg:text-base font-semibold leading-tight text-zinc-800 group-hover:text-[#F26727]">
              On Sale
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
