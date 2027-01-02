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
import ProductCard from '../components/ProductCard';
import ReviewsSection from '../components/ReviewsSection';
import SectionHeading from '../components/SectionHeading';
import {
  BannerSkeleton,
  CategorySkeleton,
  ProductGridSkeleton,
} from '../components/StoreSkeletons';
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

  const visibleHomeProducts = useMemo(() => products.slice(0, 24), [products]);

  const currency = settings?.currencySymbol || '₹';

  const allGiftsSection = (
    <section className="w-full bg-[#FAF8F4] px-3 sm:px-6 lg:px-10 py-7 sm:py-9 border-b border-[#EBE5DC]">
      <SectionHeading
        title="Our Gifts"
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
        <ProductGridSkeleton count={8} />
      ) : loadError ? (
        <div className="border border-rose-200 bg-rose-50 rounded-2xl p-5 text-center text-sm text-rose-700">
          {loadError}
        </div>
      ) : visibleHomeProducts.length === 0 ? (
        <div className="bg-white border border-[#DFD3C3] rounded-2xl p-6 text-center text-sm text-zinc-600">
          No gifts added yet.
        </div>
      ) : (
        <>
          {/* Max 6 rows: 2 cols x 6 rows (12) on mobile, 4 cols x 6 rows (24) on desktop */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 auto-rows-fr">
            {visibleHomeProducts.map((product, idx) => (
              <div key={product._id} className={idx >= 12 ? 'hidden lg:block h-full' : 'h-full'}>
                <ProductCard product={product} currency={currency} />
              </div>
            ))}
          </div>

          {products.length > 12 ? (
            <div className={`mt-6 text-center ${products.length <= 24 ? 'lg:hidden' : ''}`}>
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
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] overflow-x-clip">
      <Navbar settings={settings} categories={categories} />

      <main className="flex-1 pb-4">
        {loading ? (
          <>
            <BannerSkeleton />
            <CategorySkeleton />
            {allGiftsSection}
          </>
        ) : (
          <>
            {/* 1. Hero Advertise Banner + Rolling Announcement Strip Underneath */}
            <BannerCarousel banners={heroBanners} />
            <AnnouncementMarquee settings={settings} />

            {/* 2. Shop by Category (6 categories: 3x2 mobile, 6x1 desktop) */}
            <CategoryFilter categories={categories} products={products} />

            {/* 3. All Gifts (6 rows x 4 cols desktop = 24, 6 rows x 2 cols mobile = 12) */}
            {allGiftsSection}

            {/* 4. Lower Shop by Category (6 cards matching ProductCard style) */}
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
        <div className="fixed bottom-[64px] inset-x-3 z-30 md:hidden">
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
