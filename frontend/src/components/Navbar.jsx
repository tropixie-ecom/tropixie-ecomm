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
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useCustomer } from '../context/CustomerContext';
import { useWishlist } from '../context/WishlistContext';

function WhatsAppIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.348.613 4.642 1.778 6.663L2.55 29.59l7.106-1.863A13.28 13.28 0 0 0 16.004 29.333C23.368 29.333 29.333 23.36 29.333 16S23.368 2.667 16.004 2.667Zm0 24.426a11.05 11.05 0 0 1-5.636-1.545l-.404-.24-4.217 1.106 1.125-4.11-.263-.42A11.05 11.05 0 0 1 4.91 16c0-6.118 4.977-11.094 11.094-11.094 6.118 0 11.094 4.976 11.094 11.094 0 6.117-4.976 11.093-11.094 11.093Zm6.086-8.308c-.334-.167-1.974-.974-2.28-1.086-.306-.111-.528-.167-.751.167-.223.334-.862 1.086-1.057 1.309-.195.222-.39.25-.723.083-.334-.167-1.409-.519-2.683-1.655-.992-.885-1.662-1.978-1.856-2.312-.195-.334-.021-.514.146-.68.15-.15.334-.39.501-.584.167-.195.223-.334.334-.557.111-.223.056-.418-.028-.584-.083-.167-.751-1.81-1.03-2.478-.271-.651-.546-.563-.751-.573l-.64-.011c-.223 0-.584.083-.89.417-.306.334-1.169 1.142-1.169 2.784 0 1.643 1.197 3.23 1.364 3.452.167.223 2.355 3.596 5.706 5.043.797.344 1.42.55 1.905.704.8.254 1.529.218 2.104.132.642-.096 1.974-.807 2.252-1.587.279-.78.279-1.448.195-1.587-.083-.139-.306-.222-.64-.389Z" />
    </svg>
  );
}

function InstagramIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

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
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    setLocalQuery(searchQuery || '');
  }, [searchQuery]);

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
    <header className="sticky top-0 z-40 w-full bg-[#111111] border-b border-zinc-800 shadow-sm">
      {/* Golden Top Information Bar (Admin Announcement + Insta & WhatsApp logos) */}
      {settings?.isAnnouncementActive && settings?.announcementText ? (
        <div className="bg-gradient-to-r from-[#F79535] via-[#FAE51E] to-[#F79535] text-[#111111]">
          <div className="w-full px-3 sm:px-6 lg:px-10 h-7 sm:h-8 flex items-center justify-between gap-3 text-[11px] sm:text-xs font-bold">
            <span className="truncate">{settings.announcementText}</span>
            <div className="flex items-center gap-2.5 shrink-0">
              {settings?.instagramUrl ? (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  title="Instagram"
                  className="text-[#111111] hover:opacity-75 flex items-center"
                >
                  <InstagramIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </a>
              ) : null}
              {waNum ? (
                <a
                  href={`https://wa.me/${waNum}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                  title="WhatsApp"
                  className="text-[#111111] hover:opacity-75 flex items-center"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* Sleek Black Shade Main Navbar with Large Logo */}
      <div className="w-full px-3 sm:px-6 lg:px-10 h-16 sm:h-20 lg:h-24 flex items-center justify-between gap-4 bg-[#111111]">
        {/* Left: Large Clear Brand Logo */}
        <Link to="/" className="flex items-center shrink-0">
          <img
            src="/logo.png"
            alt={settings?.shopName || 'Tropixie Gifts'}
            className="h-12 sm:h-16 lg:h-20 w-auto object-contain"
          />
        </Link>

        {/* Right: Search Icon, Wishlist, Profile/Login, Cart */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Search Icon */}
          <button
            type="button"
            onClick={() => setShowSearch((prev) => !prev)}
            aria-label="Search store"
            title="Search"
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center ${
              showSearch
                ? 'bg-[#FAE51E] border-[#FAE51E] text-[#111111]'
                : 'bg-white/10 border-white/15 text-white hover:border-[#FAE51E] hover:text-[#FAE51E]'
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
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/15 bg-white/10 text-white hover:border-[#FAE51E] flex items-center justify-center"
          >
            <Heart
              className={`w-4 h-4 ${wishlistCount > 0 ? 'fill-[#FAE51E] text-[#FAE51E]' : ''}`}
            />
            {wishlistCount > 0 ? (
              <span className="absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-1 text-[10px] font-bold rounded-full bg-[#F16526] text-white flex items-center justify-center">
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
                    className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-2 sm:px-3.5 rounded-full bg-white/10 border border-[#FAE51E]/60 hover:border-[#FAE51E] text-white text-xs font-semibold"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#FAE51E] text-[#111111] text-[10px] font-extrabold flex items-center justify-center shrink-0 sm:hidden">
                      {display.mobileInitials}
                    </span>
                    <User className="hidden sm:block w-3.5 h-3.5 text-[#FAE51E] shrink-0" />
                    <span className="hidden sm:inline max-w-[130px] truncate font-bold">
                      {display.desktopLabel}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-300 shrink-0" />
                  </button>

                  {profileMenuOpen ? (
                    <div className="absolute right-0 mt-2 w-64 bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden z-50">
                      <div className="px-3.5 py-3 bg-[#faf8f5] border-b border-zinc-200 space-y-0.5">
                        <p className="text-xs font-extrabold text-[#392063] truncate">
                          {customer?.name || display.desktopLabel}
                        </p>
                        <p className="text-[11px] text-zinc-500 truncate">{customer?.email}</p>
                        {customer?.phone ? (
                          <p className="text-[11px] text-zinc-600">{customer.phone}</p>
                        ) : null}
                        {memberPct > 0 ? (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#A8358F]/10 text-[#A8358F] text-[10px] font-bold">
                            {memberPct}% Member Discount Active
                          </span>
                        ) : null}
                      </div>

                      <div className="py-1.5">
                        <Link
                          to="/orders"
                          onClick={() => setProfileMenuOpen(false)}
                          className="w-full px-3.5 py-2.5 text-xs font-semibold text-[#392063] hover:bg-zinc-50 flex items-center gap-2.5"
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
                          className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-[#392063] hover:bg-zinc-50 flex items-center gap-2.5"
                        >
                          <Pencil className="w-4 h-4 text-[#354B9F]" />
                          <span>Change Name, Number &amp; Address</span>
                        </button>

                        <div className="my-1 border-t border-zinc-100" />

                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            logoutCustomer();
                          }}
                          className="w-full px-3.5 py-2.5 text-left text-xs font-bold text-[#AC1F23] hover:bg-[#ED1C25]/5 flex items-center gap-2.5"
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
              className="h-9 sm:h-10 px-2.5 sm:px-4 rounded-full border border-white/20 hover:border-[#FAE51E] bg-white/10 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <User className="w-3.5 h-3.5 text-[#FAE51E] shrink-0" />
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
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/15 bg-white/10 text-white hover:border-[#FAE51E] flex items-center justify-center"
          >
            <ShoppingBag className={`w-4 h-4 ${totalCount > 0 ? 'text-[#FAE51E]' : ''}`} />
            {totalCount > 0 ? (
              <span className="absolute -top-1.5 -right-1.5 min-w-[17px] h-[17px] px-1 text-[10px] font-bold rounded-full bg-[#F16526] text-white flex items-center justify-center">
                {totalCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {/* Click-to-Reveal Search Bar */}
      {showSearch ? (
        <div className="bg-[#1a1a1a] border-t border-zinc-800 px-3 sm:px-6 lg:px-10 py-3">
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex items-center gap-2">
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
                className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-zinc-300 rounded-lg text-[#392063] focus:outline-none focus:border-[#FAE51E]"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#FAE51E] hover:bg-[#F79535] text-[#111111] text-xs sm:text-sm font-extrabold"
            >
              Search
            </button>
          </form>
        </div>
      ) : null}
    </header>
  );
}
