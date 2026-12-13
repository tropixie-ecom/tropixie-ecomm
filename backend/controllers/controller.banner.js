import { Banner } from '../models/model.banner.js';
import { deleteFromCloudinary } from '../config/config.cloudinary.js';
import { resolveImageInput } from '../utils/util.image.js';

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
    const image = await resolveImageInput(req, 'tropixie/banners');
    if (!image) {
      return res.status(400).json({ message: 'Banner image is required.' });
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
      imageUrl: image.url,
      imagePublicId: image.publicId,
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

    const image = await resolveImageInput(req, 'tropixie/banners', banner.imagePublicId);
    if (image) {
      banner.imageUrl = image.url;
      banner.imagePublicId = image.publicId;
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

    await banner.deleteOne();
    res.json({ message: 'Banner deleted.' });
  } catch (err) {
    next(err);
  }
}
