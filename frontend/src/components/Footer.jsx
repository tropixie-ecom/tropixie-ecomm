import { User } from 'lucide-react';
import { Link } from 'react-router-dom';

function WhatsAppIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.348.613 4.642 1.778 6.663L2.55 29.59l7.106-1.863A13.28 13.28 0 0 0 16.004 29.333C23.368 29.333 29.333 23.36 29.333 16S23.368 2.667 16.004 2.667Zm0 24.426a11.05 11.05 0 0 1-5.636-1.545l-.404-.24-4.217 1.106 1.125-4.11-.263-.42A11.05 11.05 0 0 1 4.91 16c0-6.118 4.977-11.094 11.094-11.094 6.118 0 11.094 4.976 11.094 11.094 0 6.117-4.976 11.093-11.094 11.093Zm6.086-8.308c-.334-.167-1.974-.974-2.28-1.086-.306-.111-.528-.167-.751.167-.223.334-.862 1.086-1.057 1.309-.195.222-.39.25-.723.083-.334-.167-1.409-.519-2.683-1.655-.992-.885-1.662-1.978-1.856-2.312-.195-.334-.021-.514.146-.68.15-.15.334-.39.501-.584.167-.195.223-.334.334-.557.111-.223.056-.418-.028-.584-.083-.167-.751-1.81-1.03-2.478-.271-.651-.546-.563-.751-.573l-.64-.011c-.223 0-.584.083-.89.417-.306.334-1.169 1.142-1.169 2.784 0 1.643 1.197 3.23 1.364 3.452.167.223 2.355 3.596 5.706 5.043.797.344 1.42.55 1.905.704.8.254 1.529.218 2.104.132.642-.096 1.974-.807 2.252-1.587.279-.78.279-1.448.195-1.587-.083-.139-.306-.222-.64-.389Z" />
    </svg>
  );
}

function InstagramIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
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

export default function Footer({ settings }) {
  const waNum = String(settings?.whatsappNumber || '918436601135').replace(/[^\d]/g, '');
  const displayMob = waNum.replace(/^91/, '') || '8436601135';
  const contactEmail = settings?.contactEmail || 'hello.tropixie@gmail.com';
  const officeAddress =
    settings?.shopAddress ||
    'Swajan, Michael Madhusudan Nagar, Midnapur Town, Dist. Paschim Midnapore (West Bengal) Pin-721101';

  return (
    <footer className="mt-10 bg-[#392063] text-zinc-200 border-t-4 border-[#A8358F] pb-16 md:pb-0">
      <div className="w-full px-4 sm:px-6 lg:px-10 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        {/* Left: Logo + Minimal Contact Info */}
        <div className="space-y-2 max-w-md">
          <Link to="/" className="inline-block">
            <img
              src="/logo.png"
              alt={settings?.shopName || 'Tropixie Gifts'}
              className="h-11 w-auto object-contain"
            />
          </Link>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Our office- {officeAddress}
          </p>
          <p className="text-xs text-zinc-300">
            <a href={`tel:${displayMob}`} className="hover:text-[#FAE51E]">
              Mob: {displayMob}
            </a>{' '}
            &bull;{' '}
            <a href={`mailto:${contactEmail}`} className="hover:text-[#FAE51E]">
              {contactEmail}
            </a>
          </p>
        </div>

        {/* Right: Only WhatsApp, Instagram, YouTube & Owner Person DP Icon */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={`https://wa.me/${waNum}`}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
            title="WhatsApp"
            className="w-10 h-10 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:opacity-90"
          >
            <WhatsAppIcon className="w-5 h-5" />
          </a>

          <a
            href={settings?.instagramUrl || 'https://instagram.com'}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            title="Instagram"
            className="w-10 h-10 rounded-full bg-[#A8358F] text-white flex items-center justify-center hover:bg-[#A3529F]"
          >
            <InstagramIcon className="w-5 h-5" />
          </a>

          <a
            href={settings?.youtubeUrl || 'https://youtube.com'}
            target="_blank"
            rel="noreferrer"
            aria-label="YouTube"
            title="YouTube"
            className="w-10 h-10 rounded-full bg-[#ED1C25] text-white flex items-center justify-center hover:bg-[#AC1F23]"
          >
            <YouTubeIcon className="w-5 h-5" />
          </a>

          <Link
            to="/admin"
            aria-label="Owner Admin"
            title="Owner Admin"
            className="w-10 h-10 rounded-full bg-white/10 border border-[#FAE51E]/60 text-[#FAE51E] flex items-center justify-center hover:bg-white/20"
          >
            <User className="w-5 h-5" />
          </Link>
        </div>
      </div>

      <div className="bg-[#281547] border-t border-white/10 w-full px-4 sm:px-6 lg:px-10 py-3 text-center text-[11px] text-zinc-300">
        &copy; {new Date().getFullYear()}{' '}
        <strong className="text-[#FAE51E]">{settings?.shopName || 'Tropixie Gifts'}</strong>. All
        rights reserved.
      </div>
    </footer>
  );
}
