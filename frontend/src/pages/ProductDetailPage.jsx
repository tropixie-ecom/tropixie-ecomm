import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  Copy,
  Heart,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, addToCart, buyNow, updateQuantity } = useCart();
  const { isLoggedIn, setIsLoginModalOpen } = useCustomer();
  const { toggleWishlist, isWishlisted, toggleCompare, isCompared } = useWishlist();

  const [product, setProduct] = useState(() => getProductCache(id)?.product || null);
  const [relatedProducts, setRelatedProducts] = useState(
    () => getProductCache(id)?.relatedProducts || []
  );
  const [reviews, setReviews] = useState([]);
  const [settings, setSettings] = useState(() => getProductCache(id)?.settings || null);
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
  const [activeTab, setActiveTab] = useState('description'); // 'description' | 'reviews'
  const [zoomOpen, setZoomOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [loading, setLoading] = useState(() => !getProductCache(id)?.product);
  const [error, setError] = useState('');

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

    async function load() {
      setError('');
      try {
        const [prodData, settingsData, revData] = await Promise.all([
          apiRequest(`/products/${id}`),
          apiRequest('/settings'),
          apiRequest('/reviews'),
        ]);
        if (!active) return;
        setProduct(prodData);
        setSettings(settingsData);
        setReviews(revData);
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

  // 1 main image + up to 3 side images = up to 4 clickable gallery images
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
        <main className="flex-1 w-full px-3 sm:px-6 lg:px-8 py-5">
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
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141628] text-white text-xs font-semibold"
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

  return (
    <div className="min-h-screen bg-[#faf8f5] flex flex-col overflow-x-clip">
      <Navbar settings={settings} searchQuery="" onSearchChange={() => {}} />

      <main className="flex-1 w-full px-3 sm:px-6 lg:px-8 py-5 space-y-6">
        <div className="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
            {/* Left: Vertical Thumbnail Strip + Main Image (Screenshot #2 layout) */}
            <div className="lg:col-span-6 flex flex-col-reverse sm:grid sm:grid-cols-[84px_1fr] gap-3">
              {/* Side Thumbnails */}
              {gallery.length > 1 ? (
                <div className="flex sm:flex-col gap-2.5 overflow-x-auto no-scrollbar">
                  {gallery.map((imgUrl, idx) => {
                    const active = (activeImage || product.imageUrl) === imgUrl;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImage(imgUrl)}
                        aria-label={`View image ${idx + 1}`}
                        className={`w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-lg overflow-hidden border-2 bg-zinc-50 ${
                          active ? 'border-[#FBBB33] ring-2 ring-[#FBBB33]/40' : 'border-zinc-200'
                        }`}
                      >
                        <img
                          src={optimizeImageUrl(imgUrl, 240)}
                          alt={`${product.title} thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {/* Main Product Image */}
              <div
                className={`relative aspect-square bg-zinc-50 rounded-xl overflow-hidden border border-zinc-200 ${
                  gallery.length <= 1 ? 'sm:col-span-2' : ''
                }`}
              >
                <img
                  src={optimizeImageUrl(activeImage || product.imageUrl, 1000)}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />

                {discountPct > 0 ? (
                  <span className="absolute top-3 right-3 w-11 h-11 rounded-full bg-[#FBBB33] text-[#141628] text-xs font-extrabold flex items-center justify-center shadow-sm">
                    -{discountPct}%
                  </span>
                ) : null}

                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Zoom product image"
                  className="absolute bottom-3 left-3 w-9 h-9 rounded-full bg-white/90 border border-zinc-300 text-zinc-800 flex items-center justify-center shadow-xs hover:bg-white"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right: Breadcrumb, Price, Size, Qty + Add to Cart + Buy Now, Wishlist/Compare */}
            <div className="lg:col-span-6 space-y-4">
              {/* Breadcrumb */}
              <nav className="text-xs text-zinc-500 flex flex-wrap items-center gap-1.5">
                <Link to="/" className="hover:text-[#811F69]">
                  Home
                </Link>
                <span>/</span>
                {product.category?.slug ? (
                  <>
                    <Link
                      to={`/category/${product.category.slug}`}
                      className="hover:text-[#811F69]"
                    >
                      {product.category.name}
                    </Link>
                    <span>/</span>
                  </>
                ) : null}
                <span className="text-zinc-800 font-medium truncate max-w-xs">
                  {product.title}
                </span>
              </nav>

              <h1 className="text-xl sm:text-3xl font-bold text-[#141628] leading-snug">
                {product.title}
              </h1>

              {/* Pricing Display */}
              {isCustom ? (
                <div className="p-3 rounded-xl bg-[#FDEA93]/35 border border-[#FBBB33] space-y-1">
                  <p className="text-sm font-bold text-[#141628]">
                    Customized Gift — Price Confirmed on WhatsApp
                  </p>
                  <p className="text-xs text-zinc-700">
                    Add to cart or click Buy Now to send your requirements &amp; get a custom
                    invoice.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-baseline gap-3 flex-wrap">
                    {hasDiscount ? (
                      <span className="text-base sm:text-lg text-zinc-400 line-through">
                        {currency}
                        {basePrice.toFixed(2)}
                      </span>
                    ) : null}
                    <span className="text-2xl sm:text-3xl font-extrabold text-[#FBBB33] drop-shadow-[0_1px_0_rgba(20,22,40,0.35)]">
                      {currency}
                      {effectivePrice.toFixed(2)}
                    </span>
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
                        className="w-full text-left p-2.5 rounded-lg bg-[#FDEA93]/40 border border-[#FBBB33] text-xs text-[#141628] font-medium flex items-center justify-between gap-2"
                      >
                        <span>
                          Sign in with Email OTP for an extra <strong>{memberPct}% off</strong>
                        </span>
                        <span className="font-bold text-[#811F69] underline shrink-0">Login</span>
                      </button>
                    )
                  ) : null}
                </div>
              )}

              {/* Optional Size Selector */}
              {sizeOptions.length > 0 ? (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-bold text-zinc-700 uppercase tracking-wide">
                    Size: <span className="text-[#811F69]">{selectedSize}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sizeOptions.map((sz) => {
                      const active = selectedSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`px-3.5 py-2 rounded-md text-xs font-bold border ${
                            active
                              ? 'bg-[#141628] text-[#FCD829] border-[#141628]'
                              : 'bg-white text-zinc-800 border-zinc-300'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Inline Quantity + ADD TO CART + BUY NOW Row (Screenshot #2) */}
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                {inCartForSelection ? (
                  <div className="h-11 rounded-md border border-emerald-600 bg-emerald-600 text-white flex items-center">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          inCartForSelection.cartKey || inCartForSelection._id,
                          -1
                        )
                      }
                      aria-label="Decrease cart quantity"
                      className="w-10 h-full flex items-center justify-center hover:bg-emerald-700"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-3 text-sm font-bold">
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
                      className="w-10 h-full flex items-center justify-center hover:bg-emerald-700"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="h-11 rounded-md border border-zinc-300 bg-white flex items-center">
                      <button
                        type="button"
                        onClick={() => setQtyToAdd((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="w-9 h-full flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-[#141628]">
                        {qtyToAdd}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQtyToAdd((q) => q + 1)}
                        aria-label="Increase quantity"
                        className="w-9 h-full flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddQtyToCart}
                      className="h-11 px-6 rounded-md bg-[#FBBB33] hover:bg-[#f48f30] text-[#141628] font-extrabold text-xs uppercase tracking-wider"
                    >
                      Add to Cart
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => buyNow(product, selectedSize)}
                  className="h-11 px-6 rounded-md bg-[#141628] hover:bg-[#1f223d] text-[#FCD829] font-extrabold text-xs uppercase tracking-wider"
                >
                  Buy Now
                </button>
              </div>

              {/* Add to Compare & Add to Wishlist */}
              <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-semibold text-zinc-700">
                <button
                  type="button"
                  onClick={() => toggleCompare(product)}
                  className={`inline-flex items-center gap-1.5 hover:text-[#811F69] ${
                    compared ? 'text-[#811F69]' : ''
                  }`}
                >
                  <ArrowLeftRight className="w-4 h-4" />
                  <span>{compared ? 'In Compare List' : 'Add to compare'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  className={`inline-flex items-center gap-1.5 hover:text-[#811F69] ${
                    wishlisted ? 'text-[#811F69]' : ''
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#811F69]' : ''}`} />
                  <span>{wishlisted ? 'Saved in Wishlist' : 'Add to wishlist'}</span>
                </button>
              </div>

              {/* Meta: Categories, Item ID & Share */}
              <div className="pt-4 border-t border-zinc-200 space-y-2 text-xs text-zinc-600">
                {product.category?.name ? (
                  <p>
                    <strong className="text-[#141628]">Category:</strong>{' '}
                    <Link
                      to={`/category/${product.category.slug}`}
                      className="text-[#811F69] font-semibold hover:underline"
                    >
                      {product.category.name}
                    </Link>
                  </p>
                ) : null}

                {product.itemCode ? (
                  <p>
                    <strong className="text-[#141628]">Item ID:</strong>{' '}
                    <span className="font-mono font-bold text-[#141628]">{product.itemCode}</span>
                  </p>
                ) : null}

                <div className="flex items-center gap-2 pt-1">
                  <strong className="text-[#141628]">Share:</strong>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `Check out ${product.title} at ${settings?.shopName || 'Tropixie Gifts'}: ${
                        window.location.href
                      }`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#25D366]/15 text-emerald-800 font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyShare}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-100 text-zinc-700 font-semibold"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Tabs: DESCRIPTION | REVIEWS (Screenshot #2) */}
          <div className="mt-8 pt-6 border-t border-zinc-200">
            <div className="flex items-center justify-center gap-6 border-b border-zinc-200 mb-5">
              <button
                type="button"
                onClick={() => setActiveTab('description')}
                className={`pb-2.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider border-b-2 ${
                  activeTab === 'description'
                    ? 'border-[#FBBB33] text-[#141628]'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800'
                }`}
              >
                Description
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className={`pb-2.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider border-b-2 ${
                  activeTab === 'reviews'
                    ? 'border-[#FBBB33] text-[#141628]'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800'
                }`}
              >
                Reviews ({reviews.length})
              </button>
            </div>

            {activeTab === 'description' ? (
              <div className="max-w-3xl mx-auto text-sm text-zinc-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </div>
            ) : reviews.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-6">
                No customer screenshots uploaded yet.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="rounded-lg border border-zinc-200 overflow-hidden bg-zinc-50"
                  >
                    <img
                      src={optimizeImageUrl(rev.imageUrl, 500)}
                      alt={rev.customerName || 'Customer review'}
                      className="w-full aspect-[3/4] object-cover"
                    />
                    {rev.customerName || rev.note ? (
                      <div className="p-2 text-xs">
                        {rev.customerName ? (
                          <p className="font-bold text-[#141628]">{rev.customerName}</p>
                        ) : null}
                        {rev.note ? (
                          <p className="text-[11px] text-zinc-600 line-clamp-2">{rev.note}</p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Related Products inside the same category */}
        {relatedProducts.length > 0 ? (
          <section className="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-6">
            <SectionHeading
              title={`Related Products in ${product.category?.name || 'Same Category'}`}
              subtitle="Customers also viewed these gifts"
              action={
                product.category?.slug ? (
                  <Link
                    to={`/category/${product.category.slug}`}
                    className="text-xs font-semibold text-[#811F69] hover:text-[#BF5898]"
                  >
                    Browse Category &rarr;
                  </Link>
                ) : null
              }
            />

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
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
