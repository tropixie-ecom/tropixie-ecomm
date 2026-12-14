import { InstaPost } from '../models/model.insta.js';
import {
  deleteFromCloudinary,
  uploadBufferToCloudinary,
  uploadVideoToCloudinary,
} from '../config/config.cloudinary.js';

function extractYouTubeId(url) {
  const match = String(url || '').match(
    /(?:youtube\.com\/(?:shorts\/|embed\/|watch\?(?:.*&)?v=)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/i
  );
  return match ? match[1] : '';
}

function detectPlatform(url, videoUrl, explicit) {
  if (explicit && ['instagram', 'youtube', 'video'].includes(explicit)) {
    // Prefer 'youtube' if url clearly points to YouTube
    const s = String(url || '').toLowerCase();
    if (s.includes('youtube.com') || s.includes('youtu.be')) return 'youtube';
    if (videoUrl && !s.includes('instagram.com')) return 'video';
    return explicit;
  }
  const s = String(url || '').toLowerCase();
  if (s.includes('youtube.com') || s.includes('youtu.be')) return 'youtube';
  if (videoUrl || /\.(mp4|webm|mov)(\?|$)/i.test(s) || s.includes('/video/upload/')) return 'video';
  return 'instagram';
}

export async function getInstaPosts(req, res, next) {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    const posts = await InstaPost.find(filter).sort({ createdAt: -1 }).lean();
    res.json(posts);
  } catch (err) {
    next(err);
  }
}

export async function createInstaPost(req, res, next) {
  try {
    const { postUrl, videoUrl, caption, platform, imageUrl } = req.body;

    const imageFile = req.files?.image?.[0] || req.file;
    const videoFile = req.files?.video?.[0];

    let resolvedVideo = { url: (videoUrl || '').trim(), publicId: '' };
    if (videoFile?.buffer) {
      resolvedVideo = await uploadVideoToCloudinary(videoFile.buffer, 'tropixie/reels');
    }

    const cleanPostUrl = (postUrl || '').trim() || resolvedVideo.url;
    if (!cleanPostUrl) {
      return res.status(400).json({
        message: 'Please provide an Instagram Reel / YouTube Shorts URL or upload a video.',
      });
    }

    const detectedPlatform = detectPlatform(cleanPostUrl, resolvedVideo.url, platform);

    let resolvedThumb = { url: (imageUrl || '').trim(), publicId: '' };
    if (imageFile?.buffer) {
      resolvedThumb = await uploadBufferToCloudinary(imageFile.buffer, 'tropixie/insta');
    }

    if (!resolvedThumb.url && detectedPlatform === 'youtube') {
      const ytId = extractYouTubeId(cleanPostUrl);
      if (ytId) {
        resolvedThumb.url = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
      }
    }

    const post = await InstaPost.create({
      postUrl: cleanPostUrl,
      videoUrl: resolvedVideo.url,
      videoPublicId: resolvedVideo.publicId,
      platform: detectedPlatform,
      caption: (caption || '').trim(),
      thumbnailUrl: resolvedThumb.url,
      thumbnailPublicId: resolvedThumb.publicId,
    });

    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
}

export async function deleteInstaPost(req, res, next) {
  try {
    const post = await InstaPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Reel post not found.' });
    }

    if (post.thumbnailPublicId) {
      await deleteFromCloudinary(post.thumbnailPublicId, 'image');
    }
    if (post.videoPublicId) {
      await deleteFromCloudinary(post.videoPublicId, 'video');
    }

    await post.deleteOne();
    res.json({ message: 'Reel deleted.' });
  } catch (err) {
    next(err);
  }
}
