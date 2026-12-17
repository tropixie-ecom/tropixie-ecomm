import { useMemo, useState } from 'react';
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

      {/* Only 4 Shorts shown (2x2 on mobile, 4 in a row on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 auto-rows-fr">
        {previewPosts.map((post) => (
          <ReelCard key={post._id} post={post} onPlay={setActivePost} />
        ))}
      </div>

      <ReelPlayerModal post={activePost} onClose={() => setActivePost(null)} />
    </section>
  );
}
