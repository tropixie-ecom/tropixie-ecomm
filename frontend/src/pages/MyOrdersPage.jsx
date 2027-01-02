import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  MessageCircle,
  Package,
  RefreshCw,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CartDrawer from '../components/CartDrawer';
import CustomerLoginModal from '../components/CustomerLoginModal';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import { useCustomer } from '../context/CustomerContext';
import {
  apiRequest,
  buildWhatsAppInvoiceUrl,
  formatItemOptionsText,
  optimizeImageUrl,
} from '../services/api';
import { getStorefrontCache } from '../services/cache';

const STATUS_META = {
  Pending: {
    label: 'Awaiting Verification',
    cls: 'bg-[#FBEB59]/60 text-[#392063] border-[#FAE51E]',
    icon: Clock,
  },
  Confirmed: {
    label: 'Verified & Confirmed',
    cls: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    icon: CheckCircle2,
  },
  Cancelled: {
    label: 'Cancelled',
    cls: 'bg-[#ED1C25]/10 text-[#AC1F23] border-[#ED1C25]/30',
    icon: XCircle,
  },
};

export default function MyOrdersPage() {
  const { customer, isLoggedIn, setIsLoginModalOpen } = useCustomer();
  const cached = useMemo(() => getStorefrontCache()?.data || null, []);

  const [settings, setSettings] = useState(() => cached?.settings || null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchOrders = useCallback(async () => {
    if (!isLoggedIn) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [ordersRes, settingsRes] = await Promise.all([
        apiRequest('/inquiries/my-orders', { customerAuth: true }),
        apiRequest('/settings'),
      ]);
      setOrders(ordersRes.orders || []);
      setSettings(settingsRes);
    } catch (err) {
      setError(err.message || 'Could not load your orders.');
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'All') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const currency = settings?.currencySymbol || '₹';

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F1] overflow-x-clip">
      <Navbar settings={settings} />

      <main className="flex-1 w-full max-w-5xl mx-auto px-2.5 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
        <div className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8358F] hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Store</span>
            </Link>
            <h1 className="text-lg sm:text-2xl font-extrabold text-[#392063] flex items-center gap-2">
              <Package className="w-5 h-5 sm:w-6 sm:h-6 text-[#A8358F]" />
              <span>My Past Orders</span>
            </h1>
            {isLoggedIn && customer?.email ? (
              <p className="text-xs text-zinc-500 mt-0.5">
                Signed in as <strong className="text-[#392063]">{customer.name || customer.email}</strong> ({customer.email})
              </p>
            ) : null}
          </div>

          {isLoggedIn ? (
            <button
              type="button"
              onClick={fetchOrders}
              disabled={loading}
              className="self-start sm:self-auto px-3.5 py-2 rounded-lg border border-zinc-300 bg-white hover:border-[#A8358F] text-xs font-semibold text-[#392063] inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          ) : null}
        </div>

        {!isLoggedIn ? (
          <div className="bg-white border border-zinc-200 rounded-2xl p-8 text-center space-y-3">
            <Package className="w-12 h-12 text-[#A8358F]/60 mx-auto" />
            <h2 className="text-base sm:text-lg font-bold text-[#392063]">
              Sign in to view your past orders
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 max-w-md mx-auto">
              Verify your email with OTP to check order status, view invoices, and see all gifts you ordered.
            </p>
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(true)}
              className="px-6 py-2.5 rounded-xl bg-[#392063] hover:bg-[#A8358F] text-[#FAE51E] hover:text-white text-xs sm:text-sm font-bold"
            >
              Sign in with Email OTP
            </button>
          </div>
        ) : (
          <>
            {/* Status Filters */}
            <div className="flex flex-wrap gap-2">
              {['All', 'Pending', 'Confirmed', 'Cancelled'].map((status) => {
                const count =
                  status === 'All'
                    ? orders.length
                    : orders.filter((o) => o.status === status).length;
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      active
                        ? 'bg-[#392063] text-[#FAE51E] border-[#392063]'
                        : 'bg-white text-zinc-700 border-zinc-200 hover:border-[#A8358F]'
                    }`}
                  >
                    {status} ({count})
                  </button>
                );
              })}
            </div>

            {error ? (
              <div className="bg-[#ED1C25]/10 border border-[#ED1C25]/30 rounded-xl p-4 text-xs sm:text-sm text-[#AC1F23] font-medium">
                {error}
              </div>
            ) : null}

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="bg-white border border-zinc-200 rounded-xl h-36" />
                ))}
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="bg-white border border-zinc-200 rounded-2xl p-8 text-center space-y-3">
                <ShoppingBag className="w-11 h-11 text-zinc-300 mx-auto" />
                <p className="text-sm font-bold text-[#392063]">
                  {statusFilter === 'All'
                    ? 'You have not placed any orders yet'
                    : `No ${statusFilter.toLowerCase()} orders`}
                </p>
                <Link
                  to="/shop"
                  className="inline-block px-5 py-2.5 rounded-xl bg-[#FAE51E] hover:bg-[#F79535] text-[#392063] text-xs font-extrabold"
                >
                  Browse Gifts
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const meta = STATUS_META[order.status] || STATUS_META.Pending;
                  const StatusIcon = meta.icon;
                  const waUrl = buildWhatsAppInvoiceUrl(settings?.whatsappNumber, {
                    shopName: settings?.shopName,
                    currency,
                    inquiry: order,
                  });

                  return (
                    <article
                      key={order._id}
                      className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-xs"
                    >
                      {/* Order Header */}
                      <div className="bg-zinc-50 border-b border-zinc-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs sm:text-sm font-extrabold text-[#392063]">
                            Invoice #{order.invoiceNumber}
                          </p>
                          <p className="text-[11px] text-zinc-500">
                            Placed on {new Date(order.createdAt).toLocaleString()}
                          </p>
                        </div>

                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 ${meta.cls}`}
                        >
                          <StatusIcon className="w-3.5 h-3.5" />
                          <span>{meta.label}</span>
                        </span>
                      </div>

                      {/* Items */}
                      <div className="p-4 space-y-3">
                        <div className="space-y-2.5">
                          {(order.items || []).map((item, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between gap-3 pb-2.5 border-b border-zinc-100 last:border-b-0 last:pb-0"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {item.imageUrl ? (
                                  <img
                                    src={optimizeImageUrl(item.imageUrl, 160)}
                                    alt={item.title}
                                    className="w-12 h-12 rounded-lg object-cover bg-zinc-100 border border-zinc-200 shrink-0"
                                  />
                                ) : null}
                                <div className="min-w-0">
                                  {item.productId ? (
                                    <Link
                                      to={`/product/${item.productId}`}
                                      className="text-xs sm:text-sm font-bold text-[#392063] hover:text-[#A8358F] line-clamp-1"
                                    >
                                      {item.itemCode ? `[${item.itemCode}] ` : ''}
                                      {item.title}
                                    </Link>
                                  ) : (
                                    <p className="text-xs sm:text-sm font-bold text-[#392063] line-clamp-1">
                                      {item.itemCode ? `[${item.itemCode}] ` : ''}
                                      {item.title}
                                    </p>
                                  )}
                                  <p className="text-[11px] text-zinc-500">
                                    Qty: {item.quantity}
                                    {formatItemOptionsText(item, ' • ', { currency })
                                      ? ` • ${formatItemOptionsText(item, ' • ', { currency })}`
                                      : ''}
                                  </p>
                                </div>
                              </div>

                              <span className="text-xs sm:text-sm font-bold text-[#392063] shrink-0">
                                {item.productType === 'customized'
                                  ? 'Custom Quote'
                                  : `${currency}${item.lineTotal}`}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Totals + Delivery Info */}
                        <div className="pt-2 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="text-[11px] sm:text-xs text-zinc-600 space-y-0.5">
                            <p>
                              <strong className="text-[#392063]">Deliver to:</strong>{' '}
                              {order.customerName} ({order.phone})
                            </p>
                            <p>{order.address}</p>
                          </div>

                          <div className="text-left sm:text-right shrink-0">
                            {order.memberDiscountAmount > 0 ? (
                              <p className="text-[11px] text-emerald-700 font-semibold">
                                Member Discount: -{currency}
                                {order.memberDiscountAmount}
                              </p>
                            ) : null}
                            {order.promoDiscountAmount > 0 ? (
                              <p className="text-[11px] text-[#A8358F] font-semibold">
                                Promo ({order.promoCode}): -{currency}
                                {order.promoDiscountAmount}
                              </p>
                            ) : null}
                            {Number(order.giftWrapTotal) > 0 ? (
                              <p className="text-[11px] text-[#4F6043] font-semibold">
                                Gift Wrap Charges: +{currency}
                                {order.giftWrapTotal}
                              </p>
                            ) : null}
                            <p className="text-sm sm:text-base font-extrabold text-[#392063]">
                              Total: {currency}
                              {order.finalTotal}
                            </p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="pt-2 flex flex-wrap gap-2">
                          {order.verificationCode ? (
                            <Link
                              to={`/invoice/${order.invoiceNumber}?code=${order.verificationCode}`}
                              className="px-3.5 py-2 rounded-lg bg-[#392063] hover:bg-[#A8358F] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                            >
                              <FileText className="w-3.5 h-3.5 text-[#FAE51E]" />
                              <span>View Invoice</span>
                            </Link>
                          ) : null}

                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3.5 py-2 rounded-lg bg-[#25D366] text-zinc-950 text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>
                              {order.status === 'Pending'
                                ? 'Verify on WhatsApp'
                                : 'Chat on WhatsApp'}
                            </span>
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      <Footer settings={settings} />
      <CartDrawer settings={settings} />
      <CustomerLoginModal memberDiscountPercent={settings?.memberDiscountPercent ?? 10} />
    </div>
  );
}
