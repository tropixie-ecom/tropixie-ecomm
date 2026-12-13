import { Gift, LogOut, Search, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useCustomer } from '../context/CustomerContext';

export default function Navbar({ settings, searchQuery, onSearchChange }) {
  const { totalCount, setIsCartOpen } = useCart();
  const { customer, isLoggedIn, setIsLoginModalOpen, logoutCustomer } = useCustomer();

  const headerRef = useRef(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return undefined;

    const updateHeight = () => setHeaderHeight(el.offsetHeight);
    updateHeight();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateHeight);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, [settings?.isAnnouncementActive, settings?.announcementText]);

  const memberPct = Number(settings?.memberDiscountPercent ?? 10);

  return (
    <>
      <header
        ref={headerRef}
        className="fixed top-0 inset-x-0 z-40 bg-white border-b border-zinc-200 shadow-xs"
      >
        {settings?.isAnnouncementActive && settings?.announcementText ? (
          <div className="bg-[#811F69] text-white text-[11px] sm:text-xs font-medium text-center px-3 py-1.5">
            {settings.announcementText}
          </div>
        ) : null}

        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          {/* Main Header Row */}
          <div className="h-14 flex items-center justify-between gap-3">
            {/* Brand */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <span className="w-8 h-8 rounded-lg bg-[#141628] text-[#FCD829] flex items-center justify-center shrink-0">
                <Gift className="w-4 h-4" />
              </span>
              <span className="font-bold text-base sm:text-lg tracking-tight text-[#141628]">
                {settings?.shopName || 'Tropixie Gifts'}
              </span>
            </Link>

            {/* Desktop Search Bar */}
            <div className="hidden md:flex flex-1 max-w-xl mx-4">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search gifts, mugs, frames, hampers..."
                  className="w-full pl-10 pr-8 py-2 text-sm bg-zinc-100 border border-zinc-200 rounded-lg text-[#141628] placeholder:text-zinc-500 focus:outline-none focus:bg-white focus:border-[#811F69]"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : null}
              </div>
            </div>

            {/* Right Controls: Login + Cart */}
            <div className="flex items-center gap-2 shrink-0">
              {isLoggedIn ? (
                <div className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg bg-[#FDEA93]/45 border border-[#FBBB33] text-[#141628] text-xs font-semibold">
                  <User className="w-3.5 h-3.5 text-[#811F69] shrink-0" />
                  <span className="hidden sm:inline max-w-[120px] truncate">{customer.email}</span>
                  <span className="sm:hidden">{memberPct}% Off</span>
                  <button
                    type="button"
                    onClick={logoutCustomer}
                    title="Logout"
                    aria-label="Logout"
                    className="ml-0.5 text-zinc-500 hover:text-[#F26727]"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsLoginModalOpen(true)}
                  className="h-9 px-3 rounded-lg border border-zinc-200 hover:border-[#811F69] bg-white text-[#141628] text-xs font-semibold flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5 text-[#811F69] shrink-0" />
                  <span className="hidden sm:inline">Sign in ({memberPct}% Off)</span>
                  <span className="sm:hidden">Sign in</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                aria-label="Open cart"
                className="h-9 px-3 rounded-lg bg-[#141628] text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5"
              >
                <ShoppingBag className="w-4 h-4 text-[#FCD829]" />
                <span className="hidden sm:inline">Cart</span>
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-bold rounded-full bg-[#F26727] text-white">
                  {totalCount}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="md:hidden pb-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search gifts, mugs, frames, hampers..."
                className="w-full pl-9 pr-8 py-2 text-sm bg-zinc-100 border border-zinc-200 rounded-lg text-[#141628] placeholder:text-zinc-500 focus:outline-none focus:bg-white focus:border-[#811F69]"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      {/* Spacer matching fixed header height */}
      <div
        aria-hidden="true"
        style={headerHeight ? { height: `${headerHeight}px` } : undefined}
        className={headerHeight ? '' : 'h-[106px] md:h-[57px]'}
      />
    </>
  );
}
