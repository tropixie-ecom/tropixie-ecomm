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
    <section className="w-full bg-[#F4F6F1] px-3 sm:px-6 lg:px-10 py-7 sm:py-9 border-b border-[#DDE4D6]">
      <SectionHeading
        title="Gift Shorts"
        subtitle="Tap any video to watch with sound"
      />

      {/* Non-scrolling grid: 2 cards on mobile, 4 cards in 1 row on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 auto-rows-fr">
        {previewPosts.map((post, idx) => (
          <div
            key={post._id}
            className={`${idx >= 2 ? 'hidden lg:flex' : 'flex'} flex-col [&>*]:flex-1`}
          >
            <ReelCard post={post} onPlay={setActivePost} />
          </div>
        ))}
      </div>

      <ReelPlayerModal post={activePost} onClose={() => setActivePost(null)} />
    </section>
  );
}
