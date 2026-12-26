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
      bg: 'repeating-linear-gradient(-45deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.16) 6px, transparent 6px, transparent 12px), linear-gradient(135deg, #E11D74 0%, #F16526 55%, #F79535 100%)',
      textClass: 'text-white',
      stitchClass: 'border-white/75',
      dotClass: 'bg-white/95',
      shadowClass: 'shadow-[0_6px_16px_rgba(225,29,116,0.38)]',
    };
  } else if (isCustom) {
    variant = {
      label: size === 'detail' ? 'Custom Gift' : 'Custom',
      bg: 'repeating-linear-gradient(-45deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 6px, transparent 6px, transparent 12px), linear-gradient(135deg, #A8358F 0%, #7C247D 55%, #392063 100%)',
      textClass: 'text-white',
      stitchClass: 'border-white/70',
      dotClass: 'bg-white/90',
      shadowClass: 'shadow-[0_6px_16px_rgba(168,53,143,0.35)]',
    };
  } else if (isOnSale) {
    variant = {
      label: saleLabel || 'Sale',
      bg: 'repeating-linear-gradient(-45deg, rgba(255,255,255,0.15) 0px, rgba(255,255,255,0.15) 6px, transparent 6px, transparent 12px), linear-gradient(135deg, #ED1C25 0%, #C81E4B 100%)',
      textClass: 'text-white',
      stitchClass: 'border-white/75',
      dotClass: 'bg-white/95',
      shadowClass: 'shadow-[0_6px_16px_rgba(237,28,37,0.35)]',
    };
  } else if (isBestSeller) {
    variant = {
      label: 'Popular',
      bg: 'repeating-linear-gradient(-45deg, rgba(250,229,30,0.12) 0px, rgba(250,229,30,0.12) 6px, transparent 6px, transparent 12px), linear-gradient(135deg, #392063 0%, #5B2C91 100%)',
      textClass: 'text-[#FAE51E]',
      stitchClass: 'border-[#FAE51E]/65',
      dotClass: 'bg-[#FAE51E]',
      shadowClass: 'shadow-[0_6px_16px_rgba(57,32,99,0.35)]',
    };
  }

  if (!variant) return null;

  const sizeClasses =
    size === 'detail'
      ? 'px-3.5 py-1.5 sm:px-4 sm:py-2 text-sm sm:text-base gap-2'
      : 'px-2.5 py-1 sm:px-3 sm:py-1.5 text-xs sm:text-sm gap-1.5';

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
