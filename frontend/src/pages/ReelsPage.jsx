import { ArrowLeft, Youtube } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CartDrawer from '../components/CartDrawer';
import CustomerLoginModal from '../components/CustomerLoginModal';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import OfferFloatingWidget from '../components/OfferFloatingWidget';
import ReelCard from '../components/ReelCard';
import ReelPlayerModal from '../components/ReelPlayerModal';
import WishlistDrawer from '../components/WishlistDrawer';
import { apiRequest } from '../services/api';
import { getStorefrontCache } from '../services/cache';
import { parseShortMedia } from '../utils/reelMedia';

export default function ReelsPage() {
  const cached = useMemo(() => getStorefrontCache()?.data || null, []);
  const [settings, setSettings] = useState(() => cached?.settings || null);
  const [posts, setPosts] = useState(() => cached?.instaPosts || []);
  const [loading, setLoading] = useState(() => !cached?.instaPosts);
  const [activePost, setActivePost] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    Promise.all([apiRequest('/settings'), apiRequest('/insta')])
      .then(([setRes, instaRes]) => {
        if (!active) return;
        setSettings(setRes);
        setPosts(instaRes);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const shortPosts = useMemo(
    () => posts.filter((post) => parseShortMedia(post).isValid),
    [posts]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5] overflow-x-clip">
      <Navbar settings={settings} />

      <main className="flex-1 w-full px-2 sm:px-6 lg:px-10 py-5 sm:py-7 space-y-5">
        <div className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8358F] hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <h1 className="text-lg sm:text-2xl font-extrabold text-[#392063] flex items-center gap-2">
              <Youtube className="w-5 h-5 sm:w-6 sm:h-6 text-[#ED1C25]" />
              <span>Gift Shorts</span>
            </h1>
            <p className="text-xs text-zinc-500">
              Tap any Short to open the player with sound ({shortPosts.length} Shorts)
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[9/16] rounded-lg bg-zinc-200" />
            ))}
          </div>
        ) : shortPosts.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center space-y-2">
            <Youtube className="w-10 h-10 text-zinc-300 mx-auto" />
            <p className="text-sm font-bold text-[#392063]">No YouTube Shorts added yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 auto-rows-fr">
            {shortPosts.map((post) => (
              <ReelCard key={post._id} post={post} onPlay={setActivePost} />
            ))}
          </div>
        )}
      </main>

      <Footer settings={settings} />
      <CartDrawer settings={settings} />
      <WishlistDrawer settings={settings} />
      <CustomerLoginModal memberDiscountPercent={settings?.memberDiscountPercent ?? 10} />
      <OfferFloatingWidget settings={settings} />
      <ReelPlayerModal post={activePost} onClose={() => setActivePost(null)} />
    </div>
  );
}
