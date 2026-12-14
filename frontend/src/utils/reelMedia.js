export function extractYouTubeId(url) {
  const match = String(url || '').match(
    /(?:youtube\.com\/(?:shorts\/|embed\/|watch\?(?:.*&)?v=)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/i
  );
  return match ? match[1] : '';
}

export function extractInstagramEmbed(url) {
  const match = String(url || '').match(
    /instagram\.com\/(reel|reels|p|tv)\/([a-zA-Z0-9_-]+)/i
  );
  if (!match) return null;
  const rawKind = match[1].toLowerCase();
  const kind = rawKind === 'reels' ? 'reel' : rawKind;
  return { kind, code: match[2] };
}

export function parseReelMedia(postUrl, platformHint = '') {
  const url = String(postUrl || '').trim();
  const lower = url.toLowerCase();

  const ytId = extractYouTubeId(url);
  if (ytId || platformHint === 'youtube' || lower.includes('youtube.com') || lower.includes('youtu.be')) {
    return {
      platform: 'youtube',
      label: 'YouTube Short',
      shortLabel: 'Shorts',
      embedUrl: ytId
        ? `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&playsinline=1`
        : '',
      autoThumbnail: ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '',
      isDirectVideo: false,
    };
  }

  if (
    platformHint === 'video' ||
    /\.(mp4|webm|mov)(\?|$)/i.test(lower) ||
    lower.includes('/video/upload/')
  ) {
    return {
      platform: 'video',
      label: 'Video Reel',
      shortLabel: 'Video',
      embedUrl: '',
      videoUrl: url,
      autoThumbnail: '',
      isDirectVideo: true,
    };
  }

  const ig = extractInstagramEmbed(url);
  return {
    platform: 'instagram',
    label: 'Instagram Reel',
    shortLabel: 'Reels',
    embedUrl: ig ? `https://www.instagram.com/${ig.kind}/${ig.code}/embed/` : '',
    autoThumbnail: '',
    isDirectVideo: false,
  };
}
