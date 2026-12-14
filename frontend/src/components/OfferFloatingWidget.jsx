import { Check, Copy, Gift, Headphones, MessageCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { optimizeImageUrl } from '../services/api';

const POPUP_SESSION_KEY = 'tropixie_timed_popup_seen_v1';
const QUICK_OCCASIONS = ['Birthday', 'Anniversary', 'Couple Gift', 'Corporate', 'Custom Gift'];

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

function WhatsAppLogo({ className = 'w-7 h-7' }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.348.613 4.642 1.778 6.663L2.55 29.59l7.106-1.863A13.28 13.28 0 0 0 16.004 29.333C23.368 29.333 29.333 23.36 29.333 16S23.368 2.667 16.004 2.667Zm0 24.426a11.05 11.05 0 0 1-5.636-1.545l-.404-.24-4.217 1.106 1.125-4.11-.263-.42A11.05 11.05 0 0 1 4.91 16c0-6.118 4.977-11.094 11.094-11.094 6.118 0 11.094 4.976 11.094 11.094 0 6.117-4.976 11.093-11.094 11.093Zm6.086-8.308c-.334-.167-1.974-.974-2.28-1.086-.306-.111-.528-.167-.751.167-.223.334-.862 1.086-1.057 1.309-.195.222-.39.25-.723.083-.334-.167-1.409-.519-2.683-1.655-.992-.885-1.662-1.978-1.856-2.312-.195-.334-.021-.514.146-.68.15-.15.334-.39.501-.584.167-.195.223-.334.334-.557.111-.223.056-.418-.028-.584-.083-.167-.751-1.81-1.03-2.478-.271-.651-.546-.563-.751-.573l-.64-.011c-.223 0-.584.083-.89.417-.306.334-1.169 1.142-1.169 2.784 0 1.643 1.197 3.23 1.364 3.452.167.223 2.355 3.596 5.706 5.043.797.344 1.42.55 1.905.704.8.254 1.529.218 2.104.132.642-.096 1.974-.807 2.252-1.587.279-.78.279-1.448.195-1.587-.083-.139-.306-.222-.64-.389Z" />
    </svg>
  );
}

