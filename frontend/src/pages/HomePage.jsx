import { ShoppingCart } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import BannerCarousel from '../components/BannerCarousel';
import CartDrawer from '../components/CartDrawer';
import CategoryFilter from '../components/CategoryFilter';
import CustomerLoginModal from '../components/CustomerLoginModal';
import Footer from '../components/Footer';
import InstaSection from '../components/InstaSection';
import Navbar from '../components/Navbar';
import OfferFloatingWidget from '../components/OfferFloatingWidget';
import { PosterBentoGrid, PosterStripGrid } from '../components/PosterGridSection';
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

  const heroBanners = useMemo(
    () => banners.filter((b) => !b.placement || b.placement === 'hero'),
    [banners]
  );
  const stripPosters = useMemo(
    () => banners.filter((b) => b.placement === 'poster_strip'),
    [banners]
  );
  const bentoPosters = useMemo(
    () => banners.filter((b) => b.placement === 'poster_bento'),
    [banners]
  );

  const isFiltering = selectedCategory !== 'all' || onlySale || searchQuery.trim() !== '';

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

  const bestSellerProducts = useMemo(() => {
    const onSale = products.filter((p) => p.isOnSale);
    return onSale.length > 0 ? onSale.slice(0, 5) : products.slice(0, 5);
  }, [products]);

  const activeCategoryName = useMemo(() => {
    if (selectedCategory === 'all') return 'Featured Products';
    return categories.find((c) => c._id === selectedCategory)?.name || 'Category';
  }, [categories, selectedCategory]);

  const currency = settings?.currencySymbol || '₹';

  const featuredProductsSection = (
    <section ref={productsSectionRef} className="w-full px-3 sm:px-6 lg:px-8 pt-4">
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
            isFiltering ? (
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
          <ProductGridSkeleton count={10} />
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
              className="px-4 py-2 rounded-md bg-[#141628] text-white text-xs font-semibold"
            >
              Show All Gifts
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} currency={currency} />
            ))}
          </div>
        )}
      </div>
    </section>
  );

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
            {featuredProductsSection}
          </>
        ) : (
          <>
            {/* 1. Hero Advertise Banner */}
            <BannerCarousel banners={heroBanners} />

            {/* 2. Shop by Category (Bigger Cards) */}
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onlySale={onlySale}
              onToggleSale={() => setOnlySale((prev) => !prev)}
              productsSectionRef={productsSectionRef}
            />

            {/* If filtering by category / sale / search, show results immediately below categories */}
            {isFiltering ? (
              <>
                {featuredProductsSection}
                <PosterStripGrid posters={stripPosters} />
                <PosterBentoGrid posters={bentoPosters} />
              </>
            ) : (
              <>
                {/* 3. Trending */}
                <TrendingSection
                  products={trendingProducts}
                  currency={currency}
                  title="Trending Gifts"
                  subtitle="Most loved picks right now"
                  badgeText="Top Picks"
                />

                {/* 4. Styled Poster Grid #1 */}
                <PosterStripGrid posters={stripPosters} />

                {/* 5. Exclusive Best Sellers */}
                <TrendingSection
                  products={bestSellerProducts}
                  currency={currency}
                  title="Exclusive Best Sellers"
                  subtitle="Handpicked deals & customer favorites"
                  badgeText="Best Sellers"
                />

                {/* 6. Styled Poster Bento Grid #2 */}
                <PosterBentoGrid posters={bentoPosters} />

                {/* 7. Featured Products (Full Catalog) */}
                {featuredProductsSection}
              </>
            )}

            {/* 8. Social Proof: Instagram + WhatsApp Reviews */}
            <InstaSection posts={instaPosts} shopInstaUrl={settings?.instagramUrl} />
            <ReviewsSection reviews={reviews} />
          </>
        )}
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
      <OfferFloatingWidget
        settings={settings}
        onGetDeal={() => {
          setOnlySale(true);
          setSelectedCategory('all');
          setTimeout(() => {
            if (productsSectionRef.current) {
              const y =
                productsSectionRef.current.getBoundingClientRect().top + window.scrollY - 115;
              window.scrollTo({ top: Math.max(0, y) });
            }
          }, 50);
        }}
      />
    </div>
  );
}
