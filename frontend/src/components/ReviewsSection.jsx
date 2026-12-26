import { useMemo } from 'react';
import { optimizeImageUrl } from '../services/api';
import SectionHeading from './SectionHeading';

export default function ReviewsSection({ reviews }) {
  const halfTrackItems = useMemo(() => {
    if (!reviews || reviews.length === 0) return [];
    const copiesPerHalf = Math.max(1, Math.ceil(6 / reviews.length));
    return Array.from({ length: copiesPerHalf }).flatMap(() => reviews);
  }, [reviews]);

  if (!reviews || reviews.length === 0) return null;

  const durationSec = Math.max(20, halfTrackItems.length * 4.5);

  return (
    <section className="w-full bg-[#EAE5E8] py-7 sm:py-9">
      <div className="px-3 sm:px-6 lg:px-10">
        <SectionHeading
          title="Happy Customers"
          subtitle="Real WhatsApp reviews from our happy customers"
        />
      </div>

      {/* Single-row, lightweight, continuous right-to-left infinite auto-scroll (non-interactive) */}
      <div className="w-full overflow-hidden pointer-events-none select-none py-1.5">
        <div
          className="tropixie-reviews-track"
          style={{ animationDuration: `${durationSec}s` }}
        >
          {[0, 1].map((dupIdx) => (
            <div
              key={dupIdx}
              aria-hidden={dupIdx === 1 ? 'true' : undefined}
              className="flex items-stretch shrink-0 gap-3 sm:gap-5 pr-3 sm:pr-5"
            >
              {halfTrackItems.map((review, idx) => (
                <article
                  key={`${dupIdx}-${review._id || 'rev'}-${idx}`}
                  className="w-44 sm:w-56 lg:w-64 shrink-0 rounded-[18px] tropixie-card-frame"
                >
                  <div className="h-full w-full bg-white rounded-[16px] overflow-hidden text-left flex flex-col">
                    <div className="relative aspect-[3/4] bg-[#fdf8f3] w-full shrink-0 overflow-hidden">
                      <img
                        src={optimizeImageUrl(review.imageUrl, 600)}
                        alt={
                          review.customerName
                            ? `Review from ${review.customerName}`
                            : 'WhatsApp review'
                        }
                        decoding="async"
                        draggable={false}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                    {(review.customerName || review.note) && (
                      <div className="p-3 sm:p-3.5 flex-1 min-h-[72px]">
                        {review.customerName ? (
                          <p className="text-sm font-bold text-[#392063] truncate">
                            {review.customerName}
                          </p>
                        ) : null}
                        {review.note ? (
                          <p className="text-xs sm:text-sm text-zinc-600 line-clamp-2 mt-0.5 leading-snug">
                            {review.note}
                          </p>
                        ) : null}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
