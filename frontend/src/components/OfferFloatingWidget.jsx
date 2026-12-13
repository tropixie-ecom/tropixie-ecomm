import { Check, Copy, Gift, MessageCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { optimizeImageUrl } from '../services/api';

const SEEN_KEY = 'tropixie_offer_popup_seen_v1';

function getCountdownParts(targetDate) {
  if (!targetDate) return null;
  const diff = new Date(targetDate).getTime() - Date.now();
  if (!Number.isFinite(diff) || diff <= 0) return null;

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export default function OfferFloatingWidget({ settings, onGetDeal }) {
  const { totalCount } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(() => getCountdownParts(settings?.offerEndsAt));

  const offerActive = Boolean(settings?.isOfferPopupActive);
  const waNum = String(settings?.whatsappNumber || '918436601135').replace(/[^\d]/g, '');

  // Auto-open offer popup once per session when an offer is active
  useEffect(() => {
    if (!offerActive) return undefined;
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return undefined;
      const timer = setTimeout(() => {
        setIsOpen(true);
        sessionStorage.setItem(SEEN_KEY, '1');
      }, 900);
      return () => clearTimeout(timer);
    } catch {
      return undefined;
    }
  }, [offerActive]);

  // Live countdown ticker when popup is open and end date is set
  useEffect(() => {
    if (!offerActive || !settings?.offerEndsAt) {
      setCountdown(null);
      return undefined;
    }
    setCountdown(getCountdownParts(settings.offerEndsAt));
    if (!isOpen) return undefined;

    const interval = setInterval(() => {
      setCountdown(getCountdownParts(settings.offerEndsAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [offerActive, settings?.offerEndsAt, isOpen]);

  function handleClose() {
    setIsOpen(false);
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      // ignore
    }
  }

  function handleCopyCode() {
    if (!settings?.offerPromoCode) return;
    navigator.clipboard?.writeText(settings.offerPromoCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDealClick() {
    if (settings?.offerPromoCode) {
      navigator.clipboard?.writeText(settings.offerPromoCode).catch(() => {});
    }
    handleClose();
    if (onGetDeal) onGetDeal();
  }

  const bottomOffsetClass = totalCount > 0 ? 'bottom-16 md:bottom-5' : 'bottom-4 md:bottom-5';

  return (
    <>
      {/* Fixed Bottom-Right Floating Stack: Offer Circle Above WhatsApp Circle */}
      <div className={`fixed right-3 sm:right-5 z-40 flex flex-col items-center gap-2.5 ${bottomOffsetClass}`}>
        {offerActive ? (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="View Special Offer"
            title="Special Offer"
            className="relative w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#811F69] text-[#FCD829] border-2 border-[#FCD829] shadow-lg flex items-center justify-center hover:bg-[#9b277f]"
          >
            <Gift className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="absolute -top-1.5 -left-1.5 px-1.5 py-0.5 text-[9px] font-extrabold uppercase bg-[#F26727] text-white rounded-full border border-white">
              Sale
            </span>
          </button>
        ) : null}

        {waNum ? (
          <a
            href={`https://wa.me/${waNum}?text=${encodeURIComponent(
              `Hello ${settings?.shopName || 'Tropixie Gifts'}! I have a question about a gift.`
            )}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            title="Chat on WhatsApp"
            className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white border-2 border-white shadow-lg flex items-center justify-center hover:opacity-95"
          >
            <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7 fill-current" />
          </a>
        ) : null}
      </div>

      {/* Special Offer Popup Modal */}
      {isOpen && offerActive ? (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-3 sm:p-4"
          onClick={handleClose}
        >
          <div
            className="relative w-full max-w-2xl rounded-2xl overflow-hidden border border-[#FBBB33]/60 bg-[#141628] text-white shadow-2xl grid grid-cols-1 sm:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close offer popup"
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white border border-white/20 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Visual Image */}
            <div className="aspect-[16/10] sm:aspect-auto bg-[#811F69]/30 relative overflow-hidden">
              {settings?.offerImageUrl ? (
                <img
                  src={optimizeImageUrl(settings.offerImageUrl, 800)}
                  alt={settings.offerTitle || 'Special Offer'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[180px] flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#811F69] to-[#141628] text-center">
                  <Gift className="w-14 h-14 text-[#FCD829] mb-2" />
                  <span className="text-xs font-bold uppercase tracking-widest text-[#FDEA93]">
                    {settings?.shopName || 'Tropixie Gifts'}
                  </span>
                </div>
              )}
            </div>

            {/* Right Offer Content & Countdown */}
            <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                {settings?.offerBadge ? (
                  <span className="inline-block px-3 py-1 rounded-full bg-[#F26727] text-white text-[11px] font-bold tracking-wide">
                    {settings.offerBadge}
                  </span>
                ) : null}

                {settings?.offerTitle ? (
                  <h2 className="text-xl sm:text-2xl font-extrabold italic text-[#FCD829] leading-tight">
                    {settings.offerTitle}
                  </h2>
                ) : null}

                {settings?.offerHighlight ? (
                  <p className="text-sm sm:text-base font-bold text-white leading-snug">
                    {settings.offerHighlight}
                  </p>
                ) : null}

                {settings?.offerDescription ? (
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {settings.offerDescription}
                  </p>
                ) : null}

                {settings?.offerPromoCode ? (
                  <div className="pt-0.5">
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 border border-[#FBBB33]/50 text-xs font-mono font-bold text-[#FDEA93] hover:bg-white/15"
                    >
                      <span>CODE: {settings.offerPromoCode}</span>
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                ) : null}

                {/* Live Countdown */}
                {countdown ? (
                  <div className="pt-1 space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-300">
                      Offer Ends In
                    </p>
                    <div className="flex items-center gap-2">
                      {[
                        { val: countdown.days, unit: 'd' },
                        { val: countdown.hours, unit: 'h' },
                        { val: countdown.minutes, unit: 'm' },
                        { val: countdown.seconds, unit: 's' },
                      ].map((slot) => (
                        <div key={slot.unit} className="flex items-baseline gap-1">
                          <span className="px-2 py-1 rounded-md bg-black/55 border border-white/15 font-mono text-sm sm:text-base font-extrabold text-white tracking-wider">
                            {slot.val}
                          </span>
                          <span className="text-[11px] font-semibold text-zinc-400">
                            {slot.unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={handleDealClick}
                  className="w-full min-h-[44px] rounded-full bg-gradient-to-r from-[#FBBB33] to-[#F48F30] text-[#141628] font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-md hover:opacity-95"
                >
                  {settings?.offerCtaText || 'GET THE DEAL'}
                </button>
                {settings?.offerEndsAt ? (
                  <p className="text-[10px] text-center text-zinc-400 uppercase tracking-wide">
                    Ends {new Date(settings.offerEndsAt).toLocaleString()}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
