import {
  ChevronDown,
  ChevronRight,
  Heart,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  Pencil,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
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

export default function Navbar({
  settings,
  categories: propCategories,
  searchQuery = '',
  onSearchChange,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { totalCount, setIsCartOpen } = useCart();
  const { customer, isLoggedIn, setIsLoginModalOpen, logoutCustomer } = useCustomer();
  const { wishlistCount, setIsWishlistOpen } = useWishlist();

  const [searchPopupOpen, setSearchPopupOpen] = useState(false);
  const [localQuery, setLocalQuery] = useState(searchQuery || '');
  const [catalogProducts, setCatalogProducts] = useState(
    () => getStorefrontCache()?.data?.products || []
  );
  const [fetchedCategories, setFetchedCategories] = useState(
    () => getStorefrontCache()?.data?.categories || []
  );
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  const profileRef = useRef(null);
  const searchAreaRef = useRef(null);
  const drawerSearchInputRef = useRef(null);

  const menuCategories = useMemo(() => {
    if (Array.isArray(propCategories) && propCategories.length > 0) return propCategories;
    return fetchedCategories;
  }, [propCategories, fetchedCategories]);

  useEffect(() => {
    setLocalQuery(searchQuery || '');
  }, [searchQuery]);

  // Close mobile hamburger menu on navigation
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  // Smooth slide-in / slide-out animation for left mobile hamburger drawer
  useEffect(() => {
    let raf1 = null;
    let raf2 = null;
    let closeTimer = null;

    if (menuOpen) {
      setMenuMounted(true);
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setMenuVisible(true);
        });
      });
    } else {
      setMenuVisible(false);
      closeTimer = setTimeout(() => {
        setMenuMounted(false);
      }, 300);
    }

    return () => {
      if (raf1) cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
      if (closeTimer) clearTimeout(closeTimer);
    };
  }, [menuOpen]);

  // Escape & body scroll lock when mobile hamburger drawer is open
  useEffect(() => {
    if (!menuOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKey(e) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  // Ensure categories are loaded when hamburger drawer opens on secondary pages
  useEffect(() => {
    if (!menuOpen || menuCategories.length > 0) return;
    const cached = getStorefrontCache()?.data?.categories;
    if (Array.isArray(cached) && cached.length > 0) {
      setFetchedCategories(cached);
      return;
    }
    let active = true;
    apiRequest('/categories')
      .then((data) => {
        if (active && Array.isArray(data)) setFetchedCategories(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [menuOpen, menuCategories.length]);

  // Lazily ensure catalog products are available for instant search popup suggestions
  useEffect(() => {
    if (!searchPopupOpen && !localQuery.trim()) return;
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
  }, [searchPopupOpen, localQuery, catalogProducts.length]);

  // Close desktop search suggestions popup when clicking outside or pressing Escape
  useEffect(() => {
    if (!searchPopupOpen) return undefined;
    function handleOutside(e) {
      if (searchAreaRef.current && !searchAreaRef.current.contains(e.target)) {
        setSearchPopupOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === 'Escape') setSearchPopupOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [searchPopupOpen]);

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
    setSearchPopupOpen(false);
    setMenuOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#FAF6F0] border-b border-[#E3D7C8] shadow-[0_4px_16px_rgba(62,32,21,0.06)]">
        {/* Warm Ivory Main Navbar: Mobile (Left Hamburger + Center Logo + Wishlist & Cart) | Desktop (Left Logo + Center Search Bar + Actions) */}
        <div className="w-full px-3 sm:px-6 lg:px-10 h-16 sm:h-20 lg:h-24 grid grid-cols-[1fr_auto_1fr] md:flex items-center md:justify-between gap-2 sm:gap-4 lg:gap-6">
          {/* Mobile Left: Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            className="md:hidden justify-self-start w-10 h-10 rounded-full border-2 border-[#CBB6A0] bg-white text-[#3E2217] hover:bg-[#5C2C16] hover:border-[#5C2C16] hover:text-white shadow-sm flex items-center justify-center transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Center on Mobile / Left on Desktop: Brand Logo */}
          <Link
            to="/"
            className="justify-self-center md:justify-self-start flex items-center shrink-0"
          >
            <img
              src="/logo.png"
              alt={settings?.shopName || 'Tropixie Gifts'}
              className="h-12 sm:h-16 lg:h-20 w-auto max-w-[148px] sm:max-w-none object-contain transition-transform duration-200 hover:scale-[1.02]"
            />
          </Link>

          {/* Desktop Center: Wide Inline Search Bar (between Logo and Right Actions) */}
          <div ref={searchAreaRef} className="hidden md:block flex-1 max-w-4xl mx-2 lg:mx-6 relative">
            <form onSubmit={handleSearchSubmit} className="w-full relative">
              <div className="flex items-center bg-white border-2 border-[#CBB6A0] focus-within:border-[#5C2C16] focus-within:ring-2 focus-within:ring-[#5C2C16]/15 rounded-full pl-5 pr-2 py-1.5 shadow-sm transition-all">
                <Search className="w-5 h-5 text-[#8A7566] shrink-0 mr-3 pointer-events-none" />
                <input
                  type="text"
                  enterKeyHint="search"
                  value={localQuery}
                  onFocus={() => setSearchPopupOpen(true)}
                  onChange={(e) => {
                    setLocalQuery(e.target.value);
                    setSearchPopupOpen(true);
                    if (onSearchChange) onSearchChange(e.target.value);
                  }}
                  placeholder="Search gifts, hampers, mugs, candles, or item ID..."
                  className="w-full bg-transparent text-sm sm:text-base text-[#3B2115] placeholder:text-[#8A7566] focus:outline-none py-1.5"
                />
                {localQuery.trim().length > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setLocalQuery('');
                      if (onSearchChange) onSearchChange('');
                    }}
                    aria-label="Clear search"
                    className="w-8 h-8 rounded-full text-[#8A7566] hover:text-[#3B2115] hover:bg-[#FAF4EC] flex items-center justify-center shrink-0 mr-1.5"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : null}
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#5C2C16] hover:bg-[#431E0E] text-[#FFF7EE] text-xs sm:text-sm font-extrabold shrink-0 transition-colors"
                >
                  Search
                </button>
              </div>

              {/* Live Search Popup — 3 Closest Matching Items */}
              {searchPopupOpen && localQuery.trim().length > 0 ? (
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
                          onClick={() => setSearchPopupOpen(false)}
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

          {/* Right: Wishlist, Cart (visible on mobile & desktop beside Wishlist), Desktop Profile/Sign in */}
          <div className="justify-self-end flex items-center gap-1.5 sm:gap-3 shrink-0">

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

            {/* Cart Button (always visible right beside Wishlist on mobile & desktop) */}
            <button
              type="button"
              onClick={() => setIsCartOpen((prev) => !prev)}
              aria-label="Open cart"
              title="Shopping Cart"
              className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 border-[#CBB6A0] bg-white text-[#3E2217] hover:bg-[#5C2C16] hover:border-[#5C2C16] hover:text-white shadow-sm flex items-center justify-center transition-colors"
            >
              <ShoppingBag className={`w-4.5 h-4.5 ${totalCount > 0 ? 'text-[#16A34A]' : ''}`} />
              {totalCount > 0 ? (
                <span className="absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-1 text-[10px] font-bold rounded-full bg-[#16A34A] text-white ring-2 ring-white flex items-center justify-center">
                  {totalCount}
                </span>
              ) : null}
            </button>

            {/* Login / Customer Profile Dropdown (desktop/tablet) */}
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
                className="hidden md:inline-flex h-11 sm:h-12 px-6 sm:px-8 rounded-full border-2 border-[#D4A373] bg-gradient-to-r from-[#5C2C16] via-[#7A3E21] to-[#5C2C16] hover:from-white hover:via-[#FFF9F2] hover:to-white text-[#FFF7EE] hover:text-[#5C2C16] hover:border-[#5C2C16] text-sm sm:text-base font-extrabold ring-2 ring-[#E1A850]/45 shadow-[0_6px_18px_rgba(92,44,22,0.28)] hover:shadow-[0_8px_22px_rgba(212,163,115,0.45)] hover:-translate-y-0.5 items-center gap-2 transition-all duration-200"
              >
                <User className="w-4.5 h-4.5 shrink-0" />
                <span>Sign in</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Hamburger Slide-Out Drawer (Repeated Bottom Navigation + Word-Only Categories) */}
      {menuMounted ? (
        <div
          aria-hidden={!menuOpen}
          className={`fixed inset-0 z-50 md:hidden flex transition-opacity duration-300 ease-out motion-reduce:transition-none ${
            menuVisible
              ? 'bg-black/50 backdrop-blur-[1px] opacity-100 pointer-events-auto'
              : 'bg-black/0 opacity-0 pointer-events-none'
          }`}
          onClick={() => setMenuOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile menu"
            className={`w-[84%] max-w-[320px] h-full bg-[#FAF6F0] border-r-2 border-[#D4A373] shadow-2xl flex flex-col transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-transform ${
              menuVisible ? 'translate-x-0' : '-translate-x-full'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="px-4 h-16 border-b border-[#E3D7C8] flex items-center justify-between shrink-0 bg-white">
              <Link to="/" onClick={() => setMenuOpen(false)} className="flex items-center">
                <img
                  src="/logo.png"
                  alt={settings?.shopName || 'Tropixie Gifts'}
                  className="h-11 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 rounded-full border border-[#D6C9B8] bg-[#FAF6F0] text-[#3B2115] flex items-center justify-center"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Quick Search inside Hamburger */}
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#8A7566] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={drawerSearchInputRef}
                    type="search"
                    value={localQuery}
                    onChange={(e) => {
                      setLocalQuery(e.target.value);
                      if (onSearchChange) onSearchChange(e.target.value);
                    }}
                    placeholder="Search gifts..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#D9CCBC] rounded-full text-[#3B2115] placeholder:text-[#8A7566] focus:outline-none focus:border-[#5C2C16]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-full bg-[#5C2C16] text-[#FFF7EE] text-xs font-extrabold shrink-0"
                >
                  Go
                </button>
              </form>

              {/* Quick Links matching the Mobile Bottom Dock: Home, Customize, Category, Search, Account */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A7566] px-1">
                  Menu
                </p>

                <div className="bg-white border border-[#E3D7C8] rounded-2xl overflow-hidden divide-y divide-[#F2E9DE]">
                  <Link
                    to="/"
                    onClick={() => {
                      setMenuOpen(false);
                      if (location.pathname === '/') {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className="flex items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[#3B2115] hover:bg-[#FAF4EC]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Home className="w-4 h-4 text-[#9D7555]" />
                      <span>Home</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#9D7555]" />
                  </Link>

                  <Link
                    to="/shop?customized=true"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[#3B2115] hover:bg-[#FAF4EC]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-[#9D7555]" />
                      <span>Customize</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#9D7555]" />
                  </Link>

                  <Link
                    to="/shop"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[#3B2115] hover:bg-[#FAF4EC]"
                  >
                    <span className="flex items-center gap-2.5">
                      <LayoutGrid className="w-4 h-4 text-[#9D7555]" />
                      <span>Category (All Gifts)</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#9D7555]" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => drawerSearchInputRef.current?.focus()}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[#3B2115] hover:bg-[#FAF4EC] text-left"
                  >
                    <span className="flex items-center gap-2.5">
                      <Search className="w-4 h-4 text-[#9D7555]" />
                      <span>Search</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#9D7555]" />
                  </button>

                  {isLoggedIn ? (
                    <>
                      <Link
                        to="/orders"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[#3B2115] hover:bg-[#FAF4EC]"
                      >
                        <span className="flex items-center gap-2.5">
                          <User className="w-4 h-4 text-[#9D7555]" />
                          <span>Account ({customer?.name || 'My Orders'})</span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#9D7555]" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setIsLoginModalOpen(true);
                        }}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-bold text-[#5C2C16] hover:bg-[#FAF4EC] text-left"
                      >
                        <span className="flex items-center gap-2.5">
                          <Pencil className="w-3.5 h-3.5 text-[#9D7555]" />
                          <span>Edit Name, Number &amp; Address</span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#9D7555]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          logoutCustomer();
                        }}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-bold text-[#B91C1C] hover:bg-rose-50 text-left"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Logout</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setIsLoginModalOpen(true);
                      }}
                      className="w-full flex items-center justify-between px-4 py-3.5 bg-gradient-to-r from-[#5C2C16] to-[#7A3E21] text-[#FFF7EE] text-sm font-extrabold text-left"
                    >
                      <span className="flex items-center gap-2.5">
                        <User className="w-4.5 h-4.5 text-[#F4CA7B]" />
                        <span>Account / Sign in</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#F4CA7B]" />
                    </button>
                  )}
                </div>
              </div>

              {/* Word-Only Categories List (no images) */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A7566] px-1">
                  Categories
                </p>

                <div className="bg-white border border-[#E3D7C8] rounded-2xl overflow-hidden divide-y divide-[#F2E9DE]">
                  {menuCategories.length === 0 ? (
                    <p className="px-3.5 py-3 text-xs text-zinc-500">Loading categories...</p>
                  ) : (
                    menuCategories.map((cat) => (
                      <Link
                        key={cat._id}
                        to={`/category/${cat.slug}`}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[#3B2115] hover:bg-[#FAF4EC] transition-colors"
                      >
                        <span className="truncate">{cat.name}</span>
                        <ChevronRight className="w-4 h-4 text-[#9D7555] shrink-0" />
                      </Link>
                    ))
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
