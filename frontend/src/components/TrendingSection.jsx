import ProductCard from './ProductCard';
import SectionHeading from './SectionHeading';

export default function TrendingSection({
  products,
  currency = '₹',
  title = 'Trending Gifts',
  subtitle = '',
  action = null,
  limit = 8,
}) {
  if (!products || products.length === 0) return null;

  return (
    <section className="w-full bg-white px-4 sm:px-8 lg:px-10 py-7 border-b border-zinc-100">
      <SectionHeading title={title} subtitle={subtitle} action={action} />

      {/* Equal-height cards: 2 cols mobile, 4 cols desktop (no side blank space, uniform height) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 auto-rows-fr">
        {products.slice(0, limit).map((product) => (
          <ProductCard key={product._id} product={product} currency={currency} />
        ))}
      </div>
    </section>
  );
}
