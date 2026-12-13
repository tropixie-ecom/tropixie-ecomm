import {
  CheckCircle2,
  Instagram,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer({ settings }) {
  const waNum = String(settings?.whatsappNumber || '918436601135').replace(/[^\d]/g, '');
  const displayMob = waNum.replace(/^91/, '') || '8436601135';
  const contactEmail = settings?.contactEmail || 'hello.tropixie@gmail.com';
  const officeAddress =
    settings?.shopAddress ||
    'Swajan, Michael Madhusudan Nagar, Midnapur Town, Dist. Paschim Midnapore (West Bengal) Pin-721101';
  const memberPct = Number(settings?.memberDiscountPercent ?? 10);

  return (
    <footer className="mt-10 bg-[#141628] text-zinc-200 border-t-4 border-[#811F69] pb-16 md:pb-0">
      {/* Main 4-Column Full-Width Footer */}
      <div className="w-full px-4 sm:px-6 lg:px-10 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Brand + Social CTAs */}
          <div className="space-y-3.5">
            <Link to="/" className="inline-block">
              <img
                src="/logo.png"
                alt={settings?.shopName || 'Tropixie Gifts'}
                className="h-12 w-auto object-contain"
              />
            </Link>
            <p className="text-xs text-zinc-300 leading-relaxed max-w-xs">
              {settings?.footerNote ||
                'Curated gifts & custom hampers. Add items to your cart and get an instant verified WhatsApp invoice.'}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {waNum ? (
                <a
                  href={`https://wa.me/${waNum}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#25D366] text-zinc-950 text-xs font-bold hover:opacity-95"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              ) : null}

              {settings?.instagramUrl ? (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#811F69] text-white text-xs font-semibold hover:bg-[#9b277f]"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>Instagram</span>
                </a>
              ) : null}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#FCD829]">
              Quick Links
            </h3>
            <ul className="space-y-2 text-xs text-zinc-300">
              <li>
                <Link to="/" className="hover:text-[#FCD829]">
                  Home &amp; All Gifts
                </Link>
              </li>
              <li>
                <a
                  href={`https://wa.me/${waNum}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#FCD829]"
                >
                  Custom Gift Inquiry
                </a>
              </li>
              {settings?.instagramUrl ? (
                <li>
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#FCD829]"
                  >
                    Instagram Reels &amp; Updates
                  </a>
                </li>
              ) : null}
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-[#FCD829]"
                >
                  <Lock className="w-3 h-3 text-[#F26727]" />
                  <span>Owner Admin Panel</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Why Shop With Us */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#FCD829]">
              Store Highlights
            </h3>
            <ul className="space-y-2 text-xs text-zinc-300">
              <li className="flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#FBBB33] shrink-0 mt-0.5" />
                <span>Personalized &amp; Ready-to-Ship Gifts</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>Tamper-Proof Verified WhatsApp Invoices</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#F26727] shrink-0 mt-0.5" />
                <span>Extra {memberPct}% Off for Email Members</span>
              </li>
              <li className="flex items-start gap-2">
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366] shrink-0 mt-0.5" />
                <span>Direct Owner Support on WhatsApp</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Us */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#FCD829]">
              Contact Us
            </h3>
            <div className="space-y-2 text-xs text-zinc-300">
              <p className="flex items-start gap-2 leading-relaxed">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#F26727]" />
                <span>Our office- {officeAddress}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                <a href={`tel:${displayMob}`} className="hover:text-[#FCD829] font-semibold">
                  Mob: {displayMob}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 shrink-0 text-[#FBBB33]" />
                <a href={`mailto:${contactEmail}`} className="hover:text-[#FCD829] font-medium">
                  Email: {contactEmail}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="bg-[#0d0f1d] border-t border-white/10 w-full px-4 sm:px-6 lg:px-10 py-3.5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-400">
          <span>
            &copy; {new Date().getFullYear()}{' '}
            <strong className="text-[#FCD829]">{settings?.shopName || 'Tropixie Gifts'}</strong>.
            All rights reserved.
          </span>
          <span className="text-[11px] text-zinc-500">
            Midnapur Town, West Bengal &bull; WhatsApp First Gift Store
          </span>
        </div>
      </div>
    </footer>
  );
}
