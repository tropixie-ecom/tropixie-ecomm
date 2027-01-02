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

  const previewPosts = shortPosts.slice(0, 6);

  return (
    <section className="w-full bg-[#F4F6F1] px-3 sm:px-6 lg:px-10 py-7 sm:py-9 border-b border-[#DDE4D6]">
      <SectionHeading
        title="Gift Shorts"
        subtitle="Tap any video to watch with sound"
      />

      {/* Horizontal scrollable row (up to 6) on mobile; 4 in a single row on desktop */}
      <div className="flex lg:grid flex-nowrap lg:grid-cols-4 items-stretch auto-rows-fr gap-2.5 sm:gap-5 overflow-x-auto lg:overflow-visible no-scrollbar snap-x snap-mandatory -mx-3 px-3 sm:mx-0 sm:px-0 py-1">
        {previewPosts.map((post, idx) => (
          <div
            key={post._id}
            className={`flex flex-col [&>*]:flex-1 w-[46.5%] min-w-[164px] max-w-[235px] sm:w-[225px] sm:max-w-none shrink-0 lg:w-auto lg:min-w-0 snap-start ${
              idx >= 4 ? 'lg:hidden' : ''
            }`}
          >
            <ReelCard post={post} onPlay={setActivePost} />
          </div>
        ))}
      </div>

      <ReelPlayerModal post={activePost} onClose={() => setActivePost(null)} />
    </section>
  );
}
