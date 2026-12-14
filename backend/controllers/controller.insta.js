import { InstaPost } from '../models/model.insta.js';

function extractYouTubeId(url) {
  const match = String(url || '').match(
    /(?:youtube\.com\/(?:shorts\/|embed\/|watch\?(?:.*&)?v=)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/i
  );
  return match ? match[1] : '';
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
    const { postUrl, caption } = req.body;
    const cleanUrl = String(postUrl || '').trim();
    const ytId = extractYouTubeId(cleanUrl);

    if (!cleanUrl || !ytId) {
      return res.status(400).json({
        message: 'Please enter a valid YouTube Shorts or YouTube video URL.',
      });
    }

    const post = await InstaPost.create({
      postUrl: cleanUrl,
      platform: 'youtube',
      caption: String(caption || '').trim(),
      thumbnailUrl: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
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
      return res.status(404).json({ message: 'Short not found.' });
    }

    await post.deleteOne();
    res.json({ message: 'Short deleted.' });
  } catch (err) {
    next(err);
  }
}
