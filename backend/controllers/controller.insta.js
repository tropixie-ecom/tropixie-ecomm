import { InstaPost } from '../models/model.insta.js';
import { deleteFromCloudinary } from '../config/config.cloudinary.js';
import { resolveImageInput } from '../utils/util.image.js';

function extractYouTubeId(url) {
  const match = String(url || '').match(
    /(?:youtube\.com\/(?:shorts\/|embed\/|watch\?(?:.*&)?v=)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/i
  );
  return match ? match[1] : '';
}

function detectPlatform(url, explicit) {
  if (explicit && ['instagram', 'youtube', 'video'].includes(explicit)) return explicit;
  const s = String(url || '').toLowerCase();
  if (s.includes('youtube.com') || s.includes('youtu.be')) return 'youtube';
  if (/\.(mp4|webm|mov)(\?|$)/i.test(s) || s.includes('/video/upload/')) return 'video';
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
    const { postUrl, caption, platform } = req.body;
    if (!postUrl || !postUrl.trim()) {
      return res.status(400).json({ message: 'Reel or YouTube Shorts link is required.' });
    }

    const cleanUrl = postUrl.trim();
    const detectedPlatform = detectPlatform(cleanUrl, platform);
    const image = await resolveImageInput(req, 'tropixie/insta');

    let thumbnailUrl = image?.url || '';
    if (!thumbnailUrl && detectedPlatform === 'youtube') {
      const ytId = extractYouTubeId(cleanUrl);
      if (ytId) {
        thumbnailUrl = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
      }
    }

    const post = await InstaPost.create({
      postUrl: cleanUrl,
      platform: detectedPlatform,
      caption: (caption || '').trim(),
      thumbnailUrl,
      thumbnailPublicId: image?.publicId || '',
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
      await deleteFromCloudinary(post.thumbnailPublicId);
    }

    await post.deleteOne();
    res.json({ message: 'Reel deleted.' });
  } catch (err) {
    next(err);
  }
}
