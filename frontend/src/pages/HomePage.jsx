import { ShoppingCart } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import BannerCarousel from '../components/BannerCarousel';
import CartDrawer from '../components/CartDrawer';
import CategoryFilter from '../components/CategoryFilter';
import CustomerLoginModal from '../components/CustomerLoginModal';
import Footer from '../components/Footer';
import InstaSection from '../components/InstaSection';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import ReviewsSection from '../components/ReviewsSection';
import SectionHeading from '../components/SectionHeading';
import {
  BannerSkeleton,
  CategorySkeleton,
  ProductGridSkeleton,
} from '../components/StoreSkeletons';
import TrendingSection from '../components/TrendingSection';
import { useCart } from '../context/CartContext';
import { apiRequest } from '../services/api';
import { getStorefrontCache, setStorefrontCache } from '../services/cache';

export default function HomePage() {
  const { totalCount, setIsCartOpen } = useCart();
  const initialCache = useMemo(() => getStorefrontCache(), []);

  const [settings, setSettings] = useState(() => initialCache?.data?.settings || null);
  const [banners, setBanners] = useState(() => initialCache?.data?.banners || []);
  const [categories, setCategories] = useState(() => initialCache?.data?.categories || []);
  const [products, setProducts] = useState(() => initialCache?.data?.products || []);
  const [instaPosts, setInstaPosts] = useState(() => initialCache?.data?.instaPosts || []);
  const [reviews, setReviews] = useState(() => initialCache?.data?.reviews || []);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [onlySale, setOnlySale] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(() => !initialCache?.data);
  const [isSyncing, setIsSyncing] = useState(true);
  const [loadError, setLoadError] = useState('');
  const productsSectionRef = useRef(null);

  useEffect(() => {
    let active = true;
    const hasInitialCache = Boolean(initialCache?.data);

    async function loadStorefront() {
      if (!hasInitialCache) {
        setLoading(true);
      }
      setIsSyncing(true);
      setLoadError('');

      try {
        const [settingsData, bannersData, categoriesData, productsData, instaData, reviewsData] =
          await Promise.all([
            apiRequest('/settings'),
            apiRequest('/banners'),
            apiRequest('/categories'),
            apiRequest('/products'),
            apiRequest('/insta'),
            apiRequest('/reviews'),
          ]);

        if (!active) return;

        const freshPayload = {
          settings: settingsData,
          banners: bannersData,
          categories: categoriesData,
          products: productsData,
          instaPosts: instaData,
          reviews: reviewsData,
        };

        setSettings(settingsData);
        setBanners(bannersData);
        setCategories(categoriesData);
        setProducts(productsData);
        setInstaPosts(instaData);
        setReviews(reviewsData);
        setStorefrontCache(freshPayload);

        if (settingsData?.shopName) {
          document.title = `${settingsData.shopName} — Gift Shop & Catalog`;
        }
      } catch (err) {
        if (!active) return;
        // Only show error screen if we have no cached catalog to display
        if (!hasInitialCache) {
          setLoadError(err.message || 'Unable to load store catalog.');
        }
      } finally {
        if (active) {
          setLoading(false);
          setIsSyncing(false);
        }
      }
    }

    loadStorefront();
    return () => {
      active = false;
    };
  }, [initialCache]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catId = p.category?._id || p.category;
      if (selectedCategory !== 'all' && catId !== selectedCategory) return false;
      if (onlySale && !p.isOnSale) return false;
      if (q) {
        const hay = `${p.title} ${p.itemCode || ''} ${p.description} ${p.size} ${(
          p.sizes || []
        ).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, selectedCategory, onlySale, searchQuery]);

  const trendingProducts = useMemo(
    () => products.filter((p) => p.isTrending),
    [products]
  );

  const activeCategoryName = useMemo(() => {
    if (selectedCategory === 'all') return 'All Gifts';
    return categories.find((c) => c._id === selectedCategory)?.name || 'Category';
  }, [categories, selectedCategory]);

  const currency = settings?.currencySymbol || '₹';

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5] overflow-x-clip">
      <Navbar
        settings={settings}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1 pb-4">
        {loading ? (
          <>
            <BannerSkeleton />
            <CategorySkeleton />
          </>
        ) : (
          <>
            <BannerCarousel banners={banners} />
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onlySale={onlySale}
              onToggleSale={() => setOnlySale((prev) => !prev)}
              productsSectionRef={productsSectionRef}
            />
          </>
        )}

        {/* Marketplace Product Grid */}
        <section ref={productsSectionRef} className="max-w-7xl mx-auto px-3 sm:px-6 pt-4">
          <div className="bg-white border border-zinc-200 rounded-xl p-3 sm:p-5">
            <SectionHeading
              title={`${activeCategoryName}${onlySale ? ' • Today’s Deals' : ''}`}
              subtitle={
                loading
                  ? 'Loading gift catalog...'
                  : `${filteredProducts.length} gift${
                      filteredProducts.length === 1 ? '' : 's'
                    } available${isSyncing ? ' • Checking latest updates...' : ''}`
              }
              action={
                selectedCategory !== 'all' || onlySale || searchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setOnlySale(false);
                      setSearchQuery('');
                    }}
                    className="text-xs font-semibold text-[#811F69] hover:text-[#BF5898]"
                  >
                    View All &rarr;
                  </button>
                ) : null
              }
            />

            {loading ? (
              <ProductGridSkeleton count={8} />
            ) : loadError ? (
              <div className="border border-rose-200 bg-rose-50 rounded-lg p-5 text-center text-sm text-rose-700">
                {loadError}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="border border-zinc-200 rounded-lg p-6 text-center space-y-2">
                <p className="text-sm font-semibold text-zinc-800">
                  No products match this filter yet.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setOnlySale(false);
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 rounded-md bg-[#131921] text-white text-xs font-semibold"
                >
                  Show All Gifts
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product._id} product={product} currency={currency} />
                ))}
              </div>
            )}
          </div>
        </section>

        {!loading ? (
          <>
            <TrendingSection products={trendingProducts} currency={currency} />
            <InstaSection posts={instaPosts} shopInstaUrl={settings?.instagramUrl} />
            <ReviewsSection reviews={reviews} />
          </>
        ) : null}
      </main>

      <Footer settings={settings} />

      {/* Mobile sticky WhatsApp checkout bar when items are in cart */}
      {totalCount > 0 ? (
        <div className="fixed bottom-3 inset-x-3 z-30 md:hidden">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full min-h-[46px] px-4 rounded-xl bg-emerald-600 text-white font-bold text-sm shadow-lg flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              <span>
                {totalCount} item{totalCount === 1 ? '' : 's'} in Cart
              </span>
            </span>
            <span>Checkout &amp; Invoice &rarr;</span>
          </button>
        </div>
      ) : null}

      <CartDrawer settings={settings} />
      <CustomerLoginModal memberDiscountPercent={settings?.memberDiscountPercent ?? 10} />
    </div>
  );
}
