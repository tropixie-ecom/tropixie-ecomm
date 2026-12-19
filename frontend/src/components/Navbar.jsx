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

const MARQUEE_DOT_COLORS = ['#A8358F', '#F16526', '#354B9F', '#179BBF'];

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
    <header className="sticky top-0 z-40 w-full bg-gradient-to-r from-[#FFD6EC] via-[#FFF0D1] to-[#E2D4FF] border-b-2 border-[#e7b8dc] shadow-[0_4px_18px_rgba(168,53,143,0.12)]">
      {/* Golden Rolling Announcement Marquee Bar */}
      {settings?.isAnnouncementActive && settings?.announcementText ? (
        <div className="tropixie-marquee-wrap bg-gradient-to-r from-[#FBEB59] via-[#FAE51E] to-[#F79535] border-b border-[#f0b4d2]/50 overflow-hidden h-7 sm:h-8 flex items-center">
          <div className="tropixie-marquee-track text-[11px] sm:text-xs font-extrabold tracking-wide text-[#392063]">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                aria-hidden={dupIdx === 1 ? 'true' : undefined}
                className="flex items-center shrink-0"
              >
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="inline-flex items-center whitespace-nowrap">
                    <span className="px-4 sm:px-6">{settings.announcementText}</span>
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: MARQUEE_DOT_COLORS[i % MARQUEE_DOT_COLORS.length],
                      }}
                    />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Cute Pastel Gradient Main Navbar with Large Logo */}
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
          {/* Search Icon */}
          <button
            ref={searchToggleRef}
            type="button"
            onClick={() => setShowSearch((prev) => !prev)}
            aria-label="Search store"
            title="Search"
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-colors shadow-[0_2px_8px_rgba(57,32,99,0.08)] ${
              showSearch
                ? 'bg-[#A8358F] border-[#A8358F] text-white'
                : 'bg-white/90 border-[#dcb4e8] text-[#392063] hover:bg-[#FDF2FA] hover:border-[#A8358F] hover:text-[#A8358F]'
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
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#dcb4e8] bg-white/90 text-[#392063] hover:bg-[#FDF2FA] hover:border-[#A8358F] hover:text-[#A8358F] shadow-[0_2px_8px_rgba(57,32,99,0.08)] flex items-center justify-center transition-colors"
          >
            <Heart
              className={`w-4 h-4 ${wishlistCount > 0 ? 'fill-[#E11D74] text-[#E11D74]' : ''}`}
            />
            {wishlistCount > 0 ? (
              <span className="absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-1 text-[10px] font-bold rounded-full bg-[#E11D74] text-white ring-2 ring-white flex items-center justify-center">
                {wishlistCount}
              </span>
            ) : null}
          </button>

          {/* Login / Customer Profile Dropdown */}
          {isLoggedIn ? (
            (() => {
              const display = formatCustomerName(customer?.name, customer?.email);
              return (
                <div ref={profileRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((prev) => !prev)}
                    aria-expanded={profileMenuOpen}
                    aria-label="Customer account menu"
                    className="inline-flex items-center gap-1.5 h-10 sm:h-11 px-2.5 sm:px-4 rounded-full bg-gradient-to-r from-[#A8358F] via-[#C93684] to-[#E11D74] border border-white/70 text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(168,53,143,0.30)] hover:from-[#8C2876] hover:via-[#AD2C70] hover:to-[#C41763] transition-all"
                  >
                    <span className="w-6 h-6 rounded-full bg-white text-[#A8358F] text-[10px] font-extrabold flex items-center justify-center shrink-0 sm:hidden">
                      {display.mobileInitials}
                    </span>
                    <User className="hidden sm:block w-3.5 h-3.5 text-white shrink-0" />
                    <span className="hidden sm:inline max-w-[130px] truncate">
                      {display.desktopLabel}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-white shrink-0" />
                  </button>

                  {profileMenuOpen ? (
                    <div className="absolute right-0 mt-2 w-64 bg-white border border-[#ebd0ee] rounded-2xl shadow-[0_12px_32px_rgba(57,32,99,0.16)] overflow-hidden z-50">
                      <div className="px-3.5 py-3 bg-gradient-to-r from-[#FFE8F4] via-[#FFF6E5] to-[#EFE7FF] border-b border-[#ebd0ee] space-y-0.5">
                        <p className="text-xs font-extrabold text-[#392063] truncate">
                          {customer?.name || display.desktopLabel}
                        </p>
                        <p className="text-[11px] text-[#5c3d75] truncate">{customer?.email}</p>
                        {customer?.phone ? (
                          <p className="text-[11px] text-[#4c2e68]">{customer.phone}</p>
                        ) : null}
                        {memberPct > 0 ? (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#A8358F]/12 text-[#8F267A] text-[10px] font-bold">
                            {memberPct}% Member Discount Active
                          </span>
                        ) : null}
                      </div>

                      <div className="py-1.5">
                        <Link
                          to="/orders"
                          onClick={() => setProfileMenuOpen(false)}
                          className="w-full px-3.5 py-2.5 text-xs font-semibold text-[#392063] hover:bg-[#FDF2FA] flex items-center gap-2.5 transition-colors"
                        >
                          <Package className="w-4 h-4 text-[#A8358F]" />
                          <span>My Orders</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            setIsLoginModalOpen(true);
                          }}
                          className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-[#392063] hover:bg-[#FDF2FA] flex items-center gap-2.5 transition-colors"
                        >
                          <Pencil className="w-4 h-4 text-[#354B9F]" />
                          <span>Change Name, Number &amp; Address</span>
                        </button>

                        <div className="my-1 border-t border-[#f2e2f5]" />

                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            logoutCustomer();
                          }}
                          className="w-full px-3.5 py-2.5 text-left text-xs font-bold text-[#AC1F23] hover:bg-[#ED1C25]/5 flex items-center gap-2.5 transition-colors"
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
              className="h-10 sm:h-11 px-3 sm:px-4 rounded-full border border-white/70 bg-gradient-to-r from-[#A8358F] via-[#C93684] to-[#E11D74] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(168,53,143,0.30)] hover:from-[#8C2876] hover:via-[#AD2C70] hover:to-[#C41763] flex items-center gap-1.5 transition-all"
            >
              <User className="w-3.5 h-3.5 text-white shrink-0" />
              <span className="hidden sm:inline">
                {memberPct > 0 ? `Sign in (${memberPct}% Off)` : 'Sign in'}
              </span>
            </button>
          )}

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Open cart"
            title="Shopping Cart"
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#dcb4e8] bg-white/90 text-[#392063] hover:bg-[#FDF2FA] hover:border-[#A8358F] hover:text-[#A8358F] shadow-[0_2px_8px_rgba(57,32,99,0.08)] flex items-center justify-center transition-colors"
          >
            <ShoppingBag className={`w-4 h-4 ${totalCount > 0 ? 'text-[#A8358F]' : ''}`} />
            {totalCount > 0 ? (
              <span className="absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-1 text-[10px] font-bold rounded-full bg-[#F16526] text-white ring-2 ring-white flex items-center justify-center">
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
          className="absolute left-0 right-0 top-full z-50 bg-gradient-to-r from-[#FFEAF5]/95 via-[#FFF8EB]/95 to-[#F1EAFF]/95 backdrop-blur-md border-b-2 border-[#e7c4e4] shadow-[0_14px_32px_rgba(57,32,99,0.16)] px-3 sm:px-6 lg:px-10 py-3"
        >
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto relative">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#A8358F]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  autoFocus
                  value={localQuery}
                  onChange={(e) => {
                    setLocalQuery(e.target.value);
                    if (onSearchChange) onSearchChange(e.target.value);
                  }}
                  placeholder="Search gifts, hampers, mugs, candles, or item ID..."
                  className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-[#dec0e6] rounded-full text-[#392063] placeholder:text-[#8c6b9e] focus:outline-none focus:border-[#A8358F] focus:ring-2 focus:ring-[#A8358F]/20 shadow-xs"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-gradient-to-r from-[#A8358F] to-[#E11D74] hover:from-[#392063] hover:to-[#A8358F] text-white text-xs sm:text-sm font-extrabold shrink-0 shadow-xs transition-colors"
              >
                Search
              </button>
            </div>

            {/* Live Search Popup — Only 3 Closest Matching Items (Image + Name) */}
            {localQuery.trim().length > 0 ? (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-[#f0e6f3] rounded-2xl shadow-2xl overflow-hidden z-50">
                {liveSuggestions.length === 0 ? (
                  <p className="px-4 py-4 text-xs sm:text-sm text-zinc-500 text-center">
                    No matching gifts found for &ldquo;{localQuery.trim()}&rdquo;
                  </p>
                ) : (
                  <div className="divide-y divide-[#f5edf8]">
                    {liveSuggestions.map((prod) => (
                      <Link
                        key={prod._id}
                        to={`/product/${prod._id}`}
                        onClick={() => setShowSearch(false)}
                        className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[#FFFBF5] transition-colors"
                      >
                        <img
                          src={optimizeImageUrl(prod.imageUrl, 120)}
                          alt={prod.title}
                          className="w-12 h-12 rounded-xl object-cover bg-[#fdf6ee] border border-[#f0e6f3] shrink-0"
                        />
                        <span className="text-sm font-bold text-[#392063] line-clamp-1">
                          {prod.title}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full px-4 py-2.5 bg-[#FFFBF5] border-t border-[#f0e6f3] text-xs font-bold text-[#A8358F] hover:text-[#392063] text-center"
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
