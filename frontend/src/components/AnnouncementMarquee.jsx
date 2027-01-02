const MARQUEE_DOT_COLORS = ['#DCE5D5', '#4ADE80', '#FFD000', '#FFFFFF'];

/**
 * Continuous rolling announcement ticker displayed directly above the navbar.
 */
export default function AnnouncementMarquee({ settings }) {
  if (!settings?.isAnnouncementActive || !settings?.announcementText) {
    return null;
  }

  return (
    <div className="tropixie-marquee-wrap w-full bg-gradient-to-r from-[#3D4B34] via-[#4F6043] to-[#3D4B34] border-b border-[#637855]/60 overflow-hidden h-8 sm:h-9 flex items-center">
      <div className="tropixie-marquee-track text-[11px] sm:text-xs font-extrabold tracking-wide text-[#F7FAF4]">
        {[0, 1].map((dupIdx) => (
          <div
            key={dupIdx}
            aria-hidden={dupIdx === 1 ? 'true' : undefined}
            className="flex items-center shrink-0"
          >
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="inline-flex items-center whitespace-nowrap">
                <span className="px-4 sm:px-6">{settings.announcementText}</span>
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: MARQUEE_DOT_COLORS[i % MARQUEE_DOT_COLORS.length],
                  }}
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
