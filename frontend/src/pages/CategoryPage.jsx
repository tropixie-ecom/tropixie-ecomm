import { ArrowLeft, ChevronLeft, ChevronRight, Heart, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import CartDrawer from '../components/CartDrawer';
import CustomerLoginModal from '../components/CustomerLoginModal';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/StoreSkeletons';
import WishlistDrawer from '../components/WishlistDrawer';
import { apiRequest, getEffectiveUnitPrice } from '../services/api';
import { getStorefrontCache } from '../services/cache';
import { searchProductsFuzzy } from '../utils/fuzzySearch';

const ITEMS_PER_PAGE = 28;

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
  const [priceOpen, setPriceOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const filterRef = useRef(null);

  useEffect(() => {
    if (!priceOpen) return;
    function handleOutside(e) {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setPriceOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === 'Escape') setPriceOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [priceOpen]);

  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
    setCurrentPage(1);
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
    setCurrentPage(1);
  }, [slug]);

  const activePresetObj = useMemo(
    () => pricePresets.find((p) => p.id === selectedPreset) || null,
    [pricePresets, selectedPreset]
  );

  const hasPriceFilter =
    selectedPreset !== 'all' || (sliderMax !== null && sliderMax < priceBounds.max);

  const activePriceLabel = useMemo(() => {
    if (sliderMax !== null && sliderMax < priceBounds.max) {
      return `Up to ${currency}${sliderMax}`;
    }
    if (selectedPreset !== 'all' && activePresetObj) {
      return activePresetObj.label;
    }
    return '';
  }, [sliderMax, priceBounds.max, currency, selectedPreset, activePresetObj]);

  const stickyTopClass = 'top-[72px] sm:top-[88px] lg:top-[104px]';

  const filteredProducts = useMemo(() => {
    const baseList = products.filter((p) => {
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

      return true;
    });

    if (!searchQuery.trim()) return baseList;
    return searchProductsFuzzy(baseList, searchQuery);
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

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const displayedProducts = filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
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

  function goToPage(pageNum) {
    const clamped = Math.max(1, Math.min(totalPages, pageNum));
    setCurrentPage(clamped);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleClearPrice() {
    setSelectedPreset('all');
    setSliderMax(null);
    setCurrentPage(1);
  }

  function handlePresetClick(presetId) {
    setSelectedPreset(presetId);
    setSliderMax(null);
    setCurrentPage(1);
  }

  function handleSliderChange(val) {
    const num = Number(val);
    setSelectedPreset('all');
    setSliderMax(num >= priceBounds.max ? null : num);
    setCurrentPage(1);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] overflow-x-clip">
      <Navbar
        settings={settings}
        categories={categories}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setCurrentPage(1);
        }}
      />

      <main className="flex-1 w-full px-3 sm:px-6 lg:px-10 py-6 sm:py-8 space-y-6">
        {/* Cute Simple Header */}
        <div className="text-center space-y-2.5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border-2 border-[#CBB6A0] text-xs sm:text-sm font-extrabold text-[#3B2115] hover:bg-[#5C2C16] hover:border-[#5C2C16] hover:text-white shadow-xs transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#3B2115] tracking-tight">
            {pageTitle}
          </h1>
          <div className="w-16 h-1.5 bg-gradient-to-r from-[#D4A373] via-[#9D7555] to-[#5C2C16] mx-auto rounded-full" />

          <p className="text-sm sm:text-base font-medium text-[#5A4438]">
            {loading
              ? 'Loading gifts...'
              : `${filteredProducts.length} lovely ${
                  filteredProducts.length === 1 ? 'gift' : 'gifts'
                }`}
            {hasCollectionQuery ? (
              <>
                {' '}
                &bull;{' '}
                <Link to="/shop" className="font-bold text-[#5C2C16] underline">
                  Show all gifts
                </Link>
              </>
            ) : null}
          </p>
        </div>

        {/* Floating Top Price Filter Pill (appears on click) */}
        {priceBounds.max > 0 ? (
          <div className={`sticky ${stickyTopClass} z-20 flex justify-center pointer-events-none`}>
            <div ref={filterRef} className="relative pointer-events-auto">
              <div className="inline-flex items-center gap-1 bg-white border-2 border-[#B38967] rounded-full shadow-[0_6px_20px_rgba(62,32,21,0.16)] p-1">
                <button
                  type="button"
                  onClick={() => setPriceOpen((prev) => !prev)}
                  aria-expanded={priceOpen}
                  className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-colors ${
                    hasPriceFilter || priceOpen
                      ? 'bg-[#5C2C16] text-[#FFF7EE]'
                      : 'text-[#3B2115] hover:bg-[#FAF4EC]'
                  }`}
                >
                  <SlidersHorizontal
                    className={`w-3.5 h-3.5 ${
                      hasPriceFilter || priceOpen ? 'text-[#F3C89B]' : 'text-[#7C4426]'
                    }`}
                  />
                  <span>{activePriceLabel ? `Price: ${activePriceLabel}` : 'Price Filter'}</span>
                </button>

                {hasPriceFilter ? (
                  <button
                    type="button"
                    onClick={handleClearPrice}
                    aria-label="Clear price filter"
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[#5C2C16] hover:bg-[#5C2C16]/10"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : null}
              </div>

              {priceOpen ? (
                <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-[calc(100vw-24px)] max-w-sm bg-white border border-[#E3D7C8] rounded-3xl shadow-[0_14px_40px_rgba(62,32,21,0.16)] p-4 space-y-4 z-30">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#3B2115]">
                      Filter by Price
                    </span>
                    <button
                      type="button"
                      onClick={() => setPriceOpen(false)}
                      aria-label="Close price filter"
                      className="w-7 h-7 rounded-full bg-[#FAF4EC] border border-[#E3D7C8] flex items-center justify-center text-zinc-600 hover:text-[#3B2115]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {pricePresets.map((preset) => {
                      const isActive = sliderMax === null && selectedPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handlePresetClick(preset.id)}
                          className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors ${
                            isActive
                              ? 'bg-[#5C2C16] text-[#FFF7EE] border-[#5C2C16]'
                              : 'bg-[#FAF4EC] text-[#3B2115] border-[#DECBB3] hover:border-[#5C2C16]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  {priceBounds.max > priceBounds.min ? (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-500 font-semibold">Max price</span>
                        <span className="font-extrabold text-[#3B2115]">
                          {sliderMax !== null && sliderMax < priceBounds.max
                            ? `Up to ${currency}${sliderMax}`
                            : 'Any Price'}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={priceBounds.min}
                        max={priceBounds.max}
                        step="10"
                        value={sliderMax ?? priceBounds.max}
                        onChange={(e) => handleSliderChange(e.target.value)}
                        aria-label="Maximum price"
                        className="w-full accent-[#5C2C16] cursor-pointer"
                      />
                      <div className="flex justify-between text-[11px] text-zinc-400">
                        <span>
                          {currency}
                          {priceBounds.min}
                        </span>
                        <span>
                          {currency}
                          {priceBounds.max}
                        </span>
                      </div>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between gap-2 pt-1">
                    {hasPriceFilter ? (
                      <button
                        type="button"
                        onClick={handleClearPrice}
                        className="px-4 py-2 rounded-full text-xs font-bold text-[#7C4426] hover:bg-[#5C2C16]/10"
                      >
                        Clear
                      </button>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={() => setPriceOpen(false)}
                      className="px-5 py-2 rounded-full bg-[#5C2C16] text-[#FFF7EE] text-xs font-bold"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Clean Gift Grid */}
        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : displayedProducts.length === 0 ? (
          <div className="max-w-md mx-auto bg-white border border-[#E3D7C8] rounded-3xl p-8 text-center space-y-3 shadow-[0_2px_10px_rgba(62,32,21,0.06)]">
            <Heart className="w-9 h-9 text-[#9D7555]/50 mx-auto" />
            <p className="text-sm font-bold text-[#3B2115]">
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
              className="px-5 py-2.5 rounded-full bg-[#5C2C16] text-[#FFF7EE] text-xs font-bold"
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

            {totalPages > 1 ? (
              <div className="pt-4 space-y-2.5 text-center">
                <nav
                  aria-label="Product pages"
                  className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
                >
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => goToPage(safePage - 1)}
                    className="h-10 px-3.5 rounded-full bg-white border border-[#D6C9B8] text-xs font-bold text-[#3B2115] hover:border-[#5C2C16] hover:text-[#5C2C16] inline-flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none shadow-xs"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Prev</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => {
                    const pageNum = idx + 1;
                    const active = pageNum === safePage;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => goToPage(pageNum)}
                        aria-current={active ? 'page' : undefined}
                        className={`w-10 h-10 rounded-full text-xs font-extrabold border transition-colors shadow-xs ${
                          active
                            ? 'bg-[#5C2C16] text-[#FFF7EE] border-[#5C2C16]'
                            : 'bg-white text-[#3B2115] border-[#D6C9B8] hover:border-[#5C2C16] hover:text-[#5C2C16]'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => goToPage(safePage + 1)}
                    className="h-10 px-3.5 rounded-full bg-white border border-[#D6C9B8] text-xs font-bold text-[#3B2115] hover:border-[#5C2C16] hover:text-[#5C2C16] inline-flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none shadow-xs"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </nav>

                <p className="text-xs text-zinc-500">
                  Showing {startIndex + 1}&ndash;
                  {Math.min(startIndex + ITEMS_PER_PAGE, filteredProducts.length)} of{' '}
                  {filteredProducts.length} gifts &bull; Page {safePage} of {totalPages}
                </p>
              </div>
            ) : null}
          </>
        )}
      </main>

      <Footer settings={settings} categories={categories} />
      <CartDrawer settings={settings} />
      <WishlistDrawer settings={settings} />
      <CustomerLoginModal memberDiscountPercent={settings?.memberDiscountPercent ?? 10} />
    </div>
  );
}
