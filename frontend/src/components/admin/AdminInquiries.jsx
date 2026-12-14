import {
  Bell,
  CalendarClock,
  Download,
  FileText,
  LayoutGrid,
  List,
  MessageCircle,
  Phone,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { apiRequest, optimizeImageUrl } from '../../services/api';

const STATUS_STYLES = {
  Pending: 'bg-[#FBEB59] text-[#392063] border-[#FAE51E]',
  Confirmed: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  Cancelled: 'bg-rose-100 text-rose-900 border-rose-300',
};

export default function AdminInquiries({ inquiries, shopName, currency = '₹', onReload }) {
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchText, setSearchText] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'ledger'
  const [customDates, setCustomDates] = useState({});
  const [notesDraft, setNotesDraft] = useState({});
  const [amountDraft, setAmountDraft] = useState({});
  const [orderNoteDraft, setOrderNoteDraft] = useState({});
  const [busyId, setBusyId] = useState('');
  const [emailNotice, setEmailNotice] = useState(null);

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (filterStatus !== 'All' && inq.status !== filterStatus) return false;
      if (q) {
        const itemsText = inq.items
          .map((it) => `${it.itemCode || ''} ${it.title}`)
          .join(' ');
        const hay = `${inq.invoiceNumber || ''} ${inq.customerName} ${inq.phone} ${
          inq.customerEmail || ''
        } ${itemsText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [inquiries, filterStatus, searchText]);

  const totals = useMemo(() => {
    let confirmedAmt = 0;
    let pendingAmt = 0;
    let cancelledAmt = 0;
    let discountsAmt = 0;

    for (const inq of filtered) {
      const amt = Number(inq.finalTotal) || 0;
      if (inq.status === 'Confirmed') {
        confirmedAmt += amt;
        discountsAmt +=
          (Number(inq.memberDiscountAmount) || 0) + (Number(inq.promoDiscountAmount) || 0);
      } else if (inq.status === 'Pending') {
        pendingAmt += amt;
      } else if (inq.status === 'Cancelled') {
        cancelledAmt += amt;
      }
    }
    return { confirmedAmt, pendingAmt, cancelledAmt, discountsAmt };
  }, [filtered]);

  async function updateInquiry(id, body) {
    setBusyId(id);
    setEmailNotice(null);
    try {
      const updated = await apiRequest(`/inquiries/${id}`, {
        method: 'PATCH',
        auth: true,
        body,
      });
      if (updated?.emailNotification && !updated.emailNotification.skipped) {
        if (updated.emailNotification.sent) {
          setEmailNotice({
            ok: true,
            text: `Order status email sent to ${updated.emailNotification.to}`,
          });
        } else {
          setEmailNotice({
            ok: false,
            text: `Order updated, but email failed (${updated.emailNotification.reason})`,
          });
        }
      } else if (updated?.emailNotification?.reason) {
        setEmailNotice({
          ok: false,
          text: `Order updated (${updated.emailNotification.reason})`,
        });
      }
      await onReload();
    } finally {
      setBusyId('');
    }
  }

  async function deleteInquiry(id) {
    if (!window.confirm('Delete this order/inquiry record?')) return;
    setBusyId(id);
    try {
      await apiRequest(`/inquiries/${id}`, { method: 'DELETE', auth: true });
      await onReload();
    } finally {
      setBusyId('');
    }
  }

  function exportCsv() {
    const headers = [
      'Invoice Number',
      'Date',
      'Status',
      'Customer Name',
      'Phone',
      'Email',
      'Address',
      'Items',
      'Subtotal',
      'Member Discount',
      'Promo Code',
      'Promo Discount',
      'Final Total',
      'Owner Notes',
    ];
    const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = filtered.map((inq) => [
      inq.invoiceNumber || '',
      new Date(inq.createdAt).toLocaleString(),
      inq.status,
      inq.customerName,
      inq.phone,
      inq.customerEmail || '',
      inq.address,
      inq.items
        .map((it) => `${it.itemCode ? `[${it.itemCode}] ` : ''}${it.title} x${it.quantity}`)
        .join(' | '),
      inq.subtotal || 0,
      inq.memberDiscountAmount || 0,
      inq.promoCode || '',
      inq.promoDiscountAmount || 0,
      inq.finalTotal || 0,
      inq.notes || '',
    ]);

    const csv = [headers, ...rows].map((r) => r.map(escape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tropixie-sales-history-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      {emailNotice ? (
        <div
          className={`rounded-xl p-3 text-xs font-semibold border ${
            emailNotice.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-[#FBEB59]/45 border-[#FAE51E] text-[#392063]'
          }`}
        >
          {emailNotice.text}
        </div>
      ) : null}

      {/* Revenue & Amount Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-white border border-zinc-200 rounded-xl p-3">
          <p className="text-[11px] font-semibold text-zinc-500 uppercase">Confirmed Sales</p>
          <p className="text-lg font-bold text-emerald-700 mt-0.5">
            {currency}
            {totals.confirmedAmt.toLocaleString()}
          </p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-3">
          <p className="text-[11px] font-semibold text-zinc-500 uppercase">Pending Value</p>
          <p className="text-lg font-bold text-[#F16526] mt-0.5">
            {currency}
            {totals.pendingAmt.toLocaleString()}
          </p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-3">
          <p className="text-[11px] font-semibold text-zinc-500 uppercase">Cancelled</p>
          <p className="text-lg font-bold text-zinc-700 mt-0.5">
            {currency}
            {totals.cancelledAmt.toLocaleString()}
          </p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-3">
          <p className="text-[11px] font-semibold text-zinc-500 uppercase">Discounts Given</p>
          <p className="text-lg font-bold text-[#A8358F] mt-0.5">
            {currency}
            {totals.discountsAmt.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Filters, Search, View Toggle & CSV Export */}
      <div className="bg-white border border-zinc-200 rounded-xl p-3 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search by invoice #, customer, phone, or item ID..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-zinc-50 border border-zinc-200 rounded-lg focus:outline-none focus:border-[#A8358F]"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex rounded-lg border border-zinc-200 overflow-hidden bg-zinc-50">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`px-2.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1 ${
                  viewMode === 'cards' ? 'bg-[#392063] text-white' : 'text-zinc-700'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('ledger')}
                className={`px-2.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1 ${
                  viewMode === 'ledger' ? 'bg-[#392063] text-white' : 'text-zinc-700'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Ledger</span>
              </button>
            </div>

            <button
              type="button"
              onClick={exportCsv}
              disabled={filtered.length === 0}
              className="px-3 py-1.5 rounded-lg bg-[#A8358F] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', 'Pending', 'Confirmed', 'Cancelled'].map((status) => {
            const count =
              status === 'All'
                ? inquiries.length
                : inquiries.filter((i) => i.status === status).length;
            const active = filterStatus === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  active
                    ? 'bg-[#392063] text-white border-[#392063]'
                    : 'bg-white text-zinc-700 border-zinc-200'
                }`}
              >
                {status} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-6 text-center text-sm text-zinc-500">
          No orders or inquiries match this filter.
        </div>
      ) : viewMode === 'ledger' ? (
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#392063] text-white text-[11px] uppercase">
                <tr>
                  <th className="p-3">Invoice #</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Items</th>
                  <th className="p-3 text-right">Subtotal</th>
                  <th className="p-3 text-right">Discount</th>
                  <th className="p-3 text-right">Final Amount</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {filtered.map((inq) => (
                  <tr key={inq._id} className="hover:bg-zinc-50">
                    <td className="p-3 font-mono font-bold whitespace-nowrap">
                      {inq.invoiceNumber ? (
                        <a
                          href={`/invoice/${inq.invoiceNumber}?code=${inq.verificationCode}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#354B9F] underline"
                        >
                          {inq.invoiceNumber}
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="p-3 text-zinc-600 whitespace-nowrap">
                      {new Date(inq.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-3">
                      <p className="font-semibold text-zinc-900">{inq.customerName}</p>
                      <p className="text-[11px] text-zinc-500">{inq.phone}</p>
                    </td>
                    <td className="p-3 text-zinc-700 max-w-xs">
                      {inq.items
                        .map(
                          (it) =>
                            `${it.itemCode ? `[${it.itemCode}] ` : ''}${it.title} x${it.quantity}`
                        )
                        .join(', ')}
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      {currency}
                      {inq.subtotal || 0}
                    </td>
                    <td className="p-3 text-right text-emerald-700 whitespace-nowrap">
                      -{currency}
                      {(Number(inq.memberDiscountAmount) || 0) +
                        (Number(inq.promoDiscountAmount) || 0)}
                      {inq.promoCode ? (
                        <span className="block text-[10px] font-mono text-[#A8358F]">
                          {inq.promoCode}
                        </span>
                      ) : null}
                    </td>
                    <td className="p-3 text-right font-bold text-[#392063] whitespace-nowrap">
                      {currency}
                      {inq.finalTotal || 0}
                    </td>
                    <td className="p-3 text-center whitespace-nowrap">
                      <select
                        value={inq.status}
                        disabled={busyId === inq._id}
                        onChange={(e) => updateInquiry(inq._id, { status: e.target.value })}
                        className="px-2 py-1 rounded border border-zinc-300 text-xs font-semibold bg-white"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => deleteInquiry(inq._id)}
                        className="p-1 text-zinc-500 hover:text-[#F16526]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((inq) => {
            const cleanPhone = String(inq.phone || '').replace(/[^\d]/g, '');
            const isDue =
              inq.status === 'Pending' &&
              inq.reminderAt &&
              new Date(inq.reminderAt) <= new Date() &&
              !inq.reminderDismissed;

            return (
              <div
                key={inq._id}
                className={`bg-white border rounded-xl p-4 space-y-3 ${
                  isDue ? 'border-[#FAE51E] ring-1 ring-[#FAE51E]' : 'border-zinc-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {inq.invoiceNumber ? (
                        <a
                          href={
                            inq.verificationCode
                              ? `/invoice/${inq.invoiceNumber}?code=${inq.verificationCode}`
                              : '#'
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-[#392063] text-[#FAE51E] hover:bg-[#2c184d]"
                        >
                          <FileText className="w-3 h-3" />
                          {inq.invoiceNumber}
                        </a>
                      ) : null}
                      <h3 className="text-sm sm:text-base font-bold text-[#392063]">
                        {inq.customerName}
                      </h3>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                          STATUS_STYLES[inq.status]
                        }`}
                      >
                        {inq.status}
                      </span>
                      {inq.isLoggedInMember ? (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Member ({inq.memberDiscountPercent}% off)
                        </span>
                      ) : null}
                      {isDue ? (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F16526] text-white">
                          DUE TO CALL
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-zinc-600 mt-1">
                      Phone: <strong>{inq.phone}</strong>
                      {inq.customerEmail ? ` • ${inq.customerEmail}` : ''} &bull;{' '}
                      {new Date(inq.createdAt).toLocaleString()}
                    </p>
                    <p className="text-xs text-zinc-600 mt-0.5">Address: {inq.address}</p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={`tel:${inq.phone}`}
                      className="px-2.5 py-1.5 rounded-lg border border-zinc-300 text-xs font-semibold text-zinc-800 inline-flex items-center gap-1"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call</span>
                    </a>
                    <a
                      href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                        `Hello ${inq.customerName}, regarding your order ${
                          inq.invoiceNumber || ''
                        } at ${shopName || 'Tropixie Gifts'}!`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => deleteInquiry(inq._id)}
                      disabled={busyId === inq._id}
                      aria-label="Delete inquiry"
                      className="p-1.5 rounded-lg border border-zinc-200 text-zinc-500 hover:text-[#F16526]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Items & Invoice Totals */}
                <div className="bg-zinc-50 rounded-lg p-3 space-y-2 border border-zinc-200">
                  {inq.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-xs">
                      {item.imageUrl ? (
                        <img
                          src={optimizeImageUrl(item.imageUrl, 100)}
                          alt={item.title}
                          className="w-10 h-10 rounded object-cover bg-zinc-200 shrink-0"
                        />
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-zinc-900 truncate">
                          {item.itemCode ? (
                            <span className="font-mono text-[11px] text-[#A8358F] mr-1">
                              [{item.itemCode}]
                            </span>
                          ) : null}
                          {item.title} &times; {item.quantity}
                        </p>
                        <p className="text-zinc-500">
                          {item.size ? `Size: ${item.size} • ` : ''}
                          {item.productType === 'customized'
                            ? 'Customized (Quote)'
                            : `${currency}${item.unitPrice} each`}
                        </p>
                      </div>
                      <span className="font-bold text-zinc-900 shrink-0">
                        {item.productType === 'customized'
                          ? 'Custom'
                          : `${currency}${item.lineTotal || 0}`}
                      </span>
                    </div>
                  ))}

                  <div className="pt-2 border-t border-zinc-200 space-y-0.5 text-xs">
                    <div className="flex justify-between text-zinc-600">
                      <span>Subtotal</span>
                      <span>
                        {currency}
                        {inq.subtotal || 0}
                      </span>
                    </div>
                    {inq.memberDiscountAmount > 0 ? (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Member Discount ({inq.memberDiscountPercent}%)</span>
                        <span>
                          -{currency}
                          {inq.memberDiscountAmount}
                        </span>
                      </div>
                    ) : null}
                    {inq.promoDiscountAmount > 0 ? (
                      <div className="flex justify-between text-[#A8358F] font-semibold">
                        <span>Promo ({inq.promoCode})</span>
                        <span>
                          -{currency}
                          {inq.promoDiscountAmount}
                        </span>
                      </div>
                    ) : null}
                    <div className="flex justify-between text-sm font-bold text-[#392063]">
                      <span>Final Billed Amount</span>
                      <span>
                        {currency}
                        {inq.finalTotal || 0}
                        {inq.hasCustomItems ? ' (Custom Quote)' : ''}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Final Agreed Amount & Internal Order Note Editor */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#faf8f5] p-2.5 rounded-lg border border-zinc-200">
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-0.5">
                      Final Amount ({currency})
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={amountDraft[inq._id] ?? String(inq.finalTotal ?? 0)}
                      onChange={(e) =>
                        setAmountDraft((prev) => ({ ...prev, [inq._id]: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs font-bold border border-zinc-300 rounded-lg bg-white"
                    />
                  </div>
                  <div className="sm:col-span-7">
                    <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-0.5">
                      Owner Order Notes (e.g. Custom quote agreed, payment mode)
                    </label>
                    <input
                      type="text"
                      value={orderNoteDraft[inq._id] ?? inq.notes ?? ''}
                      onChange={(e) =>
                        setOrderNoteDraft((prev) => ({ ...prev, [inq._id]: e.target.value }))
                      }
                      placeholder="Add billing or delivery note..."
                      className="w-full px-2.5 py-1.5 text-xs border border-zinc-300 rounded-lg bg-white"
                    />
                  </div>
                  <div className="sm:col-span-2 sm:pt-4">
                    <button
                      type="button"
                      disabled={busyId === inq._id}
                      onClick={() =>
                        updateInquiry(inq._id, {
                          finalTotal:
                            amountDraft[inq._id] !== undefined
                              ? Number(amountDraft[inq._id])
                              : inq.finalTotal,
                          notes:
                            orderNoteDraft[inq._id] !== undefined
                              ? orderNoteDraft[inq._id]
                              : inq.notes,
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#354B9F] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>

                {/* 3 Order Status Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-zinc-600">Order Status:</span>
                  {['Pending', 'Confirmed', 'Cancelled'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={busyId === inq._id}
                      onClick={() => updateInquiry(inq._id, { status })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        inq.status === status
                          ? status === 'Confirmed'
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : status === 'Cancelled'
                            ? 'bg-[#F16526] text-white border-[#F16526]'
                            : 'bg-[#FAE51E] text-[#392063] border-[#FAE51E]'
                          : 'bg-white text-zinc-700 border-zinc-300'
                      }`}
                    >
                      {status === 'Pending'
                        ? 'Order Pending'
                        : status === 'Confirmed'
                        ? 'Order Confirmed'
                        : 'Order Cancelled'}
                    </button>
                  ))}
                </div>

                {/* Pending Follow-up Reminder Controls */}
                {inq.status === 'Pending' ? (
                  <div className="pt-2 border-t border-zinc-200 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5">
                        <Bell className="w-3.5 h-3.5 text-[#F16526]" />
                        <span>Follow-Up Reminder Timing:</span>
                      </span>
                      {inq.reminderAt ? (
                        <span className="text-xs font-medium text-[#392063] bg-[#FBEB59]/60 border border-[#FAE51E] px-2 py-0.5 rounded">
                          Scheduled: {new Date(inq.reminderAt).toLocaleString()}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === inq._id}
                        onClick={() =>
                          updateInquiry(inq._id, {
                            reminderPreset: '1d',
                            reminderNote: notesDraft[inq._id] ?? inq.reminderNote,
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-[#FBEB59]/70 text-[#392063] text-xs font-semibold"
                      >
                        Remind in 1 Day
                      </button>
                      <button
                        type="button"
                        disabled={busyId === inq._id}
                        onClick={() =>
                          updateInquiry(inq._id, {
                            reminderPreset: '3d',
                            reminderNote: notesDraft[inq._id] ?? inq.reminderNote,
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-[#FBEB59]/70 text-[#392063] text-xs font-semibold"
                      >
                        Remind in 3 Days
                      </button>
                      <button
                        type="button"
                        disabled={busyId === inq._id}
                        onClick={() =>
                          updateInquiry(inq._id, {
                            reminderPreset: '7d',
                            reminderNote:
                              notesDraft[inq._id] ??
                              (inq.reminderNote || 'Customer asked to follow up after 1 week'),
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-[#FAE51E] text-[#392063] text-xs font-bold"
                      >
                        Remind after 1 Week
                      </button>
                      {inq.reminderAt ? (
                        <button
                          type="button"
                          disabled={busyId === inq._id}
                          onClick={() => updateInquiry(inq._id, { reminderPreset: 'clear' })}
                          className="px-2.5 py-1.5 rounded-lg border border-zinc-300 text-zinc-700 text-xs font-medium"
                        >
                          Clear Reminder
                        </button>
                      ) : null}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <input
                        type="text"
                        value={notesDraft[inq._id] ?? inq.reminderNote ?? ''}
                        onChange={(e) =>
                          setNotesDraft((prev) => ({ ...prev, [inq._id]: e.target.value }))
                        }
                        placeholder="Reminder note (e.g. Call on Sunday for confirmation)"
                        className="flex-1 px-2.5 py-1.5 text-xs border border-zinc-300 rounded-lg"
                      />
                      <div className="flex gap-1.5">
                        <input
                          type="datetime-local"
                          value={customDates[inq._id] || ''}
                          onChange={(e) =>
                            setCustomDates((prev) => ({ ...prev, [inq._id]: e.target.value }))
                          }
                          className="px-2 py-1.5 text-xs border border-zinc-300 rounded-lg"
                        />
                        <button
                          type="button"
                          disabled={!customDates[inq._id] || busyId === inq._id}
                          onClick={() =>
                            updateInquiry(inq._id, {
                              reminderAt: customDates[inq._id],
                              reminderNote: notesDraft[inq._id] ?? inq.reminderNote,
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-[#392063] text-white text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-40"
                        >
                          <CalendarClock className="w-3.5 h-3.5" />
                          <span>Set</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
