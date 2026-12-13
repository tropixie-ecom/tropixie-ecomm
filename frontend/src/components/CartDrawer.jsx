import {
  FileText,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { useCustomer } from '../context/CustomerContext';
import { apiRequest, buildWhatsAppInvoiceUrl, optimizeImageUrl } from '../services/api';

export default function CartDrawer({ settings }) {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { customer, isLoggedIn, setIsLoginModalOpen } = useCustomer();

  const [customerName, setCustomerName] = useState('');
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
    if (customer) {
      if (!customerName && customer.name) setCustomerName(customer.name);
      if (!phone && customer.phone) setPhone(customer.phone);
      if (!address && customer.address) setAddress(customer.address);
    }
  }, [customer, customerName, phone, address]);

  const currency = settings?.currencySymbol || '₹';
  const memberPct = isLoggedIn ? Number(settings?.memberDiscountPercent ?? 10) : 0;

  const subtotal = items.reduce((sum, item) => {
    if (item.productType === 'customized') return sum;
    return sum + (Number(item.unitPrice) || 0) * item.quantity;
  }, 0);

  // Re-evaluate applied promo when cart subtotal changes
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

  if (!isCartOpen) return null;

  const memberDiscountAmount = Math.round((subtotal * memberPct) / 100);
  const promoDiscountAmount = appliedPromo ? Number(appliedPromo.discountAmount) || 0 : 0;
  const finalTotal = Math.max(0, subtotal - memberDiscountAmount - promoDiscountAmount);
  const hasCustomItems = items.some((i) => i.productType === 'customized');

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

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (items.length === 0) {
      setError('Please add at least one product first.');
      return;
    }
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setError('Please enter your name, phone number, and address.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await apiRequest('/inquiries', {
        method: 'POST',
        customerAuth: true,
        body: {
          customerName: customerName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          items,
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
      clearCart();

      window.open(invoiceUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err.message || 'Could not generate invoice. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    setGeneratedInvoice(null);
    setWaUrl('');
    setError('');
    setIsCartOpen(false);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex justify-end"
      onClick={handleClose}
    >
      <aside
        className="w-full max-w-md bg-white h-full flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 h-14 border-b border-zinc-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#811F69]" />
            <h2 className="font-bold text-base text-[#141628]">
              {generatedInvoice ? 'Order Invoice' : 'Your Cart & Checkout'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="w-9 h-9 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {generatedInvoice ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-zinc-300 bg-zinc-50 p-4 space-y-3">
                <div className="flex items-start justify-between border-b border-zinc-200 pb-2.5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-[#811F69]" /> Invoice Generated
                    </p>
                    <h3 className="text-base font-bold text-[#141628]">
                      {generatedInvoice.invoiceNumber}
                    </h3>
                    <p className="text-xs text-zinc-500">
                      {new Date(generatedInvoice.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                    Saved
                  </span>
                </div>

                <div className="text-xs text-zinc-700 space-y-0.5">
                  <p>
                    <strong>To:</strong> {generatedInvoice.customerName} ({generatedInvoice.phone})
                  </p>
                  {generatedInvoice.customerEmail ? (
                    <p>
                      <strong>Email:</strong> {generatedInvoice.customerEmail}
                    </p>
                  ) : null}
                  <p>
                    <strong>Address:</strong> {generatedInvoice.address}
                  </p>
                </div>

                <div className="border-t border-b border-zinc-200 py-2 space-y-1.5">
                  {generatedInvoice.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-zinc-900">
                          {it.itemCode ? `[${it.itemCode}] ` : ''}
                          {it.title} &times; {it.quantity}
                        </p>
                        {it.size ? (
                          <p className="text-[11px] text-zinc-500">Size: {it.size}</p>
                        ) : null}
                      </div>
                      <span className="font-semibold text-zinc-900 shrink-0">
                        {it.productType === 'customized'
                          ? 'Custom'
                          : `${currency}${it.lineTotal}`}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1 text-xs">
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
                    <div className="flex justify-between text-[#811F69] font-semibold">
                      <span>Promo ({generatedInvoice.promoCode})</span>
                      <span>
                        -{currency}
                        {generatedInvoice.promoDiscountAmount}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-sm font-bold text-[#141628] pt-1 border-t border-zinc-200">
                    <span>Grand Total</span>
                    <span>
                      {currency}
                      {generatedInvoice.finalTotal}
                    </span>
                  </div>
                  {generatedInvoice.hasCustomItems ? (
                    <p className="text-[11px] text-[#811F69] pt-1">
                      * Customized item prices will be finalized directly on WhatsApp.
                    </p>
                  ) : null}
                </div>
              </div>

              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full min-h-[46px] rounded-xl bg-[#25D366] text-zinc-950 font-bold text-sm flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Invoice to Owner on WhatsApp</span>
              </a>

              {generatedInvoice.verificationCode ? (
                <a
                  href={`/invoice/${generatedInvoice.invoiceNumber}?code=${generatedInvoice.verificationCode}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full min-h-[40px] rounded-xl border border-[#141628] bg-[#141628] text-white font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Open Read-Only Verified Invoice</span>
                </a>
              ) : null}

              <button
                type="button"
                onClick={handleClose}
                className="w-full min-h-[40px] rounded-xl border border-zinc-300 bg-white text-zinc-800 font-medium text-xs"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <ShoppingBag className="w-10 h-10 text-zinc-300 mx-auto" />
              <p className="text-sm font-semibold text-zinc-800">Your cart is empty</p>
              <p className="text-xs text-zinc-500">
                Add gifts to generate your invoice &amp; send on WhatsApp.
              </p>
            </div>
          ) : (
            <>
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
                        {item.size ? (
                          <p className="text-xs text-zinc-500">Size: {item.size}</p>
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
                            className="p-1.5 text-zinc-500 hover:text-[#F26727]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Promo Code Box */}
              <div className="rounded-xl border border-zinc-200 bg-white p-3 space-y-2">
                <p className="text-xs font-bold text-[#141628] flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#811F69]" />
                  <span>Have a Promo Code?</span>
                </p>

                {appliedPromo ? (
                  <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#FDEA93]/40 border border-[#FBBB33] text-xs">
                    <div>
                      <span className="font-mono font-bold text-[#141628]">
                        {appliedPromo.code}
                      </span>{' '}
                      <span className="text-emerald-800 font-semibold">
                        (-{currency}
                        {appliedPromo.discountAmount} applied)
                      </span>
                      {appliedPromo.minOrderAmount > 0 ? (
                        <p className="text-[10px] text-zinc-600">
                          Min order {currency}
                          {appliedPromo.minOrderAmount}
                        </p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="text-xs font-semibold text-[#F26727] hover:underline shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      placeholder="Enter code (e.g. FLAT100)"
                      className="flex-1 px-3 py-2 text-xs font-mono uppercase border border-zinc-300 rounded-lg focus:outline-none focus:border-[#811F69]"
                    />
                    <button
                      type="submit"
                      disabled={promoLoading || !promoInput.trim()}
                      className="px-3.5 py-2 rounded-lg bg-[#811F69] text-white text-xs font-semibold disabled:opacity-50"
                    >
                      {promoLoading ? '...' : 'Apply'}
                    </button>
                  </form>
                )}

                {promoError ? (
                  <p className="text-[11px] font-medium text-[#F26727]">{promoError}</p>
                ) : null}
              </div>

              {/* Price Summary & Optional Member Discount Prompt */}
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2">
                <div className="flex justify-between text-xs text-zinc-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-zinc-900">
                    {currency}
                    {subtotal}
                  </span>
                </div>

                {isLoggedIn ? (
                  <div className="flex justify-between text-xs text-emerald-700 font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Extra Member Discount ({memberPct}%)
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
                    className="w-full text-left p-2 rounded-lg bg-[#FDEA93]/45 border border-[#FBBB33] text-[11px] font-medium text-[#141628] flex items-center justify-between gap-2"
                  >
                    <span>
                      Login with Email OTP to get extra{' '}
                      <strong>{settings?.memberDiscountPercent ?? 10}% off</strong>!
                    </span>
                    <span className="font-bold text-[#811F69] underline shrink-0">Login</span>
                  </button>
                ) : null}

                {promoDiscountAmount > 0 ? (
                  <div className="flex justify-between text-xs text-[#811F69] font-semibold">
                    <span>Promo Discount ({appliedPromo.code})</span>
                    <span>
                      -{currency}
                      {promoDiscountAmount}
                    </span>
                  </div>
                ) : null}

                <div className="flex justify-between text-sm font-bold text-[#141628] pt-1.5 border-t border-zinc-200">
                  <span>Invoice Total</span>
                  <span>
                    {currency}
                    {finalTotal}
                  </span>
                </div>
                {hasCustomItems ? (
                  <p className="text-[11px] text-[#811F69]">
                    * Customized item quotes will be confirmed on WhatsApp.
                  </p>
                ) : null}
              </div>

              <form onSubmit={handleSubmit} className="pt-2 border-t border-zinc-200 space-y-3">
                <h3 className="text-sm font-bold text-[#141628]">
                  Customer Details for Invoice
                </h3>

                {error ? (
                  <p className="text-xs font-medium text-[#F26727] bg-[#F26727]/10 border border-[#F26727]/30 rounded-lg p-2.5">
                    {error}
                  </p>
                ) : null}

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-[#811F69]"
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
                    className="w-full px-3 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-[#811F69]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Delivery Address *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House no., Street, City, Pincode"
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-[#811F69]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] rounded-xl bg-emerald-600 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {submitting ? 'Creating Invoice...' : 'Checkout & Send Invoice on WhatsApp'}
                  </span>
                </button>
              </form>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
