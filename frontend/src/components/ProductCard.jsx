import { Heart, Minus, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { optimizeImageUrl } from '../services/api';

export default function ProductCard({ product, currency = '₹' }) {
  const { items, addToCart, updateQuantity } = useCart();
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
    <article className="bg-white rounded-lg border border-zinc-200 overflow-hidden flex flex-col">
      <div className="relative aspect-square bg-zinc-50 w-full overflow-hidden border-b border-zinc-100">
        <Link to={`/product/${product._id}`} className="block w-full h-full">
          <img
            src={optimizeImageUrl(product.imageUrl, 500)}
            alt={product.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        </Link>

        {/* Top-left Circular Discount / Offer Badge (TohfaRiwaz style) */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 pointer-events-none">
          {discountPct > 0 ? (
            <span className="w-10 h-10 rounded-full bg-[#FBBB33] text-[#141628] text-[11px] font-extrabold flex items-center justify-center shadow-xs">
              -{discountPct}%
            </span>
          ) : product.isOnSale ? (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-[#F26727] text-white rounded-full">
              {product.saleLabel || 'SALE'}
            </span>
          ) : null}

          {isCustom ? (
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#811F69] text-white rounded">
              CUSTOM
            </span>
          ) : null}
        </div>

        {/* Top-right Wishlist Heart Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 border border-zinc-200 flex items-center justify-center text-zinc-700 hover:text-[#811F69]"
        >
          <Heart
            className={`w-4 h-4 ${wishlisted ? 'fill-[#811F69] text-[#811F69]' : ''}`}
          />
        </button>
      </div>

      <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-1">
          <Link to={`/product/${product._id}`} className="block">
            <h3 className="text-xs sm:text-sm font-bold text-[#141628] line-clamp-2 leading-snug hover:text-[#811F69]">
              {product.title}
            </h3>
          </Link>

          {/* Price row */}
          <div className="flex items-baseline gap-1.5 flex-wrap">
            {isCustom ? (
              <span className="text-xs font-bold text-[#811F69]">Custom Quote on WhatsApp</span>
            ) : hasDiscount ? (
              <>
                <span className="text-xs text-zinc-400 line-through">
                  {currency}
                  {Number(product.price).toFixed(2)}
                </span>
                <span className="text-sm sm:text-base font-extrabold text-[#F26727]">
                  {currency}
                  {Number(product.discountedPrice).toFixed(2)}
                </span>
              </>
            ) : (
              <span className="text-sm sm:text-base font-extrabold text-[#141628]">
                {currency}
                {Number(product.price || 0).toFixed(2)}
              </span>
            )}
          </div>
        </div>

        {/* Full-width golden ADD TO CART button or quantity stepper */}
        {inCart ? (
          <div className="w-full min-h-[36px] rounded-md bg-emerald-600 text-white flex items-center justify-between overflow-hidden">
            <button
              type="button"
              onClick={() => updateQuantity(inCart.cartKey || inCart._id, -1)}
              aria-label="Decrease quantity"
              className="w-9 h-[36px] flex items-center justify-center hover:bg-emerald-700"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-bold px-1">{totalQtyForProduct} in cart</span>
            <button
              type="button"
              onClick={() => updateQuantity(inCart.cartKey || inCart._id, 1)}
              aria-label="Increase quantity"
              className="w-9 h-[36px] flex items-center justify-center hover:bg-emerald-700"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => addToCart(product, defaultSize)}
            className="w-full min-h-[36px] px-2.5 py-1.5 rounded-md text-xs font-extrabold uppercase tracking-wide flex items-center justify-center bg-[#FBBB33] hover:bg-[#F48F30] text-[#141628]"
          >
            Add to Cart
          </button>
        )}
      </div>
    </article>
  );
}
