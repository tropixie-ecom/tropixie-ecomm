import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getStorefrontCache } from '../services/cache';

function WhatsAppIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.348.613 4.642 1.778 6.663L2.55 29.59l7.106-1.863A13.28 13.28 0 0 0 16.004 29.333C23.368 29.333 29.333 23.36 29.333 16S23.368 2.667 16.004 2.667Zm0 24.426a11.05 11.05 0 0 1-5.636-1.545l-.404-.24-4.217 1.106 1.125-4.11-.263-.42A11.05 11.05 0 0 1 4.91 16c0-6.118 4.977-11.094 11.094-11.094 6.118 0 11.094 4.976 11.094 11.094 0 6.117-4.976 11.093-11.094 11.093Zm6.086-8.308c-.334-.167-1.974-.974-2.28-1.086-.306-.111-.528-.167-.751.167-.223.334-.862 1.086-1.057 1.309-.195.222-.39.25-.723.083-.334-.167-1.409-.519-2.683-1.655-.992-.885-1.662-1.978-1.856-2.312-.195-.334-.021-.514.146-.68.15-.15.334-.39.501-.584.167-.195.223-.334.334-.557.111-.223.056-.418-.028-.584-.083-.167-.751-1.81-1.03-2.478-.271-.651-.546-.563-.751-.573l-.64-.011c-.223 0-.584.083-.89.417-.306.334-1.169 1.142-1.169 2.784 0 1.643 1.197 3.23 1.364 3.452.167.223 2.355 3.596 5.706 5.043.797.344 1.42.55 1.905.704.8.254 1.529.218 2.104.132.642-.096 1.974-.807 2.252-1.587.279-.78.279-1.448.195-1.587-.083-.139-.306-.222-.64-.389Z" />
    </svg>
  );
}

function InstagramIcon({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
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

function YouTubeIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
    </svg>
  );
}

const DEFAULT_MAJOR_CATEGORIES = [
  { name: 'Personalized Gifts', slug: 'personalized-gifts' },
  { name: 'Gift Hampers', slug: 'gift-hampers' },
  { name: 'Corporate Gifts', slug: 'corporate-gifts' },
  { name: 'Frames & Mugs', slug: 'frames-mugs' },
  { name: 'Home Decor', slug: 'home-decor' },
  { name: 'Festive Combos', slug: 'festive-combos' },
];

