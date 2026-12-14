import {
  Heart,
  Instagram,
  LogOut,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useCustomer } from '../context/CustomerContext';
import { useWishlist } from '../context/WishlistContext';
import { getStorefrontCache } from '../services/cache';

export default function Navbar({ settings, categories: propCategories, searchQuery = '', onSearchChange }) {
  const navigate = useNavigate();
  const { items: cartItems, totalCount, setIsCartOpen } = useCart();
  const { customer, isLoggedIn, setIsLoginModalOpen, logoutCustomer } = useCustomer();
  const { wishlistCount, setIsWishlistOpen } = useWishlist();

  const [showSearch, setShowSearch] = useState(false);
  const [localQuery, setLocalQuery] = useState(searchQuery || '');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const headerRef = useRef(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  const cachedCategories = getStorefrontCache()?.data?.categories || [];
  const categories =
    Array.isArray(propCategories) && propCategories.length > 0 ? propCategories : cachedCategories;

  useEffect(() => {
    setLocalQuery(searchQuery || '');
  }, [searchQuery]);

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
  }, [showSearch, mobileMenuOpen, settings?.isAnnouncementActive, settings?.announcementText]);

  const currency = settings?.currencySymbol || '₹';
  const memberPct = Number(settings?.memberDiscountPercent ?? 10);
  const cartSubtotal = cartItems.reduce((sum, item) => {
    if (item.productType === 'customized') return sum;
    return sum + (Number(item.unitPrice) || 0) * item.quantity;
  }, 0);

  const waNum = String(settings?.whatsappNumber || '918436601135').replace(/[^\d]/g, '');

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
    <>
      <header ref={headerRef} className="fixed top-0 inset-x-0 z-40 shadow-sm">
        {/* Top Golden Welcome / Offer Bar */}
        <div className="bg-[#FBBB33] text-[#141628] border-b border-[#f48f30]/40">
          <div className="w-full px-3 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold">
            <p className="truncate">
              {settings?.isAnnouncementActive && settings?.announcementText
                ? settings.announcementText
                : `Welcome To ${settings?.shopName || 'Tropixie Gifts'}`}
            </p>
            <div className="flex items-center gap-2.5 shrink-0">
              {settings?.instagramUrl ? (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="hover:opacity-75"
                >
                  <Instagram className="w-3.5 h-3.5" />
                </a>
              ) : null}
              {waNum ? (
                <a
                  href={`https://wa.me/${waNum}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                  className="hover:opacity-75"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                </a>
              ) : null}
            </div>
          </div>
        </div>

        {/* Main Dark Navigation Bar */}
        <div className="bg-[#141628] text-white">
          <div className="w-full px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
            {/* Left: Mobile Menu + Brand Logo */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle categories menu"
                className="lg:hidden w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-white"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <Link to="/" className="flex items-center shrink-0">
                <img
                  src="/logo.png"
                  alt={settings?.shopName || 'Tropixie Gifts'}
                  className="h-9 sm:h-11 w-auto object-contain"
                />
              </Link>
            </div>

            {/* Center: Desktop Category Navigation Links */}
            <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-xs font-bold uppercase tracking-wide text-zinc-100 overflow-x-auto no-scrollbar">
              {categories.slice(0, 5).map((cat) => (
                <Link
                  key={cat._id}
                  to={`/category/${cat.slug}`}
                  className="whitespace-nowrap hover:text-[#FCD829] py-1"
                >
                  {cat.name}
                </Link>
              ))}
              <Link to="/shop" className="whitespace-nowrap text-[#FCD829] hover:underline py-1">
                VIEW ALL
              </Link>
            </nav>

            {/* Right: Account, Wishlist, Cart + Price, Search Icon */}
            <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
              {isLoggedIn ? (
                <div className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-full bg-white/10 border border-[#FCD829]/50 text-xs">
                  <User className="w-3.5 h-3.5 text-[#FCD829]" />
                  <span className="hidden sm:inline max-w-[100px] truncate font-medium">
                    {customer.email}
                  </span>
                  <span className="text-[10px] font-bold text-[#FCD829]">{memberPct}% OFF</span>
                  <button
                    type="button"
                    onClick={logoutCustomer}
                    title="Logout"
                    aria-label="Logout"
                    className="text-zinc-300 hover:text-[#F26727]"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsLoginModalOpen(true)}
                  aria-label="Sign in"
                  title={`Sign in for ${memberPct}% Off`}
                  className="w-9 h-9 rounded-full bg-[#FDEA93] text-[#141628] border border-[#FBBB33] flex items-center justify-center hover:bg-[#FCD829]"
                >
                  <User className="w-4 h-4" />
                </button>
              )}

              {/* Wishlist Heart Button */}
              <button
                type="button"
                onClick={() => setIsWishlistOpen(true)}
                aria-label="Open wishlist"
                className="relative p-1.5 text-white hover:text-[#FCD829]"
              >
                <Heart className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 text-[10px] font-bold rounded-full bg-[#F26727] text-white flex items-center justify-center">
                  {wishlistCount}
                </span>
              </button>

              {/* Cart Button with Count & Subtotal */}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                aria-label="Open cart"
                className="inline-flex items-center gap-2 text-white hover:text-[#FCD829]"
              >
                <span className="relative p-1">
                  <ShoppingBag className="w-5 h-5" />
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 text-[10px] font-bold rounded-full bg-[#FBBB33] text-[#141628] flex items-center justify-center">
                    {totalCount}
                  </span>
                </span>
                <span className="hidden sm:inline text-xs font-bold">
                  {currency}
                  {cartSubtotal.toFixed(2)}
                </span>
              </button>

              {/* Search Icon Button (Clicking Reveals Search Area) */}
              <button
                type="button"
                onClick={() => setShowSearch((prev) => !prev)}
                aria-label="Search store"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide ${
                  showSearch
                    ? 'bg-[#FBBB33] text-[#141628]'
                    : 'text-white hover:text-[#FCD829]'
                }`}
              >
                {showSearch ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
                <span className="hidden md:inline">Search</span>
              </button>
            </div>
          </div>
        </div>

        {/* Revealed Search Area (Only shown when Search icon is clicked) */}
        {showSearch ? (
          <div className="bg-white border-b border-zinc-200 px-3 sm:px-6 lg:px-8 py-3">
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
                  placeholder="Search for gifts, hampers, mugs, LED frames, or item ID..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-100 border border-zinc-300 rounded-lg text-[#141628] focus:outline-none focus:bg-white focus:border-[#811F69]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#141628] text-white text-xs sm:text-sm font-bold uppercase tracking-wide"
              >
                Search
              </button>
            </form>
          </div>
        ) : null}

        {/* Mobile Category Navigation Drawer */}
        {mobileMenuOpen ? (
          <div className="lg:hidden bg-[#141628] border-t border-white/10 px-4 py-3 space-y-1.5 text-xs font-bold uppercase tracking-wide text-zinc-100">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/category/${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 border-b border-white/10 hover:text-[#FCD829]"
              >
                {cat.name}
              </Link>
            ))}
            <Link
              to="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-[#FCD829]"
            >
              View All Gifts
            </Link>
          </div>
        ) : null}
      </header>

      {/* Spacer matching fixed header height */}
      <div
        aria-hidden="true"
        style={headerHeight ? { height: `${headerHeight}px` } : undefined}
        className={headerHeight ? '' : 'h-[88px] sm:h-[96px]'}
      />
    </>
  );
}
