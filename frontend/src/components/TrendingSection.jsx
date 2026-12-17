import ProductCard from './ProductCard';
import SectionHeading from './SectionHeading';

export default function TrendingSection({
  products,
  currency = '₹',
  title = 'Trending Gifts',
  subtitle = '',
  action = null,
  limit = 8,
  bgClass = 'bg-white',
}) {
  if (!products || products.length === 0) return null;

  return (
    <section className={`w-full ${bgClass} px-3 sm:px-6 lg:px-10 py-7 sm:py-9 border-b border-[#f0e6f3]`}>
      <SectionHeading title={title} subtitle={subtitle} action={action} />

      {/* Equal-height cute cards: 2 cols mobile, 4 cols desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 auto-rows-fr">
        {products.slice(0, limit).map((product) => (
          <ProductCard key={product._id} product={product} currency={currency} />
        ))}
      </div>
    </section>
  );
}
