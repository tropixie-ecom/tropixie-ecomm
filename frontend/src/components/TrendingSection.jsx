import ProductCard from './ProductCard';
import SectionHeading from './SectionHeading';

export default function TrendingSection({ products, currency = '₹' }) {
  if (!products || products.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 pt-4">
      <div className="bg-white border border-zinc-200 rounded-xl p-3 sm:p-5">
        <SectionHeading
          title="Trending Gifts"
          subtitle="Most loved picks right now"
          action={
            <span className="text-[11px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-[#FDEA93]/60 text-[#141628] border border-[#FBBB33]">
              Top Picks
            </span>
          }
        />

        {/* Horizontal swipe on mobile, 4-col grid on desktop */}
        <div className="flex md:grid md:grid-cols-4 gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar pb-1">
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
