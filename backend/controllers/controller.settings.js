import { Settings } from '../models/model.settings.js';
import { deleteFromCloudinary, uploadBufferToCloudinary } from '../config/config.cloudinary.js';

function parseBool(val, fallback) {
  if (val === undefined || val === null || val === '') return fallback;
  return val === true || val === 'true';
}

export async function getSettings(req, res, next) {
  try {
    let settings = await Settings.findOne().lean();
    if (!settings) {
      settings = await Settings.create({
        shopName: process.env.SHOP_NAME || 'Tropixie Gifts',
        whatsappNumber: process.env.WHATSAPP_NUMBER || '918436601135',
      });
    }
    res.json(settings);
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    const stringFields = [
      'shopName',
      'whatsappNumber',
      'contactEmail',
      'instagramUrl',
      'youtubeUrl',
      'announcementText',
      'shopAddress',
      'footerNote',
      'currencySymbol',
      'popupType',
      'popupTiming',
      'helpBadge',
      'helpTitle',
      'helpMessage',
      'helpCtaText',
      'offerBadge',
      'offerTitle',
      'offerHighlight',
      'offerDescription',
      'offerPromoCode',
      'offerCtaText',
    ];

    for (const key of stringFields) {
      if (req.body[key] !== undefined) {
        if (key === 'whatsappNumber') {
          settings[key] = String(req.body[key]).replace(/[^\d]/g, '');
        } else if (key === 'offerPromoCode') {
          settings[key] = String(req.body[key]).trim().toUpperCase();
        } else {
          settings[key] = String(req.body[key]).trim();
        }
      }
    }

    if (req.body.isAnnouncementActive !== undefined) {
      settings.isAnnouncementActive = parseBool(
        req.body.isAnnouncementActive,
        settings.isAnnouncementActive
      );
    }

    if (req.body.isOfferPopupActive !== undefined) {
      settings.isOfferPopupActive = parseBool(
        req.body.isOfferPopupActive,
        settings.isOfferPopupActive
      );
    }

    if (req.body.isHelpPopupActive !== undefined) {
      settings.isHelpPopupActive = parseBool(
        req.body.isHelpPopupActive,
        settings.isHelpPopupActive
      );
    }

    if (req.body.isSalePopupActive !== undefined) {
      settings.isSalePopupActive = parseBool(
        req.body.isSalePopupActive,
        settings.isSalePopupActive
      );
    }

    if (req.body.helpPopupDelayMinutes !== undefined) {
      const mins = Number(req.body.helpPopupDelayMinutes);
      if (Number.isFinite(mins) && mins >= 0 && mins <= 1440) {
        settings.helpPopupDelayMinutes = mins;
      }
    }

    if (req.body.offerPopupDelayMinutes !== undefined) {
      const mins = Number(req.body.offerPopupDelayMinutes);
      if (Number.isFinite(mins) && mins >= 0 && mins <= 1440) {
        settings.offerPopupDelayMinutes = mins;
      }
    }

    if (req.body.popupDelaySeconds !== undefined) {
      const secs = Number(req.body.popupDelaySeconds);
      if (Number.isFinite(secs) && secs >= 0 && secs <= 86400) {
        settings.popupDelaySeconds = Math.round(secs);
      }
    }

    if (req.body.offerEndsAt !== undefined) {
      settings.offerEndsAt = req.body.offerEndsAt ? new Date(req.body.offerEndsAt) : null;
    }

    if (req.file && req.file.buffer) {
      const uploaded = await uploadBufferToCloudinary(req.file.buffer, 'tropixie/offers');
      if (settings.offerImagePublicId) {
        await deleteFromCloudinary(settings.offerImagePublicId);
      }
      settings.offerImageUrl = uploaded.url;
      settings.offerImagePublicId = uploaded.publicId;
    } else if (req.body.offerImageUrl !== undefined) {
      const trimmedUrl = String(req.body.offerImageUrl || '').trim();
      if (trimmedUrl) {
        settings.offerImageUrl = trimmedUrl;
        settings.offerImagePublicId = '';
      }
    }

    if (req.body.memberDiscountPercent !== undefined) {
      const pct = Number(req.body.memberDiscountPercent);
      if (Number.isFinite(pct) && pct >= 0 && pct <= 90) {
        settings.memberDiscountPercent = pct;
      }
    }

    await settings.save();
    res.json(settings);
  } catch (err) {
    next(err);
  }
}
