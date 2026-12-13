import { ArrowLeft, Minus, Plus, ShoppingBag, Sparkles, Tag, Zap } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CartDrawer from '../components/CartDrawer';
import CustomerLoginModal from '../components/CustomerLoginModal';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import OfferFloatingWidget from '../components/OfferFloatingWidget';
import ProductCard from '../components/ProductCard';
import SectionHeading from '../components/SectionHeading';
import { ProductDetailSkeleton } from '../components/StoreSkeletons';
import { useCart } from '../context/CartContext';
import { useCustomer } from '../context/CustomerContext';
import { apiRequest, optimizeImageUrl } from '../services/api';
import { getProductCache, setProductCache } from '../services/cache';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, addToCart, buyNow, updateQuantity } = useCart();
  const { isLoggedIn, setIsLoginModalOpen } = useCustomer();

  const [product, setProduct] = useState(() => getProductCache(id)?.product || null);
  const [relatedProducts, setRelatedProducts] = useState(
    () => getProductCache(id)?.relatedProducts || []
  );
  const [settings, setSettings] = useState(() => getProductCache(id)?.settings || null);
  const [activeImage, setActiveImage] = useState(() => getProductCache(id)?.product?.imageUrl || '');
  const [selectedSize, setSelectedSize] = useState(() => {
    const cached = getProductCache(id)?.product;
    if (!cached) return '';
    return Array.isArray(cached.sizes) && cached.sizes.length > 0
      ? cached.sizes[0]
      : cached.size || '';
  });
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
        <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
          <ProductDetailSkeleton />
        </main>
        <Footer settings={settings} />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#faf9f7] flex flex-col">
        <Navbar settings={settings} searchQuery="" onSearchChange={() => {}} />
        <div className="flex-1 max-w-2xl mx-auto p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-700">{error || 'Product not found.'}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold"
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
  const memberPrice =
    !isCustom && isLoggedIn && memberPct > 0
      ? Math.max(0, Math.round(effectivePrice * (1 - memberPct / 100)))
      : null;

  const inCartForSelection = items.find(
    (i) => i._id === product._id && (i.size || '') === (selectedSize || '')
  );

  return (
    <div className="min-h-screen bg-[#faf9f7] flex flex-col">
      <Navbar settings={settings} searchQuery="" onSearchChange={() => {}} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6">
        <div className="mb-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 hover:text-zinc-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Gifts</span>
          </Link>
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl p-3 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
          {/* Left: Amazon/Flipkart style Main Image + 3 Side Image Thumbnails */}
          <div className="space-y-3">
            <div className="relative aspect-square bg-zinc-100 rounded-xl overflow-hidden border border-zinc-200">
              <img
                src={optimizeImageUrl(activeImage || product.imageUrl, 900)}
                alt={product.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                {product.isOnSale ? (
                  <span className="px-2.5 py-1 text-xs font-bold uppercase bg-rose-600 text-white rounded-md">
                    {product.saleLabel || 'ON SALE'}
                  </span>
                ) : null}
                {product.isTrending ? (
                  <span className="px-2.5 py-1 text-xs font-semibold bg-amber-400 text-zinc-950 rounded-md">
                    Trending
                  </span>
                ) : null}
              </div>
            </div>

            {gallery.length > 1 ? (
              <div className="grid grid-cols-4 gap-2">
                {gallery.map((imgUrl, idx) => {
                  const active = (activeImage || product.imageUrl) === imgUrl;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      aria-label={`View image ${idx + 1}`}
                      className={`aspect-square rounded-lg overflow-hidden border-2 bg-zinc-100 ${
                        active ? 'border-[#811F69]' : 'border-zinc-200'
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
          </div>

          {/* Right: Details, Pricing, Size Picker, Add to Cart & Buy Now */}
          <div className="flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                {product.itemCode ? (
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-zinc-900 text-white">
                    ID: {product.itemCode}
                  </span>
                ) : null}
                {product.category?.name ? (
                  <span className="text-xs font-semibold text-rose-600 uppercase tracking-wide">
                    {product.category.name}
                  </span>
                ) : null}
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 border border-zinc-200">
                  {isCustom ? 'Customized Gift' : 'Non-Customized • Fixed Price'}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-zinc-900">{product.title}</h1>

              {/* Pricing Box */}
              {isCustom ? (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
                  <p className="text-sm font-bold text-rose-800">
                    Customized Product — Price Confirmed on WhatsApp
                  </p>
                  <p className="text-xs text-rose-700">
                    Add to cart or tap Buy Now to send your details &amp; get a custom invoice on
                    WhatsApp.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-2xl font-bold text-zinc-900">
                      {currency}
                      {effectivePrice}
                    </span>
                    {hasDiscount ? (
                      <>
                        <span className="text-base text-zinc-400 line-through">
                          {currency}
                          {basePrice}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md">
                          <Tag className="w-3 h-3" />
                          Save {currency}
                          {basePrice - discountedPrice}
                        </span>
                      </>
                    ) : null}
                  </div>

                  {memberPct > 0 ? (
                    isLoggedIn ? (
                      <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-semibold flex items-center gap-2">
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
                        className="w-full text-left p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 font-medium flex items-center justify-between gap-2"
                      >
                        <span>
                          Sign in with Email OTP to get an extra <strong>{memberPct}% off</strong>
                        </span>
                        <span className="font-bold text-rose-700 underline shrink-0">Login</span>
                      </button>
                    )
                  ) : null}
                </div>
              )}

              {/* Optional Size Selector */}
              {sizeOptions.length > 0 ? (
                <div className="pt-1 space-y-2">
                  <p className="text-xs font-bold text-zinc-800 uppercase tracking-wide">
                    Select Size: <span className="text-rose-600">{selectedSize}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sizeOptions.map((sz) => {
                      const active = selectedSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-semibold border ${
                            active
                              ? 'bg-zinc-900 text-white border-zinc-900'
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

              {/* Description */}
              <div className="pt-3 border-t border-zinc-100">
                <h2 className="text-xs font-bold text-zinc-900 uppercase tracking-wider mb-1.5 flex items-center gap-2">
                  <span className="w-1 h-3.5 rounded-full bg-rose-600" />
                  <span>About this Gift</span>
                </h2>
                <p className="text-sm text-zinc-700 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            </div>

            {/* Action Buttons: Add to Cart (or - / + stepper) & Buy Now */}
            <div className="pt-3 border-t border-zinc-200 grid grid-cols-2 gap-3">
              {inCartForSelection ? (
                <div className="min-h-[46px] rounded-xl bg-emerald-600 text-white flex items-center justify-between overflow-hidden border border-emerald-600">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(
                        inCartForSelection.cartKey || inCartForSelection._id,
                        -1
                      )
                    }
                    aria-label="Decrease quantity"
                    className="w-12 h-[46px] flex items-center justify-center hover:bg-emerald-700 active:bg-emerald-800"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-bold">{inCartForSelection.quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(
                        inCartForSelection.cartKey || inCartForSelection._id,
                        1
                      )
                    }
                    aria-label="Increase quantity"
                    className="w-12 h-[46px] flex items-center justify-center hover:bg-emerald-700 active:bg-emerald-800"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => addToCart(product, selectedSize)}
                  className="min-h-[46px] px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border bg-white text-zinc-900 border-zinc-900"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => buyNow(product, selectedSize)}
                className="min-h-[46px] px-4 rounded-xl bg-[#F26727] hover:bg-[#d9571d] text-white font-bold text-sm flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4" />
                <span>Buy Now</span>
              </button>
            </div>
          </div>
        </div>

        {/* Related Products inside the same category */}
        {relatedProducts.length > 0 ? (
          <section className="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-6">
            <SectionHeading
              title={`Related in ${product.category?.name || 'This Category'}`}
              subtitle="More gifts from the same category"
              action={
                <Link
                  to="/"
                  className="text-xs font-semibold text-[#811F69] hover:text-[#BF5898]"
                >
                  View All &rarr;
                </Link>
              }
            />

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel._id} product={rel} currency={currency} />
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <Footer settings={settings} />
      <CartDrawer settings={settings} />
      <CustomerLoginModal memberDiscountPercent={memberPct} />
      <OfferFloatingWidget settings={settings} onGetDeal={() => navigate('/')} />
    </div>
  );
}
