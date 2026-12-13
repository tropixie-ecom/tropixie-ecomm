import { X } from 'lucide-react';
import { useState } from 'react';
import { optimizeImageUrl } from '../services/api';
import SectionHeading from './SectionHeading';

export default function ReviewsSection({ reviews }) {
  const [activeReview, setActiveReview] = useState(null);

  if (!reviews || reviews.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 pt-4">
      <div className="bg-white border border-zinc-200 rounded-xl p-3 sm:p-5">
        <SectionHeading
          title="Customer Reviews"
          subtitle="Verified WhatsApp feedback — tap any screenshot to zoom"
          action={
            <span className="text-[11px] font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              Verified
            </span>
          }
        />

        <div className="flex md:grid md:grid-cols-4 gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar pb-1">
          {reviews.map((review) => (
            <button
              key={review._id}
              type="button"
              onClick={() => setActiveReview(review)}
              className="w-[58%] sm:w-[38%] md:w-auto shrink-0 bg-white rounded-lg border border-zinc-200 overflow-hidden text-left"
            >
              <div className="aspect-[3/4] bg-zinc-100">
                <img
                  src={optimizeImageUrl(review.imageUrl, 600)}
                  alt={review.customerName ? `Review from ${review.customerName}` : 'WhatsApp review'}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              {(review.customerName || review.note) && (
                <div className="p-2.5">
                  {review.customerName ? (
                    <p className="text-xs font-semibold text-zinc-900 truncate">
                      {review.customerName}
                    </p>
                  ) : null}
                  {review.note ? (
                    <p className="text-[11px] text-zinc-600 line-clamp-1 mt-0.5">{review.note}</p>
                  ) : null}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tap-to-zoom screenshot lightbox */}
      {activeReview ? (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3"
          onClick={() => setActiveReview(null)}
        >
          <div
            className="relative max-w-md w-full bg-white rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveReview(null)}
              aria-label="Close review"
              className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white text-zinc-900 border border-zinc-200 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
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
    </section>
  );
}
