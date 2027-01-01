import { Check, Copy, Gift, Headphones, MessageCircle, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { apiRequest, optimizeImageUrl } from '../services/api';
import { getStorefrontCache } from '../services/cache';

// Recorded once per browser page load / refresh.
// SPA route changes never reset this countdown; refreshing the website resets both timers.
const PAGE_LOAD_MONOTONIC_MS =
  typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : 0;
const PAGE_LOAD_EPOCH_MS = Date.now();

const QUICK_OCCASIONS = ['Birthday', 'Anniversary', 'Couple Gift', 'Corporate', 'Custom Gift'];

function getElapsedSinceLoadMs() {
  const epochElapsed = Date.now() - PAGE_LOAD_EPOCH_MS;
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    const monoElapsed = performance.now() - PAGE_LOAD_MONOTONIC_MS;
    return Math.max(0, monoElapsed, epochElapsed);
  }
  return Math.max(0, epochElapsed);
}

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

function resolvePopupConfig(settings) {
  if (!settings) {
    return {
      helpActive: false,
      helpDelayMs: 0,
      saleActive: false,
      saleDelayMs: 0,
    };
  }

  const helpActive =
    settings.isHelpPopupActive !== undefined
      ? Boolean(settings.isHelpPopupActive)
      : Boolean(settings.isOfferPopupActive && settings.popupType !== 'sale');

  const saleActive =
    settings.isSalePopupActive !== undefined
      ? Boolean(settings.isSalePopupActive)
      : Boolean(settings.isOfferPopupActive && settings.popupType === 'sale');

  const rawHelpMins =
    settings.helpPopupDelayMinutes !== undefined
      ? Number(settings.helpPopupDelayMinutes)
      : settings.popupTiming === 'start'
      ? 0
      : Math.max(0, Number(settings.popupDelaySeconds ?? 120) / 60);

  const rawSaleMins =
    settings.offerPopupDelayMinutes !== undefined
      ? Number(settings.offerPopupDelayMinutes)
      : settings.popupTiming === 'start'
      ? 0
      : Math.max(0, Number(settings.popupDelaySeconds ?? 300) / 60);

  const helpDelayMins = Number.isFinite(rawHelpMins) && rawHelpMins >= 0 ? rawHelpMins : 0;
  const saleDelayMins = Number.isFinite(rawSaleMins) && rawSaleMins >= 0 ? rawSaleMins : 0;

  return {
    helpActive,
    helpDelayMs: Math.round(helpDelayMins * 60 * 1000),
    saleActive,
    saleDelayMs: Math.round(saleDelayMins * 60 * 1000),
  };
}

function WhatsAppLogo({ className = 'w-7 h-7' }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.348.613 4.642 1.778 6.663L2.55 29.59l7.106-1.863A13.28 13.28 0 0 0 16.004 29.333C23.368 29.333 29.333 23.36 29.333 16S23.368 2.667 16.004 2.667Zm0 24.426a11.05 11.05 0 0 1-5.636-1.545l-.404-.24-4.217 1.106 1.125-4.11-.263-.42A11.05 11.05 0 0 1 4.91 16c0-6.118 4.977-11.094 11.094-11.094 6.118 0 11.094 4.976 11.094 11.094 0 6.117-4.976 11.093-11.094 11.093Zm6.086-8.308c-.334-.167-1.974-.974-2.28-1.086-.306-.111-.528-.167-.751.167-.223.334-.862 1.086-1.057 1.309-.195.222-.39.25-.723.083-.334-.167-1.409-.519-2.683-1.655-.992-.885-1.662-1.978-1.856-2.312-.195-.334-.021-.514.146-.68.15-.15.334-.39.501-.584.167-.195.223-.334.334-.557.111-.223.056-.418-.028-.584-.083-.167-.751-1.81-1.03-2.478-.271-.651-.546-.563-.751-.573l-.64-.011c-.223 0-.584.083-.89.417-.306.334-1.169 1.142-1.169 2.784 0 1.643 1.197 3.23 1.364 3.452.167.223 2.355 3.596 5.706 5.043.797.344 1.42.55 1.905.704.8.254 1.529.218 2.104.132.642-.096 1.974-.807 2.252-1.587.279-.78.279-1.448.195-1.587-.083-.139-.306-.222-.64-.389Z" />
    </svg>
  );
}

