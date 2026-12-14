import { BellRing, Check, MessageCircle, Phone, X } from 'lucide-react';
import { apiRequest } from '../../services/api';

export default function ReminderAlertBox({ reminders, shopName, currency = '₹', onUpdated }) {
  if (!reminders || reminders.length === 0) return null;

  async function handleAction(id, payload) {
    await apiRequest(`/inquiries/${id}`, {
      method: 'PATCH',
      auth: true,
      body: payload,
    });
    onUpdated();
  }

  return (
    <div className="bg-[#FBEB59]/35 border-2 border-[#FAE51E] rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-2.5">
        <span className="w-9 h-9 rounded-lg bg-[#F16526] text-white flex items-center justify-center shrink-0">
          <BellRing className="w-4 h-4" />
        </span>
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#392063]">
            Follow-Up Reminder Alert ({reminders.length})
          </h2>
          <p className="text-xs text-zinc-700">
            These pending customers are due to be contacted today!
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {reminders.map((item) => {
          const cleanPhone = String(item.phone || '').replace(/[^\d]/g, '');
          const followUpMsg = encodeURIComponent(
            `Hi ${item.customerName}, following up from ${shopName || 'Tropixie Gifts'} regarding your order ${
              item.invoiceNumber || ''
            } (${item.items.map((i) => i.title).join(', ')}). Let us know if you would like to proceed!`
          );

          return (
            <div
              key={item._id}
              className="bg-white border border-[#FAE51E] rounded-xl p-3 space-y-2"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[#392063]">
                    Contact: {item.customerName}{' '}
                    <span className="font-medium text-zinc-600">({item.phone})</span>
                    {item.finalTotal > 0 ? (
                      <span className="ml-2 text-xs font-bold text-[#A8358F]">
                        {currency}
                        {item.finalTotal}
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs text-zinc-600">
                    Items: {item.items.map((i) => `${i.title} x${i.quantity}`).join(', ')}
                  </p>
                  {item.reminderNote ? (
                    <p className="text-xs font-medium text-[#F16526] mt-0.5">
                      Note: {item.reminderNote}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-1.5 shrink-0">
                  <a
                    href={`tel:${item.phone}`}
                    className="px-2.5 py-1.5 rounded-lg bg-[#392063] text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                  <a
                    href={`https://wa.me/${cleanPhone}?text=${followUpMsg}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleAction(item._id, { status: 'Confirmed' })}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Confirm</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(item._id, { reminderPreset: '7d' })}
                    className="px-2.5 py-1.5 rounded-lg bg-[#FBEB59] text-[#392063] text-xs font-semibold"
                  >
                    +1 Week
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(item._id, { reminderDismissed: true })}
                    aria-label="Dismiss alert"
                    className="px-2 py-1.5 rounded-lg bg-zinc-100 text-zinc-700 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Done</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
