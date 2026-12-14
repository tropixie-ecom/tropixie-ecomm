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
    <section className="w-full bg-white px-2 sm:px-6 lg:px-10 py-6 sm:py-7 border-b border-zinc-100">
      <SectionHeading
        title="Gift Shorts"
        subtitle="Watch unboxings & gift ideas — tap any Short to watch with sound"
        action={
          <Link
            to="/shorts"
            className="text-xs font-semibold text-[#A8358F] hover:text-[#A3529F] inline-flex items-center gap-1"
          >
            <span>View More</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      />

      {/* 2x2 on mobile, 4 sideways on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 auto-rows-fr">
        {previewPosts.map((post) => (
          <ReelCard key={post._id} post={post} onPlay={setActivePost} />
        ))}
      </div>

      <div className="mt-5 text-center">
        <Link
          to="/shorts"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-zinc-300 bg-zinc-50 hover:border-[#A8358F] hover:text-[#A8358F] text-xs font-bold text-[#392063]"
        >
          <span>View More Shorts ({shortPosts.length})</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <ReelPlayerModal post={activePost} onClose={() => setActivePost(null)} />
    </section>
  );
}
