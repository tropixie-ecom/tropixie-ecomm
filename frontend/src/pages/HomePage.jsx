import { ShoppingCart } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AnnouncementMarquee from '../components/AnnouncementMarquee';
import BannerCarousel from '../components/BannerCarousel';
import CartDrawer from '../components/CartDrawer';
import CategoryFilter, { CategoryCardsSection } from '../components/CategoryFilter';
import CustomerLoginModal from '../components/CustomerLoginModal';
import Footer from '../components/Footer';
import InstaSection from '../components/InstaSection';
import Navbar from '../components/Navbar';
import { PosterBentoGrid } from '../components/PosterGridSection';
import ProductCard from '../components/ProductCard';
import ReviewsSection from '../components/ReviewsSection';
import SectionHeading from '../components/SectionHeading';
import {
  BannerSkeleton,
  CategorySkeleton,
  ProductGridSkeleton,
} from '../components/StoreSkeletons';
import TrendingSection from '../components/TrendingSection';
import WishlistDrawer from '../components/WishlistDrawer';
import { useCart } from '../context/CartContext';
import { apiRequest } from '../services/api';
import { getStorefrontCache, setStorefrontCache } from '../services/cache';

export default function HomePage() {
  const navigate = useNavigate();
  const { totalCount, setIsCartOpen } = useCart();
  const initialCache = useMemo(() => getStorefrontCache(), []);

  const [settings, setSettings] = useState(() => initialCache?.data?.settings || null);
  const [banners, setBanners] = useState(() => initialCache?.data?.banners || []);
  const [categories, setCategories] = useState(() => initialCache?.data?.categories || []);
  const [products, setProducts] = useState(() => initialCache?.data?.products || []);
  const [instaPosts, setInstaPosts] = useState(() => initialCache?.data?.instaPosts || []);
  const [reviews, setReviews] = useState(() => initialCache?.data?.reviews || []);

  const [loading, setLoading] = useState(() => !initialCache?.data);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    const hasInitialCache = Boolean(initialCache?.data);

    async function loadStorefront() {
      if (!hasInitialCache) {
        setLoading(true);
      }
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
  const bentoPosters = useMemo(
    () => banners.filter((b) => b.placement === 'poster_bento'),
    [banners]
  );

  const trendingProducts = useMemo(
    () => products.filter((p) => p.isTrending),
    [products]
  );

  const bestSellerProducts = useMemo(() => {
    const marked = products.filter((p) => p.isBestSeller);
    if (marked.length > 0) return marked;
    const onSale = products.filter((p) => p.isOnSale);
    return onSale.length > 0 ? onSale.slice(0, 4) : products.slice(0, 4);
  }, [products]);

  const featuredProducts = useMemo(() => {
    const marked = products.filter((p) => p.isFeatured);
    return marked.length > 0 ? marked : products;
  }, [products]);

  const currency = settings?.currencySymbol || '₹';

  const featuredProductsSection = (
    <section className="w-full bg-[#EDE6DC] px-3 sm:px-6 lg:px-10 py-7 sm:py-9 border-b border-[#DCD1C4]">
      <SectionHeading
        title="Featured Gifts"
        subtitle={loading ? 'Loading gifts...' : ''}
        action={
          <Link
            to="/shop"
            className="inline-flex items-center px-5 py-2 rounded-full bg-[#5C2C16] hover:bg-white border-2 border-[#5C2C16] text-xs sm:text-sm font-extrabold text-[#FFF7EE] hover:text-[#5C2C16] shadow-sm hover:shadow-md transition-all duration-200"
          >
            See all &rarr;
          </Link>
        }
      />

      {loading ? (
        <ProductGridSkeleton count={4} />
      ) : loadError ? (
        <div className="border border-rose-200 bg-rose-50 rounded-2xl p-5 text-center text-sm text-rose-700">
          {loadError}
        </div>
      ) : featuredProducts.length === 0 ? (
        <div className="bg-white border border-[#DFD3C3] rounded-2xl p-6 text-center text-sm text-zinc-600">
          No gifts added yet.
        </div>
      ) : (
        <>
          {/* Max 1 row: 2 cols x 1 row (2) on mobile, 4 cols x 1 row (4) on desktop */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 auto-rows-fr">
            {featuredProducts.slice(0, 4).map((product, idx) => (
              <div key={product._id} className={idx >= 2 ? 'hidden lg:block h-full' : 'h-full'}>
                <ProductCard product={product} currency={currency} />
              </div>
            ))}
          </div>

          {featuredProducts.length > 2 ? (
            <div className={`mt-6 text-center ${featuredProducts.length <= 4 ? 'lg:hidden' : ''}`}>
              <Link
                to="/shop"
                className="inline-flex items-center px-7 py-3 rounded-full bg-[#5C2C16] hover:bg-white border-2 border-[#5C2C16] text-sm sm:text-base font-extrabold text-[#FFF7EE] hover:text-[#5C2C16] shadow-sm hover:shadow-md transition-all duration-200"
              >
                View All Gifts &rarr;
              </Link>
            </div>
          ) : null}
        </>
      )}
    </section>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#EDE6DC] overflow-x-clip">
      <Navbar settings={settings} categories={categories} />

      <main className="flex-1 pb-4">
        {loading ? (
          <>
            <BannerSkeleton />
            <CategorySkeleton />
            {featuredProductsSection}
          </>
        ) : (
          <>
            {/* 1. Hero Advertise Banner + Rolling Announcement Strip Underneath */}
            <BannerCarousel banners={heroBanners} />
            <AnnouncementMarquee settings={settings} />

            {/* 2. Shop by Category */}
            <CategoryFilter categories={categories} products={products} />

            {/* 3. Trending Gifts (max 1 row) */}
            <TrendingSection
              products={trendingProducts}
              currency={currency}
              title="Trending Gifts"
              bgClass="bg-[#EDE6DC]"
              limit={4}
              mobileLimit={2}
              moreLink="/shop?trending=true"
              moreLabel="View All Trending"
              action={
                <Link
                  to="/shop?trending=true"
                  className="inline-flex items-center px-5 py-2 rounded-full bg-[#5C2C16] hover:bg-white border-2 border-[#5C2C16] text-xs sm:text-sm font-extrabold text-[#FFF7EE] hover:text-[#5C2C16] shadow-sm hover:shadow-md transition-all duration-200"
                >
                  See all &rarr;
                </Link>
              }
            />

            {/* 4. Best Sellers (max 1 row) */}
            <TrendingSection
              products={bestSellerProducts}
              currency={currency}
              title="Best Sellers"
              bgClass="bg-[#EDE6DC]"
              limit={4}
              mobileLimit={2}
              moreLink="/shop?bestSeller=true"
              moreLabel="View All Best Sellers"
              action={
                <Link
                  to="/shop?bestSeller=true"
                  className="inline-flex items-center px-5 py-2 rounded-full bg-[#5C2C16] hover:bg-white border-2 border-[#5C2C16] text-xs sm:text-sm font-extrabold text-[#FFF7EE] hover:text-[#5C2C16] shadow-sm hover:shadow-md transition-all duration-200"
                >
                  See all &rarr;
                </Link>
              }
            />

            {/* 6. Styled Poster Bento Grid #2 */}
            <PosterBentoGrid posters={bentoPosters} />

            {/* 7. Featured Gifts (max 1 row) */}
            {featuredProductsSection}

            {/* 8. Lower Shop by Category (6 cards matching ProductCard style) */}
            <CategoryCardsSection categories={categories} products={products} />

            {/* 9. Shorts & Happy Customers */}
            <InstaSection posts={instaPosts} shopInstaUrl={settings?.instagramUrl} />
            <ReviewsSection reviews={reviews} />
          </>
        )}
      </main>

      <Footer settings={settings} categories={categories} />

      {/* Mobile sticky checkout button when items are in cart (positioned cleanly above MobileBottomNav) */}
      {totalCount > 0 ? (
        <div className="fixed bottom-[78px] inset-x-3 z-30 md:hidden">
          <button
            type="button"
            onClick={() => navigate('/checkout?mode=cart')}
            className="w-full min-h-[48px] px-5 rounded-full bg-emerald-600 text-white font-bold text-sm shadow-lg flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              <span>
                {totalCount} {totalCount === 1 ? 'gift' : 'gifts'} in cart
              </span>
            </span>
            <span>Checkout &rarr;</span>
          </button>
        </div>
      ) : null}

      <CartDrawer settings={settings} />
      <WishlistDrawer settings={settings} />
      <CustomerLoginModal memberDiscountPercent={settings?.memberDiscountPercent ?? 10} />
    </div>
  );
}
