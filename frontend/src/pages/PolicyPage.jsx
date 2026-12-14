import { ArrowLeft, FileText, RefreshCw, ShieldCheck, Truck, User } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CartDrawer from '../components/CartDrawer';
import CustomerLoginModal from '../components/CustomerLoginModal';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import WishlistDrawer from '../components/WishlistDrawer';
import { apiRequest } from '../services/api';
import { getStorefrontCache } from '../services/cache';

const POLICY_TABS = [
  { key: 'privacy', path: '/privacy-policy', label: 'Privacy Policy', icon: ShieldCheck },
  { key: 'terms', path: '/terms-and-conditions', label: 'Terms & Conditions', icon: FileText },
  { key: 'shipping', path: '/shipping-policy', label: 'Shipping Policy', icon: Truck },
  { key: 'refund', path: '/refund-policy', label: 'Refund & Cancellation', icon: RefreshCw },
];

export default function PolicyPage({ type = 'privacy' }) {
  const cached = useMemo(() => getStorefrontCache()?.data || null, []);
  const [settings, setSettings] = useState(() => cached?.settings || null);

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    apiRequest('/settings')
      .then((res) => {
        if (active) setSettings(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [type]);

  const shopName = settings?.shopName || 'Tropixie Gifts';
  const contactEmail = settings?.contactEmail || 'hello.tropixie@gmail.com';
  const waNum = String(settings?.whatsappNumber || '918436601135').replace(/[^\d]/g, '');
  const displayMob = waNum.replace(/^91/, '') || '8436601135';
  const shopAddress =
    settings?.shopAddress ||
    'Swajan, Michael Madhusudan Nagar, Midnapur Town, Dist. Paschim Midnapore (West Bengal) Pin-721101';

  const contentMap = {
    privacy: {
      title: 'Privacy Policy',
      updated: 'Last updated: December 2026',
      sections: [
        {
          heading: '1. Information We Collect',
          body: `When you browse ${shopName}, sign in with Email OTP, or place an order/WhatsApp inquiry, we collect only the details necessary to serve your order: your full name, email address, phone/WhatsApp number, delivery address, and the items in your order.`,
        },
        {
          heading: '2. How We Use Your Information',
          body: `Your information is used solely to verify your account via Email OTP, generate tamper-proof order invoices, send order receipt/confirmation/cancellation emails, coordinate gift customization or delivery via WhatsApp, and help you view your past orders.`,
        },
        {
          heading: '3. Local Storage & Caching',
          body: `Your shopping cart, wishlist, and catalog cache may be saved in your browser's localStorage/sessionStorage to provide fast page loading and preserve your selected gifts across refreshes.`,
        },
        {
          heading: '4. Data Sharing & Protection',
          body: `We never sell or rent your personal details to third-party marketers. Delivery details are shared only with shipping/courier partners when dispatching your order.`,
        },
        {
          heading: '5. Contact for Privacy Requests',
          body: `To update or remove your saved profile information, you can edit your details anytime from your profile menu or reach us at ${contactEmail} or WhatsApp +${waNum}.`,
        },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      updated: 'Last updated: December 2026',
      sections: [
        {
          heading: '1. Store & Ordering Process',
          body: `${shopName} offers both ready-to-ship fixed-price gifts and personalized/customized gifts. Placing an inquiry or order generates a verified invoice number and routes details to our official WhatsApp (${displayMob}) for confirmation.`,
        },
        {
          heading: '2. Pricing, Discounts & Promo Codes',
          body: `All listed fixed prices are displayed in ${settings?.currencySymbol || '₹'}. Logged-in member discounts and promo codes apply automatically to eligible fixed-price items as shown in the order summary. Customized gift pricing is finalized directly on WhatsApp based on your customization requirements.`,
        },
        {
          heading: '3. Customizations & Content Responsibility',
          body: `For personalized gifts (such as custom LED frames, engraved items, or photo mugs), customers are responsible for providing clear images, names, and dates. Production starts only after design confirmation on WhatsApp.`,
        },
        {
          heading: '4. Order Verification & Right to Cancel',
          body: `Orders remain in Pending status until verified by our store team. ${shopName} reserves the right to cancel or revise orders in case of stock unavailability, incorrect pricing, or incomplete delivery details, with email/WhatsApp notification.`,
        },
      ],
    },
    shipping: {
      title: 'Shipping & Delivery Policy',
      updated: 'Last updated: December 2026',
      sections: [
        {
          heading: '1. Processing & Dispatch Time',
          body: `Ready-to-ship (non-customized) gifts are typically packed and dispatched within 1–2 business days after order verification. Personalized and customized gifts usually require 2–4 business days for crafting and quality checks before dispatch.`,
        },
        {
          heading: '2. Delivery Timelines',
          body: `Standard delivery across India generally takes 3–7 business days depending on your city, pincode, and courier serviceability. Remote areas or festive peak periods may add 1–2 extra days.`,
        },
        {
          heading: '3. Shipping Updates & Tracking',
          body: `Once your parcel ships, courier tracking details and dispatch confirmation are shared directly on your WhatsApp number (${displayMob} support) and/or verified email.`,
        },
        {
          heading: '4. Address Accuracy & Damaged Parcels',
          body: `Please verify your full address, landmark, and pincode at checkout. If a package arrives damaged in transit, please share clear photos and an unboxing video on WhatsApp within 48 hours of delivery so we can assist immediately.`,
        },
      ],
    },
    refund: {
      title: 'Refund & Cancellation Policy',
      updated: 'Last updated: December 2026',
      sections: [
        {
          heading: '1. Order Cancellations',
          body: `Orders can be cancelled before dispatch (or before personalization starts for custom gifts) by messaging us on WhatsApp (+${waNum}) with your Invoice Number. Confirmed cancellations receive an email update automatically.`,
        },
        {
          heading: '2. Customized & Personalized Gifts',
          body: `Because personalized gifts are crafted specifically with your photos, names, or messages, they cannot be cancelled or returned once customization production has begun—unless the product arrives damaged, defective, or differs from the approved design.`,
        },
        {
          heading: '3. Damaged, Defective, or Wrong Items',
          body: `If you receive a damaged or incorrect gift, contact our WhatsApp support within 48 hours of delivery along with your Invoice Number and a quick unboxing video/photo. We will arrange a free replacement or refund.`,
        },
        {
          heading: '4. Refund Processing Time',
          body: `Approved refunds are initiated within 2 business days and typically reflect in your original payment account within 5–7 business days depending on your bank or UPI provider.`,
        },
      ],
    },
  };

  const activeDoc = contentMap[type] || contentMap.privacy;

  useEffect(() => {
    document.title = `${activeDoc.title} — ${shopName}`;
  }, [activeDoc.title, shopName]);

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5] overflow-x-clip">
      <Navbar settings={settings} />

      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
        {/* Policy Switcher Bar */}
        <div className="bg-white border border-zinc-200 rounded-xl p-3 flex flex-wrap gap-2">
          {POLICY_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.key === type;
            return (
              <Link
                key={tab.key}
                to={tab.path}
                className={`px-3 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 border ${
                  active
                    ? 'bg-[#392063] text-[#FAE51E] border-[#392063]'
                    : 'bg-zinc-50 text-[#392063] border-zinc-200 hover:border-[#A8358F]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Policy Content Card */}
        <article className="bg-white border border-zinc-200 rounded-2xl p-5 sm:p-8 space-y-6 shadow-xs">
          <div className="border-b border-zinc-200 pb-4 space-y-1.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8358F] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Store</span>
            </Link>
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#392063]">
              {activeDoc.title}
            </h1>
            <p className="text-xs text-zinc-500">
              {shopName} &bull; {activeDoc.updated}
            </p>
          </div>

          <div className="space-y-5">
            {activeDoc.sections.map((sec) => (
              <section key={sec.heading} className="space-y-1.5">
                <h2 className="text-sm sm:text-base font-bold text-[#392063]">{sec.heading}</h2>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">{sec.body}</p>
              </section>
            ))}
          </div>

          <div className="pt-4 border-t border-zinc-200 bg-[#faf8f5] rounded-xl p-4 text-xs text-zinc-600 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-[#392063]">Need Assistance?</p>
              <Link
                to="/admin"
                aria-label="Owner Login"
                title="Owner Login"
                className="text-[11px] text-zinc-400 hover:text-[#392063] inline-flex items-center gap-1"
              >
                <User className="w-3.5 h-3.5" />
                <span>Owner Login</span>
              </Link>
            </div>
            <p>
              <strong>Office:</strong> {shopAddress}
            </p>
            <p>
              <strong>WhatsApp / Phone:</strong> {displayMob} &bull; <strong>Email:</strong>{' '}
              <a href={`mailto:${contactEmail}`} className="text-[#A8358F] font-semibold underline">
                {contactEmail}
              </a>
            </p>
          </div>
        </article>
      </main>

      <Footer settings={settings} />
      <CartDrawer settings={settings} />
      <WishlistDrawer settings={settings} />
      <CustomerLoginModal memberDiscountPercent={settings?.memberDiscountPercent ?? 10} />
    </div>
  );
}
