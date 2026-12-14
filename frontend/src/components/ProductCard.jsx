import { Heart, Minus, Plus, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { optimizeImageUrl } from '../services/api';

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
    <article className="h-full bg-white rounded-md border border-zinc-200 overflow-hidden flex flex-col">
      {/* Square Image */}
      <div className="relative aspect-square bg-zinc-50 w-full shrink-0 overflow-hidden">
        <Link to={`/product/${product._id}`} className="block w-full h-full">
          <img
            src={optimizeImageUrl(product.imageUrl, 600)}
            alt={product.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        </Link>

        {/* Top-left Circular Discount Badge */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 pointer-events-none">
          {discountPct > 0 ? (
            <span className="w-10 h-10 rounded-full bg-[#FAE51E] text-[#392063] text-[11px] font-extrabold flex items-center justify-center shadow-xs">
              -{discountPct}%
            </span>
          ) : product.isOnSale ? (
            <span className="px-2.5 py-1 text-[10px] font-bold uppercase bg-[#ED1C25] text-white rounded-full">
              {product.saleLabel || 'SALE'}
            </span>
          ) : null}

          {product.isBestSeller ? (
            <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide bg-[#392063] text-[#FAE51E] rounded">
              Best Seller
            </span>
          ) : null}

          {isCustom ? (
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#A8358F] text-white rounded">
              CUSTOM
            </span>
          ) : null}
        </div>

        {/* Top-right Stacked Action Icons (View + Wishlist like reference) */}
        <div className="absolute top-2 right-2 flex flex-col gap-1.5">
          <Link
            to={`/product/${product._id}`}
            aria-label={`View ${product.title}`}
            className="w-9 h-9 sm:w-8 sm:h-8 rounded bg-white/95 border border-zinc-200 flex items-center justify-center text-zinc-700 hover:text-[#392063] shadow-xs"
          >
            <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className="w-9 h-9 sm:w-8 sm:h-8 rounded bg-white/95 border border-zinc-200 flex items-center justify-center text-zinc-700 hover:text-[#A8358F] shadow-xs"
          >
            <Heart
              className={`w-4 h-4 sm:w-3.5 sm:h-3.5 ${
                wishlisted ? 'fill-[#A8358F] text-[#A8358F]' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Equal-Height Card Body */}
      <div className="p-2 sm:p-3 flex-1 flex flex-col justify-between gap-2">
        <div className="space-y-1.5">
          <Link to={`/product/${product._id}`} className="block">
            <h3 className="text-xs sm:text-sm font-semibold text-[#392063] line-clamp-2 min-h-[2.5rem] leading-snug hover:text-[#A8358F]">
              {product.title}
            </h3>
          </Link>

          {/* Price row (fixed single-line height so every button aligns) */}
          <div className="flex items-baseline gap-1.5 flex-wrap min-h-[1.5rem]">
            {isCustom ? (
              <span className="text-xs sm:text-sm font-bold text-[#A8358F]">
                Custom Quote on WhatsApp
              </span>
            ) : hasDiscount ? (
              <>
                <span className="text-xs text-zinc-400 line-through">
                  {currency}
                  {Number(product.price).toFixed(2)}
                </span>
                <span className="text-sm sm:text-base font-extrabold text-[#F16526]">
                  {currency}
                  {Number(product.discountedPrice).toFixed(2)}
                </span>
              </>
            ) : (
              <span className="text-sm sm:text-base font-extrabold text-[#392063]">
                {currency}
                {Number(product.price || 0).toFixed(2)}
              </span>
            )}
          </div>
        </div>

        {/* Add to Cart + Buy Now / Customize Now (always stacked column: Add to Cart first, then Buy Now / Customize Now) */}
        <div className="flex flex-col gap-1.5 shrink-0">
          {inCart ? (
            <div className="w-full h-9 rounded bg-emerald-600 text-white flex items-center justify-between overflow-hidden">
              <button
                type="button"
                onClick={() => updateQuantity(inCart.cartKey || inCart._id, -1)}
                aria-label="Decrease quantity"
                className="w-9 h-9 flex items-center justify-center hover:bg-emerald-700 shrink-0"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-bold px-1 truncate">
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
              className="w-full h-9 px-2 rounded text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-center bg-[#FAE51E] hover:bg-[#F79535] text-[#392063] transition-colors duration-200 whitespace-nowrap"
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
            className={`w-full h-9 px-2 rounded text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-center transition-colors duration-200 whitespace-nowrap ${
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
