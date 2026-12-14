import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  Copy,
  Heart,
  Lock,
  Maximize2,
  MessageCircle,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CartDrawer from '../components/CartDrawer';
import CompareModal from '../components/CompareModal';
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

function StarRatingRow({ rating, size = 'w-4 h-4' }) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${size} ${
            n <= Math.round(rating)
              ? 'fill-[#FAE51E] text-[#FAE51E]'
              : 'text-zinc-300'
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
  const { toggleWishlist, isWishlisted, toggleCompare, isCompared } = useWishlist();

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
  const [activeTab, setActiveTab] = useState('description');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [loading, setLoading] = useState(() => !getProductCache(id)?.product);
  const [error, setError] = useState('');

  const tabsRef = useRef(null);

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
    setActiveTab('description');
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
            relList = sameCat.filter((p) => p._id !== prodData._id).slice(0, 8);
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
          setError(err.message || 'Product not found.');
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
    if (Array.isArray(product.sizes) && product.sizes.length > 0) return product.sizes;
    if (product.size) {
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
      <div className="min-h-screen bg-[#faf8f5] flex flex-col">
        <Navbar settings={settings} searchQuery="" onSearchChange={() => {}} />
        <main className="flex-1 w-full px-3 sm:px-6 lg:px-10 py-5">
          <ProductDetailSkeleton />
        </main>
        <Footer settings={settings} />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex flex-col">
        <Navbar settings={settings} searchQuery="" onSearchChange={() => {}} />
        <div className="flex-1 max-w-2xl mx-auto p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-700">{error || 'Product not found.'}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#392063] text-white text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Store</span>
          </Link>
        </div>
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
  const compared = isCompared(product._id);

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

  function openReviewsTab() {
    setActiveTab('reviews');
    if (tabsRef.current) {
      const y = tabsRef.current.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: Math.max(0, y) });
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
      setReviewSuccess('Thank you! Your review has been posted.');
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
    <div className="min-h-screen bg-[#faf8f5] flex flex-col overflow-x-clip">
      <Navbar settings={settings} searchQuery="" onSearchChange={() => {}} />

      <main className="flex-1 w-full px-3 sm:px-6 lg:px-10 py-5 space-y-6">
        {/* Clean Breadcrumb */}
        <nav className="text-xs text-zinc-500 flex flex-wrap items-center gap-1.5">
          <Link to="/" className="hover:text-[#A8358F]">
            Home
          </Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-[#A8358F]">
            Shop
          </Link>
          {product.category?.slug ? (
            <>
              <span>/</span>
              <Link
                to={`/category/${product.category.slug}`}
                className="hover:text-[#A8358F]"
              >
                {product.category.name}
              </Link>
            </>
          ) : null}
          <span>/</span>
          <span className="text-[#392063] font-semibold truncate max-w-xs">
            {product.title}
          </span>
        </nav>

        {/* Balanced 2-Column Product Section (Compact Image + Natural Top-to-Bottom Info) */}
        <div className="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            {/* Left Gallery (5 cols, capped height so it never stretches awkwardly) */}
            <div className="lg:col-span-5 flex flex-col-reverse sm:grid sm:grid-cols-[72px_1fr] gap-3">
              {gallery.length > 1 ? (
                <div className="flex sm:flex-col gap-2 overflow-x-auto no-scrollbar">
                  {gallery.map((imgUrl, idx) => {
                    const active = (activeImage || product.imageUrl) === imgUrl;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImage(imgUrl)}
                        aria-label={`View image ${idx + 1}`}
                        className={`w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0 rounded-lg overflow-hidden border-2 bg-zinc-50 ${
                          active ? 'border-[#A8358F] ring-2 ring-[#A8358F]/25' : 'border-zinc-200'
                        }`}
                      >
                        <img
                          src={optimizeImageUrl(imgUrl, 240)}
                          alt={`${product.title} view ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              ) : null}

              <div
                className={`relative aspect-square max-h-[480px] w-full bg-zinc-50 rounded-xl overflow-hidden border border-zinc-200 ${
                  gallery.length <= 1 ? 'sm:col-span-2' : ''
                }`}
              >
                <img
                  src={optimizeImageUrl(activeImage || product.imageUrl, 1000)}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />

                {discountPct > 0 ? (
                  <span className="absolute top-3 left-3 w-11 h-11 rounded-full bg-[#FAE51E] text-[#392063] text-xs font-extrabold flex items-center justify-center shadow-xs">
                    -{discountPct}%
                  </span>
                ) : null}

                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Zoom product image"
                  className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-white/95 border border-zinc-200 text-[#392063] flex items-center justify-center shadow-xs"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Product Info (7 cols, natural compact flow — zero empty gap) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {product.category?.name ? (
                  <Link
                    to={`/category/${product.category.slug}`}
                    className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#A8358F]/10 text-[#A8358F]"
                  >
                    {product.category.name}
                  </Link>
                ) : null}
                {product.itemCode ? (
                  <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-zinc-100 text-[#392063] border border-zinc-200">
                    ID: {product.itemCode}
                  </span>
                ) : null}
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                  {isCustom ? 'Customized Gift' : 'Ready to Ship'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-[#392063] leading-snug">
                {product.title}
              </h1>

              {/* Rating Summary */}
              <button
                type="button"
                onClick={openReviewsTab}
                className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-600 hover:text-[#A8358F]"
              >
                <StarRatingRow rating={reviewStats.avgRating} />
                <span>
                  {reviewStats.count > 0
                    ? `${reviewStats.avgRating} (${reviewStats.count} review${
                        reviewStats.count === 1 ? '' : 's'
                      })`
                    : 'No reviews yet — be the first to review'}
                </span>
              </button>

              {/* Price Block */}
              {isCustom ? (
                <div className="p-3.5 rounded-xl bg-[#FBEB59]/35 border border-[#FAE51E] space-y-1">
                  <p className="text-sm font-bold text-[#392063]">
                    Customized Gift — Price Confirmed on WhatsApp
                  </p>
                  <p className="text-xs text-zinc-700">
                    Add to cart or tap Buy Now to share your requirements and get a custom quote.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-baseline gap-3 flex-wrap">
                    <span className="text-3xl font-extrabold text-[#392063]">
                      {currency}
                      {effectivePrice.toFixed(0)}
                    </span>
                    {hasDiscount ? (
                      <>
                        <span className="text-base text-zinc-400 line-through">
                          {currency}
                          {basePrice.toFixed(0)}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-bold">
                          Save {currency}
                          {basePrice - discountedPrice}
                        </span>
                      </>
                    ) : null}
                  </div>

                  {memberPct > 0 ? (
                    isLoggedIn ? (
                      <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-semibold flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>
                          Member Price ({memberPct}% extra off): {currency}
                          {memberPrice} applied at checkout!
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsLoginModalOpen(true)}
                        className="w-full text-left p-2.5 rounded-lg bg-[#FBEB59]/40 border border-[#FAE51E] text-xs text-[#392063] font-medium flex items-center justify-between gap-2"
                      >
                        <span>
                          Sign in with Email OTP for an extra <strong>{memberPct}% off</strong>
                        </span>
                        <span className="font-bold text-[#A8358F] underline shrink-0">Login</span>
                      </button>
                    )
                  ) : null}
                </div>
              )}

              {/* Short Description */}
              <p className="text-sm text-zinc-600 leading-relaxed">{product.description}</p>

              {/* Size Selector */}
              {sizeOptions.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#392063] uppercase tracking-wide">
                    Select Size: <span className="text-[#A8358F]">{selectedSize}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sizeOptions.map((sz) => {
                      const active = selectedSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-bold border ${
                            active
                              ? 'bg-[#392063] text-[#FAE51E] border-[#392063]'
                              : 'bg-white text-zinc-800 border-zinc-300 hover:border-[#A8358F]'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Inline Quantity + Add to Cart + Buy Now */}
              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                {inCartForSelection ? (
                  <div className="h-11 rounded-lg bg-emerald-600 text-white flex items-center">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          inCartForSelection.cartKey || inCartForSelection._id,
                          -1
                        )
                      }
                      aria-label="Decrease cart quantity"
                      className="w-10 h-full flex items-center justify-center hover:bg-emerald-700 rounded-l-lg"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-3.5 text-sm font-bold">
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
                      className="w-10 h-full flex items-center justify-center hover:bg-emerald-700 rounded-r-lg"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="h-11 rounded-lg border border-zinc-300 bg-white flex items-center">
                      <button
                        type="button"
                        onClick={() => setQtyToAdd((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="w-9 h-full flex items-center justify-center text-zinc-700 hover:bg-zinc-100 rounded-l-lg"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-[#392063]">
                        {qtyToAdd}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQtyToAdd((q) => q + 1)}
                        aria-label="Increase quantity"
                        className="w-9 h-full flex items-center justify-center text-zinc-700 hover:bg-zinc-100 rounded-r-lg"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddQtyToCart}
                      className="h-11 px-6 rounded-lg bg-[#FAE51E] hover:bg-[#F79535] text-[#392063] font-extrabold text-xs uppercase tracking-wider"
                    >
                      Add to Cart
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const directItem = buyNow(product, selectedSize, qtyToAdd);
                    navigate('/checkout?mode=buy-now', { state: { directItem } });
                  }}
                  className={`h-11 px-6 rounded-lg font-extrabold text-xs uppercase tracking-wider transition-colors duration-200 ${
                    isCustom
                      ? 'bg-gradient-to-r from-[#F79535] via-[#FAE51E] to-[#F79535] text-[#392063] border border-[#F79535] hover:from-[#A8358F] hover:via-[#F16526] hover:to-[#ED1C25] hover:text-white hover:border-[#A8358F]'
                      : 'bg-[#392063] hover:bg-[#A8358F] text-[#FAE51E] hover:text-white'
                  }`}
                >
                  {isCustom ? 'Customize Now' : 'Buy Now'}
                </button>
              </div>

              {/* Wishlist, Compare & Share Row (right below buttons, no gap) */}
              <div className="pt-3 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-zinc-600">
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    className={`inline-flex items-center gap-1.5 hover:text-[#A8358F] ${
                      wishlisted ? 'text-[#A8358F]' : ''
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#A8358F]' : ''}`} />
                    <span>{wishlisted ? 'Saved' : 'Wishlist'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleCompare(product)}
                    className={`inline-flex items-center gap-1.5 hover:text-[#A8358F] ${
                      compared ? 'text-[#A8358F]' : ''
                    }`}
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                    <span>{compared ? 'Comparing' : 'Compare'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `Check out ${product.title} at ${settings?.shopName || 'Tropixie Gifts'}: ${
                        window.location.href
                      }`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#25D366]/15 text-emerald-800"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyShare}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-100 text-zinc-700"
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

              {/* Clean Store Trust Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                <div className="p-2.5 rounded-lg bg-[#faf8f5] border border-zinc-200 flex items-center gap-2 text-xs text-zinc-700">
                  <ShieldCheck className="w-4 h-4 text-[#A8358F] shrink-0" />
                  <span>Verified WhatsApp Invoice</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#faf8f5] border border-zinc-200 flex items-center gap-2 text-xs text-zinc-700">
                  <PackageCheck className="w-4 h-4 text-[#F16526] shrink-0" />
                  <span>Premium Gift Packing</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#faf8f5] border border-zinc-200 flex items-center gap-2 text-xs text-zinc-700">
                  <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Fast Dispatch Support</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Simple Description & Per-Product Reviews Tabs */}
        <section ref={tabsRef} className="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-6">
          <div className="flex items-center justify-center gap-8 border-b border-zinc-200 mb-6">
            <button
              type="button"
              onClick={() => setActiveTab('description')}
              className={`pb-3 text-xs sm:text-sm font-extrabold uppercase tracking-wider border-b-2 ${
                activeTab === 'description'
                  ? 'border-[#A8358F] text-[#392063]'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
            >
              Description
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`pb-3 text-xs sm:text-sm font-extrabold uppercase tracking-wider border-b-2 ${
                activeTab === 'reviews'
                  ? 'border-[#A8358F] text-[#392063]'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
            >
              Reviews ({reviewStats.count})
            </button>
          </div>

          {activeTab === 'description' ? (
            <div className="max-w-4xl mx-auto space-y-5">
              <p className="text-sm text-zinc-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3 rounded-lg bg-[#faf8f5] border border-zinc-200">
                  <p className="text-[10px] font-bold uppercase text-zinc-500">Item ID</p>
                  <p className="text-xs font-mono font-bold text-[#392063] mt-0.5">
                    {product.itemCode || 'Standard'}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#faf8f5] border border-zinc-200">
                  <p className="text-[10px] font-bold uppercase text-zinc-500">Category</p>
                  <p className="text-xs font-bold text-[#392063] mt-0.5">
                    {product.category?.name || 'Gifts'}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#faf8f5] border border-zinc-200">
                  <p className="text-[10px] font-bold uppercase text-zinc-500">Type</p>
                  <p className="text-xs font-bold text-[#392063] mt-0.5">
                    {isCustom ? 'Customized' : 'Fixed Price'}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#faf8f5] border border-zinc-200">
                  <p className="text-[10px] font-bold uppercase text-zinc-500">Sizes</p>
                  <p className="text-xs font-bold text-[#392063] mt-0.5">
                    {sizeOptions.length > 0 ? sizeOptions.join(', ') : 'Standard'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Left: Write a Review (Login Required) */}
              <div className="md:col-span-5 space-y-3">
                <div className="p-4 rounded-xl bg-[#faf8f5] border border-zinc-200 space-y-3">
                  <h3 className="text-sm font-bold text-[#392063]">Write a Review</h3>

                  {isLoggedIn ? (
                    <form onSubmit={handleSubmitReview} className="space-y-3">
                      <p className="text-[11px] text-emerald-800 font-medium">
                        Posting as <strong>{customer.email}</strong>
                      </p>

                      {reviewError ? (
                        <p className="text-xs font-medium text-[#F16526] bg-[#F16526]/10 border border-[#F16526]/30 rounded-lg p-2">
                          {reviewError}
                        </p>
                      ) : null}
                      {reviewSuccess ? (
                        <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2">
                          {reviewSuccess}
                        </p>
                      ) : null}

                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1">
                          Your Rating *
                        </label>
                        <div className="flex items-center gap-1.5">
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
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1">
                          Your Name (optional)
                        </label>
                        <input
                          type="text"
                          value={reviewName}
                          onChange={(e) => setReviewName(e.target.value)}
                          placeholder={customer.name || customer.email.split('@')[0]}
                          className="w-full px-3 py-2 text-xs bg-white border border-zinc-300 rounded-lg"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-zinc-700 mb-1">
                          Your Review *
                        </label>
                        <textarea
                          required
                          rows={3}
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Share how you liked this gift..."
                          className="w-full px-3 py-2 text-xs bg-white border border-zinc-300 rounded-lg"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={postingReview}
                        className="w-full min-h-[40px] rounded-lg bg-[#A8358F] text-white text-xs font-bold uppercase tracking-wider disabled:opacity-60"
                      >
                        {postingReview ? 'Posting...' : 'Post Review'}
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-3 py-2">
                      <div className="flex items-start gap-2.5 text-xs text-zinc-700">
                        <Lock className="w-4 h-4 text-[#A8358F] shrink-0 mt-0.5" />
                        <p>
                          Only logged-in customers can post reviews. Sign in quickly with your
                          Email OTP
                          {memberPct > 0 ? (
                            <>
                              {' '}
                              (plus unlock an extra <strong>{memberPct}% off</strong>!)
                            </>
                          ) : (
                            '.'
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsLoginModalOpen(true)}
                        className="w-full min-h-[40px] rounded-lg bg-[#392063] text-[#FAE51E] text-xs font-bold uppercase tracking-wider"
                      >
                        Sign in with Email OTP to Review
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Customer Reviews for This Product */}
              <div className="md:col-span-7 space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <StarRatingRow rating={reviewStats.avgRating} />
                    <span className="text-sm font-bold text-[#392063]">
                      {reviewStats.count > 0 ? `${reviewStats.avgRating} out of 5` : 'No reviews yet'}
                    </span>
                  </div>
                  <span className="text-xs text-zinc-500">
                    {reviewStats.count} review{reviewStats.count === 1 ? '' : 's'}
                  </span>
                </div>

                {productReviews.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-8 text-center">
                    Be the first logged-in customer to review {product.title}.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {productReviews.map((rev) => {
                      const isMine =
                        isLoggedIn &&
                        customer?._id &&
                        String(rev.customerId) === String(customer._id);
                      return (
                        <div
                          key={rev._id}
                          className="p-3.5 rounded-xl border border-zinc-200 bg-white space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[#392063]">
                                {rev.customerName}
                              </span>
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                                Verified
                              </span>
                            </div>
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
                          <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed pt-0.5">
                            {rev.comment}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Related Products inside the same category */}
        {relatedProducts.length > 0 ? (
          <section className="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-6">
            <SectionHeading
              title={`Related in ${product.category?.name || 'This Category'}`}
              subtitle="More gifts from the same category"
              action={
                product.category?.slug ? (
                  <Link
                    to={`/category/${product.category.slug}`}
                    className="text-xs font-semibold text-[#A8358F] hover:text-[#A3529F]"
                  >
                    Browse Category &rarr;
                  </Link>
                ) : null
              }
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 auto-rows-fr">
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
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}

      <Footer settings={settings} />
      <CartDrawer settings={settings} />
      <WishlistDrawer settings={settings} />
      <CompareModal settings={settings} />
      <CustomerLoginModal memberDiscountPercent={memberPct} />
      <OfferFloatingWidget settings={settings} onGetDeal={() => navigate('/shop?sale=true')} />
    </div>
  );
}
