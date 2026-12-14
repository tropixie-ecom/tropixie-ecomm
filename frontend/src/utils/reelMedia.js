export function extractYouTubeId(url) {
  const match = String(url || '').match(
    /(?:youtube\.com\/(?:shorts\/|embed\/|watch\?(?:.*&)?v=)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/i
  );
  return match ? match[1] : '';
}

export function extractInstagramEmbed(url) {
  const match = String(url || '').match(
    /instagram\.com\/(?:share\/)?(reel|reels|p|tv)\/([a-zA-Z0-9_-]+)/i
  );
  if (!match) return null;
  const rawKind = match[1].toLowerCase();
  const kind = rawKind === 'reels' ? 'reel' : rawKind;
  return { kind, code: match[2] };
}

export function parseReelMedia(postOrUrl, platformHint = '') {
  const isObj = postOrUrl && typeof postOrUrl === 'object';
  const url = String(isObj ? postOrUrl.postUrl || '' : postOrUrl || '').trim();
  const directVideoField = String(isObj ? postOrUrl.videoUrl || '' : '').trim();
  const hint = isObj ? postOrUrl.platform || platformHint : platformHint;
  const lower = url.toLowerCase();

  const ytId = extractYouTubeId(url);
  const ig = extractInstagramEmbed(url);

  // Direct MP4 / Cloudinary video takes priority when present
  const directUrl =
    directVideoField ||
    (/\.(mp4|webm|mov)(\?|$)/i.test(lower) || lower.includes('/video/upload/') ? url : '');

  if (directUrl) {
    const inferredPlatform = ytId
      ? 'youtube'
      : ig || lower.includes('instagram.com')
      ? 'instagram'
      : 'video';
    return {
      platform: inferredPlatform,
      label:
        inferredPlatform === 'youtube'
          ? 'YouTube Short'
          : inferredPlatform === 'instagram'
          ? 'Instagram Reel'
          : 'Video Reel',
      shortLabel:
        inferredPlatform === 'youtube'
          ? 'Shorts'
          : inferredPlatform === 'instagram'
          ? 'Reels'
          : 'Video',
      isDirectVideo: true,
      videoUrl: directUrl,
      mutedPreviewUrl: '',
      embedUrl: '',
      autoThumbnail: ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '',
    };
  }

  if (ytId || hint === 'youtube' || lower.includes('youtube.com') || lower.includes('youtu.be')) {
    return {
      platform: 'youtube',
      label: 'YouTube Short',
      shortLabel: 'Shorts',
      isDirectVideo: false,
      videoUrl: '',
      mutedPreviewUrl: ytId
        ? `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&controls=0&modestbranding=1&playsinline=1&rel=0`
        : '',
      embedUrl: ytId
        ? `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=0&rel=0&playsinline=1`
        : '',
      autoThumbnail: ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '',
    };
  }

  return {
    platform: 'instagram',
    label: 'Instagram Reel',
    shortLabel: 'Reels',
    isDirectVideo: false,
    videoUrl: '',
    mutedPreviewUrl: '',
    embedUrl: ig ? `https://www.instagram.com/${ig.kind}/${ig.code}/embed/` : '',
    autoThumbnail: '',
  };
}