export default function Footer({ settings, categories }) {
  const waNum = String(settings?.whatsappNumber || '918436601135').replace(/[^\d]/g, '');
  const displayMob = waNum.replace(/^91/, '') || '8436601135';
  const contactEmail = settings?.contactEmail || 'hello.tropixie@gmail.com';
  const officeAddress =
    settings?.shopAddress ||
    'Swajan, Michael Madhusudan Nagar, Midnapur Town, Dist. Paschim Midnapore (West Bengal) Pin-721101';

  const majorCategories = useMemo(() => {
    const cachedCats = getStorefrontCache()?.data?.categories;
    const source =
      Array.isArray(categories) && categories.length > 0
        ? categories
        : Array.isArray(cachedCats) && cachedCats.length > 0
        ? cachedCats
        : DEFAULT_MAJOR_CATEGORIES;
    return source.slice(0, 6);
  }, [categories]);

  return (
    <footer className="mt-10 bg-gradient-to-r from-[#FFD6EC] via-[#FFF0D1] to-[#E2D4FF] text-[#392063] shadow-[0_-4px_20px_rgba(168,53,143,0.08)]">
      {/* Cute Brand Gift-Ribbon Accent Bar */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full"
        style={{
          backgroundImage:
            'linear-gradient(90deg, #FAE51E 0%, #F79535 35%, #E11D74 70%, #A8358F 100%)',
        }}
      />

      <div className="w-full px-4 sm:px-6 lg:px-10 py-9 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Brand Column: Centered on mobile, Left-aligned on desktop */}
        <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left space-y-3">
          <Link to="/" className="inline-block">
            <img
              src="/logo.png"
              alt={settings?.shopName || 'Tropixie Gifts'}
              className="h-14 sm:h-16 w-auto object-contain mx-auto lg:mx-0 transition-transform duration-200 hover:scale-[1.02]"
            />
          </Link>

          <p className="text-xs text-[#54366e] font-medium leading-relaxed max-w-sm">
            {officeAddress}
          </p>

          <p className="text-xs text-[#392063] font-semibold">
            <a href={`tel:${displayMob}`} className="hover:text-[#A8358F] transition-colors">
              Mob: {displayMob}
            </a>{' '}
            &bull;{' '}
            <a href={`mailto:${contactEmail}`} className="hover:text-[#A8358F] transition-colors">
              {contactEmail}
            </a>
          </p>

          {/* Social Icons (WhatsApp, Instagram, YouTube) */}
          <div className="flex items-center justify-center lg:justify-start gap-2.5 pt-1">
            <a
              href={`https://wa.me/${waNum}`}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              title="WhatsApp"
              className="w-9 h-9 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
            >
              <WhatsAppIcon className="w-4.5 h-4.5" />
            </a>

            <a
              href={settings?.instagramUrl || 'https://instagram.com'}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#F79535] via-[#E11D74] to-[#A8358F] text-white flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
            >
              <InstagramIcon className="w-4.5 h-4.5" />
            </a>

            <a
              href={settings?.youtubeUrl || 'https://youtube.com'}
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              title="YouTube"
              className="w-9 h-9 rounded-full bg-[#ED1C25] text-white flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
            >
              <YouTubeIcon className="w-4.5 h-4.5" />
            </a>
          </div>
        </div>

        {/* Navigation & Policy Columns: Perfectly balanced grid on mobile & desktop */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-6 sm:gap-8">
          {/* Major Categories: Full-width 2x3 grid on mobile, single column on tablet/desktop */}
          <div className="col-span-2 sm:col-span-1 space-y-2.5 pb-5 border-b border-[#d9b2dc]/80 sm:pb-0 sm:border-b-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#94257D]">
                Major Categories
              </h3>
              <Link
                to="/shop"
                className="sm:hidden text-[11px] font-bold text-[#A8358F] hover:text-[#392063]"
              >
                All &rarr;
              </Link>
            </div>
            <ul className="grid grid-cols-2 sm:grid-cols-1 gap-x-4 gap-y-1.5 text-xs">
              {majorCategories.map((cat) => (
                <li key={cat._id || cat.slug}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="text-[#4c2e68] font-semibold hover:text-[#A8358F] inline-block py-0.5 transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore Store (4 balanced items matching Policies height) */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#94257D]">
              Explore Store
            </h3>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link
                  to="/"
                  className="text-[#4c2e68] font-semibold hover:text-[#A8358F] inline-block py-0.5 transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  className="text-[#4c2e68] font-semibold hover:text-[#A8358F] inline-block py-0.5 transition-colors"
                >
                  Shop All Gifts
                </Link>
              </li>
              <li>
                <Link
                  to="/orders"
                  className="text-[#4c2e68] font-semibold hover:text-[#A8358F] inline-block py-0.5 transition-colors"
                >
                  My Past Orders
                </Link>
              </li>
              <li>
                <Link
                  to="/checkout"
                  className="text-[#4c2e68] font-semibold hover:text-[#A8358F] inline-block py-0.5 transition-colors"
                >
                  Checkout
                </Link>
              </li>
            </ul>
          </div>

          {/* Store Policies (4 balanced items aligned cleanly beside Explore Store) */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#94257D]">
              Policies &amp; Help
            </h3>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link
                  to="/privacy-policy"
                  className="text-[#4c2e68] font-semibold hover:text-[#A8358F] inline-block py-0.5 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms-and-conditions"
                  className="text-[#4c2e68] font-semibold hover:text-[#A8358F] inline-block py-0.5 transition-colors"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  to="/shipping-policy"
                  className="text-[#4c2e68] font-semibold hover:text-[#A8358F] inline-block py-0.5 transition-colors"
                >
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/refund-policy"
                  className="text-[#4c2e68] font-semibold hover:text-[#A8358F] inline-block py-0.5 transition-colors"
                >
                  Refund &amp; Cancellation
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-gradient-to-r from-[#F6C4E0] via-[#FADFA8] to-[#D4C2FA] border-t border-[#e0b8e3] w-full px-4 sm:px-6 lg:px-10 py-3.5 text-center text-[11px] font-semibold text-[#392063]">
        &copy; {new Date().getFullYear()}{' '}
        <strong className="font-extrabold text-[#8E2276]">
          {settings?.shopName || 'Tropixie Gifts'}
        </strong>
        . All rights reserved.
      </div>
    </footer>
  );
}
