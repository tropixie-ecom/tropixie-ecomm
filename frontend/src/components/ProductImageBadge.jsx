/**
 * Reusable stitched gift-tag badge displayed on product images.
 * Layers subtle diagonal candy stripes over vibrant gradients with a dashed tag border.
 */
export default function ProductImageBadge({
  discountPct = 0,
  isCustom = false,
  isOnSale = false,
  saleLabel = '',
  isBestSeller = false,
  size = 'card',
}) {
  let variant = null;

  if (discountPct > 0) {
    variant = {
      label: `${discountPct}% OFF`,
      bg: 'repeating-linear-gradient(-45deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.16) 6px, transparent 6px, transparent 12px), linear-gradient(135deg, #C83228 0%, #E05226 55%, #E68A2E 100%)',
      textClass: 'text-white',
      stitchClass: 'border-white/75',
      dotClass: 'bg-white/95',
      shadowClass: 'shadow-[0_6px_16px_rgba(200,50,40,0.36)]',
    };
  } else if (isCustom) {
    variant = {
      label: size === 'detail' ? 'Custom Gift' : 'Custom',
      bg: 'repeating-linear-gradient(-45deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 6px, transparent 6px, transparent 12px), linear-gradient(135deg, #5C2C16 0%, #7C4426 55%, #9D6D49 100%)',
      textClass: 'text-[#FFF7EE]',
      stitchClass: 'border-white/70',
      dotClass: 'bg-white/90',
      shadowClass: 'shadow-[0_6px_16px_rgba(92,44,22,0.35)]',
    };
  } else if (isOnSale) {
    variant = {
      label: saleLabel || 'Sale',
      bg: 'repeating-linear-gradient(-45deg, rgba(255,255,255,0.15) 0px, rgba(255,255,255,0.15) 6px, transparent 6px, transparent 12px), linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)',
      textClass: 'text-white',
      stitchClass: 'border-white/75',
      dotClass: 'bg-white/95',
      shadowClass: 'shadow-[0_6px_16px_rgba(220,38,38,0.35)]',
    };
  } else if (isBestSeller) {
    variant = {
      label: 'Popular',
      bg: 'repeating-linear-gradient(-45deg, rgba(245,208,169,0.12) 0px, rgba(245,208,169,0.12) 6px, transparent 6px, transparent 12px), linear-gradient(135deg, #2D1C15 0%, #4E3124 100%)',
      textClass: 'text-[#F5D0A9]',
      stitchClass: 'border-[#F5D0A9]/65',
      dotClass: 'bg-[#F5D0A9]',
      shadowClass: 'shadow-[0_6px_16px_rgba(45,28,21,0.35)]',
    };
  }

  if (!variant) return null;

  const sizeClasses =
    size === 'detail'
      ? 'px-3.5 py-1.5 sm:px-4 sm:py-2 text-sm sm:text-base gap-2'
      : 'px-3 py-1 sm:px-3.5 sm:py-1.5 text-xs sm:text-sm md:text-base gap-1.5';

  return (
    <span
      className={`inline-flex rounded-xl p-[3px] ring-2 ring-white/95 ${variant.shadowClass}`}
      style={{ backgroundImage: variant.bg }}
    >
      <span
        className={`inline-flex items-center rounded-[9px] border border-dashed font-extrabold tracking-wide leading-none ${sizeClasses} ${variant.stitchClass} ${variant.textClass}`}
      >
        <span
          aria-hidden="true"
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${variant.dotClass}`}
        />
        <span>{variant.label}</span>
      </span>
    </span>
  );
}
