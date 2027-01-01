import {
  Bell,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  MessageCircle,
  Package,
  Phone,
  Save,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  apiRequest,
  formatItemOptionsText,
  optimizeImageUrl,
} from '../../services/api';

function getOrderBucket(inq) {
  if (inq.status === 'Confirmed') return 'Confirmed';
  if (inq.status === 'Cancelled') return 'Cancelled';
  if (inq.status === 'Pending' && inq.reminderAt && !inq.reminderDismissed) {
    return 'Awaiting';
  }
  return 'Pending';
}

const BADGE_STYLES = {
  Awaiting: 'bg-[#F16526] text-white border-[#F16526]',
  Pending: 'bg-[#FAE51E] text-[#392063] border-[#EAB308]',
  Confirmed: 'bg-emerald-600 text-white border-emerald-600',
  Cancelled: 'bg-[#AC1F23] text-white border-[#AC1F23]',
};

const BORDER_STYLES = {
  Awaiting: 'border-l-4 border-l-[#F16526] border-amber-300',
  Pending: 'border-l-4 border-l-[#EAB308] border-[#FAE51E]',
  Confirmed: 'border-l-4 border-l-emerald-600 border-emerald-200',
  Cancelled: 'border-l-4 border-l-[#AC1F23] border-rose-200',
};

