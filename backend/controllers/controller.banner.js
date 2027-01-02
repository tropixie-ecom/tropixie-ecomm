import { Banner } from '../models/model.banner.js';
import {
  deleteFromCloudinary,
  uploadBufferToCloudinary,
} from '../config/config.cloudinary.js';

async function resolveBannerMedia(fileObj, directUrl, existingPublicId = '') {
  if (fileObj && fileObj.buffer) {
    const uploaded = await uploadBufferToCloudinary(fileObj.buffer, 'tropixie/banners');
    if (existingPublicId) {
      await deleteFromCloudinary(existingPublicId);
    }
    return {
      url: uploaded.url,
      publicId: uploaded.publicId,
    };
  }

  if (directUrl && typeof directUrl === 'string' && directUrl.trim()) {
    return {
      url: directUrl.trim(),
      publicId: '',
    };
  }

  return null;
}

export async function getBanners(req, res, next) {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    const banners = await Banner.find(filter).sort({ order: 1, createdAt: -1 }).lean();
    res.json(banners);
  } catch (err) {
    next(err);
  }
}

export async function createBanner(req, res, next) {
  try {
    const desktopFile = req.files?.image?.[0] || req.file || null;
    const mobileFile = req.files?.mobileImage?.[0] || null;

    const desktopMedia = await resolveBannerMedia(desktopFile, req.body.imageUrl);
    const mobileMedia = await resolveBannerMedia(mobileFile, req.body.mobileImageUrl);

    if (!desktopMedia && !mobileMedia) {
      return res
        .status(400)
        .json({ message: 'At least one banner image (PC or Mobile) is required.' });
    }

    const { title, subtitle, linkUrl, promoBadge, placement, order, isActive } = req.body;
    const validPlacement = ['hero', 'poster_strip', 'poster_bento'].includes(placement)
      ? placement
      : 'hero';

    const banner = await Banner.create({
      title: (title || '').trim(),
      subtitle: (subtitle || '').trim(),
      linkUrl: (linkUrl || '').trim(),
      promoBadge: (promoBadge || '').trim(),
      placement: validPlacement,
      order: Number(order) || 0,
      isActive: isActive !== undefined ? isActive === 'true' || isActive === true : true,
      imageUrl: desktopMedia?.url || mobileMedia?.url || '',
      imagePublicId: desktopMedia?.publicId || '',
      mobileImageUrl: mobileMedia?.url || '',
      mobileImagePublicId: mobileMedia?.publicId || '',
    });

    res.status(201).json(banner);
  } catch (err) {
    next(err);
  }
}

export async function updateBanner(req, res, next) {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ message: 'Banner not found.' });
    }

    const { title, subtitle, linkUrl, promoBadge, placement, order, isActive } = req.body;
    if (title !== undefined) banner.title = title.trim();
    if (subtitle !== undefined) banner.subtitle = subtitle.trim();
    if (linkUrl !== undefined) banner.linkUrl = linkUrl.trim();
    if (promoBadge !== undefined) banner.promoBadge = promoBadge.trim();
    if (placement !== undefined && ['hero', 'poster_strip', 'poster_bento'].includes(placement)) {
      banner.placement = placement;
    }
    if (order !== undefined) banner.order = Number(order) || 0;
    if (isActive !== undefined) banner.isActive = isActive === 'true' || isActive === true;

    const desktopFile = req.files?.image?.[0] || req.file || null;
    const mobileFile = req.files?.mobileImage?.[0] || null;

    const desktopMedia = await resolveBannerMedia(
      desktopFile,
      req.body.imageUrl,
      banner.imagePublicId
    );
    if (desktopMedia) {
      banner.imageUrl = desktopMedia.url;
      banner.imagePublicId = desktopMedia.publicId;
    }

    if (req.body.clearMobileImage === 'true') {
      if (banner.mobileImagePublicId) {
        await deleteFromCloudinary(banner.mobileImagePublicId);
      }
      banner.mobileImageUrl = '';
      banner.mobileImagePublicId = '';
    } else {
      const mobileMedia = await resolveBannerMedia(
        mobileFile,
        req.body.mobileImageUrl,
        banner.mobileImagePublicId
      );
      if (mobileMedia) {
        banner.mobileImageUrl = mobileMedia.url;
        banner.mobileImagePublicId = mobileMedia.publicId;
      }
    }

    await banner.save();
    res.json(banner);
  } catch (err) {
    next(err);
  }
}

export async function deleteBanner(req, res, next) {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ message: 'Banner not found.' });
    }

    if (banner.imagePublicId) {
      await deleteFromCloudinary(banner.imagePublicId);
    }
    if (banner.mobileImagePublicId) {
      await deleteFromCloudinary(banner.mobileImagePublicId);
    }

    await banner.deleteOne();
    res.json({ message: 'Banner deleted.' });
  } catch (err) {
    next(err);
  }
}
