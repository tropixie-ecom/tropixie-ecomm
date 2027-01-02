import { ArrowLeft, Lock, MessageCircle, Printer, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  apiRequest,
  buildWhatsAppInvoiceUrl,
  formatItemOptionsText,
} from '../services/api';

export default function InvoicePage() {
  const { invoiceNumber } = useParams();
  const [searchParams] = useSearchParams();
  const code = searchParams.get('code') || '';

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest(
          `/inquiries/invoice/${encodeURIComponent(invoiceNumber)}?code=${encodeURIComponent(code)}`
        );
        if (!active) return;
        setData(res);
        document.title = `Invoice ${res.invoice.invoiceNumber} — ${res.store.shopName}`;
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Invalid or unverified invoice link.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [invoiceNumber, code]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center p-6 text-sm text-zinc-600">
        Verifying official invoice...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white border border-rose-200 rounded-2xl p-6 text-center space-y-3">
          <p className="text-sm font-bold text-rose-700">{error || 'Invoice not found.'}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go to Store</span>
          </Link>
        </div>
      </div>
    );
  }

  const { invoice, store } = data;
  const currency = store.currencySymbol || '₹';
  const waUrl = buildWhatsAppInvoiceUrl(store.whatsappNumber, {
    shopName: store.shopName,
    currency,
    inquiry: invoice,
  });

  return (
    <div className="min-h-screen bg-[#faf9f7] py-6 px-3 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Top Action Bar (hidden when printing) */}
        <div className="flex items-center justify-between gap-2 print:hidden">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 hover:text-zinc-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to {store.shopName}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-2 rounded-lg border border-zinc-300 bg-white text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 rounded-lg bg-[#25D366] text-zinc-950 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Tamper-proof Read-Only Invoice Card */}
        <article className="bg-white border border-zinc-300 rounded-2xl p-5 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-zinc-200 pb-5">
            <div className="space-y-1">
              <img
                src="/logo.png"
                alt={store.shopName}
                className="h-10 w-auto object-contain mb-2"
              />
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Read-Only Invoice
              </span>
              <h1 className="text-xl font-bold text-zinc-900 pt-1">{store.shopName}</h1>
              {store.shopAddress ? (
                <p className="text-xs text-zinc-600 max-w-sm leading-relaxed">
                  Our office- {store.shopAddress}
                </p>
              ) : null}
              <p className="text-xs text-zinc-700">
                Mob: {String(store.whatsappNumber || '').replace(/^91/, '')}
                {store.contactEmail ? ` • Email: ${store.contactEmail}` : ''}
              </p>
            </div>

            <div className="sm:text-right space-y-1">
              <p className="text-xs font-semibold text-zinc-500 uppercase">Invoice No.</p>
              <p className="text-base font-bold text-zinc-900">{invoice.invoiceNumber}</p>
              <p className="text-xs text-zinc-600">
                Date: {new Date(invoice.createdAt).toLocaleString()}
              </p>
              <p className="text-[11px] font-mono text-zinc-600 inline-flex items-center gap-1">
                <Lock className="w-3 h-3" /> Ref: {invoice.verificationCode}
              </p>
              <div>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-zinc-100 text-zinc-800 border border-zinc-300">
                  Status: {invoice.status}
                </span>
              </div>
            </div>
          </div>

          {/* Customer Details */}
          <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3.5 text-xs space-y-1">
            <p className="font-bold text-zinc-900 uppercase tracking-wide text-[11px]">
              Billed / Deliver To
            </p>
            <p className="font-semibold text-zinc-900 text-sm">{invoice.customerName}</p>
            <p className="text-zinc-700">Phone: {invoice.phone}</p>
            {invoice.customerEmail ? (
              <p className="text-zinc-700">Email: {invoice.customerEmail}</p>
            ) : null}
            <p className="text-zinc-700">Address: {invoice.address}</p>
          </div>

          {/* Itemized Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-zinc-300 text-[11px] uppercase text-zinc-500">
                  <th className="py-2 pr-2">Item ID</th>
                  <th className="py-2 pr-2">Product</th>
                  <th className="py-2 px-2 text-center">Qty</th>
                  <th className="py-2 px-2 text-right">Price</th>
                  <th className="py-2 pl-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {invoice.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 pr-2 font-mono text-xs font-semibold text-zinc-700 whitespace-nowrap">
                      {item.itemCode || '—'}
                    </td>
                    <td className="py-2.5 pr-2">
                      <p className="font-semibold text-zinc-900">{item.title}</p>
                      {formatItemOptionsText(item, ' • ', { currency }) ? (
                        <p className="text-[11px] text-zinc-500">
                          {formatItemOptionsText(item, ' • ', { currency })}
                        </p>
                      ) : null}
                    </td>
                    <td className="py-2.5 px-2 text-center font-medium">{item.quantity}</td>
                    <td className="py-2.5 px-2 text-right whitespace-nowrap">
                      {item.productType === 'customized'
                        ? 'Custom'
                        : `${currency}${item.unitPrice}`}
                    </td>
                    <td className="py-2.5 pl-2 text-right font-bold text-zinc-900 whitespace-nowrap">
                      {item.productType === 'customized'
                        ? 'Quote'
                        : `${currency}${item.lineTotal}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="border-t border-zinc-300 pt-4 space-y-1.5 text-sm max-w-xs ml-auto">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span>
                {currency}
                {invoice.subtotal}
              </span>
            </div>
            {invoice.memberDiscountAmount > 0 ? (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Member Discount ({invoice.memberDiscountPercent}%)</span>
                <span>
                  -{currency}
                  {invoice.memberDiscountAmount}
                </span>
              </div>
            ) : null}
            {invoice.promoDiscountAmount > 0 ? (
              <div className="flex justify-between text-[#A8358F] font-semibold">
                <span>Promo ({invoice.promoCode})</span>
                <span>
                  -{currency}
                  {invoice.promoDiscountAmount}
                </span>
              </div>
            ) : null}
            {Number(invoice.giftWrapTotal) > 0 ? (
              <div className="flex justify-between text-[#4F6043] font-semibold">
                <span>Gift Wrap Charges</span>
                <span>
                  +{currency}
                  {invoice.giftWrapTotal}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between text-base font-bold text-zinc-900 pt-2 border-t border-zinc-200">
              <span>Grand Total</span>
              <span>
                {currency}
                {invoice.finalTotal}
              </span>
            </div>
            {invoice.hasCustomItems ? (
              <p className="text-[11px] text-rose-600 pt-1">
                * Customized item pricing is finalized by the owner on WhatsApp.
              </p>
            ) : null}
          </div>

          <p className="text-[11px] text-zinc-500 text-center pt-3 border-t border-zinc-100">
            This invoice is digitally locked on {store.shopName}&rsquo;s server (Ref:{' '}
            {invoice.verificationCode}) and cannot be altered by the buyer.
          </p>
        </article>
      </div>
    </div>
  );
}
