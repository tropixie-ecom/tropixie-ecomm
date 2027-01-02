/**
 * Compact circular corner badge displayed on product images, sized to match
 * the top-right cart icon button so the center of the photo stays clear.
 */
export default function ProductImageBadge({
  discountPct = 0,
  isCustom = false,
  isOnSale = false,
  saleLabel = '',
  isBestSeller = false,
  size = 'card',
}) {
  if (isCustom) return null;

  let variant = null;

  if (discountPct > 0) {
    variant = {
      topText: `${discountPct}%`,
      bottomText: 'off',
      bg: 'linear-gradient(135deg, #C83228 0%, #E05226 55%, #E68A2E 100%)',
      textClass: 'text-white',
      shadowClass: 'shadow-[0_4px_12px_rgba(200,50,40,0.34)]',
    };
  } else if (isOnSale) {
    const words = String(saleLabel || 'Sale').trim().split(/\s+/).filter(Boolean);
    variant = {
      topText: words[0] || 'Sale',
      bottomText: words[1] || '',
      bg: 'linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)',
      textClass: 'text-white',
      shadowClass: 'shadow-[0_4px_12px_rgba(220,38,38,0.34)]',
    };
  } else if (isBestSeller) {
    variant = {
      topText: 'Top',
      bottomText: 'Pick',
      bg: 'linear-gradient(135deg, #26331F 0%, #3E4F34 100%)',
      textClass: 'text-[#E5EFE0]',
      shadowClass: 'shadow-[0_4px_12px_rgba(38,51,31,0.34)]',
    };
  }

  if (!variant) return null;

  const isDetail = size === 'detail';
  const circleDimensions = isDetail
    ? 'w-12 h-12 sm:w-14 sm:h-14'
    : 'w-10 h-10 sm:w-11 sm:h-11';

  const topFontClass = variant.bottomText
    ? variant.topText.length > 4
      ? isDetail
        ? 'text-[10px] sm:text-[11px] font-extrabold leading-none'
        : 'text-[8.5px] sm:text-[9.5px] font-extrabold leading-none'
      : isDetail
      ? 'text-[13px] sm:text-sm font-black leading-none'
      : 'text-[11px] sm:text-xs font-black leading-none'
    : variant.topText.length > 5
    ? isDetail
      ? 'text-[10px] sm:text-[11px] font-extrabold leading-tight'
      : 'text-[8.5px] sm:text-[9px] font-extrabold leading-tight'
    : isDetail
    ? 'text-xs sm:text-[13px] font-extrabold leading-tight'
    : 'text-[10px] sm:text-[11px] font-extrabold leading-tight';

  const bottomFontClass = isDetail
    ? 'text-[10px] sm:text-[11px] font-bold leading-none mt-0.5'
    : 'text-[9px] sm:text-[10px] font-bold leading-none mt-0.5';

  return (
    <span
      className={`${circleDimensions} rounded-full border-2 border-white/95 flex flex-col items-center justify-center text-center select-none overflow-hidden px-0.5 ${variant.shadowClass} ${variant.textClass}`}
      style={{ backgroundImage: variant.bg }}
    >
      <span className={topFontClass}>{variant.topText}</span>
      {variant.bottomText ? <span className={bottomFontClass}>{variant.bottomText}</span> : null}
    </span>
  );
}
