import { PromoCode } from '../models/model.promo.js';
import { Settings } from '../models/model.settings.js';
import { evaluatePromoCode } from '../utils/util.promo.js';

export async function getPromoCodes(req, res, next) {
  try {
    const promos = await PromoCode.find().sort({ createdAt: -1 }).lean();
    res.json(promos);
  } catch (err) {
    next(err);
  }
}

export async function validatePromoCode(req, res, next) {
  try {
    const { code, subtotal } = req.body;
    const settings = await Settings.findOne().lean();
    const currencySymbol = settings?.currencySymbol || '₹';

    const result = await evaluatePromoCode({ code, subtotal, currencySymbol });
    if (!result.valid) {
      return res.status(result.status).json({ message: result.message });
    }

    res.json({
      valid: true,
      code: result.code,
      discountType: result.discountType,
      discountValue: result.discountValue,
      minOrderAmount: result.minOrderAmount,
      maxDiscountAmount: result.maxDiscountAmount,
      discountAmount: result.discountAmount,
      description: result.promo.description || '',
    });
  } catch (err) {
    next(err);
  }
}

export async function createPromoCode(req, res, next) {
  try {
    const {
      code,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscountAmount,
      description,
      expiresAt,
      usageLimit,
      isActive,
    } = req.body;

    const normalizedCode = String(code || '').trim().toUpperCase();
    if (!normalizedCode) {
      return res.status(400).json({ message: 'Promo code is required.' });
    }

    const type = discountType === 'percentage' ? 'percentage' : 'flat';
    const val = Number(discountValue);
    if (!Number.isFinite(val) || val <= 0) {
      return res.status(400).json({ message: 'Discount value must be greater than 0.' });
    }
    if (type === 'percentage' && val > 95) {
      return res.status(400).json({ message: 'Percentage discount cannot exceed 95%.' });
    }

    const existing = await PromoCode.findOne({ code: normalizedCode });
    if (existing) {
      return res.status(409).json({ message: `Promo code ${normalizedCode} already exists.` });
    }

    const promo = await PromoCode.create({
      code: normalizedCode,
      discountType: type,
      discountValue: val,
      minOrderAmount: Math.max(0, Number(minOrderAmount) || 0),
      maxDiscountAmount:
        maxDiscountAmount !== undefined && maxDiscountAmount !== '' && Number(maxDiscountAmount) > 0
          ? Number(maxDiscountAmount)
          : null,
      description: String(description || '').trim(),
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      usageLimit:
        usageLimit !== undefined && usageLimit !== '' && Number(usageLimit) > 0
          ? Number(usageLimit)
          : null,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json(promo);
  } catch (err) {
    next(err);
  }
}

export async function updatePromoCode(req, res, next) {
  try {
    const promo = await PromoCode.findById(req.params.id);
    if (!promo) {
      return res.status(404).json({ message: 'Promo code not found.' });
    }

    const {
      code,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscountAmount,
      description,
      expiresAt,
      usageLimit,
      isActive,
    } = req.body;

    if (code !== undefined && String(code).trim()) {
      promo.code = String(code).trim().toUpperCase();
    }
    if (discountType !== undefined && ['percentage', 'flat'].includes(discountType)) {
      promo.discountType = discountType;
    }
    if (discountValue !== undefined) {
      const val = Number(discountValue);
      if (!Number.isFinite(val) || val <= 0) {
        return res.status(400).json({ message: 'Discount value must be greater than 0.' });
      }
      promo.discountValue = val;
    }
    if (minOrderAmount !== undefined) {
      promo.minOrderAmount = Math.max(0, Number(minOrderAmount) || 0);
    }
    if (maxDiscountAmount !== undefined) {
      promo.maxDiscountAmount =
        maxDiscountAmount !== '' && Number(maxDiscountAmount) > 0
          ? Number(maxDiscountAmount)
          : null;
    }
    if (description !== undefined) promo.description = String(description).trim();
    if (expiresAt !== undefined) promo.expiresAt = expiresAt ? new Date(expiresAt) : null;
    if (usageLimit !== undefined) {
      promo.usageLimit =
        usageLimit !== '' && Number(usageLimit) > 0 ? Number(usageLimit) : null;
    }
    if (isActive !== undefined) promo.isActive = Boolean(isActive);

    await promo.save();
    res.json(promo);
  } catch (err) {
    next(err);
  }
}

export async function deletePromoCode(req, res, next) {
  try {
    const promo = await PromoCode.findByIdAndDelete(req.params.id);
    if (!promo) {
      return res.status(404).json({ message: 'Promo code not found.' });
    }
    res.json({ message: 'Promo code deleted.' });
  } catch (err) {
    next(err);
  }
}
