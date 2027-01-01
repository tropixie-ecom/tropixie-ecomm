import {
  ChevronRight,
  Globe,
  Headphones,
  LayoutGrid,
  Mail,
  MapPin,
  MessagesSquare,
  Phone,
} from 'lucide-react';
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
    <footer className="mt-10 bg-[#24211E] text-[#EAE3DC] border-t border-white/10 pb-16 md:pb-0">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-12 sm:pt-14 pb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-9 lg:gap-8 items-start">
        {/* Column 1: Logo Badge */}
        <div className="lg:col-span-3 flex justify-center sm:justify-start">
          <Link
            to="/"
            className="inline-block bg-white px-4 py-3 rounded-2xl shadow-md hover:shadow-lg transition-shadow"
          >
            <img
              src="/logo.png"
              alt={settings?.shopName || 'Tropixie Gifts'}
              className="h-20 sm:h-24 lg:h-28 w-auto object-contain transition-transform duration-200 hover:scale-[1.02]"
            />
          </Link>
        </div>

        {/* Column 2: Major Categories */}
        <div className="lg:col-span-3 space-y-4 text-center sm:text-left">
          <div>
            <div className="inline-flex items-center gap-2 text-base sm:text-lg font-extrabold text-white">
              <LayoutGrid className="w-4.5 h-4.5 text-[#EAE3DC] shrink-0" />
              <h3>Major Categories</h3>
            </div>
            <div className="w-10 h-0.5 bg-[#22C55E] rounded-full mt-2 mx-auto sm:mx-0" />
          </div>

          <ul className="space-y-2.5 text-sm sm:text-base">
            {majorCategories.map((cat) => (
              <li key={cat._id || cat.slug}>
                <Link
                  to={`/category/${cat.slug}`}
                  className="inline-flex items-center gap-1.5 text-[#DED7CF] font-medium hover:text-[#4ADE80] transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-[#A69C91] shrink-0" />
                  <span>{cat.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Support & Services */}
        <div className="lg:col-span-3 space-y-4 text-center sm:text-left">
          <div>
            <div className="inline-flex items-center gap-2 text-base sm:text-lg font-extrabold text-white">
              <Headphones className="w-4.5 h-4.5 text-[#EAE3DC] shrink-0" />
              <h3>Support &amp; Services</h3>
            </div>
            <div className="w-10 h-0.5 bg-[#22C55E] rounded-full mt-2 mx-auto sm:mx-0" />
          </div>

          <ul className="space-y-2.5 text-sm sm:text-base">
            <li>
              <Link
                to="/privacy-policy"
                className="inline-flex items-center gap-1.5 text-[#DED7CF] font-medium hover:text-[#4ADE80] transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-[#A69C91] shrink-0" />
                <span>Privacy Policy</span>
              </Link>
            </li>
            <li>
              <Link
                to="/terms-and-conditions"
                className="inline-flex items-center gap-1.5 text-[#DED7CF] font-medium hover:text-[#4ADE80] transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-[#A69C91] shrink-0" />
                <span>Terms &amp; Conditions</span>
              </Link>
            </li>
            <li>
              <Link
                to="/shipping-policy"
                className="inline-flex items-center gap-1.5 text-[#DED7CF] font-medium hover:text-[#4ADE80] transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-[#A69C91] shrink-0" />
                <span>Shipping &amp; Delivery Policy</span>
              </Link>
            </li>
            <li>
              <Link
                to="/refund-policy"
                className="inline-flex items-center gap-1.5 text-[#DED7CF] font-medium hover:text-[#4ADE80] transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-[#A69C91] shrink-0" />
                <span>Refund &amp; Cancellation Policy</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Talk To Us */}
        <div className="lg:col-span-3 space-y-4 text-center sm:text-left">
          <div>
            <div className="inline-flex items-center gap-2 text-base sm:text-lg font-extrabold text-white">
              <MessagesSquare className="w-4.5 h-4.5 text-[#EAE3DC] shrink-0" />
              <h3>Talk To Us</h3>
            </div>
            <div className="w-10 h-0.5 bg-[#22C55E] rounded-full mt-2 mx-auto sm:mx-0" />
          </div>

          <div className="space-y-3 text-sm sm:text-base text-[#DED7CF]">
            <p className="inline-flex sm:flex items-start justify-center sm:justify-start gap-2.5 leading-relaxed">
              <MapPin className="w-4.5 h-4.5 text-white shrink-0 mt-1" />
              <span>{officeAddress}</span>
            </p>

            <p>
              <a
                href={`tel:${displayMob}`}
                className="inline-flex items-center gap-2.5 hover:text-[#4ADE80] transition-colors font-medium"
              >
                <Phone className="w-4.5 h-4.5 text-white shrink-0" />
                <span>+91 {displayMob}</span>
              </a>
            </p>

            <p>
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-2.5 hover:text-[#4ADE80] transition-colors font-medium break-all"
              >
                <Mail className="w-4.5 h-4.5 text-white shrink-0" />
                <span>{contactEmail}</span>
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Centered Our Social Links Row */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pb-10 pt-2 text-center space-y-4">
        <div className="inline-flex items-center justify-center gap-2 text-base sm:text-lg font-extrabold text-white">
          <Globe className="w-5 h-5 text-[#38BDF8]" />
          <span>Our Social Links</span>
        </div>

        <div className="flex items-center justify-center gap-4">
          <a
            href={`https://wa.me/${waNum}`}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
            title="WhatsApp"
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-md hover:scale-105 transition-transform"
          >
            <WhatsAppIcon className="w-5 h-5 sm:w-6 sm:h-6" />
          </a>

          <a
            href={settings?.instagramUrl || 'https://instagram.com'}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            title="Instagram"
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-tr from-[#F79535] via-[#E11D74] to-[#A8358F] text-white flex items-center justify-center shadow-md hover:scale-105 transition-transform"
          >
            <InstagramIcon className="w-5 h-5 sm:w-6 sm:h-6" />
          </a>

          <a
            href={settings?.youtubeUrl || 'https://youtube.com'}
            target="_blank"
            rel="noreferrer"
            aria-label="YouTube"
            title="YouTube"
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#ED1C25] text-white flex items-center justify-center shadow-md hover:scale-105 transition-transform"
          >
            <YouTubeIcon className="w-5 h-5 sm:w-6 sm:h-6" />
          </a>
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="border-t border-white/10 w-full px-4 sm:px-6 lg:px-10 py-5 text-center text-xs sm:text-sm font-medium text-[#D6CFC7]">
        &copy; {new Date().getFullYear()}{' '}
        <strong className="font-bold text-white">
          {settings?.shopName || 'Tropixie Gifts'}
        </strong>
        . All Rights Reserved.
      </div>
    </footer>
  );
}
