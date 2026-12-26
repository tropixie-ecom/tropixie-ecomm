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
  bgClass = 'bg-[#EAE5E8]',
}) {
  if (!products || products.length === 0) return null;

  const visibleProducts = products.slice(0, limit);
  const hasMoreDesktop = products.length > limit;
  const hasMoreMobile = products.length > mobileLimit;

  return (
    <section className={`w-full ${bgClass} px-3 sm:px-6 lg:px-10 py-7 sm:py-9 border-b border-[#dcd4de]`}>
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
            className="inline-flex items-center px-6 py-2.5 rounded-full bg-white border border-[#dcd2e0] text-xs font-bold text-[#392063] hover:border-[#A8358F] hover:text-[#A8358F] shadow-xs transition-colors"
          >
            {moreLabel} &rarr;
          </Link>
        </div>
      ) : null}
    </section>
  );
}
