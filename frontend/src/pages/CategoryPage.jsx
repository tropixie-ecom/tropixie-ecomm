import { Columns2, Columns3, Grid2X2, LayoutGrid, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import CartDrawer from '../components/CartDrawer';
import CompareModal from '../components/CompareModal';
import CustomerLoginModal from '../components/CustomerLoginModal';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import OfferFloatingWidget from '../components/OfferFloatingWidget';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/StoreSkeletons';
import WishlistDrawer from '../components/WishlistDrawer';
import { apiRequest, getEffectiveUnitPrice, optimizeImageUrl } from '../services/api';
import { getStorefrontCache } from '../services/cache';

export default function CategoryPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialSale = searchParams.get('sale') === 'true';
  const initialTrending = searchParams.get('trending') === 'true';
  const initialBestSeller = searchParams.get('bestSeller') === 'true';
  const initialFeatured = searchParams.get('featured') === 'true';

  const cached = useMemo(() => getStorefrontCache()?.data || null, []);

  const [settings, setSettings] = useState(() => cached?.settings || null);
  const [categories, setCategories] = useState(() => cached?.categories || []);
  const [products, setProducts] = useState(() => cached?.products || []);
  const [loading, setLoading] = useState(() => !cached?.products);

  // Filters & Toolbar State
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [onlySale, setOnlySale] = useState(initialSale);
  const [onlyTrending, setOnlyTrending] = useState(initialTrending);
  const [onlyBestSeller, setOnlyBestSeller] = useState(initialBestSeller);
  const [onlyFeatured, setOnlyFeatured] = useState(initialFeatured);
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'non-customized' | 'customized'
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'price-asc' | 'price-desc' | 'latest'
  const [perPage, setPerPage] = useState(12);
  const [page, setPage] = useState(1);
  const [gridCols, setGridCols] = useState(3); // 2 | 3 | 4
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [appliedPriceRange, setAppliedPriceRange] = useState({ min: null, max: null });

  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
    setOnlySale(searchParams.get('sale') === 'true');
    setOnlyTrending(searchParams.get('trending') === 'true');
    setOnlyBestSeller(searchParams.get('bestSeller') === 'true');
    setOnlyFeatured(searchParams.get('featured') === 'true');
    setPage(1);
  }, [searchParams, slug]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [setRes, catRes, prodRes] = await Promise.all([
          apiRequest('/settings'),
          apiRequest('/categories'),
          apiRequest('/products'),
        ]);
        if (!active) return;
        setSettings(setRes);
        setCategories(catRes);
        setProducts(prodRes);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    window.scrollTo(0, 0);
    return () => {
      active = false;
    };
  }, [slug]);

  const activeCategory = useMemo(() => {
    if (!slug) return null;
    return categories.find((c) => c.slug === slug || c._id === slug) || null;
  }, [categories, slug]);

  // Price bounds from catalog fixed-price items
  const priceBounds = useMemo(() => {
    const prices = products
      .map((p) => getEffectiveUnitPrice(p))
      .filter((val) => typeof val === 'number' && val > 0);
    if (prices.length === 0) return { min: 0, max: 5000 };
    return { min: Math.min(...prices), max: Math.max(...prices) };
  }, [products]);

  useEffect(() => {
    setMinPriceInput(String(priceBounds.min));
    setMaxPriceInput(String(priceBounds.max));
    setAppliedPriceRange({ min: null, max: null });
  }, [priceBounds.min, priceBounds.max, slug]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (slug && activeCategory) {
        const catId = p.category?._id || p.category;
        if (catId !== activeCategory._id) return false;
      } else if (slug && !activeCategory && !loading) {
        return false;
      }

      if (onlySale && !p.isOnSale) return false;
      if (onlyTrending && !p.isTrending) return false;
      if (onlyBestSeller && !p.isBestSeller) return false;
      if (onlyFeatured && !p.isFeatured) return false;
      if (typeFilter !== 'all' && (p.productType || 'non-customized') !== typeFilter) return false;

      if (appliedPriceRange.min !== null || appliedPriceRange.max !== null) {
        const unit = getEffectiveUnitPrice(p);
        if (unit === null) return false;
        if (appliedPriceRange.min !== null && unit < appliedPriceRange.min) return false;
        if (appliedPriceRange.max !== null && unit > appliedPriceRange.max) return false;
      }

      if (q) {
        const hay = `${p.title} ${p.itemCode || ''} ${p.description} ${p.size} ${(
          p.sizes || []
        ).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort(
        (a, b) => (getEffectiveUnitPrice(a) ?? 999999) - (getEffectiveUnitPrice(b) ?? 999999)
      );
    }
    if (sortBy === 'price-desc') {
      return [...list].sort(
        (a, b) => (getEffectiveUnitPrice(b) ?? -1) - (getEffectiveUnitPrice(a) ?? -1)
      );
    }
    if (sortBy === 'latest') {
      return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return list;
  }, [
    products,
    slug,
    activeCategory,
    loading,
    onlySale,
    onlyTrending,
    onlyBestSeller,
    onlyFeatured,
    typeFilter,
    appliedPriceRange,
    searchQuery,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / perPage));
  const paginatedProducts = filteredProducts.slice((page - 1) * perPage, page * perPage);
  const topRatedProducts = useMemo(() => {
    const best = products.filter((p) => p.isBestSeller);
    if (best.length > 0) return best.slice(0, 4);
    return products.filter((p) => p.isTrending).slice(0, 4);
  }, [products]);

  const currency = settings?.currencySymbol || '₹';
  const pageTitle = activeCategory
    ? activeCategory.name
    : searchQuery
    ? `Search: "${searchQuery}"`
    : 'All Gifts';

  function handleApplyPrice(e) {
    e.preventDefault();
    const min = minPriceInput !== '' ? Number(minPriceInput) : null;
    const max = maxPriceInput !== '' ? Number(maxPriceInput) : null;
    setAppliedPriceRange({
      min: Number.isFinite(min) ? min : null,
      max: Number.isFinite(max) ? max : null,
    });
    setPage(1);
    setMobileFiltersOpen(false);
  }

  function resetAllFilters() {
    setOnlySale(false);
    setOnlyTrending(false);
    setOnlyBestSeller(false);
    setOnlyFeatured(false);
    setTypeFilter('all');
    setSearchQuery('');
    setMinPriceInput(String(priceBounds.min));
    setMaxPriceInput(String(priceBounds.max));
    setAppliedPriceRange({ min: null, max: null });
    setPage(1);
  }

  const sidebarContent = (
    <div className="space-y-6">
      {/* Filter by Price */}
      <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#392063]">
          Filter by Price
        </h3>
        <form onSubmit={handleApplyPrice} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 mb-0.5">
                Min ({currency})
              </label>
              <input
                type="number"
                min="0"
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-zinc-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 mb-0.5">
                Max ({currency})
              </label>
              <input
                type="number"
                min="0"
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-zinc-300 rounded-md"
              />
            </div>
          </div>

          <input
            type="range"
            min={priceBounds.min}
            max={priceBounds.max}
            value={Math.min(priceBounds.max, Number(maxPriceInput) || priceBounds.max)}
            onChange={(e) => setMaxPriceInput(e.target.value)}
            className="w-full accent-[#FAE51E]"
          />

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-zinc-600">
              Price:{' '}
              <strong className="text-[#392063]">
                {currency}
                {minPriceInput || priceBounds.min} &mdash; {currency}
                {maxPriceInput || priceBounds.max}
              </strong>
            </span>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-md bg-[#FAE51E] hover:bg-[#F79535] text-[#392063] text-xs font-extrabold uppercase"
            >
              Filter
            </button>
          </div>
        </form>
      </div>

      {/* Browse Categories */}
      <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#392063]">
          Categories
        </h3>
        <ul className="space-y-1.5 text-xs">
          <li>
            <Link
              to="/shop"
              onClick={() => setMobileFiltersOpen(false)}
              className={`flex items-center justify-between py-1 ${
                !slug ? 'font-bold text-[#A8358F]' : 'text-zinc-700 hover:text-[#392063]'
              }`}
            >
              <span>All Gifts</span>
              <span className="text-zinc-400">({products.length})</span>
            </Link>
          </li>
          {categories.map((cat) => {
            const count = products.filter(
              (p) => (p.category?._id || p.category) === cat._id
            ).length;
            const active = slug === cat.slug || slug === cat._id;
            return (
              <li key={cat._id}>
                <Link
                  to={`/category/${cat.slug}`}
                  onClick={() => setMobileFiltersOpen(false)}
                  className={`flex items-center justify-between py-1 ${
                    active ? 'font-bold text-[#A8358F]' : 'text-zinc-700 hover:text-[#392063]'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span className="text-zinc-400">({count})</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Stock / Deal Status */}
      <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#392063]">
          Offer &amp; Product Type
        </h3>
        <div className="space-y-2 text-xs text-zinc-700">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={onlySale}
              onChange={(e) => {
                setOnlySale(e.target.checked);
                setPage(1);
              }}
              className="w-4 h-4 accent-[#A8358F]"
            />
            <span>On Sale</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyTrending}
              onChange={(e) => {
                setOnlyTrending(e.target.checked);
                setPage(1);
              }}
              className="w-4 h-4 accent-[#A8358F]"
            />
            <span>Trending Now</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyBestSeller}
              onChange={(e) => {
                setOnlyBestSeller(e.target.checked);
                setPage(1);
              }}
              className="w-4 h-4 accent-[#A8358F]"
            />
            <span>Best Sellers</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyFeatured}
              onChange={(e) => {
                setOnlyFeatured(e.target.checked);
                setPage(1);
              }}
              className="w-4 h-4 accent-[#A8358F]"
            />
            <span>Featured</span>
          </label>

          <div className="pt-2 border-t border-zinc-100 space-y-1.5">
            {[
              { id: 'all', label: 'All Types' },
              { id: 'non-customized', label: 'Fixed Price (Ready)' },
              { id: 'customized', label: 'Customized Gifts' },
            ].map((opt) => (
              <label key={opt.id} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="prodType"
                  checked={typeFilter === opt.id}
                  onChange={() => {
                    setTypeFilter(opt.id);
                    setPage(1);
                  }}
                  className="accent-[#A8358F]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Top Rated / Trending Mini Sidebar */}
      {topRatedProducts.length > 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#392063]">
            Top Rated Products
          </h3>
          <div className="space-y-3">
            {topRatedProducts.map((tp) => {
              const eff = getEffectiveUnitPrice(tp);
              const hasDisc =
                tp.productType !== 'customized' &&
                tp.discountedPrice > 0 &&
                tp.price > 0 &&
                tp.discountedPrice < tp.price;
              return (
                <Link
                  key={tp._id}
                  to={`/product/${tp._id}`}
                  className="flex items-center gap-3 group"
                >
                  <img
                    src={optimizeImageUrl(tp.imageUrl, 120)}
                    alt={tp.title}
                    className="w-14 h-14 rounded-lg object-cover bg-zinc-100 border border-zinc-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#392063] line-clamp-2 group-hover:text-[#A8358F]">
                      {tp.title}
                    </p>
                    <p className="text-xs font-bold text-[#F16526] mt-0.5">
                      {tp.productType === 'customized' ? (
                        'Custom Quote'
                      ) : hasDisc ? (
                        <>
                          <span className="line-through text-zinc-400 font-normal mr-1">
                            {currency}
                            {tp.price}
                          </span>
                          <span>
                            {currency}
                            {eff}
                          </span>
                        </>
                      ) : (
                        `${currency}${eff || 0}`
                      )}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );

  const gridClass =
    gridCols === 2
      ? 'grid grid-cols-2 gap-2 sm:gap-4'
      : gridCols === 4
      ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4'
      : 'grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4';

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5] overflow-x-clip">
      <Navbar
        settings={settings}
        categories={categories}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setPage(1);
        }}
      />

      <main className="flex-1 w-full px-2 sm:px-6 lg:px-8 py-4 sm:py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-28">{sidebarContent}</aside>

          {/* Right Catalog Area */}
          <div className="lg:col-span-9 space-y-4">
            {/* Breadcrumb + Toolbar */}
            <div className="bg-white border border-zinc-200 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-zinc-600">
                <Link to="/" className="hover:text-[#A8358F]">
                  Home
                </Link>
                <span className="mx-1.5">/</span>
                <strong className="text-[#392063]">{pageTitle}</strong>
                <span className="ml-2 text-xs text-zinc-400">
                  ({filteredProducts.length} items)
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 text-xs">
                {/* Mobile Filters Trigger */}
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden px-3 py-1.5 rounded-lg border border-zinc-300 font-semibold text-[#392063] inline-flex items-center gap-1.5"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filters</span>
                </button>

                {/* Show: 9 / 12 / 18 / 24 */}
                <div className="hidden sm:flex items-center gap-1.5 text-zinc-500">
                  <span>Show:</span>
                  {[9, 12, 18, 24].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setPerPage(n);
                        setPage(1);
                      }}
                      className={`px-1.5 py-0.5 rounded font-semibold ${
                        perPage === n
                          ? 'text-[#392063] underline'
                          : 'text-zinc-500 hover:text-zinc-900'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>

                {/* Grid Switcher (Desktop) */}
                <div className="hidden md:flex items-center gap-1 border border-zinc-200 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setGridCols(2)}
                    aria-label="2 columns"
                    className={`p-1.5 rounded ${
                      gridCols === 2 ? 'bg-[#392063] text-white' : 'text-zinc-500'
                    }`}
                  >
                    <Columns2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setGridCols(3)}
                    aria-label="3 columns"
                    className={`p-1.5 rounded ${
                      gridCols === 3 ? 'bg-[#392063] text-white' : 'text-zinc-500'
                    }`}
                  >
                    <Columns3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setGridCols(4)}
                    aria-label="4 columns"
                    className={`p-1.5 rounded ${
                      gridCols === 4 ? 'bg-[#392063] text-white' : 'text-zinc-500'
                    }`}
                  >
                    <Grid2X2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Sort Select */}
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  className="px-2.5 py-1.5 border border-zinc-300 rounded-lg bg-white text-xs font-medium text-[#392063]"
                >
                  <option value="default">Default sorting</option>
                  <option value="latest">Sort by latest</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                </select>
              </div>
            </div>

            {loading ? (
              <ProductGridSkeleton count={9} />
            ) : paginatedProducts.length === 0 ? (
              <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center space-y-3">
                <LayoutGrid className="w-10 h-10 text-zinc-300 mx-auto" />
                <p className="text-sm font-bold text-[#392063]">
                  No products found matching your filters.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-4 py-2 rounded-lg bg-[#392063] text-white text-xs font-semibold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className={gridClass}>
                  {paginatedProducts.map((product) => (
                    <ProductCard key={product._id} product={product} currency={currency} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 ? (
                  <div className="flex items-center justify-center gap-1.5 pt-2">
                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const pNum = idx + 1;
                      return (
                        <button
                          key={pNum}
                          type="button"
                          onClick={() => {
                            setPage(pNum);
                            window.scrollTo({ top: 0 });
                          }}
                          className={`w-9 h-9 rounded-lg text-xs font-bold border ${
                            page === pNum
                              ? 'bg-[#392063] text-[#FAE51E] border-[#392063]'
                              : 'bg-white text-zinc-700 border-zinc-300'
                          }`}
                        >
                          {pNum}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen ? (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex justify-start lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-full max-w-xs bg-[#faf8f5] h-full overflow-y-auto p-4 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
              <h2 className="font-bold text-sm text-[#392063]">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-8 h-8 rounded-lg bg-white border border-zinc-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      ) : null}

      <Footer settings={settings} categories={categories} />
      <CartDrawer settings={settings} />
      <WishlistDrawer settings={settings} />
      <CompareModal settings={settings} />
      <CustomerLoginModal memberDiscountPercent={settings?.memberDiscountPercent ?? 10} />
      <OfferFloatingWidget settings={settings} onGetDeal={() => setOnlySale(true)} />
    </div>
  );
}
