import { Link } from 'react-router-dom';
import ProductCard from './ProductCard';
import SectionHeading from './SectionHeading';

export default function TrendingSection({
  products,
  currency = '₹',
  title = 'Trending Gifts',
  subtitle = '',
  action = null,
  limit = 4,
  mobileLimit = 2,
  moreLink = '',
  moreLabel = 'View All Gifts',
  bgClass = 'bg-[#FAF8F4]',
}) {
  if (!products || products.length === 0) return null;

  const visibleProducts = products.slice(0, limit);
  const hasMoreDesktop = products.length > limit;
  const hasMoreMobile = products.length > mobileLimit;

  return (
    <section className={`w-full ${bgClass} px-3 sm:px-6 lg:px-10 py-7 sm:py-9 border-b border-[#EBE5DC]`}>
      <SectionHeading title={title} subtitle={subtitle} action={action} />

      {/* Max 1 row: 2 cols x 1 row (2) on mobile, 4 cols x 1 row (4) on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 auto-rows-fr">
        {visibleProducts.map((product, idx) => (
          <div
            key={product._id}
            className={idx >= mobileLimit ? 'hidden lg:block h-full' : 'h-full'}
          >
            <ProductCard product={product} currency={currency} />
          </div>
        ))}
      </div>

      {moreLink && (hasMoreMobile || hasMoreDesktop) ? (
        <div
          className={`mt-6 text-center ${
            !hasMoreDesktop && hasMoreMobile ? 'lg:hidden' : ''
          }`}
        >
          <Link
            to={moreLink}
            className="inline-flex items-center px-7 py-3 rounded-full bg-[#5C2C16] hover:bg-white border-2 border-[#5C2C16] text-sm sm:text-base font-extrabold text-[#FFF7EE] hover:text-[#5C2C16] shadow-sm hover:shadow-md transition-all duration-200"
          >
            {moreLabel} &rarr;
          </Link>
        </div>
      ) : null}
    </section>
  );
}
