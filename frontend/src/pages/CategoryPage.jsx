import { ArrowLeft, Heart, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import CartDrawer from '../components/CartDrawer';
import CustomerLoginModal from '../components/CustomerLoginModal';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import OfferFloatingWidget from '../components/OfferFloatingWidget';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/StoreSkeletons';
import WishlistDrawer from '../components/WishlistDrawer';
import { apiRequest, getEffectiveUnitPrice } from '../services/api';
import { getStorefrontCache } from '../services/cache';

const INITIAL_VISIBLE = 16;

function buildPricePresets(minPrice, maxPrice, currency) {
  if (!Number.isFinite(maxPrice) || maxPrice <= 0) return [];

  if (maxPrice <= 600) {
    return [
      { id: 'all', label: 'All Prices', min: null, max: null },
      { id: 'low', label: `Under ${currency}250`, min: null, max: 250 },
      { id: 'mid', label: `${currency}250 – ${currency}450`, min: 250, max: 450 },
      { id: 'high', label: `${currency}450+`, min: 450, max: null },
    ];
  }

  if (maxPrice <= 1200) {
    return [
      { id: 'all', label: 'All Prices', min: null, max: null },
      { id: 'low', label: `Under ${currency}300`, min: null, max: 300 },
      { id: 'mid', label: `${currency}300 – ${currency}700`, min: 300, max: 700 },
      { id: 'high', label: `${currency}700+`, min: 700, max: null },
    ];
  }

  return [
    { id: 'all', label: 'All Prices', min: null, max: null },
    { id: 'low', label: `Under ${currency}500`, min: null, max: 500 },
    { id: 'mid', label: `${currency}500 – ${currency}1,000`, min: 500, max: 1000 },
    { id: 'high', label: `${currency}1,000+`, min: 1000, max: null },
  ];
}

export default function CategoryPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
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

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedPreset, setSelectedPreset] = useState('all');
  const [sliderMax, setSliderMax] = useState(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
    setVisibleCount(INITIAL_VISIBLE);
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

  const currency = settings?.currencySymbol || '₹';

  // Fixed-price range across the store for the simple price filter
  const priceBounds = useMemo(() => {
    const prices = products
      .map((p) => getEffectiveUnitPrice(p))
      .filter((val) => typeof val === 'number' && val > 0);
    if (prices.length === 0) return { min: 0, max: 0 };
    return {
      min: Math.floor(Math.min(...prices) / 10) * 10,
      max: Math.ceil(Math.max(...prices) / 50) * 50,
    };
  }, [products]);

  const pricePresets = useMemo(
    () => buildPricePresets(priceBounds.min, priceBounds.max, currency),
    [priceBounds.min, priceBounds.max, currency]
  );

  // Reset price selection when navigating between categories
  useEffect(() => {
    setSelectedPreset('all');
    setSliderMax(null);
    setVisibleCount(INITIAL_VISIBLE);
  }, [slug]);

  const activePresetObj = useMemo(
    () => pricePresets.find((p) => p.id === selectedPreset) || null,
    [pricePresets, selectedPreset]
  );

  const hasPriceFilter =
    selectedPreset !== 'all' || (sliderMax !== null && sliderMax < priceBounds.max);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (slug && activeCategory) {
        const catId = p.category?._id || p.category;
        if (catId !== activeCategory._id) return false;
      } else if (slug && !activeCategory && !loading) {
        return false;
      }

      if (initialSale && !p.isOnSale) return false;
      if (initialTrending && !p.isTrending) return false;
      if (initialBestSeller && !p.isBestSeller) return false;
      if (initialFeatured && !p.isFeatured) return false;

      if (hasPriceFilter) {
        const unit = getEffectiveUnitPrice(p);
        if (unit === null) return false;

        if (sliderMax !== null) {
          if (unit > sliderMax) return false;
        } else if (activePresetObj) {
          if (activePresetObj.min !== null && unit < activePresetObj.min) return false;
          if (activePresetObj.max !== null && unit > activePresetObj.max) return false;
        }
      }

      if (q) {
        const hay = `${p.title} ${p.itemCode || ''} ${p.description} ${p.size} ${(
          p.sizes || []
        ).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [
    products,
    slug,
    activeCategory,
    loading,
    initialSale,
    initialTrending,
    initialBestSeller,
    initialFeatured,
    hasPriceFilter,
    sliderMax,
    activePresetObj,
    searchQuery,
  ]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = filteredProducts.length > visibleCount;
  const hasCollectionQuery =
    initialSale || initialTrending || initialBestSeller || initialFeatured;

  const pageTitle = activeCategory
    ? activeCategory.name
    : searchQuery
    ? `Results for "${searchQuery}"`
    : initialTrending
    ? 'Trending Gifts'
    : initialBestSeller
    ? 'Best Sellers'
    : initialSale
    ? 'Sale Gifts'
    : initialFeatured
    ? 'Featured Gifts'
    : 'All Gifts';

  function handleClearPrice() {
    setSelectedPreset('all');
    setSliderMax(null);
    setVisibleCount(INITIAL_VISIBLE);
  }

  function handlePresetClick(presetId) {
    setSelectedPreset(presetId);
    setSliderMax(null);
    setVisibleCount(INITIAL_VISIBLE);
  }

  function handleSliderChange(val) {
    const num = Number(val);
    setSelectedPreset('all');
    setSliderMax(num >= priceBounds.max ? null : num);
    setVisibleCount(INITIAL_VISIBLE);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF5] overflow-x-clip">
      <Navbar
        settings={settings}
        categories={categories}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setVisibleCount(INITIAL_VISIBLE);
        }}
      />

      <main className="flex-1 w-full px-3 sm:px-6 lg:px-10 py-6 sm:py-8 space-y-6">
        {/* Cute Simple Header */}
        <div className="text-center space-y-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#A8358F] hover:text-[#392063]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#392063] tracking-tight">
            {pageTitle}
          </h1>
          <div className="w-12 h-1 bg-gradient-to-r from-[#FAE51E] via-[#F79535] to-[#A8358F] mx-auto rounded-full" />

          <p className="text-xs sm:text-sm text-zinc-500">
            {loading
              ? 'Loading gifts...'
              : `${filteredProducts.length} lovely ${
                  filteredProducts.length === 1 ? 'gift' : 'gifts'
                }`}
            {hasCollectionQuery ? (
              <>
                {' '}
                &bull;{' '}
                <Link to="/shop" className="font-bold text-[#A8358F] underline">
                  Show all gifts
                </Link>
              </>
            ) : null}
          </p>
        </div>

        {/* Simple Category Pills (scrollable on mobile, centered on desktop) */}
        {categories.length > 0 ? (
          <div className="flex items-center sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <Link
              to="/shop"
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                !slug && !hasCollectionQuery
                  ? 'bg-[#392063] text-[#FAE51E] border-[#392063]'
                  : 'bg-white text-[#392063] border-[#e7d6ec] hover:border-[#A8358F]'
              }`}
            >
              All Gifts
            </Link>
            {categories.map((cat) => {
              const active = slug === cat.slug || slug === cat._id;
              return (
                <Link
                  key={cat._id}
                  to={`/category/${cat.slug}`}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                    active
                      ? 'bg-[#392063] text-[#FAE51E] border-[#392063]'
                      : 'bg-white text-[#392063] border-[#e7d6ec] hover:border-[#A8358F]'
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>
        ) : null}

        {/* ONLY Filter: Simple Filter by Price */}
        {priceBounds.max > 0 ? (
          <div className="max-w-3xl mx-auto bg-white border border-[#f0e6f3] rounded-2xl px-4 py-3.5 shadow-[0_2px_10px_rgba(57,32,99,0.04)] space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-extrabold text-[#392063] mr-1">
                Filter by Price:
              </span>
              {pricePresets.map((preset) => {
                const isActive = sliderMax === null && selectedPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                      isActive
                        ? 'bg-[#FAE51E] text-[#392063] border-[#F79535]'
                        : 'bg-[#FFFBF5] text-zinc-700 border-[#e7d6ec] hover:border-[#A8358F]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}

              {hasPriceFilter ? (
                <button
                  type="button"
                  onClick={handleClearPrice}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold text-[#A8358F] hover:bg-[#A8358F]/10"
                >
                  <X className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              ) : null}
            </div>

            {priceBounds.max > priceBounds.min ? (
              <div className="flex items-center justify-center gap-3 max-w-md mx-auto pt-0.5">
                <span className="text-[11px] font-semibold text-zinc-500 shrink-0">
                  {currency}
                  {priceBounds.min}
                </span>
                <input
                  type="range"
                  min={priceBounds.min}
                  max={priceBounds.max}
                  step="10"
                  value={sliderMax ?? priceBounds.max}
                  onChange={(e) => handleSliderChange(e.target.value)}
                  aria-label="Maximum price"
                  className="w-full accent-[#A8358F] cursor-pointer"
                />
                <span className="text-xs font-extrabold text-[#392063] shrink-0 min-w-[78px] text-right">
                  {sliderMax !== null && sliderMax < priceBounds.max
                    ? `Up to ${currency}${sliderMax}`
                    : 'Any Price'}
                </span>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Clean Gift Grid */}
        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : displayedProducts.length === 0 ? (
          <div className="max-w-md mx-auto bg-white border border-[#f0e6f3] rounded-3xl p-8 text-center space-y-3 shadow-[0_2px_10px_rgba(57,32,99,0.04)]">
            <Heart className="w-9 h-9 text-[#A8358F]/40 mx-auto" />
            <p className="text-sm font-bold text-[#392063]">
              No gifts found in this price range.
            </p>
            <p className="text-xs text-zinc-500">
              Try a higher price or browse all our gifts!
            </p>
            <button
              type="button"
              onClick={() => {
                handleClearPrice();
                setSearchQuery('');
                if (hasCollectionQuery) navigate('/shop');
              }}
              className="px-5 py-2.5 rounded-full bg-[#392063] text-[#FAE51E] text-xs font-bold"
            >
              Show All Gifts
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5 auto-rows-fr">
              {displayedProducts.map((product) => (
                <ProductCard key={product._id} product={product} currency={currency} />
              ))}
            </div>

            {hasMore ? (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + INITIAL_VISIBLE)}
                  className="px-7 py-2.5 rounded-full bg-white border border-[#e7d6ec] hover:border-[#A8358F] hover:text-[#A8358F] text-xs font-bold text-[#392063] shadow-xs"
                >
                  Show More Gifts ({filteredProducts.length - visibleCount} left)
                </button>
              </div>
            ) : null}
          </>
        )}
      </main>

      <Footer settings={settings} categories={categories} />
      <CartDrawer settings={settings} />
      <WishlistDrawer settings={settings} />
      <CustomerLoginModal memberDiscountPercent={settings?.memberDiscountPercent ?? 10} />
      <OfferFloatingWidget settings={settings} onGetDeal={() => navigate('/shop?sale=true')} />
    </div>
  );
}
