import { Heart, Minus, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { optimizeImageUrl } from '../services/api';

function formatPrice(val) {
  const num = Number(val) || 0;
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

export default function ProductCard({ product, currency = '₹' }) {
  const navigate = useNavigate();
  const { items, addToCart, buyNow, updateQuantity } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const wishlisted = isWishlisted(product._id);

  const defaultSize =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes[0]
      : product.size || '';

  const inCart =
    items.find(
      (item) => item._id === product._id && (item.size || '') === (defaultSize || '')
    ) || items.find((item) => item._id === product._id);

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
    <article className="h-full bg-white rounded-2xl border border-[#f0e6f3] overflow-hidden flex flex-col shadow-[0_2px_10px_rgba(57,32,99,0.05)] hover:border-[#A8358F]/35 transition-colors duration-200">
      {/* Square Image */}
      <div className="relative aspect-square bg-[#fdf8f3] w-full shrink-0 overflow-hidden">
        <Link to={`/product/${product._id}`} className="block w-full h-full">
          <img
            src={optimizeImageUrl(product.imageUrl, 600)}
            alt={product.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        </Link>

        {/* Single clean cute badge on top-left */}
        <div className="absolute top-2.5 left-2.5 pointer-events-none">
          {discountPct > 0 ? (
            <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full bg-[#FAE51E] text-[#392063] text-[11px] font-extrabold shadow-xs">
              -{discountPct}%
            </span>
          ) : isCustom ? (
            <span className="inline-flex items-center px-2.5 py-1 text-[10px] font-bold bg-[#A8358F] text-white rounded-full shadow-xs">
              Custom
            </span>
          ) : product.isOnSale ? (
            <span className="inline-flex items-center px-2.5 py-1 text-[10px] font-bold bg-[#ED1C25] text-white rounded-full shadow-xs">
              {product.saleLabel || 'Sale'}
            </span>
          ) : product.isBestSeller ? (
            <span className="inline-flex items-center px-2.5 py-1 text-[10px] font-bold bg-[#392063] text-[#FAE51E] rounded-full shadow-xs">
              Popular
            </span>
          ) : null}
        </div>

        {/* Cute Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 border border-[#f0e6f3] flex items-center justify-center text-zinc-600 hover:text-[#A8358F] shadow-xs"
        >
          <Heart
            className={`w-4 h-4 ${wishlisted ? 'fill-[#A8358F] text-[#A8358F]' : ''}`}
          />
        </button>
      </div>

      {/* Equal-Height Card Body */}
      <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-1.5">
          <Link to={`/product/${product._id}`} className="block">
            <h3 className="text-xs sm:text-sm font-bold text-[#392063] line-clamp-2 min-h-[2.4rem] leading-snug hover:text-[#A8358F]">
              {product.title}
            </h3>
          </Link>

          {/* Clean Friendly Price */}
          <div className="flex items-baseline gap-1.5 flex-wrap min-h-[1.5rem]">
            {isCustom ? (
              <span className="text-xs sm:text-sm font-bold text-[#A8358F]">
                Custom Quote
              </span>
            ) : hasDiscount ? (
              <>
                <span className="text-sm sm:text-base font-extrabold text-[#F16526]">
                  {currency}
                  {formatPrice(product.discountedPrice)}
                </span>
                <span className="text-xs text-zinc-400 line-through">
                  {currency}
                  {formatPrice(product.price)}
                </span>
              </>
            ) : (
              <span className="text-sm sm:text-base font-extrabold text-[#392063]">
                {currency}
                {formatPrice(product.price)}
              </span>
            )}
          </div>
        </div>

        {/* Add to Cart + Buy Now / Customize Now (stacked column) */}
        <div className="flex flex-col gap-1.5 shrink-0">
          {inCart ? (
            <div className="w-full h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-between overflow-hidden">
              <button
                type="button"
                onClick={() => updateQuantity(inCart.cartKey || inCart._id, -1)}
                aria-label="Decrease quantity"
                className="w-9 h-9 flex items-center justify-center hover:bg-emerald-700 shrink-0"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-bold px-1 truncate">
                {totalQtyForProduct} in cart
              </span>
              <button
                type="button"
                onClick={() => updateQuantity(inCart.cartKey || inCart._id, 1)}
                aria-label="Increase quantity"
                className="w-9 h-9 flex items-center justify-center hover:bg-emerald-700 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product, defaultSize)}
              className="w-full h-9 px-2 rounded-xl text-xs font-bold flex items-center justify-center bg-[#FAE51E] hover:bg-[#F79535] text-[#392063] transition-colors duration-200 whitespace-nowrap"
            >
              Add to Cart
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              const directItem = buyNow(product, defaultSize);
              navigate('/checkout?mode=buy-now', { state: { directItem } });
            }}
            className={`w-full h-9 px-2 rounded-xl text-xs font-bold flex items-center justify-center transition-colors duration-200 whitespace-nowrap ${
              isCustom
                ? 'bg-gradient-to-r from-[#F79535] via-[#FAE51E] to-[#F79535] text-[#392063] border border-[#F79535] hover:from-[#A8358F] hover:via-[#F16526] hover:to-[#ED1C25] hover:text-white hover:border-[#A8358F]'
                : 'bg-[#392063] hover:bg-[#A8358F] text-[#FAE51E] hover:text-white'
            }`}
          >
            {isCustom ? 'Customize Now' : 'Buy Now'}
          </button>
        </div>
      </div>
    </article>
  );
}
