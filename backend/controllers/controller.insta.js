import { InstaPost } from '../models/model.insta.js';
import { deleteFromCloudinary } from '../config/config.cloudinary.js';
import { resolveImageInput } from '../utils/util.image.js';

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
    if (!postUrl || !postUrl.trim()) {
      return res.status(400).json({ message: 'Instagram link is required.' });
    }

    const image = await resolveImageInput(req, 'tropixie/insta');
    const post = await InstaPost.create({
      postUrl: postUrl.trim(),
      caption: (caption || '').trim(),
      thumbnailUrl: image?.url || '',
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
      return res.status(404).json({ message: 'Instagram post not found.' });
    }

    if (post.thumbnailPublicId) {
      await deleteFromCloudinary(post.thumbnailPublicId);
    }

    await post.deleteOne();
    res.json({ message: 'Instagram post deleted.' });
  } catch (err) {
    next(err);
  }
}
