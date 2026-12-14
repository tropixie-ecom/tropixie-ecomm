import { ArrowLeftRight, ShoppingCart, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { optimizeImageUrl } from '../services/api';

export default function CompareModal({ settings }) {
  const { compareItems, isCompareOpen, setIsCompareOpen, removeCompare } = useWishlist();
  const { addToCart } = useCart();

  if (!isCompareOpen) return null;
  const currency = settings?.currencySymbol || '₹';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-3 sm:p-5"
      onClick={() => setIsCompareOpen(false)}
    >
      <div
        className="bg-white w-full max-w-4xl rounded-2xl border border-zinc-200 overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 h-14 border-b border-zinc-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-[#A8358F]" />
            <h2 className="font-bold text-base text-[#392063]">
              Compare Gifts ({compareItems.length}/4)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCompareOpen(false)}
            className="w-9 h-9 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-x-auto">
          {compareItems.length === 0 ? (
            <p className="text-sm text-zinc-500 text-center py-8">
              No products added to compare yet. Click &ldquo;Add to compare&rdquo; on any product.
            </p>
          ) : (
            <table className="w-full text-left text-xs border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-zinc-200">
                  <th className="p-2.5 text-zinc-500 uppercase w-28">Product</th>
                  {compareItems.map((p) => (
                    <th key={p._id} className="p-2.5 align-top">
                      <div className="space-y-2">
                        <div className="relative w-28 h-28 rounded-lg overflow-hidden border border-zinc-200 bg-zinc-50">
                          <img
                            src={optimizeImageUrl(p.imageUrl, 240)}
                            alt={p.title}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeCompare(p._id)}
                            aria-label="Remove from compare"
                            className="absolute top-1 right-1 w-6 h-6 rounded-full bg-white text-[#F16526] border border-zinc-200 flex items-center justify-center"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <Link
                          to={`/product/${p._id}`}
                          onClick={() => setIsCompareOpen(false)}
                          className="font-bold text-sm text-[#392063] hover:underline block line-clamp-2"
                        >
                          {p.title}
                        </Link>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                <tr>
                  <td className="p-2.5 font-semibold text-zinc-600">Price</td>
                  {compareItems.map((p) => (
                    <td key={p._id} className="p-2.5 font-bold text-sm text-[#392063]">
                      {p.productType === 'customized'
                        ? 'Custom Quote'
                        : `${currency}${
                            p.discountedPrice && p.discountedPrice < p.price
                              ? p.discountedPrice
                              : p.price || 0
                          }`}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-zinc-600">Type</td>
                  {compareItems.map((p) => (
                    <td key={p._id} className="p-2.5 text-zinc-700 capitalize">
                      {p.productType || 'non-customized'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-zinc-600">Sizes</td>
                  {compareItems.map((p) => (
                    <td key={p._id} className="p-2.5 text-zinc-700">
                      {(p.sizes && p.sizes.join(', ')) || p.size || 'Standard'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-zinc-600">Description</td>
                  {compareItems.map((p) => (
                    <td key={p._id} className="p-2.5 text-zinc-600">
                      <p className="line-clamp-3">{p.description}</p>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-zinc-600">Action</td>
                  {compareItems.map((p) => (
                    <td key={p._id} className="p-2.5">
                      <button
                        type="button"
                        onClick={() => addToCart(p)}
                        className="px-3 py-2 rounded-md bg-[#FAE51E] text-[#392063] font-bold text-xs inline-flex items-center gap-1"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Add to Cart</span>
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
