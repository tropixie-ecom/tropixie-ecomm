import { ArrowLeft, ChevronLeft, ChevronRight, MessageSquareQuote, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CartDrawer from '../components/CartDrawer';
import CustomerLoginModal from '../components/CustomerLoginModal';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import OfferFloatingWidget from '../components/OfferFloatingWidget';
import WishlistDrawer from '../components/WishlistDrawer';
import { apiRequest, optimizeImageUrl } from '../services/api';
import { getStorefrontCache } from '../services/cache';

export default function ReviewsPage() {
  const cached = useMemo(() => getStorefrontCache()?.data || null, []);
  const [settings, setSettings] = useState(() => cached?.settings || null);
  const [reviews, setReviews] = useState(() => cached?.reviews || []);
  const [loading, setLoading] = useState(() => !cached?.reviews);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    Promise.all([apiRequest('/settings'), apiRequest('/reviews')])
      .then(([setRes, revRes]) => {
        if (!active) return;
        setSettings(setRes);
        setReviews(revRes);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeReview = activeIndex >= 0 ? reviews[activeIndex] : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5] overflow-x-clip">
      <Navbar settings={settings} />

      <main className="flex-1 w-full px-2 sm:px-6 lg:px-10 py-5 sm:py-7 space-y-5">
        <div className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#811F69] hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <h1 className="text-lg sm:text-2xl font-extrabold text-[#141628]">
              Customer Reviews &amp; WhatsApp Feedback
            </h1>
            <p className="text-xs text-zinc-500">
              Verified screenshots from happy Tropixie customers — tap any image to zoom (
              {reviews.length} reviews)
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-lg bg-zinc-200" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center space-y-2">
            <MessageSquareQuote className="w-10 h-10 text-zinc-300 mx-auto" />
            <p className="text-sm font-bold text-[#141628]">No customer review screenshots yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 auto-rows-fr">
            {reviews.map((review, idx) => (
              <button
                key={review._id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="h-full bg-white rounded-lg border border-zinc-200 overflow-hidden text-left flex flex-col"
              >
                <div className="aspect-[3/4] bg-zinc-100 w-full">
                  <img
                    src={optimizeImageUrl(review.imageUrl, 600)}
                    alt={
                      review.customerName ? `Review from ${review.customerName}` : 'WhatsApp review'
                    }
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
                {(review.customerName || review.note) && (
                  <div className="p-2 sm:p-2.5 flex-1">
                    {review.customerName ? (
                      <p className="text-xs font-semibold text-zinc-900 truncate">
                        {review.customerName}
                      </p>
                    ) : null}
                    {review.note ? (
                      <p className="text-[11px] text-zinc-600 line-clamp-2 mt-0.5">{review.note}</p>
                    ) : null}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </main>

      <Footer settings={settings} />
      <CartDrawer settings={settings} />
      <WishlistDrawer settings={settings} />
      <CustomerLoginModal memberDiscountPercent={settings?.memberDiscountPercent ?? 10} />
      <OfferFloatingWidget settings={settings} />

      {/* Tap-to-zoom lightbox with Prev/Next */}
      {activeReview ? (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3"
          onClick={() => setActiveIndex(-1)}
        >
          <div
            className="relative max-w-md w-full bg-white rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(-1)}
              aria-label="Close review"
              className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white text-zinc-900 border border-zinc-200 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            {reviews.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + reviews.length) % reviews.length)
                  }
                  aria-label="Previous review"
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 text-zinc-900 border border-zinc-200 flex items-center justify-center shadow"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % reviews.length)}
                  aria-label="Next review"
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 text-zinc-900 border border-zinc-200 flex items-center justify-center shadow"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            ) : null}

            <img
              src={optimizeImageUrl(activeReview.imageUrl, 1000)}
              alt="Customer WhatsApp review"
              className="w-full max-h-[80vh] object-contain bg-zinc-900"
            />
            {(activeReview.customerName || activeReview.note) && (
              <div className="p-3 bg-white border-t border-zinc-200">
                {activeReview.customerName ? (
                  <p className="text-sm font-semibold text-zinc-900">
                    {activeReview.customerName}
                  </p>
                ) : null}
                {activeReview.note ? (
                  <p className="text-xs text-zinc-600 mt-0.5">{activeReview.note}</p>
                ) : null}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
