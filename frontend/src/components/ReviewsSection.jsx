import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { optimizeImageUrl } from '../services/api';
import SectionHeading from './SectionHeading';

export default function ReviewsSection({ reviews }) {
  const [fullscreenIdx, setFullscreenIdx] = useState(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const offsetRef = useRef(0);
  const nudgeRef = useRef(0);
  const hoveredRef = useRef(false);
  const fullscreenOpenRef = useRef(false);
  const touchStartXRef = useRef(null);

  const count = reviews?.length || 0;

  const ringItems = useMemo(() => {
    if (!reviews || reviews.length === 0) return [];
    if (reviews.length === 1) return [{ review: reviews[0], originalIdx: 0 }];
    const copies = Math.max(1, Math.ceil(13 / reviews.length));
    const list = [];
    for (let c = 0; c < copies; c += 1) {
      for (let idx = 0; idx < reviews.length; idx += 1) {
        list.push({ review: reviews[idx], originalIdx: idx });
      }
    }
    return list;
  }, [reviews]);

  useEffect(() => {
    fullscreenOpenRef.current = fullscreenIdx !== null;
  }, [fullscreenIdx]);

  // Continuous 60fps depth-scale Coverflow animation (zero per-frame React re-renders)
  useEffect(() => {
    if (count <= 1 || ringItems.length === 0) return undefined;

    const total = ringItems.length;
    let rafId = null;
    let lastTime = performance.now();

    function focusAt(d) {
      const absD = Math.abs(d);
      return absD < 3.0 ? Math.pow(1 - absD / 3.0, 1.6) : 0;
    }

    function scaleAt(d) {
      return 0.68 + 0.46 * focusAt(d);
    }

    function layoutCards() {
      const stage = stageRef.current;
      if (!stage) return;
      const stageWidth = stage.clientWidth;
      const baseW = stageWidth < 640 ? 196 : stageWidth < 1024 ? 230 : 264;
      const gap = stageWidth < 640 ? 14 : stageWidth < 1024 ? 18 : 22;

      // Precompute C1-smooth positions so edge-to-edge gap is equal between every adjacent pair
      const maxK = 6;
      const pos = [0];
      const slope = [baseW * scaleAt(0) + gap];
      for (let k = 0; k < maxK; k += 1) {
        const nextSlope = baseW * scaleAt(k + 1) + gap;
        slope.push(nextSlope);
        pos.push(pos[k] + (slope[k] + nextSlope) / 2);
      }

      for (let i = 0; i < total; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;

        let d = i - offsetRef.current;
        if (d > total / 2) d -= total;
        if (d < -total / 2) d += total;

        const absD = Math.abs(d);
        if (absD > 4.2) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          el.style.visibility = 'hidden';
          continue;
        }

        const focus = focusAt(d);
        const scale = 0.68 + 0.46 * focus;

        const k = Math.min(maxK - 1, Math.floor(absD));
        const t = absD - k;
        const t2 = t * t;
        const t3 = t2 * t;
        const xAbs =
          (2 * t3 - 3 * t2 + 1) * pos[k] +
          (t3 - 2 * t2 + t) * slope[k] +
          (-2 * t3 + 3 * t2) * pos[k + 1] +
          (t3 - t2) * slope[k + 1];
        const tx = (d < 0 ? -1 : 1) * xAbs;
        const z = Math.max(1, Math.min(35, Math.round(35 - absD * 7)));

        el.style.visibility = 'visible';
        el.style.opacity = absD > 3.5 ? String(Math.max(0, 1 - (absD - 3.5) / 0.7)) : '1';
        el.style.pointerEvents = 'auto';
        el.style.zIndex = String(z);
        el.style.width = `${baseW}px`;
        el.style.transform = `translate3d(calc(-50% + ${tx.toFixed(2)}px), -50%, 0) scale(${scale.toFixed(4)})`;
        el.style.boxShadow = `0 ${Math.round(8 + 16 * focus)}px ${Math.round(
          18 + 26 * focus
        )}px rgba(45, 25, 18, ${(0.1 + 0.14 * focus).toFixed(3)})`;
      }
    }

    function tick(now) {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (Math.abs(nudgeRef.current) > 0.001) {
        const step = nudgeRef.current * Math.min(1, dt * 10);
        offsetRef.current += step;
        nudgeRef.current -= step;
      } else if (hoveredRef.current && !fullscreenOpenRef.current) {
        // Gently center the nearest card in foreground while hovered
        const snapDelta = Math.round(offsetRef.current) - offsetRef.current;
        if (Math.abs(snapDelta) > 0.001) {
          offsetRef.current += snapDelta * Math.min(1, dt * 8);
        }
      } else if (!fullscreenOpenRef.current) {
        // Gentle right-to-left scrolling
        offsetRef.current += dt * 0.28;
      }

      offsetRef.current = ((offsetRef.current % total) + total) % total;
      layoutCards();
      rafId = requestAnimationFrame(tick);
    }

    layoutCards();
    rafId = requestAnimationFrame(tick);
    window.addEventListener('resize', layoutCards);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', layoutCards);
    };
  }, [count, ringItems.length]);

  // Keyboard navigation & Escape close for fullscreen lightbox
  useEffect(() => {
    if (fullscreenIdx === null) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKey(e) {
      if (e.key === 'Escape') {
        setFullscreenIdx(null);
      } else if (e.key === 'ArrowRight' && count > 1) {
        setFullscreenIdx((prev) => (prev + 1) % count);
      } else if (e.key === 'ArrowLeft' && count > 1) {
        setFullscreenIdx((prev) => (prev - 1 + count) % count);
      }
    }

    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [fullscreenIdx, count]);

  const handleArrow = useCallback((dir) => {
    const currentTarget = offsetRef.current + nudgeRef.current;
    nudgeRef.current = Math.round(currentTarget) + dir - offsetRef.current;
  }, []);

  const handleTouchStart = useCallback((e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  }, []);

  const handleTouchEnd = useCallback(
    (e) => {
      if (touchStartXRef.current === null) return;
      const endX = e.changedTouches?.[0]?.clientX;
      if (typeof endX !== 'number') return;
      const diff = touchStartXRef.current - endX;
      touchStartXRef.current = null;
      if (Math.abs(diff) >= 40) {
        handleArrow(diff > 0 ? 1 : -1);
      }
    },
    [handleArrow]
  );

  if (!reviews || count === 0) return null;

  const activeReview = fullscreenIdx !== null ? reviews[fullscreenIdx] : null;

  return (
    <section className="w-full bg-[#F4F6F1] py-8 sm:py-10">
      <div className="px-3 sm:px-6 lg:px-10">
        <SectionHeading
          title="Happy Customers"
          subtitle="Real WhatsApp reviews — use arrows or tap any review to view fullscreen"
        />
      </div>

      {count === 1 ? (
        <div className="px-4 flex justify-center">
          <button
            type="button"
            onClick={() => setFullscreenIdx(0)}
            className="group w-72 sm:w-80 rounded-[18px] tropixie-card-frame-interactive text-left"
          >
            <div className="w-full bg-white rounded-[16px] overflow-hidden flex flex-col">
              <div className="relative aspect-[3/4] bg-[#EFF3EB] w-full overflow-hidden">
                <img
                  src={optimizeImageUrl(reviews[0].imageUrl, 800)}
                  alt={
                    reviews[0].customerName
                      ? `Review from ${reviews[0].customerName}`
                      : 'WhatsApp review'
                  }
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-white/95 text-[#26331F] flex items-center justify-center shadow-md opacity-90 group-hover:scale-105 transition-transform">
                  <Maximize2 className="w-4 h-4" />
                </span>
              </div>
              {(reviews[0].customerName || reviews[0].note) && (
                <div className="p-3.5 sm:p-4">
                  {reviews[0].customerName ? (
                    <p className="text-base font-extrabold text-[#26331F] truncate">
                      {reviews[0].customerName}
                    </p>
                  ) : null}
                  {reviews[0].note ? (
                    <p className="text-xs sm:text-sm text-[#4D5D43] line-clamp-3 mt-1 leading-snug">
                      {reviews[0].note}
                    </p>
                  ) : null}
                </div>
              )}
            </div>
          </button>
        </div>
      ) : (
        <div
          className="relative z-10 isolate w-full overflow-hidden select-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onMouseEnter={() => {
            hoveredRef.current = true;
          }}
          onMouseLeave={() => {
            hoveredRef.current = false;
          }}
        >
          {/* Left Arrow Control */}
          <button
            type="button"
            onClick={() => handleArrow(-1)}
            aria-label="Previous review"
            className="absolute left-2 sm:left-5 lg:left-8 top-1/2 -translate-y-1/2 z-[38] w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/95 hover:bg-[#4F6043] text-[#26331F] hover:text-white border border-[#B5C2AA] shadow-lg flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Right Arrow Control */}
          <button
            type="button"
            onClick={() => handleArrow(1)}
            aria-label="Next review"
            className="absolute right-2 sm:right-5 lg:right-8 top-1/2 -translate-y-1/2 z-[38] w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/95 hover:bg-[#4F6043] text-[#26331F] hover:text-white border border-[#B5C2AA] shadow-lg flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* 3D Foreground-Focus Stage */}
          <div
            ref={stageRef}
            className="relative w-full h-[465px] sm:h-[540px] lg:h-[600px]"
          >
            {ringItems.map(({ review, originalIdx }, idx) => (
              <button
                key={`${review._id || 'rev'}-${idx}`}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => setFullscreenIdx(originalIdx)}
                aria-label={
                  review.customerName
                    ? `Enlarge review from ${review.customerName}`
                    : 'Enlarge customer review'
                }
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  willChange: 'transform, opacity',
                }}
                className="group rounded-[20px] tropixie-card-frame text-left cursor-pointer focus:outline-none"
              >
                <div className="w-full bg-white rounded-[18px] overflow-hidden flex flex-col">
                  <div className="relative aspect-[3/4] bg-[#EFF3EB] w-full shrink-0 overflow-hidden">
                    <img
                      src={optimizeImageUrl(review.imageUrl, 800)}
                      alt={
                        review.customerName
                          ? `Review from ${review.customerName}`
                          : 'WhatsApp review'
                      }
                      decoding="async"
                      draggable={false}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 text-[#26331F] border border-[#D2DCC9] flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-4 h-4" />
                    </span>
                  </div>
                  {(review.customerName || review.note) && (
                    <div className="p-3 sm:p-4 h-[98px] sm:h-[108px] overflow-hidden">
                      {review.customerName ? (
                        <p className="text-sm sm:text-base font-extrabold text-[#26331F] truncate">
                          {review.customerName}
                        </p>
                      ) : null}
                      {review.note ? (
                        <p className="text-xs sm:text-sm text-[#4D5D43] line-clamp-3 mt-1 leading-snug">
                          {review.note}
                        </p>
                      ) : null}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox Viewer */}
      {activeReview ? (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setFullscreenIdx(null)}
        >
          <button
            type="button"
            onClick={() => setFullscreenIdx(null)}
            aria-label="Close fullscreen review"
            className="fixed top-4 right-4 z-50 w-11 h-11 rounded-full bg-white text-[#26331F] hover:bg-[#4F6043] hover:text-white flex items-center justify-center shadow-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {count > 1 ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFullscreenIdx((prev) => (prev - 1 + count) % count);
                }}
                aria-label="Previous fullscreen review"
                className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 z-50 w-11 h-11 rounded-full bg-white/95 hover:bg-[#4F6043] text-[#26331F] hover:text-white flex items-center justify-center shadow-lg transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFullscreenIdx((prev) => (prev + 1) % count);
                }}
                aria-label="Next fullscreen review"
                className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-50 w-11 h-11 rounded-full bg-white/95 hover:bg-[#4F6043] text-[#26331F] hover:text-white flex items-center justify-center shadow-lg transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          ) : null}

          <div
            className="relative max-w-4xl w-full max-h-[92vh] flex flex-col items-center justify-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={optimizeImageUrl(activeReview.imageUrl, 1600)}
              alt={
                activeReview.customerName
                  ? `Review from ${activeReview.customerName}`
                  : 'Customer WhatsApp review'
              }
              className="max-w-full max-h-[78vh] w-auto object-contain rounded-2xl shadow-2xl bg-zinc-950"
            />
            {(activeReview.customerName || activeReview.note) && (
              <div className="w-full max-w-xl bg-white rounded-2xl px-4 py-3 text-center shadow-lg">
                {activeReview.customerName ? (
                  <p className="text-base font-extrabold text-[#26331F]">
                    {activeReview.customerName}
                  </p>
                ) : null}
                {activeReview.note ? (
                  <p className="text-xs sm:text-sm text-[#4D5D43] mt-1">{activeReview.note}</p>
                ) : null}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
