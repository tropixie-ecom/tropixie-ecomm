import { Heart, Minus, Plus, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { optimizeImageUrl } from '../services/api';
import { AddToCartBagIcon, WhatsAppOrderIcon } from './ActionIcons';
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
          className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 border border-[#E5D9CA] flex items-center justify-center text-[#6E584B] hover:text-[#B84A39] shadow-sm"
        >
          <Heart
            className={`w-4 h-4 sm:w-5 sm:h-5 ${wishlisted ? 'fill-[#B84A39] text-[#B84A39]' : ''}`}
          />
        </button>
      </div>

      {/* Equal-Height Card Body */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <Link to={`/product/${product._id}`} className="block">
            <h3 className="text-base sm:text-lg font-extrabold text-[#3B2115] line-clamp-2 min-h-[3.1rem] leading-snug hover:text-[#7C4426]">
              {product.title}
            </h3>
          </Link>

          {/* Clean Friendly Price */}
          <div className="flex items-baseline gap-2 flex-wrap min-h-[1.9rem]">
            {isCustom ? (
              <span className="text-base sm:text-lg font-extrabold text-[#7C4426]">
                Custom Quote
              </span>
            ) : hasDiscount ? (
              <>
                <span className="text-lg sm:text-2xl font-extrabold text-[#B45309]">
                  {currency}
                  {formatPrice(product.discountedPrice)}
                </span>
                <span className="text-sm sm:text-base text-zinc-400 line-through">
                  {currency}
                  {formatPrice(product.price)}
                </span>
              </>
            ) : (
              <span className="text-lg sm:text-2xl font-extrabold text-[#3B2115]">
                {currency}
                {formatPrice(product.price)}
              </span>
            )}
          </div>
        </div>

        {/* Add to Cart + Buy Now / Customize Now (stacked column) */}
        <div className="flex flex-col gap-2 shrink-0">
          {inCart ? (
            <div className="w-full h-11 sm:h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-between overflow-hidden shadow-sm">
              <button
                type="button"
                onClick={() => updateQuantity(inCart.cartKey || inCart._id, -1)}
                aria-label="Decrease quantity"
                className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center hover:bg-emerald-700 shrink-0"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-[13px] sm:text-base font-extrabold px-1 truncate">
                {totalQtyForProduct} in cart
              </span>
              <button
                type="button"
                onClick={() => updateQuantity(inCart.cartKey || inCart._id, 1)}
                aria-label="Increase quantity"
                className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center hover:bg-emerald-700 shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product, defaultSize)}
              className="w-full h-11 sm:h-12 px-2.5 rounded-xl text-[13px] sm:text-base font-extrabold flex items-center justify-center gap-2 bg-[#C29C77] hover:bg-white text-white hover:text-[#5C2C16] border-2 border-[#AE8762] hover:border-[#5C2C16] shadow-sm hover:shadow-md transition-all duration-200 whitespace-nowrap"
            >
              <AddToCartBagIcon className="w-4.5 h-4.5 sm:w-5 sm:h-5 shrink-0" />
              <span>Add to Cart</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              const directItem = buyNow(product, defaultSize);
              navigate('/checkout?mode=buy-now', { state: { directItem } });
            }}
            className={`w-full h-11 sm:h-12 px-2.5 rounded-xl text-[13px] sm:text-base font-extrabold flex items-center justify-center gap-2 shadow-sm transition-all duration-200 whitespace-nowrap ${
              isCustom
                ? 'bg-[#5C2C16] hover:bg-white text-[#FFF7EE] hover:text-[#5C2C16] border-2 border-[#4D2311] hover:border-[#5C2C16] hover:shadow-md'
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
      </div>
    </article>
  );
}
