import { Heart, Minus, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { optimizeImageUrl } from '../services/api';
import ProductImageBadge from './ProductImageBadge';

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
    <article className="h-full rounded-[18px] tropixie-card-frame-interactive">
      <div className="h-full w-full bg-white rounded-[16px] overflow-hidden flex flex-col">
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

        {/* Single clean cute gift-tag badge on top-left */}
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

        {/* Cute Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 border border-[#f0e6f3] flex items-center justify-center text-zinc-600 hover:text-[#A8358F] shadow-sm"
        >
          <Heart
            className={`w-4 h-4 sm:w-5 sm:h-5 ${wishlisted ? 'fill-[#A8358F] text-[#A8358F]' : ''}`}
          />
        </button>
      </div>

      {/* Equal-Height Card Body */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <Link to={`/product/${product._id}`} className="block">
            <h3 className="text-sm sm:text-base font-bold text-[#392063] line-clamp-2 min-h-[2.75rem] leading-snug hover:text-[#A8358F]">
              {product.title}
            </h3>
          </Link>

          {/* Clean Friendly Price */}
          <div className="flex items-baseline gap-2 flex-wrap min-h-[1.75rem]">
            {isCustom ? (
              <span className="text-sm sm:text-base font-extrabold text-[#A8358F]">
                Custom Quote
              </span>
            ) : hasDiscount ? (
              <>
                <span className="text-base sm:text-xl font-extrabold text-[#F16526]">
                  {currency}
                  {formatPrice(product.discountedPrice)}
                </span>
                <span className="text-xs sm:text-sm text-zinc-400 line-through">
                  {currency}
                  {formatPrice(product.price)}
                </span>
              </>
            ) : (
              <span className="text-base sm:text-xl font-extrabold text-[#392063]">
                {currency}
                {formatPrice(product.price)}
              </span>
            )}
          </div>
        </div>

        {/* Add to Cart + Buy Now / Customize Now (stacked column) */}
        <div className="flex flex-col gap-2 shrink-0">
          {inCart ? (
            <div className="w-full h-10 sm:h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-between overflow-hidden">
              <button
                type="button"
                onClick={() => updateQuantity(inCart.cartKey || inCart._id, -1)}
                aria-label="Decrease quantity"
                className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center hover:bg-emerald-700 shrink-0"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xs sm:text-sm font-bold px-1 truncate">
                {totalQtyForProduct} in cart
              </span>
              <button
                type="button"
                onClick={() => updateQuantity(inCart.cartKey || inCart._id, 1)}
                aria-label="Increase quantity"
                className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center hover:bg-emerald-700 shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product, defaultSize)}
              className="w-full h-10 sm:h-11 px-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center bg-[#FFE01B] hover:bg-[#FFAE00] text-[#1A0833] border border-[#EBC000] hover:border-[#DE8800] shadow-xs hover:shadow-md transition-all duration-200 whitespace-nowrap"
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
            className={`w-full h-10 sm:h-11 px-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-white flex items-center justify-center shadow-xs hover:shadow-md transition-all duration-200 whitespace-nowrap ${
              isCustom
                ? 'bg-gradient-to-r from-[#C81D77] to-[#E11D74] hover:from-[#5B21B6] hover:to-[#7E22CE]'
                : 'bg-gradient-to-r from-[#5B21B6] to-[#7E22CE] hover:from-[#C81D77] hover:to-[#E11D74]'
            }`}
          >
            {isCustom ? 'Customize Now' : 'Buy Now'}
          </button>
        </div>
        </div>
      </div>
    </article>
  );
}
