import { X } from 'lucide-react';
import { useState } from 'react';
import { optimizeImageUrl } from '../services/api';
import SectionHeading from './SectionHeading';

export default function ReviewsSection({ reviews }) {
  const [activeReview, setActiveReview] = useState(null);

  if (!reviews || reviews.length === 0) return null;

  return (
    <section className="w-full bg-white px-4 sm:px-8 lg:px-10 py-7">
      <SectionHeading
        title="Customer Reviews"
        subtitle="Verified WhatsApp feedback — tap any screenshot to zoom"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 auto-rows-fr">
        {reviews.map((review) => (
          <button
            key={review._id}
            type="button"
            onClick={() => setActiveReview(review)}
            className="h-full bg-white rounded-md border border-zinc-200 overflow-hidden text-left flex flex-col"
          >
            <div className="aspect-[3/4] bg-zinc-100 w-full">
              <img
                src={optimizeImageUrl(review.imageUrl, 600)}
                alt={review.customerName ? `Review from ${review.customerName}` : 'WhatsApp review'}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            {(review.customerName || review.note) && (
              <div className="p-2.5 flex-1">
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
