import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { parseShortMedia } from '../utils/reelMedia';
import ReelCard from './ReelCard';
import ReelPlayerModal from './ReelPlayerModal';
import SectionHeading from './SectionHeading';

export default function InstaSection({ posts }) {
  const [activePost, setActivePost] = useState(null);

  const shortPosts = useMemo(
    () => (posts || []).filter((post) => parseShortMedia(post).isValid),
    [posts]
  );

  if (shortPosts.length === 0) return null;

  const previewPosts = shortPosts.slice(0, 4);

  return (
    <section className="w-full bg-[#FFFBF5] px-3 sm:px-6 lg:px-10 py-7 sm:py-9 border-b border-[#f0e6f3]">
      <SectionHeading
        title="Gift Shorts"
        subtitle="Tap any video to watch with sound"
      />

      {/* 2x2 on mobile, 4 sideways on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 auto-rows-fr">
        {previewPosts.map((post) => (
          <ReelCard key={post._id} post={post} onPlay={setActivePost} />
        ))}
      </div>

      <div className="mt-6 text-center">
        <Link
          to="/shorts"
          className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full border border-[#e7d6ec] bg-white hover:border-[#A8358F] hover:text-[#A8358F] text-xs font-bold text-[#392063] shadow-xs"
        >
          <span>See All Shorts</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <ReelPlayerModal post={activePost} onClose={() => setActivePost(null)} />
    </section>
  );
}
