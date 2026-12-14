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

export default function Navbar({
  settings,
  categories: propCategories,
  searchQuery = '',
  onSearchChange,
}) {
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
      <header ref={headerRef} className="fixed top-0 inset-x-0 z-40 bg-white border-b border-zinc-200">
        {/* Optional Plum Announcement Strip */}
        {settings?.isAnnouncementActive && settings?.announcementText ? (
          <div className="bg-[#811F69] text-white">
            <div className="w-full px-3 sm:px-6 lg:px-10 h-7 flex items-center justify-between gap-2 text-[11px] font-medium">
              <span className="truncate">{settings.announcementText}</span>
              <div className="flex items-center gap-2.5 shrink-0">
                {settings?.instagramUrl ? (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    className="hover:opacity-80"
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
                    className="hover:opacity-80"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {/* Clean White Main Tropixie Navbar */}
        <div className="w-full px-3 sm:px-6 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-3">
          {/* Left: Mobile Menu + Brand Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle categories menu"
              className="lg:hidden w-9 h-9 rounded-lg border border-zinc-200 flex items-center justify-center text-[#141628]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/" className="flex items-center shrink-0">
              <img
                src="/logo.png"
                alt={settings?.shopName || 'Tropixie Gifts'}
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Center: Clean Category Links */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-xs font-semibold text-zinc-700 overflow-x-auto no-scrollbar">
            {categories.slice(0, 5).map((cat) => (
              <Link
                key={cat._id}
                to={`/category/${cat.slug}`}
                className="whitespace-nowrap hover:text-[#811F69] py-1"
              >
                {cat.name}
              </Link>
            ))}
            <Link to="/shop" className="whitespace-nowrap text-[#811F69] font-bold hover:underline py-1">
              All Gifts
            </Link>
          </nav>

          {/* Right: Search Icon, Wishlist, Login, Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Search Icon (click to reveal search area) */}
            <button
              type="button"
              onClick={() => setShowSearch((prev) => !prev)}
              aria-label="Search store"
              title="Search"
              className={`w-9 h-9 rounded-lg border flex items-center justify-center ${
                showSearch
                  ? 'bg-[#811F69] border-[#811F69] text-white'
                  : 'bg-white border-zinc-200 text-[#141628] hover:border-[#811F69]'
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
              className="relative w-9 h-9 rounded-lg border border-zinc-200 bg-white text-[#141628] hover:border-[#811F69] flex items-center justify-center"
            >
              <Heart className={`w-4 h-4 ${wishlistCount > 0 ? 'fill-[#811F69] text-[#811F69]' : ''}`} />
              {wishlistCount > 0 ? (
                <span className="absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-1 text-[10px] font-bold rounded-full bg-[#811F69] text-white flex items-center justify-center">
                  {wishlistCount}
                </span>
              ) : null}
            </button>

            {/* Login / Member Pill */}
            {isLoggedIn ? (
              <div className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg bg-[#FDEA93]/45 border border-[#FBBB33] text-[#141628] text-xs font-semibold">
                <User className="w-3.5 h-3.5 text-[#811F69] shrink-0" />
                <span className="hidden sm:inline max-w-[100px] truncate">{customer.email}</span>
                <span className="sm:hidden">{memberPct}% Off</span>
                <button
                  type="button"
                  onClick={logoutCustomer}
                  title="Logout"
                  aria-label="Logout"
                  className="text-zinc-500 hover:text-[#F26727]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsLoginModalOpen(true)}
                className="h-9 px-2.5 sm:px-3 rounded-lg border border-zinc-200 hover:border-[#811F69] bg-white text-[#141628] text-xs font-semibold flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5 text-[#811F69] shrink-0" />
                <span className="hidden sm:inline">Sign in ({memberPct}% Off)</span>
              </button>
            )}

            {/* Cart Pill */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open cart"
              className="h-9 px-2.5 sm:px-3 rounded-lg bg-[#141628] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <ShoppingBag className="w-4 h-4 text-[#FCD829]" />
              <span className="hidden md:inline">
                {currency}
                {cartSubtotal.toFixed(0)}
              </span>
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold rounded-full bg-[#F26727] text-white">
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
                  className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-zinc-300 rounded-lg text-[#141628] focus:outline-none focus:border-[#811F69]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#811F69] text-white text-xs sm:text-sm font-semibold"
              >
                Search
              </button>
            </form>
          </div>
        ) : null}

        {/* Mobile Category Navigation Drawer */}
        {mobileMenuOpen ? (
          <div className="lg:hidden bg-white border-t border-zinc-200 px-4 py-3 space-y-1 text-xs font-semibold text-[#141628]">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/category/${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 border-b border-zinc-100 hover:text-[#811F69]"
              >
                {cat.name}
              </Link>
            ))}
            <Link
              to="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-[#811F69] font-bold"
            >
              Browse All Gifts &rarr;
            </Link>
          </div>
        ) : null}
      </header>

      {/* Spacer matching fixed header height */}
      <div
        aria-hidden="true"
        style={headerHeight ? { height: `${headerHeight}px` } : undefined}
        className={headerHeight ? '' : 'h-[84px] sm:h-[92px]'}
      />
    </>
  );
}
