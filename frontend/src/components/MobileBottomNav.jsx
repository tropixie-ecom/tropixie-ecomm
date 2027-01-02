import {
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
import { apiRequest, optimizeImageUrl } from '../services/api';
import { getStorefrontCache } from '../services/cache';
import { searchProductsFuzzy } from '../utils/fuzzySearch';

/**
 * Mobile-only fixed bottom navigation bar matching the #4F6043 sage-green theme.
 */
export default function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setIsCartOpen } = useCart();
  const { customer, isLoggedIn, setIsLoginModalOpen, logoutCustomer } = useCustomer();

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

  useEffect(() => {
    setActiveSheet(null);
  }, [location.pathname, location.search]);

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
            className={`w-full bg-[#F4F7F1] border-t-2 border-[#8DA07E] rounded-t-3xl shadow-2xl max-h-[72vh] overflow-y-auto p-4 space-y-3 transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-transform ${
              sheetVisible ? 'translate-y-0' : 'translate-y-full'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {renderedSheet === 'category' ? (
              <>
                <div className="flex items-center justify-between border-b border-[#D2DCC9] pb-2.5">
                  <h3 className="text-base font-extrabold text-[#26331F]">Shop by Category</h3>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close categories"
                    className="w-8 h-8 rounded-full bg-white border border-[#B5C2AA] flex items-center justify-center text-[#26331F]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/shop"
                    onClick={() => setActiveSheet(null)}
                    className="col-span-2 px-4 py-2.5 rounded-xl bg-[#4F6043] text-white text-xs font-extrabold flex items-center justify-between"
                  >
                    <span>Browse All Gifts</span>
                    <span>&rarr;</span>
                  </Link>

                  {categories.map((cat) => (
                    <Link
                      key={cat._id}
                      to={`/category/${cat.slug}`}
                      onClick={() => setActiveSheet(null)}
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-[#D2DCC9] hover:border-[#4F6043]"
                    >
                      {cat.imageUrl ? (
                        <img
                          src={optimizeImageUrl(cat.imageUrl, 120)}
                          alt={cat.name}
                          className="w-10 h-10 rounded-full object-cover shrink-0 border border-[#D2DCC9]"
                        />
                      ) : (
                        <span className="w-10 h-10 rounded-full bg-[#EFF3EB] flex items-center justify-center shrink-0">
                          <LayoutGrid className="w-4 h-4 text-[#657958]" />
                        </span>
                      )}
                      <span className="text-xs font-bold text-[#26331F] line-clamp-2">
                        {cat.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </>
            ) : null}

            {renderedSheet === 'search' ? (
              <>
                <div className="flex items-center justify-between border-b border-[#D2DCC9] pb-2.5">
                  <h3 className="text-base font-extrabold text-[#26331F]">Search Gifts</h3>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close search"
                    className="w-8 h-8 rounded-full bg-white border border-[#B5C2AA] flex items-center justify-center text-[#26331F]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#657958] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      enterKeyHint="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search gifts, hampers, mugs, or item ID..."
                      className="w-full pl-10 pr-3 py-2.5 text-sm bg-white border border-[#B5C2AA] rounded-full text-[#26331F] placeholder:text-[#6B7E5F] focus:outline-none focus:border-[#4F6043]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-full bg-[#4F6043] text-white text-xs font-extrabold shrink-0"
                  >
                    Search
                  </button>
                </form>

                {searchQuery.trim().length > 0 ? (
                  <div className="bg-white border border-[#D2DCC9] rounded-2xl overflow-hidden divide-y divide-[#E7EDE1]">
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
                          className="flex items-center gap-3 px-3 py-2.5 hover:bg-[#EFF3EB]"
                        >
                          <img
                            src={optimizeImageUrl(prod.imageUrl, 120)}
                            alt={prod.title}
                            className="w-11 h-11 rounded-xl object-cover border border-[#D2DCC9] shrink-0"
                          />
                          <span className="text-xs font-bold text-[#26331F] line-clamp-1">
                            {prod.title}
                          </span>
                        </Link>
                      ))
                    )}
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="w-full py-2.5 bg-[#EFF3EB] text-xs font-bold text-[#4F6043] text-center"
                    >
                      See all results &rarr;
                    </button>
                  </div>
                ) : null}
              </>
            ) : null}

            {renderedSheet === 'account' && isLoggedIn ? (
              <>
                <div className="flex items-center justify-between border-b border-[#D2DCC9] pb-2.5">
                  <div className="min-w-0">
                    <h3 className="text-base font-extrabold text-[#26331F] truncate">
                      {customer?.name || 'My Account'}
                    </h3>
                    <p className="text-xs text-[#4D5D43] truncate">{customer?.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close account menu"
                    className="w-8 h-8 rounded-full bg-white border border-[#B5C2AA] flex items-center justify-center text-[#26331F]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {memberPct > 0 ? (
                  <p className="px-3 py-1.5 rounded-xl bg-[#4F6043]/12 text-[#4F6043] text-xs font-bold inline-block">
                    {memberPct}% Member Discount Active
                  </p>
                ) : null}

                <div className="space-y-2">
                  <Link
                    to="/orders"
                    onClick={() => setActiveSheet(null)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#D2DCC9] text-sm font-bold text-[#26331F] flex items-center gap-3"
                  >
                    <Package className="w-4 h-4 text-[#657958]" />
                    <span>My Orders</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet(null);
                      setIsLoginModalOpen(true);
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#D2DCC9] text-sm font-bold text-[#26331F] flex items-center gap-3"
                  >
                    <Pencil className="w-4 h-4 text-[#4F6043]" />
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
        className="fixed bottom-0 inset-x-0 z-[45] md:hidden print:hidden bg-[#F4F7F1] border-t border-[#8DA07E] shadow-[0_-4px_16px_rgba(40,51,34,0.1)] pb-[env(safe-area-inset-bottom)]"
      >
        {/* Subtle inner dashed stitch line */}
        <div
          aria-hidden="true"
          className="w-full border-t border-dashed border-[#B5C2AA]/85 mt-[2px] pointer-events-none"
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
                  <span className="tropixie-tab-medallion relative -mt-[20px] mb-0.5 w-[46px] h-[46px] rounded-full bg-gradient-to-b from-[#637855] via-[#4F6043] to-[#3A4831] border-[2.5px] border-white ring-2 ring-[#4F6043]/75 shadow-[0_5px_14px_rgba(40,51,34,0.3)] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-white stroke-[2.2]" />
                  </span>
                ) : (
                  <span className="relative mb-1 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#4F6043] stroke-[1.9]" />
                  </span>
                )}

                <span
                  className={`text-[10.5px] leading-none tracking-tight ${
                    isActive
                      ? 'font-extrabold text-[#26331F]'
                      : 'font-bold text-[#4F6043]'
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
