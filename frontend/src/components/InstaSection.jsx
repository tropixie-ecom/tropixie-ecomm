import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import ReelCard from './ReelCard';
import ReelPlayerModal from './ReelPlayerModal';
import SectionHeading from './SectionHeading';

export default function InstaSection({ posts }) {
  const [activePost, setActivePost] = useState(null);

  if (!posts || posts.length === 0) return null;

  const previewPosts = posts.slice(0, 4);

  return (
    <section className="w-full bg-white px-2 sm:px-6 lg:px-10 py-6 sm:py-7 border-b border-zinc-100">
      <SectionHeading
        title="Reels & Shorts"
        subtitle="Watch gift unboxings & YouTube Shorts — tap any video to play"
        action={
          <Link
            to="/reels"
            className="text-xs font-semibold text-[#811F69] hover:text-[#BF5898] inline-flex items-center gap-1"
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
          to="/reels"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-zinc-300 bg-zinc-50 hover:border-[#811F69] hover:text-[#811F69] text-xs font-bold text-[#141628]"
        >
          <span>View More Reels &amp; Shorts ({posts.length})</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <ReelPlayerModal post={activePost} onClose={() => setActivePost(null)} />
    </section>
  );
}
