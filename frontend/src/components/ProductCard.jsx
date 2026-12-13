import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { optimizeImageUrl } from '../services/api';

export default function ProductCard({ product, currency = '₹' }) {
  const { items, addToCart, updateQuantity } = useCart();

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

  const sizeList =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes.join(', ')
      : product.size;

  return (
    <article className="bg-white rounded-lg border border-zinc-200 overflow-hidden flex flex-col">
      <Link
        to={`/product/${product._id}`}
        className="relative aspect-square bg-zinc-50 w-full block overflow-hidden border-b border-zinc-100"
      >
        <img
          src={optimizeImageUrl(product.imageUrl, 500)}
          alt={product.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.isOnSale ? (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-[#F26727] text-white rounded-sm">
              {product.saleLabel || 'SALE'}
            </span>
          ) : null}
          {product.isTrending ? (
            <span className="px-2 py-0.5 text-[10px] font-bold bg-[#FCD829] text-[#141628] rounded-sm">
              TRENDING
            </span>
          ) : null}
          {isCustom ? (
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#811F69] text-white rounded-sm">
              CUSTOM
            </span>
          ) : null}
        </div>
      </Link>

      <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-2">
        <div className="space-y-1">
          {product.category?.name ? (
            <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-400 truncate">
              {product.category.name}
            </p>
          ) : null}

          <Link to={`/product/${product._id}`} className="block">
            <h3 className="text-xs sm:text-sm font-bold text-[#141628] line-clamp-2 leading-snug">
              {product.title}
            </h3>
          </Link>

          <p className="text-[11px] text-zinc-500 line-clamp-1">{product.description}</p>

          {/* Price row */}
          <div className="flex items-baseline gap-1.5 flex-wrap pt-0.5">
            {isCustom ? (
              <span className="text-xs font-bold text-[#811F69]">Custom Quote</span>
            ) : hasDiscount ? (
              <>
                <span className="text-sm sm:text-base font-extrabold text-[#141628]">
                  {currency}
                  {product.discountedPrice}
                </span>
                <span className="text-xs text-zinc-400 line-through">
                  {currency}
                  {product.price}
                </span>
                {discountPct > 0 ? (
                  <span className="text-[11px] font-bold text-emerald-700">
                    ({discountPct}% off)
                  </span>
                ) : null}
              </>
            ) : (
              <span className="text-sm sm:text-base font-extrabold text-[#141628]">
                {currency}
                {product.price || 0}
              </span>
            )}
          </div>

          {sizeList ? (
            <p className="text-[10px] font-medium text-zinc-500 line-clamp-1">
              Size: {sizeList}
            </p>
          ) : null}
        </div>

        {/* Full-width golden/amber CTA button matching reference */}
        {inCart ? (
          <div className="w-full min-h-[36px] rounded-md bg-emerald-600 text-white flex items-center justify-between overflow-hidden">
            <button
              type="button"
              onClick={() => updateQuantity(inCart.cartKey || inCart._id, -1)}
              aria-label="Decrease quantity"
              className="w-9 h-[36px] flex items-center justify-center hover:bg-emerald-700 active:bg-emerald-800"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-bold px-1">{totalQtyForProduct} in cart</span>
            <button
              type="button"
              onClick={() => updateQuantity(inCart.cartKey || inCart._id, 1)}
              aria-label="Increase quantity"
              className="w-9 h-[36px] flex items-center justify-center hover:bg-emerald-700 active:bg-emerald-800"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => addToCart(product, defaultSize)}
            className="w-full min-h-[36px] px-2.5 py-1.5 rounded-md text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-1.5 bg-[#FBBB33] hover:bg-[#F48F30] text-[#141628]"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Add to Cart</span>
          </button>
        )}
      </div>
    </article>
  );
}
