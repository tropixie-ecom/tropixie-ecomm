import { Heart, ShoppingCart, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { optimizeImageUrl } from '../services/api';

export default function WishlistDrawer({ settings }) {
  const { wishlistItems, isWishlistOpen, setIsWishlistOpen, toggleWishlist } = useWishlist();
  const { addToCart, setIsCartOpen } = useCart();

  const [mounted, setMounted] = useState(isWishlistOpen);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let raf1 = null;
    let raf2 = null;
    let closeTimer = null;

    if (isWishlistOpen) {
      setMounted(true);
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setVisible(true);
        });
      });
    } else {
      setVisible(false);
      closeTimer = setTimeout(() => {
        setMounted(false);
      }, 300);
    }

    return () => {
      if (raf1) cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
      if (closeTimer) clearTimeout(closeTimer);
    };
  }, [isWishlistOpen]);

  if (!mounted) return null;
  const currency = settings?.currencySymbol || '₹';

  return (
    <div
      aria-hidden={!isWishlistOpen}
      className={`fixed inset-x-0 top-0 bottom-[calc(52px+env(safe-area-inset-bottom))] md:inset-0 z-[44] md:z-50 flex justify-end overflow-hidden transition-opacity duration-300 ease-out motion-reduce:transition-none ${
        visible
          ? 'bg-black/60 backdrop-blur-[2px] opacity-100 pointer-events-auto'
          : 'bg-black/0 opacity-0 pointer-events-none'
      }`}
      onClick={() => setIsWishlistOpen(false)}
    >
      <aside
        className={`w-full max-w-md bg-white h-full flex flex-col sm:rounded-l-3xl shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-transform ${
          visible ? 'translate-x-0' : 'translate-x-full'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 h-14 border-b border-zinc-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#A8358F] fill-[#A8358F]" />
            <h2 className="font-bold text-base text-[#392063]">
              Your Wishlist ({wishlistItems.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsWishlistOpen(false)}
            aria-label="Close wishlist"
            className="w-9 h-9 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {wishlistItems.length === 0 ? (
            <div className="text-center py-14 space-y-2">
              <Heart className="w-10 h-10 text-zinc-300 mx-auto" />
              <p className="text-sm font-semibold text-zinc-800">No items saved yet</p>
              <p className="text-xs text-zinc-500">
                Tap the heart icon on any gift to save it here.
              </p>
            </div>
          ) : (
            wishlistItems.map((item) => {
              const isCustom = item.productType === 'customized';
              const price =
                item.discountedPrice && item.discountedPrice < item.price
                  ? item.discountedPrice
                  : item.price;

              return (
                <div
                  key={item._id}
                  className="flex gap-3 p-3 rounded-xl border border-zinc-200 bg-zinc-50"
                >
                  <Link
                    to={`/product/${item._id}`}
                    onClick={() => setIsWishlistOpen(false)}
                    className="shrink-0"
                  >
                    <img
                      src={optimizeImageUrl(item.imageUrl, 160)}
                      alt={item.title}
                      className="w-16 h-16 rounded-lg object-cover bg-zinc-200"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item._id}`}
                      onClick={() => setIsWishlistOpen(false)}
                      className="text-sm font-semibold text-[#392063] line-clamp-1 hover:underline"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs font-bold text-[#A8358F] mt-0.5">
                      {isCustom ? 'Custom Quote' : `${currency}${price || 0}`}
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(item);
                          setIsWishlistOpen(false);
                          setIsCartOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-md bg-[#FAE51E] text-[#392063] text-xs font-bold inline-flex items-center gap-1"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Move to Cart</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleWishlist(item)}
                        aria-label="Remove from wishlist"
                        className="p-1.5 text-zinc-500 hover:text-[#F16526]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
