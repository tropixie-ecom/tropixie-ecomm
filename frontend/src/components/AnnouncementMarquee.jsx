const MARQUEE_DOT_COLORS = ['#FFD000', '#4ADE80', '#FFFFFF', '#DCE5D5', '#FDE68A'];

/**
 * Continuous rolling announcement ticker displayed directly above the navbar.
 * Shows up to 5 unique lines inside crisp white-bordered pills at configurable speed.
 */
export default function AnnouncementMarquee({ settings }) {
  if (!settings?.isAnnouncementActive) {
    return null;
  }

  const rawLines =
    Array.isArray(settings?.announcementLines) && settings.announcementLines.length > 0
      ? settings.announcementLines
      : settings?.announcementText
      ? [settings.announcementText]
      : [];

  const seen = new Set();
  const lines = [];
  for (const item of rawLines) {
    const clean = String(item || '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    lines.push(clean);
    if (lines.length >= 5) break;
  }

  if (lines.length === 0) {
    return null;
  }

  const speedVal = Math.min(10, Math.max(1, Number(settings?.announcementSpeed) || 5));
  // Speed 1 (slowest) -> 48.0s, Speed 5 (balanced) -> 31.1s, Speed 10 (fastest) -> 10.0s
  const durationSec = Number((52.2 - speedVal * 4.22).toFixed(1));

  return (
    <div className="tropixie-marquee-wrap w-full bg-gradient-to-r from-[#3A4831] via-[#4F6043] to-[#3A4831] border-b border-white/25 overflow-hidden h-12 sm:h-14 flex items-center shadow-xs">
      <div
        className="tropixie-marquee-track text-xs sm:text-sm font-extrabold tracking-wide text-white"
        style={{ animationDuration: `${durationSec}s` }}
      >
        {[0, 1].map((dupIdx) => (
          <div
            key={dupIdx}
            aria-hidden={dupIdx === 1 ? 'true' : undefined}
            className="tropixie-marquee-half flex items-center justify-around gap-5 sm:gap-8 px-2.5 sm:px-4 shrink-0"
          >
            {lines.map((line, i) => (
              <span
                key={`${dupIdx}-${i}`}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-1.5 sm:py-2 rounded-full border-[1.5px] border-white bg-[#2D3925]/65 text-white whitespace-nowrap shadow-[0_2px_8px_rgba(0,0,0,0.16)]"
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: MARQUEE_DOT_COLORS[i % MARQUEE_DOT_COLORS.length],
                  }}
                />
                <span>{line}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
