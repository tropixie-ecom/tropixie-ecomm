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
  mobileLimit = 6,
  moreLink = '',
  moreLabel = 'View All Gifts',
  bgClass = 'bg-[#FAF8F4]',
}) {
  if (!products || products.length === 0) return null;

  const visibleProducts = products.slice(0, Math.max(limit, mobileLimit));
  const hasMoreDesktop = products.length > limit;
  const hasMoreMobile = products.length > mobileLimit;

  return (
    <section className={`w-full ${bgClass} px-3 sm:px-6 lg:px-10 py-7 sm:py-9 border-b border-[#EBE5DC]`}>
      <SectionHeading title={title} subtitle={subtitle} action={action} />

      {/* Horizontal 6-item scrollable row on mobile/tablet; 4-column single row on desktop */}
      <div className="flex lg:grid flex-nowrap lg:grid-cols-4 items-stretch auto-rows-fr gap-2.5 sm:gap-5 overflow-x-auto lg:overflow-visible no-scrollbar snap-x snap-mandatory -mx-3 px-3 sm:mx-0 sm:px-0 py-1">
        {visibleProducts.map((product, idx) => (
          <div
            key={product._id}
            className={`flex flex-col [&>*]:flex-1 w-[46.5%] min-w-[164px] max-w-[235px] sm:w-[225px] sm:max-w-none shrink-0 lg:w-auto lg:min-w-0 snap-start ${
              idx >= mobileLimit ? 'hidden' : ''
            } ${idx >= limit ? 'lg:hidden' : 'lg:flex'}`}
          >
            <ProductCard product={product} currency={currency} />
          </div>
        ))}
      </div>

      {moreLink && (hasMoreMobile || hasMoreDesktop) ? (
        <div
          className={`mt-6 text-center ${
            hasMoreDesktop && !hasMoreMobile
              ? 'hidden lg:block'
              : !hasMoreDesktop && hasMoreMobile
              ? 'lg:hidden'
              : ''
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
