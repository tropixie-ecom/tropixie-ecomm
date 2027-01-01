import {
  ChevronDown,
  Heart,
  LogOut,
  Package,
  Pencil,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useCustomer } from '../context/CustomerContext';
import { useWishlist } from '../context/WishlistContext';
import { apiRequest, optimizeImageUrl } from '../services/api';
import { getStorefrontCache } from '../services/cache';
import { searchProductsFuzzy } from '../utils/fuzzySearch';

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
  const { totalCount, setIsCartOpen } = useCart();
  const { customer, isLoggedIn, setIsLoginModalOpen, logoutCustomer } = useCustomer();
  const { wishlistCount, setIsWishlistOpen } = useWishlist();

  const [showSearch, setShowSearch] = useState(false);
  const [localQuery, setLocalQuery] = useState(searchQuery || '');
  const [catalogProducts, setCatalogProducts] = useState(
    () => getStorefrontCache()?.data?.products || []
  );
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef(null);
  const searchAreaRef = useRef(null);
  const searchToggleRef = useRef(null);

  useEffect(() => {
    setLocalQuery(searchQuery || '');
  }, [searchQuery]);

  // Lazily ensure catalog products are available for instant search popup suggestions
  useEffect(() => {
    if (!showSearch) return;
    const cached = getStorefrontCache()?.data?.products;
    if (Array.isArray(cached) && cached.length > 0) {
      setCatalogProducts(cached);
      return;
    }
    if (catalogProducts.length > 0) return;
    let active = true;
    apiRequest('/products')
      .then((data) => {
        if (active && Array.isArray(data)) setCatalogProducts(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [showSearch, catalogProducts.length]);

  // Close search bar & popup when clicking outside or pressing Escape
  useEffect(() => {
    if (!showSearch) return undefined;
    function handleOutside(e) {
      const clickedSearchArea =
        searchAreaRef.current && searchAreaRef.current.contains(e.target);
      const clickedToggle =
        searchToggleRef.current && searchToggleRef.current.contains(e.target);
      if (!clickedSearchArea && !clickedToggle) {
        setShowSearch(false);
      }
    }
    function handleKey(e) {
      if (e.key === 'Escape') setShowSearch(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [showSearch]);

  const liveSuggestions = useMemo(() => {
    if (!localQuery.trim()) return [];
    return searchProductsFuzzy(catalogProducts, localQuery, { limit: 3 });
  }, [catalogProducts, localQuery]);

  useEffect(() => {
    if (!profileMenuOpen) return undefined;
    function handleOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [profileMenuOpen]);

  const memberPct = Number(settings?.memberDiscountPercent ?? 10);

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
    <header className="sticky top-0 z-40 w-full bg-[#FAF6F0] border-b border-[#E3D7C8] shadow-[0_4px_16px_rgba(62,32,21,0.06)]">
      {/* Warm Ivory Main Navbar with Large Logo */}
      <div className="w-full px-3 sm:px-6 lg:px-10 h-16 sm:h-20 lg:h-24 flex items-center justify-between gap-4">
        {/* Left: Large Clear Brand Logo */}
        <Link to="/" className="flex items-center shrink-0">
          <img
            src="/logo.png"
            alt={settings?.shopName || 'Tropixie Gifts'}
            className="h-12 sm:h-16 lg:h-20 w-auto object-contain transition-transform duration-200 hover:scale-[1.02]"
          />
        </Link>

        {/* Right: Search Icon, Wishlist, Profile/Login, Cart */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Search Icon (desktop/tablet — mobile uses bottom navigation dock) */}
          <button
            ref={searchToggleRef}
            type="button"
            onClick={() => setShowSearch((prev) => !prev)}
            aria-label="Search store"
            title="Search"
            className={`hidden md:flex w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 items-center justify-center transition-colors shadow-sm ${
              showSearch
                ? 'bg-[#5C2C16] border-[#5C2C16] text-white'
                : 'bg-white border-[#CBB6A0] text-[#3E2217] hover:bg-[#5C2C16] hover:border-[#5C2C16] hover:text-white'
            }`}
          >
            {showSearch ? <X className="w-4.5 h-4.5" /> : <Search className="w-4.5 h-4.5" />}
          </button>

          {/* Wishlist Heart */}
          <button
            type="button"
            onClick={() => setIsWishlistOpen(true)}
            aria-label="Open wishlist"
            title="Wishlist"
            className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 border-[#CBB6A0] bg-white text-[#3E2217] hover:bg-[#5C2C16] hover:border-[#5C2C16] hover:text-white shadow-sm flex items-center justify-center transition-colors"
          >
            <Heart
              className={`w-4.5 h-4.5 ${wishlistCount > 0 ? 'fill-[#B84A39] text-[#B84A39]' : ''}`}
            />
            {wishlistCount > 0 ? (
              <span className="absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-1 text-[10px] font-bold rounded-full bg-[#B84A39] text-white ring-2 ring-white flex items-center justify-center">
                {wishlistCount}
              </span>
            ) : null}
          </button>

          {/* Login / Customer Profile Dropdown (desktop/tablet — mobile uses bottom navigation dock) */}
          {isLoggedIn ? (
            (() => {
              const display = formatCustomerName(customer?.name, customer?.email);
              return (
                <div ref={profileRef} className="relative hidden md:block">
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((prev) => !prev)}
                    aria-expanded={profileMenuOpen}
                    aria-label="Customer account menu"
                    className="inline-flex items-center gap-1.5 h-10 sm:h-11 px-3 sm:px-5 rounded-full bg-[#5C2C16] hover:bg-white border-2 border-[#5C2C16] text-[#FFF7EE] hover:text-[#5C2C16] text-xs sm:text-sm font-extrabold shadow-sm transition-all"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#FFF7EE] text-[#5C2C16] text-[10px] font-extrabold flex items-center justify-center shrink-0 sm:hidden">
                      {display.mobileInitials}
                    </span>
                    <User className="hidden sm:block w-3.5 h-3.5 text-[#FFF7EE] shrink-0" />
                    <span className="hidden sm:inline max-w-[130px] truncate">
                      {display.desktopLabel}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#FFF7EE] shrink-0" />
                  </button>

                  {profileMenuOpen ? (
                    <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E3D7C8] rounded-2xl shadow-[0_12px_32px_rgba(62,32,21,0.16)] overflow-hidden z-50">
                      <div className="px-3.5 py-3 bg-[#FAF4EC] border-b border-[#E8DDD0] space-y-0.5">
                        <p className="text-xs font-extrabold text-[#3B2115] truncate">
                          {customer?.name || display.desktopLabel}
                        </p>
                        <p className="text-[11px] text-[#6E584B] truncate">{customer?.email}</p>
                        {customer?.phone ? (
                          <p className="text-[11px] text-[#5C4438]">{customer.phone}</p>
                        ) : null}
                        {memberPct > 0 ? (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#5C2C16]/10 text-[#5C2C16] text-[10px] font-bold">
                            {memberPct}% Member Discount Active
                          </span>
                        ) : null}
                      </div>

                      <div className="py-1.5">
                        <Link
                          to="/orders"
                          onClick={() => setProfileMenuOpen(false)}
                          className="w-full px-3.5 py-2.5 text-xs font-semibold text-[#3B2115] hover:bg-[#FAF4EC] flex items-center gap-2.5 transition-colors"
                        >
                          <Package className="w-4 h-4 text-[#9D7555]" />
                          <span>My Orders</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            setIsLoginModalOpen(true);
                          }}
                          className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-[#3B2115] hover:bg-[#FAF4EC] flex items-center gap-2.5 transition-colors"
                        >
                          <Pencil className="w-4 h-4 text-[#5C2C16]" />
                          <span>Change Name, Number &amp; Address</span>
                        </button>

                        <div className="my-1 border-t border-[#EFE7DC]" />

                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            logoutCustomer();
                          }}
                          className="w-full px-3.5 py-2.5 text-left text-xs font-bold text-[#B91C1C] hover:bg-[#B91C1C]/5 flex items-center gap-2.5 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })()
          ) : (
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(true)}
              className="hidden md:flex h-10 sm:h-11 px-3.5 sm:px-5 rounded-full border-2 border-[#5C2C16] bg-[#5C2C16] hover:bg-white text-[#FFF7EE] hover:text-[#5C2C16] text-xs sm:text-sm font-extrabold shadow-sm items-center gap-1.5 transition-all"
            >
              <User className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">
                {memberPct > 0 ? `Sign in (${memberPct}% Off)` : 'Sign in'}
              </span>
            </button>
          )}

          {/* Cart Button (desktop/tablet — mobile uses bottom navigation dock) */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Open cart"
            title="Shopping Cart"
            className="hidden md:flex relative w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 border-[#CBB6A0] bg-white text-[#3E2217] hover:bg-[#5C2C16] hover:border-[#5C2C16] hover:text-white shadow-sm items-center justify-center transition-colors"
          >
            <ShoppingBag className={`w-4.5 h-4.5 ${totalCount > 0 ? 'text-[#16A34A]' : ''}`} />
            {totalCount > 0 ? (
              <span className="absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-1 text-[10px] font-bold rounded-full bg-[#16A34A] text-white ring-2 ring-white flex items-center justify-center">
                {totalCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {/* Click-to-Reveal Overlay Search Bar (floats over page without shifting layout) */}
      {showSearch ? (
        <div
          ref={searchAreaRef}
          className="absolute left-0 right-0 top-full z-50 bg-[#FAF6F0]/95 backdrop-blur-md border-b border-[#DFD3C3] shadow-[0_14px_32px_rgba(62,32,21,0.12)] px-3 sm:px-6 lg:px-10 py-3"
        >
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto relative">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#8A7566] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  autoFocus
                  value={localQuery}
                  onChange={(e) => {
                    setLocalQuery(e.target.value);
                    if (onSearchChange) onSearchChange(e.target.value);
                  }}
                  placeholder="Search gifts, hampers, mugs, candles, or item ID..."
                  className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-[#D9CCBC] rounded-full text-[#3B2115] placeholder:text-[#8A7566] focus:outline-none focus:border-[#5C2C16] focus:ring-2 focus:ring-[#5C2C16]/15 shadow-xs"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#5C2C16] hover:bg-[#431E0E] text-[#FFF7EE] text-xs sm:text-sm font-extrabold shrink-0 shadow-xs transition-colors"
              >
                Search
              </button>
            </div>

            {/* Live Search Popup — Only 3 Closest Matching Items (Image + Name) */}
            {localQuery.trim().length > 0 ? (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-[#E3D7C8] rounded-2xl shadow-2xl overflow-hidden z-50">
                {liveSuggestions.length === 0 ? (
                  <p className="px-4 py-4 text-xs sm:text-sm text-zinc-500 text-center">
                    No matching gifts found for &ldquo;{localQuery.trim()}&rdquo;
                  </p>
                ) : (
                  <div className="divide-y divide-[#EFE7DC]">
                    {liveSuggestions.map((prod) => (
                      <Link
                        key={prod._id}
                        to={`/product/${prod._id}`}
                        onClick={() => setShowSearch(false)}
                        className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[#FAF4EC] transition-colors"
                      >
                        <img
                          src={optimizeImageUrl(prod.imageUrl, 120)}
                          alt={prod.title}
                          className="w-12 h-12 rounded-xl object-cover bg-[#FAF4EC] border border-[#E3D7C8] shrink-0"
                        />
                        <span className="text-sm font-bold text-[#3B2115] line-clamp-1">
                          {prod.title}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full px-4 py-2.5 bg-[#FAF4EC] border-t border-[#E3D7C8] text-xs font-bold text-[#5C2C16] hover:text-[#9D7555] text-center"
                >
                  See all results for &ldquo;{localQuery.trim()}&rdquo; &rarr;
                </button>
              </div>
            ) : null}
          </form>
        </div>
      ) : null}
    </header>
  );
}