export default function OfferFloatingWidget() {
  const location = useLocation();
  const navigate = useNavigate();
  const { totalCount } = useCart();

  const [settings, setSettings] = useState(() => getStorefrontCache()?.data?.settings || null);
  const [settingsReady, setSettingsReady] = useState(false);

  // Queue holds popups whose allocated time has strictly arrived (e.g. ['help'], ['sale'], or ['help', 'sale'])
  const [popupQueue, setPopupQueue] = useState([]);
  const [copied, setCopied] = useState(false);
  const [hideAtBottom, setHideAtBottom] = useState(false);
  const [selectedOccasion, setSelectedOccasion] = useState('');
  const [countdown, setCountdown] = useState(null);

  const firedRef = useRef({ help: false, sale: false });
  const isAdminRoute = location.pathname.startsWith('/admin');
  const activePopup = popupQueue[0] || null;

  const fetchSettings = useCallback(async () => {
    try {
      const fresh = await apiRequest('/settings');
      if (fresh) {
        setSettings(fresh);
      }
    } catch {
      // Keep cached settings if backend is temporarily unreachable
    } finally {
      setSettingsReady(true);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
    function handleSettingsUpdated() {
      fetchSettings();
    }
    window.addEventListener('tropixie:settings-updated', handleSettingsUpdated);
    return () => window.removeEventListener('tropixie:settings-updated', handleSettingsUpdated);
  }, [fetchSettings]);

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
  }, [location.pathname]);

  // Strict wall-clock scheduler anchored to initial website load time.
  // Both Support ('help') and Offer ('sale') popups operate independently and can both be enabled.
  useEffect(() => {
    if (!settingsReady || !settings || isAdminRoute) return undefined;

    const { helpActive, helpDelayMs, saleActive, saleDelayMs } = resolvePopupConfig(settings);
    const timers = [];

    function enqueue(type) {
      if (firedRef.current[type]) return;
      firedRef.current[type] = true;
      setPopupQueue((prev) => (prev.includes(type) ? prev : [...prev, type]));
    }

    function scheduleExact(type, targetMs) {
      if (firedRef.current[type]) return;
      const remaining = targetMs - getElapsedSinceLoadMs();
      if (remaining <= 0) {
        enqueue(type);
        return;
      }
      const id = setTimeout(() => {
        // Re-check strictly in case the browser woke up a few ms early
        const stillLeft = targetMs - getElapsedSinceLoadMs();
        if (stillLeft > 0) {
          scheduleExact(type, targetMs);
        } else {
          enqueue(type);
        }
      }, remaining);
      timers.push(id);
    }

    function checkAllDue() {
      const elapsed = getElapsedSinceLoadMs();
      if (helpActive && !firedRef.current.help && elapsed >= helpDelayMs) {
        enqueue('help');
      }
      if (saleActive && !firedRef.current.sale && elapsed >= saleDelayMs) {
        enqueue('sale');
      }
    }

    // Order equal-time popups cleanly (help first, then sale queued right after it closes)
    if (helpActive) scheduleExact('help', helpDelayMs);
    if (saleActive) scheduleExact('sale', saleDelayMs);

    // Heartbeat guard + visibility/focus catch-up so sleeping/background tabs never fire late
    const heartbeat = setInterval(checkAllDue, 500);
    document.addEventListener('visibilitychange', checkAllDue);
    window.addEventListener('focus', checkAllDue);

    return () => {
      timers.forEach((id) => clearTimeout(id));
      clearInterval(heartbeat);
      document.removeEventListener('visibilitychange', checkAllDue);
      window.removeEventListener('focus', checkAllDue);
    };
  }, [settingsReady, settings, isAdminRoute]);

  // Offer end-date countdown ticker when the Offer popup is open
  useEffect(() => {
    if (activePopup !== 'sale' || !settings?.offerEndsAt) {
      setCountdown(null);
      return undefined;
    }
    setCountdown(getCountdownParts(settings.offerEndsAt));
    const interval = setInterval(() => {
      setCountdown(getCountdownParts(settings.offerEndsAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [activePopup, settings?.offerEndsAt]);

  function handleClosePopup() {
    setPopupQueue((prev) => prev.slice(1));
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
    navigate('/shop?sale=true');
  }

  if (isAdminRoute) return null;

  const waNum = String(settings?.whatsappNumber || '918436601135').replace(/[^\d]/g, '');
  const bottomOffsetClass =
    location.pathname === '/' && totalCount > 0
      ? 'bottom-[120px] md:bottom-5'
      : 'bottom-[66px] md:bottom-5';
  const helpWaMessage = selectedOccasion
    ? `Hello ${settings?.shopName || 'Tropixie Gifts'}! I need help choosing a ${selectedOccasion} gift. Please assist me.`
    : `Hello ${settings?.shopName || 'Tropixie Gifts'}! I am having trouble finding the right gift — can your team help me choose?`;

  return (
    <>
      {/* Fixed Bottom-Right WhatsApp Button (smoothly hides at scroll bottom) */}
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

      {/* Strict Timed Popup Modal (Support & Offer queue cleanly without overlapping) */}
      {activePopup ? (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-3 sm:p-4"
          onClick={handleClosePopup}
        >
          {activePopup === 'sale' ? (
            /* Offer / Sale Popup */
            <div
              className="relative w-full max-w-2xl rounded-3xl overflow-hidden border border-[#FAE51E]/60 bg-[#392063] text-white shadow-2xl grid grid-cols-1 sm:grid-cols-2"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={handleClosePopup}
                aria-label="Close offer popup"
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
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#FAE51E] leading-tight">
                      {settings.offerTitle}
                    </h2>
                  ) : null}

                  {settings?.offerHighlight ? (
                    <p className="text-sm sm:text-base font-bold text-white leading-snug">
                      {settings.offerHighlight}
                    </p>
                  ) : null}

                  {settings?.offerDescription ? (
                    <p className="text-xs text-zinc-200 leading-relaxed">
                      {settings.offerDescription}
                    </p>
                  ) : null}

                  {settings?.offerPromoCode ? (
                    <div className="pt-0.5">
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-[#FAE51E]/50 text-xs font-mono font-bold text-[#FBEB59] hover:bg-white/15"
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
                    <p className="text-[10px] text-center text-zinc-300">
                      Ends {new Date(settings.offerEndsAt).toLocaleString()}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          ) : (
            /* Customer Support / Gift Help Popup */
            <div
              className="relative w-full max-w-md rounded-3xl overflow-hidden border-2 border-[#FAE51E] bg-white text-[#392063] shadow-2xl"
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
                  <p className="text-[11px] font-bold text-zinc-500">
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
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                          selectedOccasion === occ
                            ? 'bg-[#392063] text-[#FAE51E] border-[#392063]'
                            : 'bg-[#FFFBF5] text-[#392063] border-[#e7d6ec] hover:border-[#A8358F]'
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
                      className="w-full min-h-[46px] rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-zinc-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm"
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
