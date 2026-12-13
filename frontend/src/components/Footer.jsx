import { Gift, Instagram, Lock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer({ settings }) {
  const waNum = String(settings?.whatsappNumber || '918436601135').replace(/[^\d]/g, '');
  const displayMob = waNum.replace(/^91/, '') || '8436601135';
  const contactEmail = settings?.contactEmail || 'hello.tropixie@gmail.com';
  const officeAddress =
    settings?.shopAddress ||
    'Swajan, Michael Madhusudan Nagar, Midnapur Town, Dist. Paschim Midnapore (West Bengal) Pin-721101';

  return (
    <footer className="mt-10 bg-[#141628] text-zinc-200 border-t border-zinc-800 pb-20 md:pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#F26727] text-white flex items-center justify-center">
                <Gift className="w-4 h-4" />
              </span>
              <span className="font-bold text-base text-[#FCD829]">
                {settings?.shopName || 'Tropixie Gifts'}
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {settings?.footerNote ||
                'Curated gifts & custom hampers. Add items to your cart and get an instant verified WhatsApp invoice.'}
            </p>
          </div>

          <div className="space-y-1.5 text-xs text-zinc-300">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
              Contact Us
            </h3>
            <p className="flex items-start gap-2 text-zinc-400 leading-relaxed">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>Our office- {officeAddress}</span>
            </p>
            <p className="flex items-center gap-2 pt-1">
              <Phone className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
              <a href={`tel:${displayMob}`} className="hover:text-white font-medium">
                Mob: {displayMob}
              </a>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 shrink-0 text-rose-400" />
              <a href={`mailto:${contactEmail}`} className="hover:text-white font-medium">
                Email: {contactEmail}
              </a>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-2.5">
            {waNum ? (
              <a
                href={`https://wa.me/${waNum}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp: {displayMob}</span>
              </a>
            ) : null}

            {settings?.instagramUrl ? (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 border border-zinc-700 text-white text-xs font-semibold"
              >
                <Instagram className="w-4 h-4" />
                <span>Instagram</span>
              </a>
            ) : null}
          </div>
        </div>

        <div className="pt-4 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
          <span>
            &copy; {new Date().getFullYear()} {settings?.shopName || 'Tropixie Gifts'}
          </span>
          <Link to="/admin" className="inline-flex items-center gap-1 text-zinc-400 hover:text-white">
            <Lock className="w-3 h-3" />
            <span>Owner Admin</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
