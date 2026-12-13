import {
  BarChart3,
  Bell,
  FolderKanban,
  Gift,
  Image,
  Instagram,
  LogOut,
  MessageSquareQuote,
  Package,
  Settings as SettingsIcon,
  Store,
  Tag,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminBanners from '../components/admin/AdminBanners';
import AdminCategories from '../components/admin/AdminCategories';
import AdminInquiries from '../components/admin/AdminInquiries';
import AdminInsta from '../components/admin/AdminInsta';
import AdminLogin from '../components/admin/AdminLogin';
import AdminOverview from '../components/admin/AdminOverview';
import AdminProducts from '../components/admin/AdminProducts';
import AdminPromos from '../components/admin/AdminPromos';
import AdminReviews from '../components/admin/AdminReviews';
import AdminSettings from '../components/admin/AdminSettings';
import ReminderAlertBox from '../components/admin/ReminderAlertBox';
import { apiRequest, getAdminToken, setAdminToken } from '../services/api';
import { clearStorefrontCache } from '../services/cache';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'inquiries', label: 'Orders & History', icon: Bell },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'promos', label: 'Promo Codes', icon: Tag },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'banners', label: 'Banners', icon: Image },
  { id: 'insta', label: 'Insta Links', icon: Instagram },
  { id: 'reviews', label: 'Reviews', icon: MessageSquareQuote },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const [inquiries, setInquiries] = useState([]);
  const [dueReminders, setDueReminders] = useState([]);
  const [products, setProducts] = useState([]);
  const [promos, setPromos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [instaPosts, setInstaPosts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [settings, setSettings] = useState(null);

  const loadAllAdminData = useCallback(async () => {
    clearStorefrontCache();
    const [inqData, dueData, prodData, promoData, catData, banData, instaData, revData, setData] =
      await Promise.all([
        apiRequest('/inquiries', { auth: true }),
        apiRequest('/inquiries/due-reminders', { auth: true }),
        apiRequest('/products?all=true'),
        apiRequest('/promos', { auth: true }),
        apiRequest('/categories?all=true'),
        apiRequest('/banners?all=true'),
        apiRequest('/insta?all=true'),
        apiRequest('/reviews?all=true'),
        apiRequest('/settings'),
      ]);

    setInquiries(inqData);
    setDueReminders(dueData);
    setProducts(prodData);
    setPromos(promoData);
    setCategories(catData);
    setBanners(banData);
    setInstaPosts(instaData);
    setReviews(revData);
    setSettings(setData);
  }, []);

  useEffect(() => {
    let active = true;
    async function verify() {
      const token = getAdminToken();
      if (!token) {
        if (active) {
          setAuthenticated(false);
          setCheckingAuth(false);
        }
        return;
      }

      try {
        await apiRequest('/auth/verify', { auth: true });
        if (!active) return;
        setAuthenticated(true);
        await loadAllAdminData();
      } catch {
        setAdminToken('');
        if (active) setAuthenticated(false);
      } finally {
        if (active) setCheckingAuth(false);
      }
    }

    verify();
    return () => {
      active = false;
    };
  }, [loadAllAdminData]);

  function handleLogout() {
    setAdminToken('');
    setAuthenticated(false);
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center text-sm text-zinc-600">
        Loading Store Admin...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <AdminLogin
        onSuccess={async () => {
          setAuthenticated(true);
          await loadAllAdminData();
        }}
      />
    );
  }

  const pendingCount = inquiries.filter((i) => i.status === 'Pending').length;
  const currency = settings?.currencySymbol || '₹';

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#141628]">
      <header className="fixed top-0 inset-x-0 z-40 bg-[#141628] text-white border-b border-zinc-800 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#F26727] text-white flex items-center justify-center shrink-0">
              <Gift className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h1 className="font-bold text-sm sm:text-base text-[#FCD829] truncate">
                {settings?.shopName || 'Tropixie Gifts'} — Store Manager
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              className="px-3 py-1.5 rounded-lg border border-zinc-700 bg-white/10 text-xs font-semibold text-white inline-flex items-center gap-1.5 hover:bg-white/15"
            >
              <Store className="w-3.5 h-3.5 text-[#FCD829]" />
              <span>View Store</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-[#F26727] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        <nav className="bg-white text-zinc-700 border-b border-zinc-200">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border ${
                    active
                      ? 'bg-[#811F69] text-white border-[#811F69]'
                      : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.id === 'inquiries' && pendingCount > 0 ? (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#FCD829] text-[#141628]">
                      {pendingCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-[118px] pb-5 space-y-5">
        <ReminderAlertBox
          reminders={dueReminders}
          shopName={settings?.shopName}
          currency={currency}
          onUpdated={loadAllAdminData}
        />

        {activeTab === 'overview' ? (
          <AdminOverview
            inquiries={inquiries}
            products={products}
            categories={categories}
            currency={currency}
            onNavigateTab={setActiveTab}
          />
        ) : null}

        {activeTab === 'inquiries' ? (
          <AdminInquiries
            inquiries={inquiries}
            shopName={settings?.shopName}
            currency={currency}
            onReload={loadAllAdminData}
          />
        ) : null}

        {activeTab === 'products' ? (
          <AdminProducts
            products={products}
            categories={categories}
            onReload={loadAllAdminData}
          />
        ) : null}

        {activeTab === 'promos' ? (
          <AdminPromos
            promos={promos}
            currency={currency}
            onReload={loadAllAdminData}
          />
        ) : null}

        {activeTab === 'categories' ? (
          <AdminCategories categories={categories} onReload={loadAllAdminData} />
        ) : null}

        {activeTab === 'banners' ? (
          <AdminBanners banners={banners} onReload={loadAllAdminData} />
        ) : null}

        {activeTab === 'insta' ? (
          <AdminInsta posts={instaPosts} onReload={loadAllAdminData} />
        ) : null}

        {activeTab === 'reviews' ? (
          <AdminReviews reviews={reviews} onReload={loadAllAdminData} />
        ) : null}

        {activeTab === 'settings' ? (
          <AdminSettings settings={settings} onReload={loadAllAdminData} />
        ) : null}
      </main>
    </div>
  );
}
