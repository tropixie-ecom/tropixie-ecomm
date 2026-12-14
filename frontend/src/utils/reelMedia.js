export function extractYouTubeId(url) {
  const match = String(url || '').match(
    /(?:youtube\.com\/(?:shorts\/|embed\/|watch\?(?:.*&)?v=)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/i
  );
  return match ? match[1] : '';
}

export function parseShortMedia(postOrUrl) {
  const url = String(
    postOrUrl && typeof postOrUrl === 'object' ? postOrUrl.postUrl || '' : postOrUrl || ''
  ).trim();
  const ytId = extractYouTubeId(url);

  return {
    videoId: ytId,
    isValid: Boolean(ytId),
    mutedPreviewUrl: ytId
      ? `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&controls=0&modestbranding=1&playsinline=1&rel=0`
      : '',
    embedUrl: ytId
      ? `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=0&rel=0&playsinline=1`
      : '',
    thumbnailUrl: ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '',
  };
}