export default function AdminCustomProducts({
  products = [],
  inquiries = [],
  shopName = 'Tropixie Gifts',
  currency = '₹',
  onReload,
  onNavigateTab,
}) {
  const [section, setSection] = useState('requests'); // 'requests' | 'catalog'
  const [statusFilter, setStatusFilter] = useState('All');
  const [amountDraft, setAmountDraft] = useState({});
  const [noteDraft, setNoteDraft] = useState({});
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState('');

  const customProducts = useMemo(
    () => products.filter((p) => p.productType === 'customized'),
    [products]
  );

  const customInquiries = useMemo(
    () =>
      inquiries.filter(
        (inq) =>
          Boolean(inq.hasCustomItems) ||
          (inq.items || []).some((it) => it.productType === 'customized')
      ),
    [inquiries]
  );

  const filteredRequests = useMemo(() => {
    if (statusFilter === 'All') return customInquiries;
    return customInquiries.filter((inq) => getOrderBucket(inq) === statusFilter);
  }, [customInquiries, statusFilter]);

  const stats = useMemo(() => {
    let pendingCount = 0;
    let awaitingCount = 0;
    let confirmedAmt = 0;

    for (const inq of customInquiries) {
      const b = getOrderBucket(inq);
      if (b === 'Pending') pendingCount += 1;
      if (b === 'Awaiting') awaitingCount += 1;
      if (b === 'Confirmed') confirmedAmt += Number(inq.finalTotal) || 0;
    }

    return {
      catalogCount: customProducts.length,
      activeCatalogCount: customProducts.filter((p) => p.isActive !== false).length,
      requestCount: customInquiries.length,
      pendingCount,
      awaitingCount,
      confirmedAmt,
    };
  }, [customProducts, customInquiries]);

  async function updateInquiry(id, body, msg = 'Updated custom order.') {
    setBusyId(id);
    setNotice('');
    try {
      await apiRequest(`/inquiries/${id}`, {
        method: 'PATCH',
        auth: true,
        body,
      });
      await onReload();
      setNotice(msg);
    } finally {
      setBusyId('');
    }
  }

  async function toggleProductActive(prod) {
    setBusyId(prod._id);
    setNotice('');
    try {
      const fd = new FormData();
      fd.append('isActive', String(!prod.isActive));
      await apiRequest(`/products/${prod._id}`, {
        method: 'PUT',
        auth: true,
        isFormData: true,
        body: fd,
      });
      await onReload();
      setNotice(
        !prod.isActive
          ? `"${prod.title}" is now visible on the store.`
          : `"${prod.title}" is now hidden from the store.`
      );
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-white border border-[#A8358F]/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-[#392063] inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#F79535]" />
            <span>Customized Products &amp; Quotes</span>
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Track custom gift requests awaiting your WhatsApp price quote and manage your custom
            product catalog in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab && onNavigateTab('products')}
          className="px-3.5 py-2 rounded-lg bg-[#392063] text-[#FAE51E] text-xs font-bold hover:bg-[#A8358F] hover:text-white transition-colors"
        >
          Manage / Add in Products &rarr;
        </button>
      </div>

      {notice ? (
        <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
          {notice}
        </p>
      ) : null}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="bg-white border border-zinc-200 border-t-4 border-t-[#A8358F] rounded-xl p-3.5">
          <p className="text-[11px] font-bold uppercase text-zinc-500">Custom Requests</p>
          <p className="text-xl font-extrabold text-[#392063] mt-1">{stats.requestCount}</p>
          <p className="text-[11px] text-zinc-500">Orders with customized gifts</p>
        </div>

        <div className="bg-white border border-zinc-200 border-t-4 border-t-[#F16526] rounded-xl p-3.5">
          <p className="text-[11px] font-bold uppercase text-zinc-500">Needs Quote / Call</p>
          <p className="text-xl font-extrabold text-[#C2410C] mt-1">
            {stats.pendingCount + stats.awaitingCount}
          </p>
          <p className="text-[11px] text-zinc-500">
            {stats.pendingCount} Pending &bull; {stats.awaitingCount} Awaiting
          </p>
        </div>

        <div className="bg-white border border-zinc-200 border-t-4 border-t-emerald-600 rounded-xl p-3.5">
          <p className="text-[11px] font-bold uppercase text-zinc-500">Confirmed Custom Sales</p>
          <p className="text-xl font-extrabold text-emerald-700 mt-1">
            {currency}
            {stats.confirmedAmt.toLocaleString()}
          </p>
          <p className="text-[11px] text-zinc-500">Agreed quoted amounts</p>
        </div>

        <div className="bg-white border border-zinc-200 border-t-4 border-t-[#FAE51E] rounded-xl p-3.5">
          <p className="text-[11px] font-bold uppercase text-zinc-500">Custom Catalog</p>
          <p className="text-xl font-extrabold text-[#392063] mt-1">{stats.catalogCount}</p>
          <p className="text-[11px] text-zinc-500">{stats.activeCatalogCount} visible on store</p>
        </div>
      </div>

      {/* View Switcher: Requests vs Catalog */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-zinc-200 rounded-xl p-2.5">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setSection('requests')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold border inline-flex items-center gap-1.5 ${
              section === 'requests'
                ? 'bg-[#392063] text-[#FAE51E] border-[#392063]'
                : 'bg-zinc-50 text-zinc-700 border-zinc-200'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Requested Custom Orders ({customInquiries.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSection('catalog')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold border inline-flex items-center gap-1.5 ${
              section === 'catalog'
                ? 'bg-[#392063] text-[#FAE51E] border-[#392063]'
                : 'bg-zinc-50 text-zinc-700 border-zinc-200'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Listed Custom Products ({customProducts.length})</span>
          </button>
        </div>

        {section === 'requests' ? (
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Awaiting', 'Pending', 'Confirmed', 'Cancelled'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                  statusFilter === st
                    ? 'bg-[#A8358F] text-white border-[#A8358F]'
                    : 'bg-white text-zinc-600 border-zinc-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {section === 'requests' ? (
        filteredRequests.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-8 text-center space-y-1.5">
            <Sparkles className="w-8 h-8 text-zinc-300 mx-auto" />
            <p className="text-sm font-bold text-[#392063]">No customized orders found.</p>
            <p className="text-xs text-zinc-500">
              When customers tap &ldquo;Customize Now&rdquo; and submit a request, it will appear
              right here for quoting.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRequests.map((inq) => {
              const bucket = getOrderBucket(inq);
              const cleanPhone = String(inq.phone || '').replace(/[^\d]/g, '');
              const customItems = (inq.items || []).filter(
                (it) => it.productType === 'customized'
              );
              const quoteSummary = customItems
                .map((it) => `${it.itemCode ? `[${it.itemCode}] ` : ''}${it.title} x${it.quantity}`)
                .join(', ');

              return (
                <div
                  key={inq._id}
                  className={`bg-white border rounded-xl p-4 space-y-3 ${BORDER_STYLES[bucket]}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {inq.invoiceNumber ? (
                          <a
                            href={`/invoice/${inq.invoiceNumber}?code=${inq.verificationCode}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-[#392063] text-[#FAE51E]"
                          >
                            <FileText className="w-3 h-3" />
                            <span>{inq.invoiceNumber}</span>
                          </a>
                        ) : null}
                        <h3 className="text-sm font-bold text-[#392063]">{inq.customerName}</h3>
                        <span
                          className={`text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${BADGE_STYLES[bucket]}`}
                        >
                          {bucket}
                        </span>
                      </div>

                      <p className="text-xs text-zinc-600">
                        Phone: <strong>{inq.phone}</strong>
                        {inq.customerEmail ? ` • ${inq.customerEmail}` : ''} &bull;{' '}
                        {new Date(inq.createdAt).toLocaleString()}
                      </p>
                      <p className="text-xs text-zinc-600">Address: {inq.address}</p>
                      {bucket === 'Awaiting' && inq.reminderAt ? (
                        <p className="text-xs font-bold text-[#9A3412] bg-amber-100 border border-amber-300 inline-block px-2 py-0.5 rounded">
                          Reminder: {new Date(inq.reminderAt).toLocaleString()}
                        </p>
                      ) : null}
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
                          `Hello ${inq.customerName}, regarding your customized gift request (${quoteSummary}) at ${shopName}. Let us finalize the details and price!`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Send Quote</span>
                      </a>
                    </div>
                  </div>

                  {/* Customized Items inside this order */}
                  <div className="bg-[#FDF2FA]/60 border border-[#f3d9ed] rounded-lg p-3 space-y-2">
                    <p className="text-[11px] font-bold uppercase text-[#A8358F]">
                      Customized Gift Items ({customItems.length})
                    </p>
                    {customItems.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 text-xs">
                        {item.imageUrl ? (
                          <img
                            src={optimizeImageUrl(item.imageUrl, 100)}
                            alt={item.title}
                            className="w-11 h-11 rounded-lg object-cover border border-white shrink-0"
                          />
                        ) : null}
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-[#392063] truncate">
                            {item.itemCode ? (
                              <span className="font-mono text-[#A8358F] mr-1">
                                [{item.itemCode}]
                              </span>
                            ) : null}
                            {item.title} &times; {item.quantity}
                          </p>
                          <p className="text-zinc-600">
                            {formatItemOptionsText(item) ? `${formatItemOptionsText(item)} • ` : ''}
                            Custom Quote Needed
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Agreed Custom Price & Notes + Quick Status Actions */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#faf8f5] p-2.5 rounded-lg border border-zinc-200">
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-0.5">
                        Agreed Quote ({currency})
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
                        Customization Details / Owner Note
                      </label>
                      <input
                        type="text"
                        value={noteDraft[inq._id] ?? inq.notes ?? ''}
                        onChange={(e) =>
                          setNoteDraft((prev) => ({ ...prev, [inq._id]: e.target.value }))
                        }
                        placeholder="e.g. Name engraving 'A & R', gold ribbon, quoted ₹1200..."
                        className="w-full px-2.5 py-1.5 text-xs border border-zinc-300 rounded-lg bg-white"
                      />
                    </div>
                    <div className="sm:col-span-2 sm:pt-4">
                      <button
                        type="button"
                        disabled={busyId === inq._id}
                        onClick={() =>
                          updateInquiry(
                            inq._id,
                            {
                              finalTotal:
                                amountDraft[inq._id] !== undefined
                                  ? Number(amountDraft[inq._id])
                                  : inq.finalTotal,
                              notes:
                                noteDraft[inq._id] !== undefined
                                  ? noteDraft[inq._id]
                                  : inq.notes,
                            },
                            'Custom quote & note saved!'
                          )
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#354B9F] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: 'Pending', label: 'Pending', icon: Clock },
                      { id: 'Confirmed', label: 'Confirm Order', icon: CheckCircle2 },
                      { id: 'Cancelled', label: 'Cancel', icon: XCircle },
                    ].map(({ id, label, icon: StIcon }) => (
                      <button
                        key={id}
                        type="button"
                        disabled={busyId === inq._id}
                        onClick={() =>
                          updateInquiry(inq._id, { status: id }, `Order marked ${id}.`)
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1 ${
                          inq.status === id
                            ? id === 'Confirmed'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : id === 'Cancelled'
                              ? 'bg-[#AC1F23] text-white border-[#AC1F23]'
                              : 'bg-[#FAE51E] text-[#392063] border-[#CA8A04]'
                            : 'bg-white text-zinc-700 border-zinc-300'
                        }`}
                      >
                        <StIcon className="w-3.5 h-3.5" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : customProducts.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-8 text-center space-y-2">
          <Package className="w-8 h-8 text-zinc-300 mx-auto" />
          <p className="text-sm font-bold text-[#392063]">No customized products listed yet.</p>
          <p className="text-xs text-zinc-500">
            Add products in the Products tab with Product Type set to &ldquo;Customized&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {customProducts.map((prod) => (
            <div
              key={prod._id}
              className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-zinc-100">
                <img
                  src={optimizeImageUrl(prod.imageUrl, 600)}
                  alt={prod.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#A8358F] text-white text-[10px] font-bold">
                  CUSTOM
                </span>
                {prod.itemCode ? (
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-[#392063]/90 text-[#FAE51E] text-[10px] font-mono font-bold">
                    {prod.itemCode}
                  </span>
                ) : null}
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#392063] line-clamp-2">{prod.title}</p>
                  <p className="text-[11px] text-zinc-500">
                    {prod.category?.name || 'Uncategorized'}
                    {prod.sizes?.length ? ` • Sizes: ${prod.sizes.join(', ')}` : ''}
                    {prod.materials?.length ? ` • Material: ${prod.materials.join(', ')}` : ''}
                    {prod.colors?.length ? ` • Color: ${prod.colors.join(', ')}` : ''}
                  </p>
                  <p className="text-xs text-zinc-600 line-clamp-2">{prod.description}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100">
                  <button
                    type="button"
                    disabled={busyId === prod._id}
                    onClick={() => toggleProductActive(prod)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                      prod.isActive !== false
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-zinc-100 text-zinc-600 border-zinc-300'
                    }`}
                  >
                    {prod.isActive !== false ? 'Visible on Store' : 'Hidden'}
                  </button>

                  <Link
                    to={`/product/${prod._id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#354B9F] hover:underline"
                  >
                    <span>View Live</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
