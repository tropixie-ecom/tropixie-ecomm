import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  Tag,
  TrendingUp,
} from 'lucide-react';

export default function AdminOverview({
  inquiries,
  products,
  categories,
  currency = '₹',
  onNavigateTab,
}) {
  const confirmed = inquiries.filter((i) => i.status === 'Confirmed');
  const pending = inquiries.filter((i) => i.status === 'Pending');
  const cancelled = inquiries.filter((i) => i.status === 'Cancelled');

  const confirmedRevenue = confirmed.reduce((sum, i) => sum + (Number(i.finalTotal) || 0), 0);
  const pendingPipeline = pending.reduce((sum, i) => sum + (Number(i.finalTotal) || 0), 0);
  const totalDiscounts = confirmed.reduce(
    (sum, i) =>
      sum + (Number(i.memberDiscountAmount) || 0) + (Number(i.promoDiscountAmount) || 0),
    0
  );

  const onSaleCount = products.filter((p) => p.isOnSale).length;
  const trendingCount = products.filter((p) => p.isTrending).length;
  const customCount = products.filter((p) => p.productType === 'customized').length;

  const upcomingReminders = pending
    .filter((i) => i.reminderAt && !i.reminderDismissed)
    .sort((a, b) => new Date(a.reminderAt) - new Date(b.reminderAt));

  return (
    <div className="space-y-5">
      {/* Store KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#141628] text-white rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-300">
            <span>Confirmed Revenue</span>
            <IndianRupee className="w-4 h-4 text-[#FCD829]" />
          </div>
          <p className="text-2xl font-bold text-[#FCD829]">
            {currency}
            {confirmedRevenue.toLocaleString()}
          </p>
          <p className="text-[11px] text-zinc-300">
            {confirmed.length} confirmed order{confirmed.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Pending Order Value</span>
            <Clock className="w-4 h-4 text-[#F26727]" />
          </div>
          <p className="text-2xl font-bold text-[#141628]">
            {currency}
            {pendingPipeline.toLocaleString()}
          </p>
          <p className="text-[11px] text-[#F26727] font-semibold">
            {pending.length} awaiting confirmation
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Order Summary</span>
            <TrendingUp className="w-4 h-4 text-[#811F69]" />
          </div>
          <p className="text-2xl font-bold text-[#141628]">{inquiries.length}</p>
          <p className="text-[11px] text-zinc-600">
            {confirmed.length} Confirmed &bull; {cancelled.length} Cancelled
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Catalog &amp; Promos</span>
            <Package className="w-4 h-4 text-[#1B61B7]" />
          </div>
          <p className="text-2xl font-bold text-[#141628]">{products.length}</p>
          <p className="text-[11px] text-zinc-600">
            {categories.length} Categories &bull; {onSaleCount} On Sale
          </p>
        </div>
      </div>

      {/* Quick Store Status Strip */}
      <div className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-700">
            <Tag className="w-3.5 h-3.5 text-[#F26727]" />
            Trending Items: <strong className="text-[#141628]">{trendingCount}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#811F69]" />
            Customized Products: <strong className="text-[#141628]">{customCount}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-700">
            Member Discounts Given:{' '}
            <strong className="text-emerald-700">
              {currency}
              {totalDiscounts.toLocaleString()}
            </strong>
          </span>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('products')}
            className="px-3 py-1.5 rounded-lg bg-[#811F69] text-white text-xs font-semibold"
          >
            + Add Product
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('inquiries')}
            className="px-3 py-1.5 rounded-lg bg-[#141628] text-white text-xs font-semibold"
          >
            Manage Orders
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Sales & Orders History */}
        <div className="lg:col-span-2 bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#141628]">
                Recent Orders &amp; Sales History
              </h2>
              <p className="text-xs text-zinc-500">Latest customer invoices &amp; status</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('inquiries')}
              className="text-xs font-semibold text-[#1B61B7] inline-flex items-center gap-1"
            >
              <span>Full History</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {inquiries.length === 0 ? (
            <p className="text-xs text-zinc-500 py-6 text-center">No orders recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-[11px] uppercase text-zinc-500">
                    <th className="py-2 pr-2">Invoice</th>
                    <th className="py-2 pr-2">Customer</th>
                    <th className="py-2 pr-2">Items</th>
                    <th className="py-2 pr-2 text-right">Amount</th>
                    <th className="py-2 pl-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {inquiries.slice(0, 6).map((inq) => (
                    <tr key={inq._id}>
                      <td className="py-2.5 pr-2 font-mono font-bold text-[#141628] whitespace-nowrap">
                        {inq.invoiceNumber || '—'}
                      </td>
                      <td className="py-2.5 pr-2">
                        <p className="font-semibold text-zinc-900">{inq.customerName}</p>
                        <p className="text-[11px] text-zinc-500">{inq.phone}</p>
                      </td>
                      <td className="py-2.5 pr-2 text-zinc-600 max-w-[180px] truncate">
                        {inq.items.map((it) => `${it.title} x${it.quantity}`).join(', ')}
                      </td>
                      <td className="py-2.5 pr-2 text-right font-bold text-[#141628] whitespace-nowrap">
                        {currency}
                        {inq.finalTotal || 0}
                      </td>
                      <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            inq.status === 'Confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : inq.status === 'Cancelled'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-[#FDEA93] text-[#141628]'
                          }`}
                        >
                          {inq.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Scheduled Follow-up Reminders */}
        <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
            <h2 className="text-sm sm:text-base font-bold text-[#141628] inline-flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-[#F26727]" />
              <span>Scheduled Follow-Ups</span>
            </h2>
            <span className="text-xs font-bold text-[#811F69]">
              {upcomingReminders.length}
            </span>
          </div>

          {upcomingReminders.length === 0 ? (
            <p className="text-xs text-zinc-500 py-6 text-center">
              No pending follow-up reminders scheduled.
            </p>
          ) : (
            <div className="space-y-2.5">
              {upcomingReminders.slice(0, 5).map((r) => {
                const isDue = new Date(r.reminderAt) <= new Date();
                return (
                  <div
                    key={r._id}
                    className={`p-2.5 rounded-lg border text-xs space-y-1 ${
                      isDue
                        ? 'bg-[#FDEA93]/40 border-[#FBBB33]'
                        : 'bg-zinc-50 border-zinc-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#141628]">{r.customerName}</span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          isDue ? 'bg-[#F26727] text-white' : 'bg-zinc-200 text-zinc-800'
                        }`}
                      >
                        {isDue ? 'DUE NOW' : new Date(r.reminderAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-zinc-600">{r.phone}</p>
                    {r.reminderNote ? (
                      <p className="text-[11px] text-zinc-700 italic">{r.reminderNote}</p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
