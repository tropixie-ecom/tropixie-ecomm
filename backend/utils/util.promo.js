import { PromoCode } from '../models/model.promo.js';

/**
 * Validate a promo code against an order subtotal and compute the discount amount.
 */
export async function evaluatePromoCode({ code, subtotal, currencySymbol = '₹' }) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, status: 400, message: 'Please enter a promo code.' };
  }

  const promo = await PromoCode.findOne({ code: normalized });
  if (!promo || !promo.isActive) {
    return { valid: false, status: 404, message: 'Invalid or inactive promo code.' };
  }

  if (promo.expiresAt && promo.expiresAt < new Date()) {
    return { valid: false, status: 400, message: `Promo code ${promo.code} has expired.` };
  }

  if (promo.usageLimit && promo.usedCount >= promo.usageLimit) {
    return {
      valid: false,
      status: 400,
      message: `Promo code ${promo.code} has reached its usage limit.`,
    };
  }

  const numericSubtotal = Number(subtotal) || 0;
  if (numericSubtotal <= 0) {
    return {
      valid: false,
      status: 400,
      message: 'Promo codes apply to fixed-price items in your cart.',
    };
  }

  if (promo.minOrderAmount > 0 && numericSubtotal < promo.minOrderAmount) {
    return {
      valid: false,
      status: 400,
      message: `Minimum order of ${currencySymbol}${promo.minOrderAmount} required for ${promo.code}.`,
    };
  }

  let discountAmount = 0;
  if (promo.discountType === 'percentage') {
    discountAmount = Math.round((numericSubtotal * promo.discountValue) / 100);
    if (promo.maxDiscountAmount && promo.maxDiscountAmount > 0) {
      discountAmount = Math.min(discountAmount, promo.maxDiscountAmount);
    }
  } else {
    discountAmount = Math.round(promo.discountValue);
  }

  discountAmount = Math.max(0, Math.min(discountAmount, numericSubtotal));

  return {
    valid: true,
    promo,
    code: promo.code,
    discountType: promo.discountType,
    discountValue: promo.discountValue,
    minOrderAmount: promo.minOrderAmount,
    maxDiscountAmount: promo.maxDiscountAmount,
    discountAmount,
  };
}
