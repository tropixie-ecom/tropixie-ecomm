import { Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { optimizeImageUrl } from '../services/api';
import { AddToCartBagIcon, WhatsAppOrderIcon } from './ActionIcons';
import ProductImageBadge from './ProductImageBadge';

function formatPrice(val) {
  const num = Number(val) || 0;
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

export default function ProductCard({ product, currency = '₹' }) {
  const navigate = useNavigate();
  const { items, addToCart, buyNow } = useCart();

  const defaultSize =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes[0]
      : product.size || '';

  const totalQtyForProduct = items
    .filter((item) => item._id === product._id)
    .reduce((sum, item) => sum + item.quantity, 0);

  const isCustom = product.productType === 'customized';
  const hasDiscount =
    !isCustom &&
    product.discountedPrice > 0 &&
    product.price > 0 &&
    product.discountedPrice < product.price;

  const discountPct = hasDiscount
    ? Math.round(((product.price - product.discountedPrice) / product.price) * 100)
    : 0;

  return (
    <article className="h-full rounded-[18px] tropixie-card-frame-interactive">
      <div className="h-full w-full bg-white rounded-[16px] overflow-hidden flex flex-col">
        {/* Square Image */}
        <div className="relative aspect-square bg-[#F4F7F1] w-full shrink-0 overflow-hidden">
          <Link to={`/product/${product._id}`} className="block w-full h-full">
            <img
              src={optimizeImageUrl(product.imageUrl, 600)}
              alt={product.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </Link>

          {/* Top-left gift-tag badge */}
          <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 pointer-events-none">
            <ProductImageBadge
              discountPct={discountPct}
              isCustom={isCustom}
              isOnSale={product.isOnSale}
              saleLabel={product.saleLabel}
              isBestSeller={product.isBestSeller}
              size="card"
            />
          </div>

          {/* Top-right Add-to-Cart Icon Button (replaces Wishlist Heart) */}
          <button
            type="button"
            onClick={() => addToCart(product, defaultSize)}
            aria-label={
              totalQtyForProduct > 0
                ? `Add another to cart (${totalQtyForProduct} in cart)`
                : `Add ${product.title} to cart`
            }
            title="Add to Cart"
            className={`absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 flex items-center justify-center shadow-md transition-all duration-200 hover:scale-105 ${
              totalQtyForProduct > 0
                ? 'bg-[#4F6043] border-[#3A4831] text-white'
                : 'bg-white/95 border-[#B5C2AA] text-[#4F6043] hover:bg-[#4F6043] hover:border-[#4F6043] hover:text-white'
            }`}
          >
            <AddToCartBagIcon className="w-5 h-5" />
            {totalQtyForProduct > 0 ? (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#25D366] text-white text-[10px] font-extrabold ring-2 ring-white flex items-center justify-center">
                {totalQtyForProduct}
              </span>
            ) : null}
          </button>
        </div>

        {/* Equal-Height Card Body */}
        <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <Link to={`/product/${product._id}`} className="block">
              <h3 className="text-base sm:text-lg font-extrabold text-[#26331F] line-clamp-2 min-h-[3.1rem] leading-snug hover:text-[#4F6043]">
                {product.title}
              </h3>
            </Link>

            {/* Clean Price */}
            <div className="flex items-baseline gap-2 flex-wrap min-h-[1.9rem]">
              {isCustom ? (
                <span className="text-base sm:text-lg font-extrabold text-[#4F6043]">
                  Custom Quote
                </span>
              ) : hasDiscount ? (
                <>
                  <span className="text-lg sm:text-2xl font-extrabold text-[#38452F]">
                    {currency}
                    {formatPrice(product.discountedPrice)}
                  </span>
                  <span className="text-sm sm:text-base text-zinc-400 line-through">
                    {currency}
                    {formatPrice(product.price)}
                  </span>
                </>
              ) : (
                <span className="text-lg sm:text-2xl font-extrabold text-[#26331F]">
                  {currency}
                  {formatPrice(product.price)}
                </span>
              )}
            </div>
          </div>

          {/* Primary Single CTA: Buy Now / Customize Now */}
          <button
            type="button"
            onClick={() => {
              const directItem = buyNow(product, defaultSize);
              navigate('/checkout?mode=buy-now', { state: { directItem } });
            }}
            className={`w-full h-11 sm:h-12 px-2.5 rounded-xl text-[13px] sm:text-base font-extrabold flex items-center justify-center gap-2 shadow-sm transition-all duration-200 whitespace-nowrap ${
              isCustom
                ? 'bg-[#4F6043] hover:bg-white text-white hover:text-[#4F6043] border-2 border-[#3A4831] hover:border-[#4F6043] hover:shadow-md'
                : 'bg-[#25D366] hover:bg-[#1BE368] text-white border-2 border-[#1DB954] hover:border-[#16A34A] hover:shadow-[0_6px_22px_rgba(37,211,102,0.55)]'
            }`}
          >
            {isCustom ? (
              <Sparkles className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0" />
            ) : (
              <WhatsAppOrderIcon className="w-4.5 h-4.5 sm:w-5 sm:h-5 shrink-0" />
            )}
            <span>{isCustom ? 'Customize Now' : 'Buy Now'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
