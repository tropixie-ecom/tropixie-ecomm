import {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} from '../config/config.cloudinary.js';

/**
 * Resolve an image from either a multipart file upload (sent to Cloudinary)
 * or a direct imageUrl string supplied in the request body.
 */
export async function resolveImageInput(req, folder, existingPublicId = '') {
  if (req.file && req.file.buffer) {
    const uploaded = await uploadBufferToCloudinary(req.file.buffer, folder);
    if (existingPublicId) {
      await deleteFromCloudinary(existingPublicId);
    }
    return {
      url: uploaded.url,
      publicId: uploaded.publicId,
    };
  }

  if (req.body.imageUrl && typeof req.body.imageUrl === 'string') {
    const trimmed = req.body.imageUrl.trim();
    if (trimmed) {
      return {
        url: trimmed,
        publicId: '',
      };
    }
  }

  return null;
}

/**
 * Build a URL-friendly slug from a label.
 */
export function toSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
