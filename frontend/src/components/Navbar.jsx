import {
  Heart,
  LogOut,
  Package,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useCustomer } from '../context/CustomerContext';
import { useWishlist } from '../context/WishlistContext';

function formatCustomerName(name, email) {
  const cleanName = String(name || '').trim();
  if (cleanName) {
    const parts = cleanName.split(/\s+/).filter(Boolean);
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
    if (parts.length >= 2) {
      const first = cap(parts[0]);
      const last = cap(parts[parts.length - 1]);
      return {
        mobileInitials: `${first[0]}${last[0]}`.toUpperCase(),
        desktopLabel: `${first} ${last[0]}.`,
      };
    }
    const single = cap(parts[0]);
    return {
      mobileInitials: single.slice(0, 2).toUpperCase(),
      desktopLabel: single,
    };
  }
  const handle = String(email || '').split('@')[0] || 'User';
  return {
    mobileInitials: handle.slice(0, 2).toUpperCase(),
    desktopLabel: handle,
  };
}

export default function Navbar({ settings, searchQuery = '', onSearchChange }) {
  const navigate = useNavigate();
  const { items: cartItems, totalCount, setIsCartOpen } = useCart();
  const { customer, isLoggedIn, setIsLoginModalOpen, logoutCustomer } = useCustomer();
  const { wishlistCount, setIsWishlistOpen } = useWishlist();

  const [showSearch, setShowSearch] = useState(false);
  const [localQuery, setLocalQuery] = useState(searchQuery || '');

  useEffect(() => {
    setLocalQuery(searchQuery || '');
  }, [searchQuery]);

  const currency = settings?.currencySymbol || '₹';
  const memberPct = Number(settings?.memberDiscountPercent ?? 10);
  const cartSubtotal = cartItems.reduce((sum, item) => {
    if (item.productType === 'customized') return sum;
    return sum + (Number(item.unitPrice) || 0) * item.quantity;
  }, 0);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = localQuery.trim();
    if (onSearchChange) {
      onSearchChange(q);
    }
    setShowSearch(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-zinc-200">
      {/* Clean, Broad Tropixie Navbar with Large Logo */}
        <div className="w-full px-3 sm:px-6 lg:px-10 h-16 sm:h-20 lg:h-24 flex items-center justify-between gap-4">
          {/* Left: Large Clear Brand Logo */}
          <Link to="/" className="flex items-center shrink-0">
            <img
              src="/logo.png"
              alt={settings?.shopName || 'Tropixie Gifts'}
              className="h-12 sm:h-16 lg:h-20 w-auto object-contain"
            />
          </Link>

          {/* Right: Search Icon, Wishlist, Login, Cart */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Search Icon (click to reveal search area) */}
            <button
              type="button"
              onClick={() => setShowSearch((prev) => !prev)}
              aria-label="Search store"
              title="Search"
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg border flex items-center justify-center ${
                showSearch
                  ? 'bg-[#A8358F] border-[#A8358F] text-white'
                  : 'bg-white border-zinc-200 text-[#392063] hover:border-[#A8358F]'
              }`}
            >
              {showSearch ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>

            {/* Wishlist Heart */}
            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              aria-label="Open wishlist"
              title="Wishlist"
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-zinc-200 bg-white text-[#392063] hover:border-[#A8358F] flex items-center justify-center"
            >
              <Heart className={`w-4 h-4 ${wishlistCount > 0 ? 'fill-[#A8358F] text-[#A8358F]' : ''}`} />
              {wishlistCount > 0 ? (
                <span className="absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-1 text-[10px] font-bold rounded-full bg-[#A8358F] text-white flex items-center justify-center">
                  {wishlistCount}
                </span>
              ) : null}
            </button>

            {/* Login / Member Pill + Past Orders Link */}
            {isLoggedIn ? (
              (() => {
                const display = formatCustomerName(customer?.name, customer?.email);
                return (
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Link
                      to="/orders"
                      aria-label="My Past Orders"
                      title="My Past Orders"
                      className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-lg border border-zinc-200 hover:border-[#A8358F] bg-white text-[#392063] text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Package className="w-4 h-4 text-[#A8358F] shrink-0" />
                      <span className="hidden md:inline">Orders</span>
                    </Link>

                    <div className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-2 sm:px-3 rounded-lg bg-[#FBEB59]/45 border border-[#FAE51E] text-[#392063] text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setIsLoginModalOpen(true)}
                        title="Edit profile details"
                        className="inline-flex items-center gap-1.5 min-w-0 hover:text-[#A8358F]"
                      >
                        <span className="w-6 h-6 rounded-full bg-[#392063] text-[#FAE51E] text-[10px] font-extrabold flex items-center justify-center shrink-0 sm:hidden">
                          {display.mobileInitials}
                        </span>
                        <User className="hidden sm:block w-3.5 h-3.5 text-[#A8358F] shrink-0" />
                        <span className="hidden sm:inline max-w-[130px] truncate font-bold">
                          {display.desktopLabel}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={logoutCustomer}
                        title="Logout"
                        aria-label="Logout"
                        className="text-zinc-500 hover:text-[#F16526] shrink-0"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : (
              <button
                type="button"
                onClick={() => setIsLoginModalOpen(true)}
                className="h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-lg border border-zinc-200 hover:border-[#A8358F] bg-white text-[#392063] text-xs font-semibold flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5 text-[#A8358F] shrink-0" />
                <span className="hidden sm:inline">Sign in ({memberPct}% Off)</span>
              </button>
            )}

            {/* Cart Pill */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open cart"
              className="h-9 sm:h-10 px-3 sm:px-3.5 rounded-lg bg-[#392063] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <ShoppingBag className="w-4 h-4 text-[#FAE51E]" />
              <span className="hidden md:inline">
                {currency}
                {cartSubtotal.toFixed(0)}
              </span>
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold rounded-full bg-[#F16526] text-white">
                {totalCount}
              </span>
            </button>
          </div>
        </div>

        {/* Click-to-Reveal Search Bar */}
        {showSearch ? (
          <div className="bg-[#faf8f5] border-t border-zinc-200 px-3 sm:px-6 lg:px-10 py-3">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-3xl mx-auto flex items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  autoFocus
                  value={localQuery}
                  onChange={(e) => {
                    setLocalQuery(e.target.value);
                    if (onSearchChange) onSearchChange(e.target.value);
                  }}
                  placeholder="Search gifts, hampers, mugs, LED frames, or item ID..."
                  className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-zinc-300 rounded-lg text-[#392063] focus:outline-none focus:border-[#A8358F]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#A8358F] text-white text-xs sm:text-sm font-semibold"
              >
                Search
              </button>
            </form>
          </div>
        ) : null}
      </header>
  );
}
