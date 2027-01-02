import { ArrowLeft, ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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

function buildPricePresets(maxPrice, currency) {
  if (!Number.isFinite(maxPrice) || maxPrice <= 0) return [];

  if (maxPrice <= 600) {
    return [
      { id: 'all', label: 'All', min: null, max: null },
      { id: 'low', label: `Under ${currency}250`, min: null, max: 250 },
      { id: 'mid', label: `${currency}250 – ${currency}450`, min: 250, max: 450 },
      { id: 'high', label: `${currency}450+`, min: 450, max: null },
    ];
  }

  if (maxPrice <= 1200) {
    return [
      { id: 'all', label: 'All', min: null, max: null },
      { id: 'low', label: `Under ${currency}300`, min: null, max: 300 },
      { id: 'mid', label: `${currency}300 – ${currency}700`, min: 300, max: 700 },
      { id: 'high', label: `${currency}700+`, min: 700, max: null },
    ];
  }

  return [
    { id: 'all', label: 'All', min: null, max: null },
    { id: 'low', label: `Under ${currency}500`, min: null, max: 500 },
    { id: 'mid', label: `${currency}500 – ${currency}1,000`, min: 500, max: 1000 },
    { id: 'high', label: `${currency}1,000+`, min: 1000, max: null },
  ];
}

const CUSTOM_STEPS = [
  {
    step: '1',
    emoji: '🪄',
    title: 'Choose Your Miniature',
    description: 'Pick the custom miniature style, theme, or gift design that fits your moment.',
  },
  {
    step: '2',
    emoji: '📸',
    title: 'Share Photos & Details',
    description: 'Tap Customize Now, pick options, and send your reference photos on WhatsApp.',
  },
  {
    step: '3',
    emoji: '🎁',
    title: 'We Craft & Deliver',
    description: 'Our artists sculpt, paint, and pack your miniature gift safely to your door.',
  },
];

export default function CategoryPage({ customizedMode = false }) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialSale = searchParams.get('sale') === 'true';
  const initialTrending = searchParams.get('trending') === 'true';
  const initialBestSeller = searchParams.get('bestSeller') === 'true';
  const initialFeatured = searchParams.get('featured') === 'true';
  const initialCustomized = customizedMode || searchParams.get('customized') === 'true';

  const cached = useMemo(() => getStorefrontCache()?.data || null, []);

  const [settings, setSettings] = useState(() => cached?.settings || null);
  const [categories, setCategories] = useState(() => cached?.categories || []);
  const [products, setProducts] = useState(() => cached?.products || []);
  const [loading, setLoading] = useState(() => !cached?.products);

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedPreset, setSelectedPreset] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
    setCurrentPage(1);
  }, [searchParams, slug, customizedMode]);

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
  }, [slug, customizedMode]);

  const activeCategory = useMemo(() => {
    if (!slug) return null;
    return categories.find((c) => c.slug === slug || c._id === slug) || null;
  }, [categories, slug]);

  const currency = settings?.currencySymbol || '₹';

  // Fixed-price range across the store for simple price filter presets
  const maxStorePrice = useMemo(() => {
    const prices = products
      .map((p) => getEffectiveUnitPrice(p))
      .filter((val) => typeof val === 'number' && val > 0);
    if (prices.length === 0) return 0;
    return Math.ceil(Math.max(...prices) / 50) * 50;
  }, [products]);

  const pricePresets = useMemo(
    () => buildPricePresets(maxStorePrice, currency),
    [maxStorePrice, currency]
  );

  // Reset price selection when navigating between categories
  useEffect(() => {
    setSelectedPreset('all');
    setCurrentPage(1);
  }, [slug, customizedMode]);

  const activePresetObj = useMemo(
    () => pricePresets.find((p) => p.id === selectedPreset) || null,
    [pricePresets, selectedPreset]
  );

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
      if (initialCustomized && p.productType !== 'customized') return false;

      if (selectedPreset !== 'all' && activePresetObj) {
        const unit = getEffectiveUnitPrice(p);
        if (unit === null) return false;
        if (activePresetObj.min !== null && unit < activePresetObj.min) return false;
        if (activePresetObj.max !== null && unit > activePresetObj.max) return false;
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
    initialCustomized,
    selectedPreset,
    activePresetObj,
    searchQuery,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const displayedProducts = filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const hasCollectionQuery =
    initialSale || initialTrending || initialBestSeller || initialFeatured || initialCustomized;

  const pageTitle = activeCategory
    ? activeCategory.name
    : searchQuery
    ? `Results for "${searchQuery}"`
    : initialCustomized
    ? 'Custom Miniatures'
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
    setCurrentPage(1);
  }

  function handlePresetClick(presetId) {
    setSelectedPreset(presetId);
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

        {/* 3-Step "How It Works" Showcase above products on /customize */}
        {initialCustomized ? (
          <section className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-b from-[#FAF1E4] to-[#FAF5EC] border-2 border-[#DECBB3] px-4 sm:px-7 py-7 sm:py-9 shadow-[0_10px_28px_rgba(92,44,22,0.08)]">
            <div className="text-center space-y-2 mb-8 sm:mb-10">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#5C2C16] text-[#FFE066] text-[11px] sm:text-xs font-extrabold uppercase tracking-wider shadow-xs">
                <span aria-hidden="true">✨</span>
                <span>Custom Orders Made Easy</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#3B2115] tracking-tight">
                How It Works
              </h2>
              <div className="w-16 h-1.5 bg-gradient-to-r from-[#D4A373] via-[#9D7555] to-[#5C2C16] mx-auto rounded-full" />
              <p className="text-xs sm:text-sm font-semibold text-[#5A4438]">
                Three easy steps from your idea to a handcrafted miniature gift 🎨
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7 md:gap-5 pt-3">
              {CUSTOM_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="relative rounded-[18px] tropixie-card-frame"
                >
                  <div className="h-full w-full bg-white rounded-[16px] pt-9 pb-6 px-5 text-center border border-dashed border-[#DFC7AB] flex flex-col items-center">
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-gradient-to-b from-[#FFDF4F] via-[#FFC524] to-[#FFAE19] border-[3px] border-[#FAF1E4] ring-2 ring-[#5C2C16] text-[#3B2115] font-extrabold text-lg flex items-center justify-center shadow-md">
                      {item.step}
                    </span>
                    <span className="text-2xl mb-1.5 leading-none" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#3B2115]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#5A4438] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center pt-7">
              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById('custom-gifts-grid')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#FFDF4F] via-[#FFC524] to-[#FFAE19] text-[#3B2115] text-xs sm:text-sm font-extrabold border-2 border-[#5C2C16] shadow-[0_5px_0_#5C2C16,0_10px_22px_rgba(92,44,22,0.2)] hover:shadow-[0_2px_0_#5C2C16,0_12px_24px_rgba(245,158,11,0.35)] hover:translate-y-[3px] active:translate-y-[4px] transition-all duration-150"
              >
                <span aria-hidden="true">✨</span>
                <span>Start Your Design &darr;</span>
              </button>
            </div>
          </section>
        ) : null}

        {/* Minimal Clean Price Filter Pills */}
        {maxStorePrice > 0 && !initialCustomized ? (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {pricePresets.map((preset) => {
              const isActive = selectedPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePresetClick(preset.id)}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold border transition-colors ${
                    isActive
                      ? 'bg-[#5C2C16] text-[#FFF7EE] border-[#5C2C16] shadow-xs'
                      : 'bg-white text-[#3B2115] border-[#DFD3C3] hover:border-[#5C2C16]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Clean Gift Grid */}
        <div id="custom-gifts-grid" className="scroll-mt-24">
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
        </div>
      </main>

      <Footer settings={settings} categories={categories} />
      <CartDrawer settings={settings} />
      <WishlistDrawer settings={settings} />
      <CustomerLoginModal memberDiscountPercent={settings?.memberDiscountPercent ?? 10} />
    </div>
  );
}
