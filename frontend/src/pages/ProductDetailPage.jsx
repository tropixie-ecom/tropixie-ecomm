import {
  ArrowLeft,
  Check,
  Copy,
  Heart,
  Lock,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CartDrawer from '../components/CartDrawer';
import CustomerLoginModal from '../components/CustomerLoginModal';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import OfferFloatingWidget from '../components/OfferFloatingWidget';
import ProductCard from '../components/ProductCard';
import SectionHeading from '../components/SectionHeading';
import { ProductDetailSkeleton } from '../components/StoreSkeletons';
import WishlistDrawer from '../components/WishlistDrawer';
import { useCart } from '../context/CartContext';
import { useCustomer } from '../context/CustomerContext';
import { useWishlist } from '../context/WishlistContext';
import { apiRequest, optimizeImageUrl } from '../services/api';
import { getProductCache, setProductCache } from '../services/cache';

function formatPrice(val) {
  const num = Number(val) || 0;
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

function StarRatingRow({ rating, size = 'w-4 h-4' }) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${size} ${
            n <= Math.round(rating)
              ? 'fill-[#FAE51E] text-[#FAE51E]'
              : 'text-zinc-200'
          }`}
        />
      ))}
    </div>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, addToCart, buyNow, updateQuantity } = useCart();
  const { customer, isLoggedIn, setIsLoginModalOpen } = useCustomer();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const [product, setProduct] = useState(() => getProductCache(id)?.product || null);
  const [relatedProducts, setRelatedProducts] = useState(
    () => getProductCache(id)?.relatedProducts || []
  );
  const [settings, setSettings] = useState(() => getProductCache(id)?.settings || null);

  const [productReviews, setProductReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState({ count: 0, avgRating: 0 });
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewName, setReviewName] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [postingReview, setPostingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const [activeImage, setActiveImage] = useState(
    () => getProductCache(id)?.product?.imageUrl || ''
  );
  const [selectedSize, setSelectedSize] = useState(() => {
    const cached = getProductCache(id)?.product;
    if (!cached) return '';
    return Array.isArray(cached.sizes) && cached.sizes.length > 0
      ? cached.sizes[0]
      : cached.size || '';
  });
  const [qtyToAdd, setQtyToAdd] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [loading, setLoading] = useState(() => !getProductCache(id)?.product);
  const [error, setError] = useState('');

  const reviewsRef = useRef(null);

  const fetchReviews = useCallback(async () => {
    try {
      const revData = await apiRequest(`/products/${id}/reviews`);
      setProductReviews(revData.reviews || []);
      setReviewStats({
        count: revData.count || 0,
        avgRating: revData.avgRating || 0,
      });
    } catch {
      // ignore non-critical review error
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    const cached = getProductCache(id);

    if (cached?.product) {
      setProduct(cached.product);
      setSettings(cached.settings || null);
      setRelatedProducts(cached.relatedProducts || []);
      setActiveImage(cached.product.imageUrl);
      const firstCachedSize =
        Array.isArray(cached.product.sizes) && cached.product.sizes.length > 0
          ? cached.product.sizes[0]
          : cached.product.size || '';
      setSelectedSize(firstCachedSize);
      setLoading(false);
    } else {
      setProduct(null);
      setRelatedProducts([]);
      setLoading(true);
    }

    setQtyToAdd(1);
    setReviewError('');
    setReviewSuccess('');
    setProductReviews([]);
    setReviewStats({ count: 0, avgRating: 0 });

    async function load() {
      setError('');
      try {
        const [prodData, settingsData, revData] = await Promise.all([
          apiRequest(`/products/${id}`),
          apiRequest('/settings'),
          apiRequest(`/products/${id}/reviews`),
        ]);
        if (!active) return;

        setProduct(prodData);
        setSettings(settingsData);
        setProductReviews(revData.reviews || []);
        setReviewStats({
          count: revData.count || 0,
          avgRating: revData.avgRating || 0,
        });
        setActiveImage(prodData.imageUrl);
        const firstSize =
          Array.isArray(prodData.sizes) && prodData.sizes.length > 0
            ? prodData.sizes[0]
            : prodData.size || '';
        setSelectedSize(firstSize);
        document.title = `${prodData.title} — ${settingsData?.shopName || 'Tropixie Gifts'}`;

        let relList = [];
        const categoryId = prodData.category?._id || prodData.category;
        if (categoryId) {
          const sameCat = await apiRequest(
            `/products?category=${encodeURIComponent(categoryId)}`
          );
          if (active && Array.isArray(sameCat)) {
            relList = sameCat.filter((p) => p._id !== prodData._id).slice(0, 4);
            setRelatedProducts(relList);
          }
        }

        if (active) {
          setProductCache(id, {
            product: prodData,
            settings: settingsData,
            relatedProducts: relList,
          });
        }
      } catch (err) {
        if (!active) return;
        if (!cached?.product) {
          setError(err.message || 'Gift not found.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    window.scrollTo(0, 0);
    return () => {
      active = false;
    };
  }, [id]);

  const gallery = useMemo(() => {
    if (!product) return [];
    const urls = [product.imageUrl, ...(product.sideImages || []).map((s) => s.url)].filter(
      Boolean
    );
    return Array.from(new Set(urls)).slice(0, 4);
  }, [product]);

  const sizeOptions = useMemo(() => {
    if (!product) return [];
    if (Array.isArray(product.sizes) && product.sizes.length > 0) {
      return product.sizes;
    }
    if (product.size && product.size.trim()) {
      return product.size
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return [];
  }, [product]);

  const currency = settings?.currencySymbol || '₹';
  const memberPct = Number(settings?.memberDiscountPercent ?? 10);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFBF5] flex flex-col">
        <Navbar settings={settings} searchQuery="" onSearchChange={() => {}} />
        <main className="flex-1 w-full px-3 sm:px-6 lg:px-10 py-6">
          <ProductDetailSkeleton />
        </main>
        <Footer settings={settings} />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#FFFBF5] flex flex-col">
        <Navbar settings={settings} searchQuery="" onSearchChange={() => {}} />
        <div className="flex-1 max-w-md mx-auto p-8 text-center space-y-4">
          <Heart className="w-10 h-10 text-[#A8358F]/35 mx-auto" />
          <p className="text-sm font-bold text-[#392063]">{error || 'Gift not found.'}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#392063] text-[#FAE51E] text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
        <Footer settings={settings} />
      </div>
    );
  }

  const isCustom = product.productType === 'customized';
  const basePrice = Number(product.price) || 0;
  const discountedPrice = Number(product.discountedPrice);
  const hasDiscount = !isCustom && discountedPrice > 0 && basePrice > 0 && discountedPrice < basePrice;
  const effectivePrice = hasDiscount ? discountedPrice : basePrice;
  const discountPct = hasDiscount
    ? Math.round(((basePrice - discountedPrice) / basePrice) * 100)
    : 0;
  const memberPrice =
    !isCustom && isLoggedIn && memberPct > 0
      ? Math.max(0, Math.round(effectivePrice * (1 - memberPct / 100)))
      : null;

  const inCartForSelection = items.find(
    (i) => i._id === product._id && (i.size || '') === (selectedSize || '')
  );

  const wishlisted = isWishlisted(product._id);

  function handleAddQtyToCart() {
    for (let i = 0; i < qtyToAdd; i += 1) {
      addToCart(product, selectedSize);
    }
  }

  function handleCopyShare() {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  function scrollToReviews() {
    if (reviewsRef.current) {
      const y = reviewsRef.current.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  }

  async function handleSubmitReview(e) {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    if (!isLoggedIn) {
      setIsLoginModalOpen(true);
      return;
    }

    setPostingReview(true);
    try {
      await apiRequest(`/products/${id}/reviews`, {
        method: 'POST',
        customerAuth: true,
        body: {
          rating: reviewRating,
          customerName: reviewName.trim(),
          comment: reviewComment.trim(),
        },
      });
      setReviewComment('');
      setReviewRating(5);
      setReviewSuccess('Thank you for your sweet review!');
      await fetchReviews();
    } catch (err) {
      setReviewError(err.message || 'Could not post review.');
    } finally {
      setPostingReview(false);
    }
  }

  async function handleDeleteMyReview(reviewId) {
    if (!window.confirm('Delete your review?')) return;
    try {
      await apiRequest(`/products/${id}/reviews/${reviewId}`, {
        method: 'DELETE',
        customerAuth: true,
      });
      await fetchReviews();
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen bg-[#FFFBF5] flex flex-col overflow-x-clip">
      <Navbar settings={settings} searchQuery="" onSearchChange={() => {}} />

      <main className="flex-1 w-full px-3 sm:px-6 lg:px-10 py-5 sm:py-8 space-y-7">
        {/* Simple Cute Back Row */}
        <div className="flex items-center justify-between gap-3">
          <Link
            to={product.category?.slug ? `/category/${product.category.slug}` : '/shop'}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#f0e6f3] text-xs font-bold text-[#392063] hover:border-[#A8358F] hover:text-[#A8358F] shadow-[0_2px_8px_rgba(57,32,99,0.04)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {product.category?.name || 'Gifts'}</span>
          </Link>

          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-bold shadow-[0_2px_8px_rgba(57,32,99,0.04)] ${
              wishlisted
                ? 'bg-[#FDF2FA] border-[#A8358F]/40 text-[#A8358F]'
                : 'bg-white border-[#f0e6f3] text-zinc-600 hover:text-[#A8358F]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-[#A8358F]' : ''}`} />
            <span>{wishlisted ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        {/* Main Cute Gift Showcase Card */}
        <div className="bg-white border border-[#f0e6f3] rounded-[28px] p-4 sm:p-7 lg:p-9 shadow-[0_8px_30px_rgba(57,32,99,0.06)]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-start">
            {/* Soft Centered Photo Showcase (Thumbnails sit gently underneath) */}
            <div className="md:col-span-5 space-y-3">
              <div className="relative aspect-square max-h-[520px] w-full mx-auto bg-[#fdf6ee] rounded-[24px] overflow-hidden border border-[#f0e6f3]">
                <img
                  src={optimizeImageUrl(activeImage || product.imageUrl, 1000)}
                  alt={product.title}
                  onClick={() => setZoomOpen(true)}
                  className="w-full h-full object-cover cursor-zoom-in"
                />

                {/* Single Cute Floating Badge */}
                {discountPct > 0 ? (
                  <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#FAE51E] text-[#392063] text-xs font-extrabold shadow-xs">
                    {discountPct}% Off
                  </span>
                ) : isCustom ? (
                  <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#A8358F] text-white text-xs font-bold shadow-xs">
                    Custom Gift
                  </span>
                ) : product.isOnSale ? (
                  <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#ED1C25] text-white text-xs font-bold shadow-xs">
                    {product.saleLabel || 'Sale'}
                  </span>
                ) : null}

                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Zoom gift photo"
                  className="absolute bottom-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 border border-[#f0e6f3] text-[#392063] flex items-center justify-center shadow-sm"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              {gallery.length > 1 ? (
                <div className="flex items-center justify-center gap-2.5 overflow-x-auto no-scrollbar pt-1">
                  {gallery.map((imgUrl, idx) => {
                    const active = (activeImage || product.imageUrl) === imgUrl;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImage(imgUrl)}
                        aria-label={`View photo ${idx + 1}`}
                        className={`w-16 h-16 shrink-0 rounded-2xl overflow-hidden border-2 bg-[#fdf6ee] transition-all ${
                          active
                            ? 'border-[#A8358F] scale-105 shadow-xs'
                            : 'border-[#f0e6f3] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={optimizeImageUrl(imgUrl, 240)}
                          alt={`${product.title} photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Warm, Simple Gift Story & Buttons */}
            <div className="md:col-span-7 flex flex-col gap-4">
              {product.category?.name ? (
                <Link
                  to={`/category/${product.category.slug}`}
                  className="self-start text-xs font-bold px-3 py-1 rounded-full bg-[#FDF2FA] text-[#A8358F] border border-[#f3d9ed] hover:bg-[#A8358F] hover:text-white transition-colors"
                >
                  {product.category.name}
                </Link>
              ) : null}

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#392063] leading-snug">
                {product.title}
              </h1>

              {/* Friendly Star Rating Link */}
              <button
                type="button"
                onClick={scrollToReviews}
                className="self-start inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 hover:text-[#A8358F]"
              >
                <StarRatingRow rating={reviewStats.avgRating} />
                <span>
                  {reviewStats.count > 0
                    ? `${reviewStats.avgRating} (${reviewStats.count} love note${
                        reviewStats.count === 1 ? '' : 's'
                      })`
                    : 'Be the first to leave a review'}
                </span>
              </button>

              {/* Soft Cozy Price Card */}
              {isCustom ? (
                <div className="p-4 rounded-2xl bg-[#FFF6DA]/70 border border-[#FAE51E]/70 space-y-1">
                  <p className="text-sm font-extrabold text-[#392063]">
                    Made specially for you
                  </p>
                  <p className="text-xs text-zinc-700 leading-relaxed">
                    Tap <strong>Customize Now</strong> and we&apos;ll share the exact price &amp;
                    personalization options on WhatsApp.
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#FFF8EE] border border-[#f5e6d0] space-y-2.5">
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-3xl font-extrabold text-[#392063]">
                      {currency}
                      {formatPrice(effectivePrice)}
                    </span>
                    {hasDiscount ? (
                      <>
                        <span className="text-base text-zinc-400 line-through">
                          {currency}
                          {formatPrice(basePrice)}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                          You save {currency}
                          {formatPrice(basePrice - discountedPrice)}
                        </span>
                      </>
                    ) : null}
                  </div>

                  {memberPct > 0 ? (
                    isLoggedIn ? (
                      <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-bold">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>
                          Your member price: {currency}
                          {formatPrice(memberPrice)} ({memberPct}% extra off!)
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsLoginModalOpen(true)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#392063] hover:text-[#A8358F]"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#F79535] shrink-0" />
                        <span>
                          Sign in for an extra <strong>{memberPct}% off</strong>
                        </span>
                      </button>
                    )
                  ) : null}
                </div>
              )}

              {/* Gift Description Right Here — No Tabs Needed! */}
              {product.description ? (
                <p className="text-sm text-zinc-600 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              ) : null}

              {/* Quiet Size Selector */}
              {sizeOptions.length > 0 ? (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-bold text-[#392063]">
                    Pick a size: <span className="text-[#A8358F]">{selectedSize}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sizeOptions.map((sz) => {
                      const active = selectedSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                            active
                              ? 'bg-[#392063] text-[#FAE51E] border-[#392063]'
                              : 'bg-[#FFFBF5] text-[#392063] border-[#e7d6ec] hover:border-[#A8358F]'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Big Friendly Buttons — one clean line on desktop, stacked on mobile */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-2.5">
                {inCartForSelection ? (
                  <div className="w-full sm:flex-1 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-between overflow-hidden shadow-xs">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          inCartForSelection.cartKey || inCartForSelection._id,
                          -1
                        )
                      }
                      aria-label="Decrease cart quantity"
                      className="w-12 h-full flex items-center justify-center hover:bg-emerald-700 shrink-0"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-bold whitespace-nowrap px-2">
                      {inCartForSelection.quantity} in cart
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          inCartForSelection.cartKey || inCartForSelection._id,
                          1
                        )
                      }
                      aria-label="Increase cart quantity"
                      className="w-12 h-full flex items-center justify-center hover:bg-emerald-700 shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5 sm:contents">
                    <div className="h-12 rounded-full border border-[#e7d6ec] bg-[#FFFBF5] flex items-center shrink-0">
                      <button
                        type="button"
                        onClick={() => setQtyToAdd((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="w-9 h-full flex items-center justify-center text-[#392063] hover:bg-[#f5ebf7] rounded-l-full"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-sm font-extrabold text-[#392063]">
                        {qtyToAdd}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQtyToAdd((q) => q + 1)}
                        aria-label="Increase quantity"
                        className="w-9 h-full flex items-center justify-center text-[#392063] hover:bg-[#f5ebf7] rounded-r-full"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddQtyToCart}
                      className="flex-1 h-12 px-4 rounded-full bg-[#FAE51E] hover:bg-[#F79535] text-[#392063] font-extrabold text-sm transition-colors shadow-xs whitespace-nowrap"
                    >
                      Add to Cart
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const directItem = buyNow(product, selectedSize, qtyToAdd);
                    navigate('/checkout?mode=buy-now', { state: { directItem } });
                  }}
                  className={`w-full sm:flex-1 h-12 px-4 rounded-full font-extrabold text-sm transition-colors duration-200 shadow-xs whitespace-nowrap ${
                    isCustom
                      ? 'bg-gradient-to-r from-[#F79535] via-[#FAE51E] to-[#F79535] text-[#392063] border border-[#F79535] hover:from-[#A8358F] hover:via-[#F16526] hover:to-[#ED1C25] hover:text-white hover:border-[#A8358F]'
                      : 'bg-[#392063] hover:bg-[#A8358F] text-[#FAE51E] hover:text-white'
                  }`}
                >
                  {isCustom ? 'Customize Now' : 'Buy Now'}
                </button>
              </div>

              {/* Whisper-Quiet Cozy Note & Share */}
              <div className="pt-3 border-t border-[#f0e6f3] flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                <span>
                  {product.itemCode ? `Gift code: ${product.itemCode} • ` : ''}
                  Packed with care
                </span>

                <div className="flex items-center gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `Check out ${product.title} at ${settings?.shopName || 'Tropixie Gifts'}: ${
                        window.location.href
                      }`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#25D366]/12 text-emerald-800 font-semibold hover:bg-[#25D366]/20"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyShare}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFFBF5] border border-[#e7d6ec] text-zinc-600 font-semibold hover:text-[#392063]"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cute Reviews Section (No Corporate Tabs or Spec Grid) */}
        <section
          ref={reviewsRef}
          className="bg-white border border-[#f0e6f3] rounded-[28px] p-5 sm:p-8 shadow-[0_4px_20px_rgba(57,32,99,0.04)] space-y-6"
        >
          <SectionHeading
            title="Love Notes & Reviews"
            subtitle={
              reviewStats.count > 0
                ? `${reviewStats.avgRating} out of 5 from ${reviewStats.count} customer${
                    reviewStats.count === 1 ? '' : 's'
                  }`
                : 'Share how you liked this gift!'
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Existing Reviews */}
            <div className="md:col-span-7 space-y-3">
              {productReviews.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#FFFBF5] border border-[#f0e6f3] text-center space-y-1.5">
                  <Heart className="w-7 h-7 text-[#A8358F]/35 mx-auto" />
                  <p className="text-sm font-bold text-[#392063]">No reviews yet</p>
                  <p className="text-xs text-zinc-500">
                    Be the first to leave a sweet note for {product.title}!
                  </p>
                </div>
              ) : (
                productReviews.map((rev) => {
                  const isMine =
                    isLoggedIn &&
                    customer?._id &&
                    String(rev.customerId) === String(customer._id);
                  return (
                    <div
                      key={rev._id}
                      className="p-4 rounded-2xl bg-[#FFFBF5] border border-[#f0e6f3] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#392063]">
                          {rev.customerName}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-zinc-400">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </span>
                          {isMine ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteMyReview(rev._id)}
                              aria-label="Delete my review"
                              className="text-zinc-400 hover:text-[#F16526]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ) : null}
                        </div>
                      </div>
                      <StarRatingRow rating={rev.rating} size="w-3.5 h-3.5" />
                      <p className="text-sm text-zinc-700 leading-relaxed pt-0.5">
                        {rev.comment}
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            {/* Leave a Review Card */}
            <div className="md:col-span-5 p-5 rounded-2xl bg-[#FDF2FA]/60 border border-[#f3d9ed] space-y-3">
              <h3 className="text-sm font-extrabold text-[#392063]">Leave a Review</h3>

              {isLoggedIn ? (
                <form onSubmit={handleSubmitReview} className="space-y-3">
                  <p className="text-[11px] text-emerald-800 font-semibold">
                    Posting as {customer.name || customer.email}
                  </p>

                  {reviewError ? (
                    <p className="text-xs font-medium text-[#F16526] bg-white border border-[#F16526]/30 rounded-xl p-2.5">
                      {reviewError}
                    </p>
                  ) : null}
                  {reviewSuccess ? (
                    <p className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
                      {reviewSuccess}
                    </p>
                  ) : null}

                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setReviewRating(starVal)}
                        aria-label={`${starVal} stars`}
                        className="p-1"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            starVal <= reviewRating
                              ? 'fill-[#FAE51E] text-[#FAE51E]'
                              : 'text-zinc-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    placeholder={customer.name || 'Your name (optional)'}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#e7d6ec] rounded-xl focus:outline-none focus:border-[#A8358F]"
                  />

                  <textarea
                    required
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Write a few words about this gift..."
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#e7d6ec] rounded-xl focus:outline-none focus:border-[#A8358F]"
                  />

                  <button
                    type="submit"
                    disabled={postingReview}
                    className="w-full h-10 rounded-full bg-[#A8358F] hover:bg-[#392063] text-white text-xs font-bold transition-colors disabled:opacity-60"
                  >
                    {postingReview ? 'Posting...' : 'Post Review'}
                  </button>
                </form>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-zinc-600 leading-relaxed flex items-start gap-2">
                    <Lock className="w-4 h-4 text-[#A8358F] shrink-0 mt-0.5" />
                    <span>
                      Sign in with your email to share a review
                      {memberPct > 0 ? (
                        <>
                          {' '}
                          and get an extra <strong>{memberPct}% off</strong>!
                        </>
                      ) : (
                        '.'
                      )}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsLoginModalOpen(true)}
                    className="w-full h-10 rounded-full bg-[#392063] hover:bg-[#A8358F] text-[#FAE51E] hover:text-white text-xs font-bold transition-colors"
                  >
                    Sign in to Review
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* You Might Also Love */}
        {relatedProducts.length > 0 ? (
          <section className="space-y-4">
            <SectionHeading title="You Might Also Love" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 auto-rows-fr">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel._id} product={rel} currency={currency} />
              ))}
            </div>
          </section>
        ) : null}
      </main>

      {/* Fullscreen Image Zoom Lightbox */}
      {zoomOpen ? (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white text-zinc-900 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={optimizeImageUrl(activeImage || product.imageUrl, 1600)}
            alt={product.title}
            className="max-w-full max-h-[90vh] object-contain rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}

      <Footer settings={settings} />
      <CartDrawer settings={settings} />
      <WishlistDrawer settings={settings} />
      <CustomerLoginModal memberDiscountPercent={memberPct} />
      <OfferFloatingWidget settings={settings} onGetDeal={() => navigate('/shop?sale=true')} />
    </div>
  );
}
