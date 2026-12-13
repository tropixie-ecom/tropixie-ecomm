import { Settings } from '../models/model.settings.js';

export async function getSettings(req, res, next) {
  try {
    let settings = await Settings.findOne().lean();
    if (!settings) {
      settings = await Settings.create({
        shopName: process.env.SHOP_NAME || 'Tropixie Gifts',
        whatsappNumber: process.env.WHATSAPP_NUMBER || '919999999999',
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
      'announcementText',
      'shopAddress',
      'footerNote',
      'currencySymbol',
    ];

    for (const key of stringFields) {
      if (req.body[key] !== undefined) {
        if (key === 'whatsappNumber') {
          settings[key] = String(req.body[key]).replace(/[^\d]/g, '');
        } else {
          settings[key] = String(req.body[key]).trim();
        }
      }
    }

    if (req.body.isAnnouncementActive !== undefined) {
      settings.isAnnouncementActive = Boolean(req.body.isAnnouncementActive);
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
