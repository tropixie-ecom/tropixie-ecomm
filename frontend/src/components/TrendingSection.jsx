import ProductCard from './ProductCard';
import SectionHeading from './SectionHeading';

export default function TrendingSection({
  products,
  currency = '₹',
  title = 'Trending Gifts',
  subtitle = 'Most loved picks right now',
  badgeText = 'Top Picks',
}) {
  if (!products || products.length === 0) return null;

  return (
    <section className="w-full px-3 sm:px-6 lg:px-8 pt-4">
      <div className="bg-white border border-zinc-200 rounded-xl p-3 sm:p-5">
        <SectionHeading
          title={title}
          subtitle={subtitle}
          action={
            badgeText ? (
              <span className="text-[11px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-[#FDEA93]/60 text-[#141628] border border-[#FBBB33]">
                {badgeText}
              </span>
            ) : null
          }
        />

        {/* Horizontal swipe on mobile, 4-5 col full-width grid on desktop */}
        <div className="flex md:grid md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-1">
          {products.map((product) => (
            <div key={product._id} className="w-[46%] sm:w-[32%] md:w-auto shrink-0">
              <ProductCard product={product} currency={currency} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
