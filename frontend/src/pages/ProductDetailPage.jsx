import {
  ArrowLeft,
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
import { AddToCartBagIcon, WhatsAppOrderIcon } from '../components/ActionIcons';
import CartDrawer from '../components/CartDrawer';
import CustomerLoginModal from '../components/CustomerLoginModal';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import ProductImageBadge from '../components/ProductImageBadge';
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

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, addToCart, buyNow, updateQuantity } = useCart();
  const { isLoggedIn, setIsLoginModalOpen } = useCustomer();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const [product, setProduct] = useState(() => getProductCache(id)?.product || null);
  const [relatedProducts, setRelatedProducts] = useState(
    () => getProductCache(id)?.relatedProducts || []
  );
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
  const [selectedMaterial, setSelectedMaterial] = useState(() => {
    const cached = getProductCache(id)?.product;
    return Array.isArray(cached?.materials) && cached.materials.length > 0
      ? cached.materials[0]
      : '';
  });
  const [selectedColor, setSelectedColor] = useState(() => {
    const cached = getProductCache(id)?.product;
    return Array.isArray(cached?.colors) && cached.colors.length > 0
      ? cached.colors[0]
      : '';
  });
  const [qtyToAdd, setQtyToAdd] = useState(1);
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
      setSelectedMaterial(
        Array.isArray(cached.product.materials) && cached.product.materials.length > 0
          ? cached.product.materials[0]
          : ''
      );
      setSelectedColor(
        Array.isArray(cached.product.colors) && cached.product.colors.length > 0
          ? cached.product.colors[0]
          : ''
      );
      setLoading(false);
    } else {
      setProduct(null);
      setRelatedProducts([]);
      setLoading(true);
    }

    setQtyToAdd(1);

    async function load() {
      setError('');
      try {
        const [prodData, settingsData] = await Promise.all([
          apiRequest(`/products/${id}`),
          apiRequest('/settings'),
        ]);
        if (!active) return;

        setProduct(prodData);
        setSettings(settingsData);
        setActiveImage(prodData.imageUrl);
        const firstSize =
          Array.isArray(prodData.sizes) && prodData.sizes.length > 0
            ? prodData.sizes[0]
            : prodData.size || '';
        setSelectedSize(firstSize);
        setSelectedMaterial(
          Array.isArray(prodData.materials) && prodData.materials.length > 0
            ? prodData.materials[0]
            : ''
        );
        setSelectedColor(
          Array.isArray(prodData.colors) && prodData.colors.length > 0
            ? prodData.colors[0]
            : ''
        );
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

  const materialOptions = useMemo(
    () => (Array.isArray(product?.materials) ? product.materials.filter(Boolean) : []),
    [product]
  );

  const colorOptions = useMemo(
    () => (Array.isArray(product?.colors) ? product.colors.filter(Boolean) : []),
    [product]
  );

  const currency = settings?.currencySymbol || '₹';
  const memberPct = Number(settings?.memberDiscountPercent ?? 10);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex flex-col">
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
      <div className="min-h-screen bg-[#FAF8F4] flex flex-col">
        <Navbar settings={settings} searchQuery="" onSearchChange={() => {}} />
        <div className="flex-1 max-w-md mx-auto p-8 text-center space-y-4">
          <Heart className="w-10 h-10 text-[#9D7555]/50 mx-auto" />
          <p className="text-sm font-bold text-[#3B2115]">{error || 'Gift not found.'}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#5C2C16] text-[#FFF7EE] text-xs font-bold"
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
    (i) =>
      i._id === product._id &&
      (i.size || '') === (selectedSize || '') &&
      (i.material || '') === (selectedMaterial || '') &&
      (i.color || '') === (selectedColor || '')
  );

  const wishlisted = isWishlisted(product._id);

  function handleAddQtyToCart() {
    for (let i = 0; i < qtyToAdd; i += 1) {
      addToCart(product, selectedSize, selectedMaterial, selectedColor);
    }
  }

  function handleCopyShare() {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex flex-col overflow-x-clip">
      <Navbar settings={settings} searchQuery="" onSearchChange={() => {}} />

      <main className="flex-1 w-full px-3 sm:px-6 lg:px-10 py-5 sm:py-8 space-y-7">
        {/* Simple Cute Back Row */}
        <div className="flex items-center justify-between gap-3">
          <Link
            to={product.category?.slug ? `/category/${product.category.slug}` : '/shop'}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border-2 border-[#CBB6A0] text-xs sm:text-sm font-extrabold text-[#3B2115] hover:bg-[#5C2C16] hover:border-[#5C2C16] hover:text-white shadow-sm transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to {product.category?.name || 'Gifts'}</span>
          </Link>

          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border-2 text-xs sm:text-sm font-extrabold shadow-sm transition-all ${
              wishlisted
                ? 'bg-[#B84A39] border-[#B84A39] text-white'
                : 'bg-white border-[#CBB6A0] text-[#3B2115] hover:border-[#B84A39] hover:text-[#B84A39]'
            }`}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-white' : ''}`} />
            <span>{wishlisted ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        {/* Main Cute Gift Showcase Card */}
        <div className="rounded-[30px] tropixie-card-frame">
          <div className="bg-white rounded-[28px] p-4 sm:p-7 lg:p-9">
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

                {/* Single Cute Gift-Tag Floating Badge */}
                <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 pointer-events-none">
                  <ProductImageBadge
                    discountPct={discountPct}
                    isCustom={isCustom}
                    isOnSale={product.isOnSale}
                    saleLabel={product.saleLabel}
                    size="detail"
                  />
                </div>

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
                  className="self-start text-xs sm:text-sm font-extrabold px-3.5 py-1.5 rounded-full bg-[#FAF4EC] text-[#5C2C16] border-2 border-[#D4B59A] hover:bg-[#5C2C16] hover:border-[#5C2C16] hover:text-white transition-colors"
                >
                  {product.category.name}
                </Link>
              ) : null}

              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#3B2115] leading-snug">
                {product.title}
              </h1>

              {/* Soft Cozy Price Card */}
              {isCustom ? (
                <div className="p-4 rounded-2xl bg-[#FAF4EC] border border-[#DECBB3] space-y-1">
                  <p className="text-base font-extrabold text-[#3B2115]">
                    Made specially for you
                  </p>
                  <p className="text-sm text-[#5A4438] leading-relaxed">
                    Tap <strong>Customize Now</strong> and we&apos;ll share the exact price &amp;
                    personalization options on WhatsApp.
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#FAF4EC] border border-[#E5D7C5] space-y-2.5">
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-3xl sm:text-4xl font-extrabold text-[#3B2115]">
                      {currency}
                      {formatPrice(effectivePrice)}
                    </span>
                    {hasDiscount ? (
                      <>
                        <span className="text-base sm:text-lg text-zinc-400 line-through">
                          {currency}
                          {formatPrice(basePrice)}
                        </span>
                        <span className="px-3.5 py-1 rounded-full bg-gradient-to-r from-emerald-50 to-teal-100 border border-emerald-300/80 text-emerald-800 text-xs sm:text-sm font-extrabold shadow-xs">
                          You save {currency}
                          {formatPrice(basePrice - discountedPrice)}
                        </span>
                      </>
                    ) : null}
                  </div>

                  {memberPct > 0 ? (
                    isLoggedIn ? (
                      <div className="flex items-center gap-1.5 text-sm text-emerald-800 font-bold">
                        <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>
                          Your member price: {currency}
                          {formatPrice(memberPrice)} ({memberPct}% extra off!)
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsLoginModalOpen(true)}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#5C2C16] hover:text-[#9D7555]"
                      >
                        <Sparkles className="w-4 h-4 text-[#B45309] shrink-0" />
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
                <p className="text-sm sm:text-base text-[#4A3226] leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              ) : null}

              {/* Optional Material, Color & Size Selectors */}
              {materialOptions.length > 0 ? (
                <div className="space-y-2 pt-1">
                  <p className="text-sm font-bold text-[#3B2115]">
                    Pick a material: <span className="text-[#7C4426]">{selectedMaterial}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {materialOptions.map((mat) => {
                      const active = selectedMaterial === mat;
                      return (
                        <button
                          key={mat}
                          type="button"
                          onClick={() => setSelectedMaterial(mat)}
                          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border-2 transition-colors ${
                            active
                              ? 'bg-[#5C2C16] text-[#FFF7EE] border-[#5C2C16]'
                              : 'bg-[#FAF4EC] text-[#3B2115] border-[#D4B59A] hover:border-[#5C2C16]'
                          }`}
                        >
                          {mat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {colorOptions.length > 0 ? (
                <div className="space-y-2 pt-1">
                  <p className="text-sm font-bold text-[#3B2115]">
                    Pick a color: <span className="text-[#7C4426]">{selectedColor}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {colorOptions.map((col) => {
                      const active = selectedColor === col;
                      return (
                        <button
                          key={col}
                          type="button"
                          onClick={() => setSelectedColor(col)}
                          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border-2 transition-colors ${
                            active
                              ? 'bg-[#5C2C16] text-[#FFF7EE] border-[#5C2C16]'
                              : 'bg-[#FAF4EC] text-[#3B2115] border-[#D4B59A] hover:border-[#5C2C16]'
                          }`}
                        >
                          {col}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {sizeOptions.length > 0 ? (
                <div className="space-y-2 pt-1">
                  <p className="text-sm font-bold text-[#3B2115]">
                    Pick a size: <span className="text-[#7C4426]">{selectedSize}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sizeOptions.map((sz) => {
                      const active = selectedSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border-2 transition-colors ${
                            active
                              ? 'bg-[#5C2C16] text-[#FFF7EE] border-[#5C2C16]'
                              : 'bg-[#FAF4EC] text-[#3B2115] border-[#D4B59A] hover:border-[#5C2C16]'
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
                    <div className="h-12 rounded-full border border-[#DECBB3] bg-[#FAF4EC] flex items-center shrink-0">
                      <button
                        type="button"
                        onClick={() => setQtyToAdd((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="w-9 h-full flex items-center justify-center text-[#3B2115] hover:bg-[#EFE4D6] rounded-l-full"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-sm font-extrabold text-[#3B2115]">
                        {qtyToAdd}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQtyToAdd((q) => q + 1)}
                        aria-label="Increase quantity"
                        className="w-9 h-full flex items-center justify-center text-[#3B2115] hover:bg-[#EFE4D6] rounded-r-full"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddQtyToCart}
                      className="flex-1 h-12 px-4 rounded-full bg-[#C29C77] hover:bg-white text-white hover:text-[#5C2C16] border-2 border-[#AE8762] hover:border-[#5C2C16] font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-all duration-200 shadow-sm hover:shadow-md whitespace-nowrap"
                    >
                      <AddToCartBagIcon className="w-5 h-5 shrink-0" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const directItem = buyNow(
                      product,
                      selectedSize,
                      qtyToAdd,
                      selectedMaterial,
                      selectedColor
                    );
                    navigate('/checkout?mode=buy-now', { state: { directItem } });
                  }}
                  className={`w-full sm:flex-1 h-12 px-4 rounded-full font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-all duration-200 shadow-sm whitespace-nowrap ${
                    isCustom
                      ? 'bg-[#5C2C16] hover:bg-white text-[#FFF7EE] hover:text-[#5C2C16] border-2 border-[#4D2311] hover:border-[#5C2C16] hover:shadow-md'
                      : 'bg-[#25D366] hover:bg-[#1BE368] text-white border-2 border-[#1DB954] hover:border-[#16A34A] hover:shadow-[0_6px_22px_rgba(37,211,102,0.55)]'
                  }`}
                >
                  {isCustom ? (
                    <Sparkles className="w-4.5 h-4.5 shrink-0" />
                  ) : (
                    <WhatsAppOrderIcon className="w-5 h-5 shrink-0" />
                  )}
                  <span>{isCustom ? 'Customize Now' : 'Buy Now'}</span>
                </button>
              </div>

              {/* Whisper-Quiet Cozy Note & Share */}
              <div className="pt-3 border-t border-[#E5D7C5] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#5A4438]">
                <span className="font-medium">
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white font-bold shadow-xs transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Share</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyShare}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border-2 border-[#CBB6A0] text-[#3B2115] font-bold hover:bg-[#5C2C16] hover:border-[#5C2C16] hover:text-white shadow-xs transition-colors"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
          </div>
        </div>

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
    </div>
  );
}
