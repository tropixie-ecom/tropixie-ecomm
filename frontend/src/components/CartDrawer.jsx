import {
  ArrowRight,
  Gift,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useCustomer } from '../context/CustomerContext';
import { formatItemOptionsText, optimizeImageUrl } from '../services/api';

export default function CartDrawer({ settings }) {
  const navigate = useNavigate();
  const {
    items,
    totalCount,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    toggleCartItemGiftWrap,
    removeFromCart,
    clearCart,
  } = useCart();
  const { isLoggedIn, setIsLoginModalOpen } = useCustomer();

  const [mounted, setMounted] = useState(isCartOpen);
  const [visible, setVisible] = useState(false);

  // Smooth open & close slide/fade animation (pure GPU transform + opacity)
  useEffect(() => {
    let rafId = null;
    let rafId2 = null;
    let closeTimer = null;

    if (isCartOpen) {
      setMounted(true);
      rafId = requestAnimationFrame(() => {
        rafId2 = requestAnimationFrame(() => {
          setVisible(true);
        });
      });
    } else {
      setVisible(false);
      closeTimer = setTimeout(() => {
        setMounted(false);
      }, 300);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (rafId2) cancelAnimationFrame(rafId2);
      if (closeTimer) clearTimeout(closeTimer);
    };
  }, [isCartOpen]);

  // Close with Escape key & lock background scroll while cart is open
  useEffect(() => {
    if (!isCartOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKey(e) {
      if (e.key === 'Escape') setIsCartOpen(false);
    }
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [isCartOpen, setIsCartOpen]);

  if (!mounted) return null;

  const currency = settings?.currencySymbol || '₹';
  const memberPct = isLoggedIn ? Number(settings?.memberDiscountPercent ?? 10) : 0;
  const giftWrapUnitFee = Math.max(0, Number(settings?.giftWrapPrice ?? 50) || 0);

  const subtotal = items.reduce((sum, item) => {
    if (item.productType === 'customized') return sum;
    return sum + (Number(item.unitPrice) || 0) * item.quantity;
  }, 0);

  const giftWrapTotal = items.reduce(
    (sum, item) => sum + (item.giftWrap ? Math.round(giftWrapUnitFee * item.quantity) : 0),
    0
  );

  const memberDiscountAmount = Math.round((subtotal * memberPct) / 100);
  const estimatedTotal = Math.max(0, subtotal - memberDiscountAmount) + giftWrapTotal;
  const hasCustomItems = items.some((i) => i.productType === 'customized');

  function handleProceedToCheckout() {
    setIsCartOpen(false);
    navigate('/checkout?mode=cart');
  }

  return (
    <div
      aria-hidden={!isCartOpen}
      className={`fixed inset-x-0 top-0 bottom-[calc(52px+env(safe-area-inset-bottom))] md:inset-0 z-[44] md:z-50 flex justify-end overflow-hidden transition-opacity duration-300 ease-out motion-reduce:transition-none ${
        visible
          ? 'bg-black/55 backdrop-blur-[2px] opacity-100 pointer-events-auto'
          : 'bg-black/0 opacity-0 pointer-events-none'
      }`}
      onClick={() => setIsCartOpen(false)}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`w-full max-w-md bg-white h-full flex flex-col sm:rounded-l-3xl shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-transform ${
          visible ? 'translate-x-0' : 'translate-x-full'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 h-15 border-b border-[#f0e6f3] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#A8358F]" />
            <h2 className="font-bold text-base text-[#392063]">
              Your Shopping Cart ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close bag"
            className="w-9 h-9 rounded-full border border-[#f0e6f3] bg-[#FFFBF5] hover:border-[#A8358F] flex items-center justify-center text-[#392063] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-14 space-y-2.5">
              <ShoppingBag className="w-10 h-10 text-zinc-300 mx-auto" />
              <p className="text-sm font-semibold text-zinc-800">Your cart is empty</p>
              <p className="text-xs text-zinc-500">
                Add gifts to your cart or tap Buy Now on any product for direct checkout.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/shop');
                }}
                className="mt-2 px-4 py-2 rounded-lg bg-[#392063] text-white text-xs font-bold"
              >
                Browse Gifts
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {items.map((item) => {
                const key = item.cartKey || item._id;
                const isCustom = item.productType === 'customized';
                return (
                  <div
                    key={key}
                    className="flex gap-3 p-2.5 rounded-xl border border-zinc-200 bg-zinc-50"
                  >
                    <img
                      src={optimizeImageUrl(item.imageUrl, 160)}
                      alt={item.title}
                      className="w-16 h-16 rounded-lg object-cover bg-zinc-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-zinc-900 truncate">
                        {item.title}
                      </p>
                      {formatItemOptionsText(item, ' • ', { includeGiftWrap: false }) ? (
                        <p className="text-xs text-zinc-500">
                          {formatItemOptionsText(item, ' • ', { includeGiftWrap: false })}
                        </p>
                      ) : null}
                      <p className="text-xs font-bold text-zinc-900 mt-0.5">
                        {isCustom
                          ? 'Custom Quote'
                          : `${currency}${(Number(item.unitPrice) || 0) * item.quantity}`}
                      </p>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center border border-zinc-300 rounded-lg bg-white">
                          <button
                            type="button"
                            onClick={() => updateQuantity(key, -1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center text-zinc-700"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2 text-xs font-bold text-zinc-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(key, 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 flex items-center justify-center text-zinc-700"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(key)}
                          aria-label="Remove item"
                          className="p-1.5 text-zinc-500 hover:text-[#F16526]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleCartItemGiftWrap(key)}
                        aria-pressed={Boolean(item.giftWrap)}
                        className={`mt-2 w-full px-2.5 py-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-between gap-2 transition-colors ${
                          item.giftWrap
                            ? 'bg-[#EAF0E5] border-[#4F6043] text-[#26331F]'
                            : 'bg-white border-zinc-200 text-zinc-600 hover:border-[#4F6043]/60'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Gift
                            className={`w-3.5 h-3.5 ${
                              item.giftWrap ? 'text-[#4F6043]' : 'text-zinc-400'
                            }`}
                          />
                          <span>{item.giftWrap ? 'Gift Wrap Added' : 'Add Gift Wrap'}</span>
                        </span>
                        <span className={item.giftWrap ? 'text-[#4F6043]' : 'text-zinc-500'}>
                          {giftWrapUnitFee > 0
                            ? `+${currency}${Math.round(giftWrapUnitFee * item.quantity)}`
                            : 'Free'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {items.length > 0 ? (
          <div className="border-t border-zinc-200 p-4 bg-white space-y-3 shrink-0">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Cart Subtotal</span>
                <span className="font-semibold text-[#392063]">
                  {currency}
                  {subtotal}
                </span>
              </div>

              {isLoggedIn && memberDiscountAmount > 0 ? (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> Member Discount ({memberPct}%)
                  </span>
                  <span>
                    -{currency}
                    {memberDiscountAmount}
                  </span>
                </div>
              ) : Number(settings?.memberDiscountPercent ?? 10) > 0 ? (
                <button
                  type="button"
                  onClick={() => setIsLoginModalOpen(true)}
                  className="w-full text-left p-2 rounded-lg bg-[#FBEB59]/45 border border-[#FAE51E] text-[11px] font-medium text-[#392063] flex items-center justify-between gap-2"
                >
                  <span>
                    Login with Email OTP for extra{' '}
                    <strong>{settings?.memberDiscountPercent ?? 10}% off</strong>
                  </span>
                  <span className="font-bold text-[#A8358F] underline shrink-0">Login</span>
                </button>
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

              <div className="flex justify-between text-sm font-extrabold text-[#392063] pt-1.5 border-t border-zinc-100">
                <span>Estimated Total</span>
                <span>
                  {currency}
                  {estimatedTotal}
                </span>
              </div>
              {hasCustomItems ? (
                <p className="text-[11px] text-[#A8358F]">
                  * Customized item prices will be confirmed on WhatsApp.
                </p>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="w-full min-h-[46px] rounded-xl bg-[#FAE51E] hover:bg-[#F79535] text-[#392063] font-extrabold text-sm flex items-center justify-center gap-2"
            >
              <span>Proceed to Buy ({totalCount} item{totalCount === 1 ? '' : 's'})</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-between text-xs pt-0.5">
              <button
                type="button"
                onClick={clearCart}
                className="text-zinc-500 hover:text-[#F16526] font-medium"
              >
                Clear Cart
              </button>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="text-[#A8358F] font-semibold hover:underline"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
