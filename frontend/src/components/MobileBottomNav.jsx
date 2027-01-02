import {
  Heart,
  Home,
  LayoutGrid,
  LogOut,
  Package,
  Pencil,
  Search,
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

/**
 * Mobile-only fixed bottom navigation bar matching the warm ivory + golden medallion theme.
 */
export default function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setIsCartOpen } = useCart();
  const { customer, isLoggedIn, setIsLoginModalOpen, logoutCustomer } = useCustomer();
  const { wishlistCount, setIsWishlistOpen } = useWishlist();

  const [activeSheet, setActiveSheet] = useState(null); // 'category' | 'search' | 'account' | null
  const [renderedSheet, setRenderedSheet] = useState(null);
  const [sheetVisible, setSheetVisible] = useState(false);
  const searchInputRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState(
    () => getStorefrontCache()?.data?.categories || []
  );
  const [products, setProducts] = useState(() => getStorefrontCache()?.data?.products || []);
  const [settings, setSettings] = useState(() => getStorefrontCache()?.data?.settings || null);

  const isHiddenRoute =
    location.pathname.startsWith('/admin') || location.pathname.startsWith('/invoice');

  // Close any open mobile sheet on route navigation
  useEffect(() => {
    setActiveSheet(null);
  }, [location.pathname, location.search]);

  // Close open sheet when Escape is pressed
  useEffect(() => {
    if (!activeSheet) return undefined;
    function handleKey(e) {
      if (e.key === 'Escape') setActiveSheet(null);
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [activeSheet]);

  // Smooth slide-up + backdrop-fade animation for Category, Search, and Account sheets
  useEffect(() => {
    let raf1 = null;
    let raf2 = null;
    let closeTimer = null;

    if (activeSheet) {
      setRenderedSheet(activeSheet);
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setSheetVisible(true);
        });
      });
    } else {
      setSheetVisible(false);
      closeTimer = setTimeout(() => {
        setRenderedSheet(null);
      }, 280);
    }

    return () => {
      if (raf1) cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
      if (closeTimer) clearTimeout(closeTimer);
    };
  }, [activeSheet]);

  useEffect(() => {
    if (activeSheet === 'search' && sheetVisible) {
      const id = setTimeout(() => {
        searchInputRef.current?.focus({ preventScroll: true });
      }, 80);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [activeSheet, sheetVisible]);

  // Lazily load categories, products, or settings when sheets open if cache wasn't populated
  useEffect(() => {
    if (!activeSheet) return;
    const cached = getStorefrontCache()?.data;
    if (cached?.categories?.length && categories.length === 0) setCategories(cached.categories);
    if (cached?.products?.length && products.length === 0) setProducts(cached.products);
    if (cached?.settings && !settings) setSettings(cached.settings);

    let active = true;
    if (activeSheet === 'category' && categories.length === 0) {
      apiRequest('/categories')
        .then((res) => {
          if (active && Array.isArray(res)) setCategories(res);
        })
        .catch(() => {});
    }
    if (activeSheet === 'search' && products.length === 0) {
      apiRequest('/products')
        .then((res) => {
          if (active && Array.isArray(res)) setProducts(res);
        })
        .catch(() => {});
    }
    if (activeSheet === 'account' && !settings) {
      apiRequest('/settings')
        .then((res) => {
          if (active && res) setSettings(res);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [activeSheet, categories.length, products.length, settings]);

  const liveSuggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchProductsFuzzy(products, searchQuery, { limit: 4 });
  }, [products, searchQuery]);

  if (isHiddenRoute) return null;

  const isCustomizeActive =
    !activeSheet &&
    (location.pathname === '/customize' ||
      location.pathname === '/customized' ||
      (location.pathname === '/shop' && location.search.includes('customized=true')));
  const isSearchActive =
    activeSheet === 'search' || (location.pathname === '/shop' && location.search.includes('q='));
  const isCategoryActive =
    activeSheet === 'category' ||
    location.pathname.startsWith('/category') ||
    (location.pathname === '/shop' &&
      !location.search.includes('q=') &&
      !location.search.includes('customized=true'));
  const isAccountActive = activeSheet === 'account' || location.pathname === '/orders';
  const isHomeActive = !activeSheet && location.pathname === '/';

  const activeTab = activeSheet === 'search'
    ? 'search'
    : activeSheet === 'category'
    ? 'category'
    : activeSheet === 'account'
    ? 'account'
    : isCustomizeActive
    ? 'customize'
    : isHomeActive
    ? 'home'
    : isSearchActive
    ? 'search'
    : isCategoryActive
    ? 'category'
    : isAccountActive
    ? 'account'
    : 'home';

  const memberPct = Number(settings?.memberDiscountPercent ?? 10);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    setActiveSheet(null);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  }

  function handleTabClick(id) {
    setIsWishlistOpen(false);

    if (id === 'home') {
      setActiveSheet(null);
      setIsCartOpen(false);
      if (location.pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        navigate('/');
      }
      return;
    }

    if (id === 'customize') {
      setActiveSheet(null);
      setIsCartOpen(false);
      navigate('/customize');
      return;
    }

    if (id === 'category') {
      setIsCartOpen(false);
      setActiveSheet((prev) => (prev === 'category' ? null : 'category'));
      return;
    }

    if (id === 'search') {
      setIsCartOpen(false);
      setActiveSheet((prev) => (prev === 'search' ? null : 'search'));
      return;
    }

    if (id === 'account') {
      setIsCartOpen(false);
      if (!isLoggedIn) {
        setActiveSheet(null);
        setIsLoginModalOpen(true);
      } else {
        setActiveSheet((prev) => (prev === 'account' ? null : 'account'));
      }
    }
  }

  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'customize', label: 'Customize', icon: Sparkles },
    { id: 'category', label: 'Category', icon: LayoutGrid },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'account', label: 'Account', icon: User },
  ];

  return (
    <>
      {/* Mobile Slide-Up Sheets for Category, Search, and Account */}
      {renderedSheet ? (
        <div
          aria-hidden={!activeSheet}
          className={`fixed inset-x-0 top-0 bottom-[calc(52px+env(safe-area-inset-bottom))] z-[44] md:hidden flex flex-col justify-end overflow-hidden transition-opacity duration-300 ease-out motion-reduce:transition-none ${
            sheetVisible
              ? 'bg-black/45 backdrop-blur-[1px] opacity-100 pointer-events-auto'
              : 'bg-black/0 opacity-0 pointer-events-none'
          }`}
          onClick={() => setActiveSheet(null)}
        >
          <div
            className={`w-full bg-[#FAF6F0] border-t-2 border-[#D4A373] rounded-t-3xl shadow-2xl max-h-[72vh] overflow-y-auto p-4 space-y-3 transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-transform ${
              sheetVisible ? 'translate-y-0' : 'translate-y-full'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {renderedSheet === 'category' ? (
              <>
                <div className="flex items-center justify-between border-b border-[#E3D7C8] pb-2.5">
                  <h3 className="text-base font-extrabold text-[#3B2115]">Shop by Category</h3>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close categories"
                    className="w-8 h-8 rounded-full bg-white border border-[#D6C9B8] flex items-center justify-center text-[#3B2115]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/shop"
                    onClick={() => setActiveSheet(null)}
                    className="col-span-2 px-4 py-2.5 rounded-xl bg-[#5C2C16] text-[#FFF7EE] text-xs font-extrabold flex items-center justify-between"
                  >
                    <span>Browse All Gifts</span>
                    <span>&rarr;</span>
                  </Link>

                  {categories.map((cat) => (
                    <Link
                      key={cat._id}
                      to={`/category/${cat.slug}`}
                      onClick={() => setActiveSheet(null)}
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-[#DFD3C3] hover:border-[#5C2C16]"
                    >
                      {cat.imageUrl ? (
                        <img
                          src={optimizeImageUrl(cat.imageUrl, 120)}
                          alt={cat.name}
                          className="w-10 h-10 rounded-full object-cover shrink-0 border border-[#E5D7C5]"
                        />
                      ) : (
                        <span className="w-10 h-10 rounded-full bg-[#FAF4EC] flex items-center justify-center shrink-0">
                          <LayoutGrid className="w-4 h-4 text-[#9D7555]" />
                        </span>
                      )}
                      <span className="text-xs font-bold text-[#3B2115] line-clamp-2">
                        {cat.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </>
            ) : null}

            {renderedSheet === 'search' ? (
              <>
                <div className="flex items-center justify-between border-b border-[#E3D7C8] pb-2.5">
                  <h3 className="text-base font-extrabold text-[#3B2115]">Search Gifts</h3>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close search"
                    className="w-8 h-8 rounded-full bg-white border border-[#D6C9B8] flex items-center justify-center text-[#3B2115]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#8A7566] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search gifts, hampers, mugs, or item ID..."
                      className="w-full pl-10 pr-3 py-2.5 text-sm bg-white border border-[#D9CCBC] rounded-full text-[#3B2115] placeholder:text-[#8A7566] focus:outline-none focus:border-[#5C2C16]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-full bg-[#5C2C16] text-[#FFF7EE] text-xs font-extrabold shrink-0"
                  >
                    Search
                  </button>
                </form>

                {searchQuery.trim().length > 0 ? (
                  <div className="bg-white border border-[#E3D7C8] rounded-2xl overflow-hidden divide-y divide-[#EFE7DC]">
                    {liveSuggestions.length === 0 ? (
                      <p className="p-4 text-xs text-zinc-500 text-center">
                        No matching gifts found for &ldquo;{searchQuery.trim()}&rdquo;
                      </p>
                    ) : (
                      liveSuggestions.map((prod) => (
                        <Link
                          key={prod._id}
                          to={`/product/${prod._id}`}
                          onClick={() => setActiveSheet(null)}
                          className="flex items-center gap-3 px-3 py-2.5 hover:bg-[#FAF4EC]"
                        >
                          <img
                            src={optimizeImageUrl(prod.imageUrl, 120)}
                            alt={prod.title}
                            className="w-11 h-11 rounded-xl object-cover border border-[#E3D7C8] shrink-0"
                          />
                          <span className="text-xs font-bold text-[#3B2115] line-clamp-1">
                            {prod.title}
                          </span>
                        </Link>
                      ))
                    )}
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="w-full py-2.5 bg-[#FAF4EC] text-xs font-bold text-[#5C2C16] text-center"
                    >
                      See all results &rarr;
                    </button>
                  </div>
                ) : null}
              </>
            ) : null}

            {renderedSheet === 'account' && isLoggedIn ? (
              <>
                <div className="flex items-center justify-between border-b border-[#E3D7C8] pb-2.5">
                  <div className="min-w-0">
                    <h3 className="text-base font-extrabold text-[#3B2115] truncate">
                      {customer?.name || 'My Account'}
                    </h3>
                    <p className="text-xs text-[#6E584B] truncate">{customer?.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close account menu"
                    className="w-8 h-8 rounded-full bg-white border border-[#D6C9B8] flex items-center justify-center text-[#3B2115]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {memberPct > 0 ? (
                  <p className="px-3 py-1.5 rounded-xl bg-[#5C2C16]/10 text-[#5C2C16] text-xs font-bold inline-block">
                    {memberPct}% Member Discount Active
                  </p>
                ) : null}

                <div className="space-y-2">
                  <Link
                    to="/orders"
                    onClick={() => setActiveSheet(null)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#E3D7C8] text-sm font-bold text-[#3B2115] flex items-center gap-3"
                  >
                    <Package className="w-4 h-4 text-[#9D7555]" />
                    <span>My Orders</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet(null);
                      setIsWishlistOpen(true);
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#E3D7C8] text-sm font-bold text-[#3B2115] flex items-center justify-between"
                  >
                    <span className="flex items-center gap-3">
                      <Heart className="w-4 h-4 text-[#B84A39]" />
                      <span>Saved Wishlist</span>
                    </span>
                    {wishlistCount > 0 ? (
                      <span className="px-2 py-0.5 rounded-full bg-[#B84A39] text-white text-[11px] font-bold">
                        {wishlistCount}
                      </span>
                    ) : null}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet(null);
                      setIsLoginModalOpen(true);
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#E3D7C8] text-sm font-bold text-[#3B2115] flex items-center gap-3"
                  >
                    <Pencil className="w-4 h-4 text-[#5C2C16]" />
                    <span>Change Name, Number &amp; Address</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet(null);
                      logoutCustomer();
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-sm font-bold text-[#B91C1C] flex items-center gap-3"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Fixed Mobile Bottom Navigation Dock */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-[45] md:hidden print:hidden bg-[#FAF6F0] border-t border-[#D4A373] shadow-[0_-4px_16px_rgba(62,32,21,0.1)] pb-[env(safe-area-inset-bottom)]"
      >
        {/* Subtle inner dashed stitch line */}
        <div
          aria-hidden="true"
          className="w-full border-t border-dashed border-[#D6C3AF]/85 mt-[2px] pointer-events-none"
        />

        <div className="grid grid-cols-5 items-end h-[50px] px-1 pb-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabClick(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className="relative flex flex-col items-center justify-end h-full focus:outline-none"
              >
                {isActive ? (
                  <span className="tropixie-tab-medallion relative -mt-[20px] mb-0.5 w-[46px] h-[46px] rounded-full bg-gradient-to-b from-[#F4CA7B] via-[#E1A850] to-[#BD7C2A] border-[2.5px] border-white ring-2 ring-[#E1A850]/85 shadow-[0_5px_14px_rgba(92,44,22,0.28)] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#4D2311] stroke-[2.2]" />
                    {tab.badge > 0 ? (
                      <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#16A34A] text-white text-[9.5px] font-extrabold ring-2 ring-white flex items-center justify-center">
                        {tab.badge}
                      </span>
                    ) : null}
                  </span>
                ) : (
                  <span className="relative mb-1 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#5C3A28] stroke-[1.9]" />
                    {tab.badge > 0 ? (
                      <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#16A34A] text-white text-[9.5px] font-extrabold ring-2 ring-[#FAF6F0] flex items-center justify-center">
                        {tab.badge}
                      </span>
                    ) : null}
                  </span>
                )}

                <span
                  className={`text-[10.5px] leading-none tracking-tight ${
                    isActive
                      ? 'font-extrabold text-[#3B2115]'
                      : 'font-bold text-[#4D2F20]'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
