import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Gift,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import CartDrawer from '../components/CartDrawer';
import CustomerLoginModal from '../components/CustomerLoginModal';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import { useCart } from '../context/CartContext';
import { useCustomer } from '../context/CustomerContext';
import {
  apiRequest,
  buildWhatsAppInvoiceUrl,
  formatItemOptionsText,
  optimizeImageUrl,
} from '../services/api';
import { getStorefrontCache } from '../services/cache';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const modeParam = searchParams.get('mode');

  const {
    items: cartItems,
    totalCount: cartTotalCount,
    buyNowItem,
    updateQuantity,
    toggleCartItemGiftWrap,
    removeFromCart,
    clearCart,
    updateBuyNowQuantity,
    updateBuyNowOptions,
    clearBuyNowItem,
    addToCart,
    setIsCartOpen,
  } = useCart();
  const { customer, isLoggedIn, setIsLoginModalOpen } = useCustomer();

  const initialCache = useMemo(() => getStorefrontCache()?.data || null, []);
  const [settings, setSettings] = useState(() => initialCache?.settings || null);

  const [customerName, setCustomerName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [generatedInvoice, setGeneratedInvoice] = useState(null);
  const [waUrl, setWaUrl] = useState('');

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    apiRequest('/settings')
      .then((data) => {
        if (active) setSettings(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (customer) {
      if (!customerName && customer.name) setCustomerName(customer.name);
      if (!phone && customer.phone) setPhone(customer.phone);
      if (!address && customer.address) setAddress(customer.address);
    }
  }, [customer, customerName, phone, address]);

  const activeDirectItem = buyNowItem || location.state?.directItem || null;
  const isBuyNowMode = modeParam === 'buy-now' && Boolean(activeDirectItem);
  const directProdId = activeDirectItem?.productId || activeDirectItem?._id || '';
  const [liveBuyNowProduct, setLiveBuyNowProduct] = useState(null);

  // Ensure Buy Now customization options reflect latest admin settings (sizes, materials, colors)
  useEffect(() => {
    if (!isBuyNowMode || !directProdId) {
      setLiveBuyNowProduct(null);
      return undefined;
    }
    let active = true;
    apiRequest(`/products/${directProdId}`)
      .then((prod) => {
        if (!active || !prod) return;
        setLiveBuyNowProduct(prod);
        const sizes = Array.isArray(prod.sizes) && prod.sizes.length > 0
          ? prod.sizes
          : prod.size
          ? String(prod.size).split(',').map((s) => s.trim()).filter(Boolean)
          : [];
        const materials = Array.isArray(prod.materials) ? prod.materials.filter(Boolean) : [];
        const colors = Array.isArray(prod.colors) ? prod.colors.filter(Boolean) : [];
        updateBuyNowOptions({
          availableSizes: sizes,
          availableMaterials: materials,
          availableColors: colors,
          size: activeDirectItem.size || sizes[0] || '',
          material: activeDirectItem.material || materials[0] || '',
          color: activeDirectItem.color || colors[0] || '',
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBuyNowMode, directProdId]);

  const activeItems = useMemo(
    () => (isBuyNowMode ? [activeDirectItem] : cartItems),
    [isBuyNowMode, activeDirectItem, cartItems]
  );

  const currency = settings?.currencySymbol || '₹';
  const memberPct = isLoggedIn ? Number(settings?.memberDiscountPercent ?? 10) : 0;

  const subtotal = useMemo(
    () =>
      activeItems.reduce((sum, item) => {
        if (item.productType === 'customized') return sum;
        return sum + (Number(item.unitPrice) || 0) * item.quantity;
      }, 0),
    [activeItems]
  );

  const cartSubtotal = useMemo(
    () =>
      cartItems.reduce((sum, item) => {
        if (item.productType === 'customized') return sum;
        return sum + (Number(item.unitPrice) || 0) * item.quantity;
      }, 0),
    [cartItems]
  );

  // Re-evaluate applied promo whenever active order subtotal changes
  useEffect(() => {
    if (!appliedPromo?.code) return;
    if (subtotal <= 0) {
      setAppliedPromo(null);
      return;
    }

    let active = true;
    apiRequest('/promos/validate', {
      method: 'POST',
      body: { code: appliedPromo.code, subtotal },
    })
      .then((res) => {
        if (active) {
          setAppliedPromo(res);
          setPromoError('');
        }
      })
      .catch((err) => {
        if (active) {
          setAppliedPromo(null);
          setPromoError(err.message || 'Promo no longer applies to this order.');
        }
      });

    return () => {
      active = false;
    };
  }, [subtotal, appliedPromo?.code]);

  const totalItemQty = activeItems.reduce((sum, item) => sum + item.quantity, 0);
  const giftWrapUnitFee = Math.max(0, Number(settings?.giftWrapPrice ?? 50) || 0);
  const giftWrapTotal = useMemo(
    () =>
      activeItems.reduce(
        (sum, item) => sum + (item.giftWrap ? Math.round(giftWrapUnitFee * item.quantity) : 0),
        0
      ),
    [activeItems, giftWrapUnitFee]
  );
  const memberDiscountAmount = Math.round((subtotal * memberPct) / 100);
  const promoDiscountAmount = appliedPromo ? Number(appliedPromo.discountAmount) || 0 : 0;
  const finalTotal =
    Math.max(0, subtotal - memberDiscountAmount - promoDiscountAmount) + giftWrapTotal;
  const hasCustomItems = activeItems.some((i) => i.productType === 'customized');

  async function handleApplyPromo(e) {
    e.preventDefault();
    setPromoError('');
    if (!promoInput.trim()) return;
    setPromoLoading(true);
    try {
      const res = await apiRequest('/promos/validate', {
        method: 'POST',
        body: { code: promoInput.trim(), subtotal },
      });
      setAppliedPromo(res);
      setPromoInput(res.code);
    } catch (err) {
      setAppliedPromo(null);
      setPromoError(err.message || 'Invalid promo code.');
    } finally {
      setPromoLoading(false);
    }
  }

  function handleRemovePromo() {
    setAppliedPromo(null);
    setPromoInput('');
    setPromoError('');
  }

  function handleCombineWithCart() {
    if (!activeDirectItem) return;
    const alreadyInCart = cartItems.some((i) => i.cartKey === activeDirectItem.cartKey);
    if (!alreadyInCart) {
      for (let q = 0; q < activeDirectItem.quantity; q += 1) {
        addToCart(
          {
            _id: activeDirectItem._id,
            itemCode: activeDirectItem.itemCode,
            title: activeDirectItem.title,
            productType: activeDirectItem.productType,
            imageUrl: activeDirectItem.imageUrl,
            price: activeDirectItem.originalPrice || activeDirectItem.unitPrice,
            discountedPrice: activeDirectItem.unitPrice,
            isOnSale: Boolean(activeDirectItem.saleLabel),
            saleLabel: activeDirectItem.saleLabel,
          },
          activeDirectItem.size,
          activeDirectItem.material,
          activeDirectItem.color,
          Boolean(activeDirectItem.giftWrap)
        );
      }
    }
    clearBuyNowItem();
    navigate('/checkout?mode=cart', { replace: true });
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError('');

    if (activeItems.length === 0) {
      setError('No items selected for checkout.');
      return;
    }
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setError('Please enter your full name, phone number, and delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await apiRequest('/inquiries', {
        method: 'POST',
        customerAuth: true,
        body: {
          customerName: customerName.trim(),
          customerEmail: isLoggedIn ? customer?.email || '' : guestEmail.trim(),
          phone: phone.trim(),
          address: address.trim(),
          items: activeItems,
          promoCode: appliedPromo?.code || '',
        },
      });

      const targetNumber = result.whatsappNumber || settings?.whatsappNumber;
      const invoiceUrl = buildWhatsAppInvoiceUrl(targetNumber, {
        shopName: settings?.shopName,
        currency: result.currencySymbol || currency,
        inquiry: result.inquiry,
      });

      setGeneratedInvoice(result.inquiry);
      setWaUrl(invoiceUrl);
      setAppliedPromo(null);
      setPromoInput('');
      setPromoError('');

      if (isBuyNowMode) {
        clearBuyNowItem();
      } else {
        clearCart();
      }

      window.scrollTo(0, 0);
      window.open(invoiceUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err.message || 'Could not place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F1] overflow-x-clip">
      <Navbar settings={settings} />

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7">
        {/* Top Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-zinc-600">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1 font-semibold text-[#392063] hover:text-[#A8358F]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <span>/</span>
            <span className="font-bold text-[#392063]">
              {generatedInvoice
                ? 'Order Confirmed'
                : isBuyNowMode
                ? 'Express Buy Now Checkout'
                : 'Cart Checkout'}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="w-4 h-4" />
            <span>Verified WhatsApp Invoice</span>
          </span>
        </div>

        {generatedInvoice ? (
          /* Order Invoice Confirmation Screen */
          <div className="max-w-2xl mx-auto bg-white border border-zinc-200 rounded-2xl p-5 sm:p-7 space-y-5 shadow-xs">
            <div className="flex items-start justify-between gap-3 border-b border-zinc-200 pb-4">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Order Recorded &amp; Invoice Ready
                  </p>
                  <h1 className="text-lg sm:text-xl font-extrabold text-[#392063]">
                    Invoice #{generatedInvoice.invoiceNumber}
                  </h1>
                  <p className="text-xs text-zinc-500">
                    {new Date(generatedInvoice.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                Saved
              </span>
            </div>

            <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3.5 text-xs sm:text-sm text-zinc-700 space-y-1">
              <p>
                <strong>Customer:</strong> {generatedInvoice.customerName} ({generatedInvoice.phone})
              </p>
              {generatedInvoice.customerEmail ? (
                <p>
                  <strong>Email:</strong> {generatedInvoice.customerEmail}
                </p>
              ) : null}
              <p>
                <strong>Delivery Address:</strong> {generatedInvoice.address}
              </p>
            </div>

            <div className="border-t border-b border-zinc-200 py-3 space-y-2">
              {generatedInvoice.items.map((it, idx) => {
                const optsText = formatItemOptionsText(it, ' • ', { currency });
                return (
                  <div key={idx} className="flex justify-between gap-3 text-xs sm:text-sm">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#392063]">
                        {it.itemCode ? `[${it.itemCode}] ` : ''}
                        {it.title} &times; {it.quantity}
                      </p>
                      {optsText ? <p className="text-xs text-zinc-500">{optsText}</p> : null}
                    </div>
                    <span className="font-bold text-[#392063] shrink-0">
                      {it.productType === 'customized' ? 'Custom' : `${currency}${it.lineTotal}`}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-1.5 text-xs sm:text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span>
                  {currency}
                  {generatedInvoice.subtotal}
                </span>
              </div>
              {generatedInvoice.memberDiscountAmount > 0 ? (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Member Discount ({generatedInvoice.memberDiscountPercent}%)</span>
                  <span>
                    -{currency}
                    {generatedInvoice.memberDiscountAmount}
                  </span>
                </div>
              ) : null}
              {generatedInvoice.promoDiscountAmount > 0 ? (
                <div className="flex justify-between text-[#A8358F] font-semibold">
                  <span>Promo ({generatedInvoice.promoCode})</span>
                  <span>
                    -{currency}
                    {generatedInvoice.promoDiscountAmount}
                  </span>
                </div>
              ) : null}
              {Number(generatedInvoice.giftWrapTotal) > 0 ? (
                <div className="flex justify-between text-[#4F6043] font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <Gift className="w-3.5 h-3.5" /> Gift Wrap Charges
                  </span>
                  <span>
                    +{currency}
                    {generatedInvoice.giftWrapTotal}
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between text-base font-extrabold text-[#392063] pt-2 border-t border-zinc-200">
                <span>Grand Total</span>
                <span>
                  {currency}
                  {generatedInvoice.finalTotal}
                </span>
              </div>
              {generatedInvoice.hasCustomItems ? (
                <p className="text-xs text-[#A8358F] pt-1">
                  * Customized item prices will be finalized directly on WhatsApp.
                </p>
              ) : null}
            </div>

            <div className="space-y-2.5 pt-1">
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full min-h-[48px] rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-zinc-950 font-extrabold text-sm flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Invoice to Owner on WhatsApp</span>
              </a>

              {generatedInvoice.verificationCode ? (
                <a
                  href={`/invoice/${generatedInvoice.invoiceNumber}?code=${generatedInvoice.verificationCode}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full min-h-[42px] rounded-xl bg-[#392063] text-white font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  <span>Open Read-Only Verified Invoice</span>
                </a>
              ) : null}

              {isLoggedIn ? (
                <Link
                  to="/orders"
                  className="w-full min-h-[42px] rounded-xl border border-[#A8358F]/35 bg-[#A8358F]/10 text-[#392063] font-bold text-xs flex items-center justify-center"
                >
                  View My Past Orders
                </Link>
              ) : null}

              <Link
                to="/shop"
                className="w-full min-h-[42px] rounded-xl border border-zinc-300 bg-white text-[#392063] font-semibold text-xs flex items-center justify-center"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : activeItems.length === 0 ? (
          /* Empty Checkout State */
          <div className="max-w-lg mx-auto bg-white border border-zinc-200 rounded-2xl p-8 text-center space-y-3">
            <ShoppingBag className="w-12 h-12 text-zinc-300 mx-auto" />
            <h1 className="text-lg font-bold text-[#392063]">Your checkout is empty</h1>
            <p className="text-xs sm:text-sm text-zinc-500">
              Add items to your cart or click Buy Now on any gift to proceed here.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-2.5">
              <Link
                to="/shop"
                className="px-5 py-2.5 rounded-xl bg-[#392063] text-white text-xs sm:text-sm font-bold"
              >
                Browse Gifts
              </Link>
              <Link
                to="/"
                className="px-5 py-2.5 rounded-xl border border-zinc-300 bg-white text-[#392063] text-xs sm:text-sm font-semibold"
              >
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          /* Amazon / Flipkart Style 2-Column Checkout */
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Delivery Details + Order Items */}
            <div className="lg:col-span-7 space-y-4">
              {/* If in Buy Now mode and user also has items saved in Cart */}
              {isBuyNowMode && cartTotalCount > 0 ? (
                <div className="bg-[#FBEB59]/45 border border-[#FAE51E] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="text-xs text-[#392063]">
                    <p className="font-bold">
                      You also have {cartTotalCount} item{cartTotalCount === 1 ? '' : 's'} in your
                      cart ({currency}
                      {cartSubtotal})
                    </p>
                    <p className="text-[11px] text-zinc-700">
                      Buy Now keeps your cart separate, or you can checkout your cart items too.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigate('/checkout?mode=cart')}
                      className="px-3 py-1.5 rounded-lg bg-white border border-zinc-300 text-xs font-bold text-[#392063] hover:border-[#A8358F]"
                    >
                      Checkout Cart ({cartTotalCount})
                    </button>
                    <button
                      type="button"
                      onClick={handleCombineWithCart}
                      className="px-3 py-1.5 rounded-lg bg-[#392063] text-[#FAE51E] text-xs font-bold"
                    >
                      Combine All
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Step 1: Delivery Address & Contact */}
              <section className="bg-white border border-zinc-200 rounded-xl p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-2.5">
                  <h2 className="text-sm sm:text-base font-extrabold text-[#392063] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#392063] text-[#FAE51E] text-xs font-bold flex items-center justify-center">
                      1
                    </span>
                    <MapPin className="w-4 h-4 text-[#A8358F]" />
                    <span>Delivery Address &amp; Contact</span>
                  </h2>
                  {isLoggedIn ? (
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      Logged In ({customer?.email})
                    </span>
                  ) : null}
                </div>

                {error ? (
                  <p className="text-xs font-medium text-[#F16526] bg-[#F16526]/10 border border-[#F16526]/30 rounded-lg p-2.5">
                    {error}
                  </p>
                ) : null}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full px-3 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-[#A8358F]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="w-full px-3 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-[#A8358F]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Full Delivery Address *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House no., Building, Street, Landmark, City, Pincode"
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-[#A8358F]"
                  />
                </div>

                {!isLoggedIn ? (
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      Email for Order Receipt &amp; Status Updates (optional)
                    </label>
                    <input
                      type="email"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-[#A8358F]"
                    />
                  </div>
                ) : null}
              </section>

              {/* Step 2: Order Items Review */}
              <section className="bg-white border border-zinc-200 rounded-xl p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-2.5">
                  <h2 className="text-sm sm:text-base font-extrabold text-[#392063] flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#392063] text-[#FAE51E] text-xs font-bold flex items-center justify-center">
                      2
                    </span>
                    {isBuyNowMode ? (
                      <Zap className="w-4 h-4 text-[#F16526]" />
                    ) : (
                      <ShoppingBag className="w-4 h-4 text-[#A8358F]" />
                    )}
                    <span>
                      {isBuyNowMode
                        ? 'Direct Buy Now Item'
                        : `Cart Items (${totalItemQty})`}
                    </span>
                  </h2>

                  <div className="flex items-center gap-3 text-xs">
                    {isBuyNowMode ? (
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[11px]">
                        Not added to cart
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsCartOpen(true)}
                        className="font-semibold text-[#A8358F] hover:underline"
                      >
                        Edit in Bag
                      </button>
                    )}
                    <Link to="/shop" className="font-semibold text-[#392063] hover:text-[#A8358F]">
                      + Add More
                    </Link>
                  </div>
                </div>

                <div className="space-y-3">
                  {activeItems.map((item) => {
                    const key = item.cartKey || item._id;
                    const isCustom = item.productType === 'customized';
                    const sizeOptions =
                      isBuyNowMode && liveBuyNowProduct?._id === (item.productId || item._id)
                        ? Array.isArray(liveBuyNowProduct.sizes) &&
                          liveBuyNowProduct.sizes.length > 0
                          ? liveBuyNowProduct.sizes
                          : liveBuyNowProduct.size
                          ? String(liveBuyNowProduct.size)
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean)
                          : []
                        : Array.isArray(item.availableSizes)
                        ? item.availableSizes
                        : [];
                    const materialOptions =
                      isBuyNowMode && liveBuyNowProduct?._id === (item.productId || item._id)
                        ? (liveBuyNowProduct.materials || []).filter(Boolean)
                        : Array.isArray(item.availableMaterials)
                        ? item.availableMaterials
                        : [];
                    const colorOptions =
                      isBuyNowMode && liveBuyNowProduct?._id === (item.productId || item._id)
                        ? (liveBuyNowProduct.colors || []).filter(Boolean)
                        : Array.isArray(item.availableColors)
                        ? item.availableColors
                        : [];
                    const hasBuyNowOptions =
                      isBuyNowMode &&
                      (materialOptions.length > 0 ||
                        colorOptions.length > 0 ||
                        sizeOptions.length > 0);
                    const optsText = formatItemOptionsText(item, ' • ', {
                      includeGiftWrap: false,
                    });

                    return (
                      <div
                        key={key}
                        className="p-3 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-3"
                      >
                        <div className="flex gap-3">
                          <Link to={`/product/${item.productId || item._id}`} className="shrink-0">
                            <img
                              src={optimizeImageUrl(item.imageUrl, 200)}
                              alt={item.title}
                              className="w-20 h-20 rounded-lg object-cover bg-white border border-zinc-200"
                            />
                          </Link>

                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/product/${item.productId || item._id}`}
                                className="text-sm font-bold text-[#26331F] hover:text-[#4F6043] line-clamp-2"
                              >
                                {item.title}
                              </Link>

                              {!isBuyNowMode ? (
                                <button
                                  type="button"
                                  onClick={() => removeFromCart(key)}
                                  aria-label="Remove item"
                                  className="p-1 text-zinc-400 hover:text-[#F16526] shrink-0"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              ) : null}
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                              {item.itemCode ? (
                                <span className="font-mono text-[11px] bg-white px-1.5 py-0.5 rounded border border-zinc-200">
                                  {item.itemCode}
                                </span>
                              ) : null}
                              {optsText ? <span>{optsText}</span> : null}
                            </div>

                            <div className="pt-1 flex items-center justify-between gap-2">
                              <div className="inline-flex items-center border border-zinc-300 rounded-lg bg-white">
                                <button
                                  type="button"
                                  onClick={() =>
                                    isBuyNowMode
                                      ? updateBuyNowQuantity(-1)
                                      : updateQuantity(key, -1)
                                  }
                                  aria-label="Decrease quantity"
                                  className="w-8 h-8 flex items-center justify-center text-zinc-700 hover:bg-zinc-100 rounded-l-lg"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="px-3 text-xs font-bold text-[#26331F]">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    isBuyNowMode
                                      ? updateBuyNowQuantity(1)
                                      : updateQuantity(key, 1)
                                  }
                                  aria-label="Increase quantity"
                                  className="w-8 h-8 flex items-center justify-center text-zinc-700 hover:bg-zinc-100 rounded-r-lg"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="text-right">
                                {isCustom ? (
                                  <span className="text-xs font-bold text-[#4F6043]">
                                    WhatsApp Quote
                                  </span>
                                ) : (
                                  <span className="text-sm font-extrabold text-[#26331F]">
                                    {currency}
                                    {(Number(item.unitPrice) || 0) * item.quantity}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Per-Product Gift Wrap Toggle */}
                        <button
                          type="button"
                          onClick={() =>
                            isBuyNowMode
                              ? updateBuyNowOptions({ giftWrap: !item.giftWrap })
                              : toggleCartItemGiftWrap(key)
                          }
                          aria-pressed={Boolean(item.giftWrap)}
                          className={`w-full px-3 py-2 rounded-lg border text-xs font-bold flex items-center justify-between gap-2 transition-colors ${
                            item.giftWrap
                              ? 'bg-[#EAF0E5] border-[#4F6043] text-[#26331F]'
                              : 'bg-white border-zinc-200 text-zinc-700 hover:border-[#4F6043]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            <Gift
                              className={`w-4 h-4 ${
                                item.giftWrap ? 'text-[#4F6043]' : 'text-zinc-400'
                              }`}
                            />
                            <span>
                              {item.giftWrap ? 'Gift Wrap Added' : 'Add Gift Wrap for This Item'}
                            </span>
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                              item.giftWrap
                                ? 'bg-[#4F6043] text-white'
                                : 'bg-[#EFF3EB] text-[#4F6043]'
                            }`}
                          >
                            {giftWrapUnitFee > 0
                              ? `+${currency}${Math.round(giftWrapUnitFee * item.quantity)}`
                              : 'Free'}
                          </span>
                        </button>

                        {/* Direct Buy Now Customization Options (only shown when configured by owner) */}
                        {hasBuyNowOptions ? (
                          <div className="pt-2.5 border-t border-zinc-200 bg-white rounded-lg p-3 space-y-2.5">
                            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#4F6043]">
                              Customize Your Selection
                            </p>

                            {materialOptions.length > 0 ? (
                              <div className="space-y-1">
                                <p className="text-xs font-bold text-[#26331F]">
                                  Material:{' '}
                                  <span className="text-[#4F6043]">{item.material || 'Select'}</span>
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {materialOptions.map((mat) => {
                                    const active = item.material === mat;
                                    return (
                                      <button
                                        key={mat}
                                        type="button"
                                        onClick={() => updateBuyNowOptions({ material: mat })}
                                        className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                                          active
                                            ? 'bg-[#4F6043] text-white border-[#4F6043]'
                                            : 'bg-[#EFF3EB] text-[#26331F] border-[#B5C2AA] hover:border-[#4F6043]'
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
                              <div className="space-y-1">
                                <p className="text-xs font-bold text-[#26331F]">
                                  Color:{' '}
                                  <span className="text-[#4F6043]">{item.color || 'Select'}</span>
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {colorOptions.map((col) => {
                                    const active = item.color === col;
                                    return (
                                      <button
                                        key={col}
                                        type="button"
                                        onClick={() => updateBuyNowOptions({ color: col })}
                                        className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                                          active
                                            ? 'bg-[#4F6043] text-white border-[#4F6043]'
                                            : 'bg-[#EFF3EB] text-[#26331F] border-[#B5C2AA] hover:border-[#4F6043]'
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
                              <div className="space-y-1">
                                <p className="text-xs font-bold text-[#26331F]">
                                  Size:{' '}
                                  <span className="text-[#4F6043]">{item.size || 'Select'}</span>
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {sizeOptions.map((sz) => {
                                    const active = item.size === sz;
                                    return (
                                      <button
                                        key={sz}
                                        type="button"
                                        onClick={() => updateBuyNowOptions({ size: sz })}
                                        className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                                          active
                                            ? 'bg-[#4F6043] text-white border-[#4F6043]'
                                            : 'bg-[#EFF3EB] text-[#26331F] border-[#B5C2AA] hover:border-[#4F6043]'
                                        }`}
                                      >
                                        {sz}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Right Column: Promo Code & Price Details */}
            <aside className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
              {/* Promo Code Box */}
              <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#392063] flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#A8358F]" />
                  <span>Promo Code</span>
                </p>

                {appliedPromo ? (
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#FBEB59]/40 border border-[#FAE51E] text-xs">
                    <div>
                      <span className="font-mono font-bold text-[#392063]">
                        {appliedPromo.code}
                      </span>{' '}
                      <span className="text-emerald-800 font-semibold">
                        (-{currency}
                        {appliedPromo.discountAmount} applied)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="text-xs font-bold text-[#F16526] hover:underline shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleApplyPromo(e);
                        }
                      }}
                      placeholder="Enter promo code (e.g. FLAT100)"
                      className="flex-1 px-3 py-2 text-xs font-mono uppercase border border-zinc-300 rounded-lg focus:outline-none focus:border-[#A8358F]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      disabled={promoLoading || !promoInput.trim()}
                      className="px-4 py-2 rounded-lg bg-[#A8358F] text-white text-xs font-bold disabled:opacity-50"
                    >
                      {promoLoading ? '...' : 'Apply'}
                    </button>
                  </div>
                )}

                {promoError ? (
                  <p className="text-xs font-medium text-[#F16526]">{promoError}</p>
                ) : null}
              </div>

              {/* Price Details Card */}
              <div className="bg-white border border-zinc-200 rounded-xl p-4 sm:p-5 space-y-3">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 border-b border-zinc-100 pb-2">
                  Price Details
                </h2>

                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between text-zinc-700">
                    <span>
                      Price ({totalItemQty} item{totalItemQty === 1 ? '' : 's'})
                    </span>
                    <span className="font-semibold text-[#392063]">
                      {currency}
                      {subtotal}
                    </span>
                  </div>

                  {isLoggedIn && memberPct > 0 && memberDiscountAmount > 0 ? (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> Member Discount ({memberPct}%)
                      </span>
                      <span>
                        -{currency}
                        {memberDiscountAmount}
                      </span>
                    </div>
                  ) : !isLoggedIn && Number(settings?.memberDiscountPercent ?? 10) > 0 ? (
                    <button
                      type="button"
                      onClick={() => setIsLoginModalOpen(true)}
                      className="w-full text-left p-2.5 rounded-lg bg-[#FBEB59]/45 border border-[#FAE51E] text-xs font-medium text-[#392063] flex items-center justify-between gap-2"
                    >
                      <span>
                        Sign in with Email OTP for extra{' '}
                        <strong>{settings?.memberDiscountPercent ?? 10}% OFF</strong>
                      </span>
                      <span className="font-bold text-[#A8358F] underline shrink-0">Login</span>
                    </button>
                  ) : null}

                  {promoDiscountAmount > 0 ? (
                    <div className="flex justify-between text-[#A8358F] font-semibold">
                      <span>Promo Discount ({appliedPromo.code})</span>
                      <span>
                        -{currency}
                        {promoDiscountAmount}
                      </span>
                    </div>
                  ) : null}

                  {giftWrapTotal > 0 ? (
                    <div className="flex justify-between text-[#4F6043] font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <Gift className="w-3.5 h-3.5" /> Gift Wrap Charges
                      </span>
                      <span>
                        +{currency}
                        {giftWrapTotal}
                      </span>
                    </div>
                  ) : null}

                  <div className="flex justify-between text-base font-extrabold text-[#392063] pt-2.5 border-t border-zinc-200">
                    <span>Total Payable</span>
                    <span>
                      {currency}
                      {finalTotal}
                    </span>
                  </div>

                  {hasCustomItems ? (
                    <p className="text-[11px] text-[#A8358F]">
                      * Customized item prices are confirmed directly on WhatsApp.
                    </p>
                  ) : null}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {submitting
                      ? 'Generating Verified Invoice...'
                      : 'Confirm Order & Send on WhatsApp'}
                  </span>
                </button>
              </div>
            </aside>
          </form>
        )}
      </main>

      <Footer settings={settings} />
      <CartDrawer settings={settings} />
      <CustomerLoginModal memberDiscountPercent={settings?.memberDiscountPercent ?? 10} />
    </div>
  );
}