export default function OfferFloatingWidget({ settings, onGetDeal }) {
  const { totalCount } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hideAtBottom, setHideAtBottom] = useState(false);
  const [selectedOccasion, setSelectedOccasion] = useState('');
  const [countdown, setCountdown] = useState(() => getCountdownParts(settings?.offerEndsAt));

  const popupEnabled = Boolean(settings?.isOfferPopupActive);
  const popupType = settings?.popupType === 'sale' ? 'sale' : 'help';
  const popupTiming = settings?.popupTiming === 'start' ? 'start' : 'delay';
  const delaySeconds = Math.max(3, Math.min(300, Number(settings?.popupDelaySeconds) || 20));
  const waNum = String(settings?.whatsappNumber || '918436601135').replace(/[^\d]/g, '');

  // Hide floating WhatsApp button smoothly when scrolled to the bottom / footer area
  useEffect(() => {
    function checkScrollBottom() {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight > window.innerHeight + 60;
      const nearScrollEnd =
        scrollable && window.scrollY + window.innerHeight >= doc.scrollHeight - 140;
      const footer = document.querySelector('footer');
      const footerVisible =
        scrollable &&
        window.scrollY > 20 &&
        footer &&
        footer.getBoundingClientRect().top <= window.innerHeight - 40;

      setHideAtBottom(Boolean(nearScrollEnd || footerVisible));
    }

    checkScrollBottom();
    window.addEventListener('scroll', checkScrollBottom, { passive: true });
    window.addEventListener('resize', checkScrollBottom);
    return () => {
      window.removeEventListener('scroll', checkScrollBottom);
      window.removeEventListener('resize', checkScrollBottom);
    };
  }, []);

  // Trigger popup once per browser session based on Admin-selected timing (after delay or on start)
  useEffect(() => {
    if (!settings || !popupEnabled) return undefined;

    try {
      if (sessionStorage.getItem(POPUP_SESSION_KEY) === '1') {
        return undefined;
      }
    } catch {
      // Ignore storage errors
    }

    const waitMs = popupTiming === 'start' ? 500 : delaySeconds * 1000;
    const timer = setTimeout(() => {
      setIsOpen(true);
      try {
        sessionStorage.setItem(POPUP_SESSION_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    }, waitMs);

    return () => clearTimeout(timer);
  }, [settings, popupEnabled, popupTiming, delaySeconds]);

  // Countdown ticker only when Sale popup is open
  useEffect(() => {
    if (popupType !== 'sale' || !settings?.offerEndsAt) {
      setCountdown(null);
      return undefined;
    }
    setCountdown(getCountdownParts(settings.offerEndsAt));
    if (!isOpen) return undefined;

    const interval = setInterval(() => {
      setCountdown(getCountdownParts(settings.offerEndsAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [popupType, settings?.offerEndsAt, isOpen]);

  function handleClosePopup() {
    setIsOpen(false);
    try {
      sessionStorage.setItem(POPUP_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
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
    handleClosePopup();
    if (onGetDeal) onGetDeal();
  }

  const bottomOffsetClass = totalCount > 0 ? 'bottom-16 md:bottom-5' : 'bottom-4 md:bottom-5';
  const helpWaMessage = selectedOccasion
    ? `Hello ${settings?.shopName || 'Tropixie Gifts'}! I need help choosing a ${selectedOccasion} gift. Please assist me.`
    : `Hello ${settings?.shopName || 'Tropixie Gifts'}! I am having trouble finding the right gift — can your team help me choose?`;

  return (
    <>
      {/* Fixed Bottom-Right WhatsApp Button Only (Sale button removed; smoothly hides at scroll bottom) */}
      {waNum ? (
        <div
          aria-hidden={hideAtBottom}
          className={`fixed right-3 sm:right-5 z-40 transition-all duration-300 ease-out ${bottomOffsetClass} ${
            hideAtBottom
              ? 'opacity-0 translate-y-6 scale-90 pointer-events-none'
              : 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          }`}
        >
          <a
            href={`https://wa.me/${waNum}?text=${encodeURIComponent(
              `Hello ${settings?.shopName || 'Tropixie Gifts'}! I have a question about a gift.`
            )}`}
            tabIndex={hideAtBottom ? -1 : undefined}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            title="Chat on WhatsApp"
            className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white border-2 border-white shadow-lg flex items-center justify-center hover:opacity-95 transition-transform duration-200 hover:scale-105"
          >
            <WhatsAppLogo className="w-7 h-7 sm:w-8 sm:h-8" />
          </a>
        </div>
      ) : null}

      {/* Timed Gift Help / Sale Popup Modal */}
      {isOpen && popupEnabled ? (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-3 sm:p-4"
          onClick={handleClosePopup}
        >
          {popupType === 'sale' ? (
            /* Sale Offer Popup Mode */
            <div
              className="relative w-full max-w-2xl rounded-2xl overflow-hidden border border-[#FAE51E]/60 bg-[#392063] text-white shadow-2xl grid grid-cols-1 sm:grid-cols-2"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={handleClosePopup}
                aria-label="Close popup"
                className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white border border-white/20 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="aspect-[16/10] sm:aspect-auto bg-[#A8358F]/30 relative overflow-hidden">
                {settings?.offerImageUrl ? (
                  <img
                    src={optimizeImageUrl(settings.offerImageUrl, 800)}
                    alt={settings.offerTitle || 'Special Offer'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[180px] flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#A8358F] to-[#392063] text-center">
                    <Gift className="w-14 h-14 text-[#FAE51E] mb-2" />
                    <span className="text-xs font-bold uppercase tracking-widest text-[#FBEB59]">
                      {settings?.shopName || 'Tropixie Gifts'}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  {settings?.offerBadge ? (
                    <span className="inline-block px-3 py-1 rounded-full bg-[#F16526] text-white text-[11px] font-bold tracking-wide">
                      {settings.offerBadge}
                    </span>
                  ) : null}

                  {settings?.offerTitle ? (
                    <h2 className="text-xl sm:text-2xl font-extrabold italic text-[#FAE51E] leading-tight">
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
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 border border-[#FAE51E]/50 text-xs font-mono font-bold text-[#FBEB59] hover:bg-white/15"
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
                    className="w-full min-h-[44px] rounded-full bg-gradient-to-r from-[#FAE51E] to-[#F79535] text-[#392063] font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-md hover:opacity-95"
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
          ) : (
            /* Customer Service Gift Concierge Help Popup Mode */
            <div
              className="relative w-full max-w-md rounded-2xl overflow-hidden border-2 border-[#FAE51E] bg-white text-[#392063] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-[#392063] px-5 py-4 border-b-4 border-[#A8358F] flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[#FAE51E] text-[#392063] flex items-center justify-center shrink-0">
                    <Headphones className="w-5 h-5" />
                  </span>
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded-full bg-[#A8358F] text-white text-[10px] font-bold uppercase tracking-wide">
                      {settings?.helpBadge || 'Need Help Choosing?'}
                    </span>
                    <h2 className="text-base sm:text-lg font-extrabold text-white mt-0.5 leading-snug">
                      {settings?.helpTitle || 'Having trouble finding the right gift?'}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClosePopup}
                  aria-label="Close help popup"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  {settings?.helpMessage ||
                    'Tell us the occasion, budget, or person — our customer service team will help you pick the perfect gift on WhatsApp!'}
                </p>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    Pick an occasion (optional):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_OCCASIONS.map((occ) => (
                      <button
                        key={occ}
                        type="button"
                        onClick={() =>
                          setSelectedOccasion((prev) => (prev === occ ? '' : occ))
                        }
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                          selectedOccasion === occ
                            ? 'bg-[#392063] text-[#FAE51E] border-[#392063]'
                            : 'bg-zinc-50 text-[#392063] border-zinc-200 hover:border-[#A8358F]'
                        }`}
                      >
                        {occ}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  {waNum ? (
                    <a
                      href={`https://wa.me/${waNum}?text=${encodeURIComponent(helpWaMessage)}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={handleClosePopup}
                      className="w-full min-h-[46px] rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-zinc-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{settings?.helpCtaText || 'Chat with Customer Service'}</span>
                    </a>
                  ) : null}

                  <button
                    type="button"
                    onClick={handleClosePopup}
                    className="w-full py-2 text-xs font-semibold text-zinc-500 hover:text-[#392063]"
                  >
                    No thanks, I&apos;ll keep browsing
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </>
  );
}
