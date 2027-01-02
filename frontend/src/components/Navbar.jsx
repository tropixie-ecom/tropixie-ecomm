import {
  ChevronDown,
  ChevronRight,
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
import { apiRequest, optimizeImageUrl } from '../services/api';
import { getStorefrontCache } from '../services/cache';
import { searchProductsFuzzy } from '../utils/fuzzySearch';
import AnnouncementMarquee from './AnnouncementMarquee';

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

  const [searchPopupOpen, setSearchPopupOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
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
  const mobileSearchPanelRef = useRef(null);
  const mobileSearchBtnRef = useRef(null);
  const mobileSearchInputRef = useRef(null);
  const drawerSearchInputRef = useRef(null);

  const effectiveSettings = settings || getStorefrontCache()?.data?.settings || null;

  const menuCategories = useMemo(() => {
    if (Array.isArray(propCategories) && propCategories.length > 0) return propCategories;
    return fetchedCategories;
  }, [propCategories, fetchedCategories]);

  useEffect(() => {
    setLocalQuery(searchQuery || '');
  }, [searchQuery]);

  // Close mobile hamburger drawer & floating search on navigation
  useEffect(() => {
    setMenuOpen(false);
    setMobileSearchOpen(false);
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
    if (!searchPopupOpen && !mobileSearchOpen && !localQuery.trim()) return;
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
  }, [searchPopupOpen, mobileSearchOpen, localQuery, catalogProducts.length]);

  useEffect(() => {
    if (mobileSearchOpen) {
      const id = requestAnimationFrame(() => {
        mobileSearchInputRef.current?.focus();
      });
      return () => cancelAnimationFrame(id);
    }
    return undefined;
  }, [mobileSearchOpen]);

  // Close desktop/mobile search suggestions popups when clicking outside or pressing Escape
  useEffect(() => {
    if (!searchPopupOpen && !mobileSearchOpen) return undefined;
    function handleOutside(e) {
      if (
        searchPopupOpen &&
        searchAreaRef.current &&
        !searchAreaRef.current.contains(e.target)
      ) {
        setSearchPopupOpen(false);
      }
      if (
        mobileSearchOpen &&
        mobileSearchPanelRef.current &&
        !mobileSearchPanelRef.current.contains(e.target) &&
        !mobileSearchBtnRef.current?.contains(e.target)
      ) {
        setMobileSearchOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === 'Escape') {
        setSearchPopupOpen(false);
        setMobileSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [searchPopupOpen, mobileSearchOpen]);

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

  const memberPct = Number(effectiveSettings?.memberDiscountPercent ?? 10);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = localQuery.trim();
    if (onSearchChange) {
      onSearchChange(q);
    }
    setSearchPopupOpen(false);
    setMobileSearchOpen(false);
    setMenuOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  }

  function renderSuggestionsDropdown(onSelectItem) {
    if (localQuery.trim().length === 0) return null;
    return (
      <div className="bg-white border border-[#D2DCC9] rounded-2xl shadow-2xl overflow-hidden">
        {liveSuggestions.length === 0 ? (
          <p className="px-4 py-4 text-xs sm:text-sm text-zinc-500 text-center">
            No matching gifts found for &ldquo;{localQuery.trim()}&rdquo;
          </p>
        ) : (
          <div className="divide-y divide-[#E7EDE1]">
            {liveSuggestions.map((prod) => (
              <Link
                key={prod._id}
                to={`/product/${prod._id}`}
                onClick={onSelectItem}
                className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[#EFF3EB] transition-colors"
              >
                <img
                  src={optimizeImageUrl(prod.imageUrl, 120)}
                  alt={prod.title}
                  className="w-12 h-12 rounded-xl object-cover bg-[#EFF3EB] border border-[#D2DCC9] shrink-0"
                />
                <span className="text-sm font-bold text-[#26331F] line-clamp-1">
                  {prod.title}
                </span>
              </Link>
            ))}
          </div>
        )}

        <button
          type="submit"
          className="w-full px-4 py-2.5 bg-[#EFF3EB] border-t border-[#D2DCC9] text-xs font-bold text-[#4F6043] hover:text-[#26331F] text-center"
        >
          See all results for &ldquo;{localQuery.trim()}&rdquo; &rarr;
        </button>
      </div>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white border-b border-[#E5EAE0] shadow-[0_2px_12px_rgba(40,51,34,0.06)]">
        {/* Rolling Green Announcement Ticker above Navbar */}
        <AnnouncementMarquee settings={effectiveSettings} />

        {/* Main Navbar: Mobile (Left Hamburger + Search | Center Logo | Right Account + Bag) | Desktop (Logo + Wide Search + Cart + Sign in) */}
        <div className="w-full px-3.5 sm:px-6 lg:px-10 h-20 lg:h-24 grid grid-cols-[1fr_auto_1fr] md:flex items-center md:justify-between gap-2 sm:gap-4 lg:gap-6">
          {/* Mobile Left: Clean Hamburger + Search Icons */}
          <div className="md:hidden justify-self-start flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className="p-1.5 text-[#26331F] hover:text-[#4F6043] flex items-center justify-center transition-colors"
            >
              <Menu className="w-6 h-6" strokeWidth={1.65} />
            </button>

            <button
              ref={mobileSearchBtnRef}
              type="button"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              aria-label="Search gifts"
              aria-expanded={mobileSearchOpen}
              className="p-1.5 text-[#26331F] hover:text-[#4F6043] flex items-center justify-center transition-colors"
            >
              <Search className="w-5.5 h-5.5" strokeWidth={1.65} />
            </button>
          </div>

          {/* Center on Mobile / Left on Desktop: Brand Logo */}
          <Link
            to="/"
            className="justify-self-center md:justify-self-start flex items-center shrink-0"
          >
            <img
              src="/logo.png"
              alt={effectiveSettings?.shopName || 'Tropixie Gifts'}
              className="h-14 sm:h-16 lg:h-20 w-auto max-w-[168px] sm:max-w-none object-contain transition-transform duration-200 hover:scale-[1.02]"
            />
          </Link>

          {/* Desktop Center: Wide Inline Search Bar (between Logo and Right Actions) */}
          <div ref={searchAreaRef} className="hidden md:block flex-1 max-w-4xl mx-2 lg:mx-6 relative">
            <form onSubmit={handleSearchSubmit} className="w-full relative">
              <div className="flex items-center bg-white border-2 border-[#B5C2AA] focus-within:border-[#4F6043] focus-within:ring-2 focus-within:ring-[#4F6043]/15 rounded-full pl-5 pr-2 py-1.5 shadow-sm transition-all">
                <Search className="w-5 h-5 text-[#657958] shrink-0 mr-3 pointer-events-none" />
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
                  className="w-full bg-transparent text-sm sm:text-base text-[#26331F] placeholder:text-[#6B7E5F] focus:outline-none py-1.5"
                />
                {localQuery.trim().length > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setLocalQuery('');
                      if (onSearchChange) onSearchChange('');
                    }}
                    aria-label="Clear search"
                    className="w-8 h-8 rounded-full text-[#657958] hover:text-[#26331F] hover:bg-[#EFF3EB] flex items-center justify-center shrink-0 mr-1.5"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : null}
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#4F6043] hover:bg-[#3A4831] text-white text-xs sm:text-sm font-extrabold shrink-0 transition-colors"
                >
                  Search
                </button>
              </div>

              {/* Live Search Popup — 3 Closest Matching Items */}
              {searchPopupOpen && localQuery.trim().length > 0 ? (
                <div className="absolute left-0 right-0 top-full mt-2 z-50">
                  {renderSuggestionsDropdown(() => setSearchPopupOpen(false))}
                </div>
              ) : null}
            </form>
          </div>

          {/* Right: Mobile Account + Cart & Desktop Cart + Profile/Sign in */}
          <div
            ref={profileRef}
            className="relative justify-self-end flex items-center gap-3 md:gap-3 shrink-0"
          >
            {/* Mobile Account Button */}
            <button
              type="button"
              onClick={() => {
                if (isLoggedIn) {
                  setProfileMenuOpen((prev) => !prev);
                } else {
                  setIsLoginModalOpen(true);
                }
              }}
              aria-label={isLoggedIn ? 'Customer account menu' : 'Sign in'}
              aria-expanded={isLoggedIn ? profileMenuOpen : undefined}
              className="relative md:hidden p-1.5 text-[#26331F] hover:text-[#4F6043] flex items-center justify-center transition-colors"
            >
              <User className="w-5.5 h-5.5" strokeWidth={1.65} />
              {isLoggedIn ? (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#16A34A] ring-2 ring-white" />
              ) : null}
            </button>

            {/* Cart / Shopping Bag Button (Minimal outline on mobile, bordered pill on desktop) */}
            <button
              type="button"
              onClick={() => setIsCartOpen((prev) => !prev)}
              aria-label="Open cart"
              title="Shopping Cart"
              className="relative p-1.5 md:p-0 md:w-11 md:h-11 rounded-full md:border-2 md:border-[#B5C2AA] md:bg-white text-[#26331F] hover:text-[#4F6043] md:hover:bg-[#4F6043] md:hover:border-[#4F6043] md:hover:text-white md:shadow-sm flex items-center justify-center transition-colors"
            >
              <ShoppingBag
                strokeWidth={1.65}
                className={`w-5.5 h-5.5 md:w-4.5 md:h-4.5 ${totalCount > 0 ? 'text-[#16A34A]' : ''}`}
              />
              {totalCount > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 md:-top-1.5 md:-right-1.5 min-w-[16px] md:min-w-[17px] h-[16px] md:h-[17px] px-1 text-[10px] font-bold rounded-full bg-[#16A34A] text-white ring-2 ring-white flex items-center justify-center">
                  {totalCount}
                </span>
              ) : null}
            </button>

            {/* Desktop Login / Customer Profile Button */}
            {isLoggedIn ? (
              (() => {
                const display = formatCustomerName(customer?.name, customer?.email);
                return (
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((prev) => !prev)}
                    aria-expanded={profileMenuOpen}
                    aria-label="Customer account menu"
                    className="hidden md:inline-flex items-center gap-1.5 h-11 px-4 sm:px-5 rounded-full bg-[#4F6043] hover:bg-white border-2 border-[#4F6043] text-white hover:text-[#4F6043] text-xs sm:text-sm font-extrabold shadow-sm transition-all"
                  >
                    <User className="w-3.5 h-3.5 shrink-0" />
                    <span className="max-w-[130px] truncate">{display.desktopLabel}</span>
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                  </button>
                );
              })()
            ) : (
              <button
                type="button"
                onClick={() => setIsLoginModalOpen(true)}
                className="hidden md:inline-flex h-11 sm:h-12 px-6 sm:px-8 rounded-full border-2 border-[#3A4831] bg-gradient-to-r from-[#4F6043] via-[#5F7352] to-[#4F6043] hover:from-white hover:via-[#F7FAF4] hover:to-white text-white hover:text-[#4F6043] hover:border-[#4F6043] text-sm sm:text-base font-extrabold ring-2 ring-[#8DA07E]/45 shadow-[0_6px_18px_rgba(79,96,67,0.3)] hover:shadow-[0_8px_22px_rgba(79,96,67,0.42)] hover:-translate-y-0.5 items-center gap-2 transition-all duration-200"
              >
                <User className="w-4.5 h-4.5 shrink-0" />
                <span>Sign in</span>
              </button>
            )}

            {/* Shared Profile Dropdown (Desktop & Mobile when logged in) */}
            {isLoggedIn && profileMenuOpen ? (
              (() => {
                const display = formatCustomerName(customer?.name, customer?.email);
                return (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-[#D2DCC9] rounded-2xl shadow-[0_12px_32px_rgba(40,51,34,0.16)] overflow-hidden z-50">
                    <div className="px-3.5 py-3 bg-[#EFF3EB] border-b border-[#D6DFCE] space-y-0.5">
                      <p className="text-xs font-extrabold text-[#26331F] truncate">
                        {customer?.name || display.desktopLabel}
                      </p>
                      <p className="text-[11px] text-[#4D5D43] truncate">{customer?.email}</p>
                      {customer?.phone ? (
                        <p className="text-[11px] text-[#4F6043]">{customer.phone}</p>
                      ) : null}
                      {memberPct > 0 ? (
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#4F6043]/15 text-[#4F6043] text-[10px] font-bold">
                          {memberPct}% Member Discount Active
                        </span>
                      ) : null}
                    </div>

                    <div className="py-1.5">
                      <Link
                        to="/orders"
                        onClick={() => setProfileMenuOpen(false)}
                        className="w-full px-3.5 py-2.5 text-xs font-semibold text-[#26331F] hover:bg-[#EFF3EB] flex items-center gap-2.5 transition-colors"
                      >
                        <Package className="w-4 h-4 text-[#657958]" />
                        <span>My Orders</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          setIsLoginModalOpen(true);
                        }}
                        className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-[#26331F] hover:bg-[#EFF3EB] flex items-center gap-2.5 transition-colors"
                      >
                        <Pencil className="w-4 h-4 text-[#4F6043]" />
                        <span>Change Name, Number &amp; Address</span>
                      </button>

                      <div className="my-1 border-t border-[#E7EDE1]" />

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
                );
              })()
            ) : null}
          </div>
        </div>

        {/* Floating Mobile Search Overlay (hovers below Navbar without pushing page down) */}
        {mobileSearchOpen ? (
          <div
            ref={mobileSearchPanelRef}
            className="md:hidden absolute left-0 right-0 top-full bg-white border-b border-[#D2DCC9] shadow-xl p-3 space-y-2 z-50"
          >
            <form onSubmit={handleSearchSubmit} className="w-full space-y-2">
              <div className="flex items-center bg-[#F4F7F1] border-2 border-[#B5C2AA] focus-within:border-[#4F6043] rounded-full pl-3.5 pr-1.5 py-1">
                <Search className="w-4 h-4 text-[#657958] shrink-0 mr-2" />
                <input
                  ref={mobileSearchInputRef}
                  type="text"
                  enterKeyHint="search"
                  value={localQuery}
                  onChange={(e) => {
                    setLocalQuery(e.target.value);
                    if (onSearchChange) onSearchChange(e.target.value);
                  }}
                  placeholder="Search gifts, mugs, miniatures, or ID..."
                  className="w-full bg-transparent text-sm text-[#26331F] placeholder:text-[#6B7E5F] focus:outline-none py-1"
                />
                {localQuery.trim().length > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setLocalQuery('');
                      if (onSearchChange) onSearchChange('');
                    }}
                    aria-label="Clear search"
                    className="w-7 h-7 rounded-full text-[#657958] hover:text-[#26331F] flex items-center justify-center shrink-0 mr-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : null}
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-full bg-[#4F6043] text-white text-xs font-extrabold shrink-0"
                >
                  Go
                </button>
              </div>
              {renderSuggestionsDropdown(() => setMobileSearchOpen(false))}
            </form>
          </div>
        ) : null}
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
            className={`w-[84%] max-w-[320px] h-full bg-[#F4F7F1] border-r-2 border-[#8DA07E] shadow-2xl flex flex-col transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-transform ${
              menuVisible ? 'translate-x-0' : '-translate-x-full'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="px-4 h-16 border-b border-[#D2DCC9] flex items-center justify-between shrink-0 bg-white">
              <Link to="/" onClick={() => setMenuOpen(false)} className="flex items-center">
                <img
                  src="/logo.png"
                  alt={effectiveSettings?.shopName || 'Tropixie Gifts'}
                  className="h-11 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 rounded-full border border-[#B5C2AA] bg-[#F4F7F1] text-[#26331F] flex items-center justify-center"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Quick Search inside Hamburger */}
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#657958] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={drawerSearchInputRef}
                    type="text"
                    enterKeyHint="search"
                    value={localQuery}
                    onChange={(e) => {
                      setLocalQuery(e.target.value);
                      if (onSearchChange) onSearchChange(e.target.value);
                    }}
                    placeholder="Search gifts..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#B5C2AA] rounded-full text-[#26331F] placeholder:text-[#6B7E5F] focus:outline-none focus:border-[#4F6043]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-full bg-[#4F6043] text-white text-xs font-extrabold shrink-0"
                >
                  Go
                </button>
              </form>

              {/* Quick Links matching Mobile Bottom Dock: Home, Customize, Category, Search, Account */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#657958] px-1">
                  Menu
                </p>

                <div className="bg-white border border-[#D2DCC9] rounded-2xl overflow-hidden divide-y divide-[#E7EDE1]">
                  <Link
                    to="/"
                    onClick={() => {
                      setMenuOpen(false);
                      if (location.pathname === '/') {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className="flex items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[#26331F] hover:bg-[#EFF3EB]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Home className="w-4 h-4 text-[#657958]" />
                      <span>Home</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#657958]" />
                  </Link>

                  <Link
                    to="/customize"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[#26331F] hover:bg-[#EFF3EB]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-[#657958]" />
                      <span>Customize</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#657958]" />
                  </Link>

                  <Link
                    to="/shop"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[#26331F] hover:bg-[#EFF3EB]"
                  >
                    <span className="flex items-center gap-2.5">
                      <LayoutGrid className="w-4 h-4 text-[#657958]" />
                      <span>Category (All Gifts)</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#657958]" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => drawerSearchInputRef.current?.focus()}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[#26331F] hover:bg-[#EFF3EB] text-left"
                  >
                    <span className="flex items-center gap-2.5">
                      <Search className="w-4 h-4 text-[#657958]" />
                      <span>Search</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#657958]" />
                  </button>

                  {isLoggedIn ? (
                    <>
                      <Link
                        to="/orders"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[#26331F] hover:bg-[#EFF3EB]"
                      >
                        <span className="flex items-center gap-2.5">
                          <User className="w-4 h-4 text-[#657958]" />
                          <span>Account ({customer?.name || 'My Orders'})</span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#657958]" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setIsLoginModalOpen(true);
                        }}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-bold text-[#4F6043] hover:bg-[#EFF3EB] text-left"
                      >
                        <span className="flex items-center gap-2.5">
                          <Pencil className="w-3.5 h-3.5 text-[#657958]" />
                          <span>Edit Name, Number &amp; Address</span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#657958]" />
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
                      className="w-full flex items-center justify-between px-4 py-3.5 bg-gradient-to-r from-[#4F6043] to-[#617552] text-white text-sm font-extrabold text-left"
                    >
                      <span className="flex items-center gap-2.5">
                        <User className="w-4.5 h-4.5 text-[#DCE5D5]" />
                        <span>Account / Sign in</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#DCE5D5]" />
                    </button>
                  )}
                </div>
              </div>

              {/* Word-Only Categories List (no images) */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#657958] px-1">
                  Categories
                </p>

                <div className="bg-white border border-[#D2DCC9] rounded-2xl overflow-hidden divide-y divide-[#E7EDE1]">
                  {menuCategories.length === 0 ? (
                    <p className="px-3.5 py-3 text-xs text-zinc-500">Loading categories...</p>
                  ) : (
                    menuCategories.map((cat) => (
                      <Link
                        key={cat._id}
                        to={`/category/${cat.slug}`}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[#26331F] hover:bg-[#EFF3EB] transition-colors"
                      >
                        <span className="truncate">{cat.name}</span>
                        <ChevronRight className="w-4 h-4 text-[#657958] shrink-0" />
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
