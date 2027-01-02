import crypto from 'crypto';
import { Inquiry } from '../models/model.inquiry.js';
import { Product } from '../models/model.product.js';
import { Customer } from '../models/model.customer.js';
import { PromoCode } from '../models/model.promo.js';
import { Settings } from '../models/model.settings.js';
import { sendOrderStatusEmail } from '../config/config.mailer.js';
import { evaluatePromoCode } from '../utils/util.promo.js';

export async function createInquiry(req, res, next) {
  try {
    const { customerName, customerEmail, phone, address, items, promoCode } = req.body;

    if (!customerName?.trim() || !phone?.trim() || !address?.trim()) {
      return res.status(400).json({
        message: 'Name, phone number, and address are required.',
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Cart cannot be empty.' });
    }

    const settings = await Settings.findOne().lean();
    const productIds = items.map((i) => i.productId || i._id).filter(Boolean);
    const dbProducts = await Product.find({ _id: { $in: productIds } }).lean();
    const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

    let subtotal = 0;
    let giftWrapTotal = 0;
    let hasCustomItems = false;
    const wrapPricePerUnit = Math.max(0, Number(settings?.giftWrapPrice ?? 50) || 0);

    const normalizedItems = items.map((item) => {
      const pid = String(item.productId || item._id || '');
      const dbProd = productMap.get(pid);
      const quantity = Math.max(1, Number(item.quantity) || 1);

      const type = dbProd?.productType || item.productType || 'non-customized';
      let originalPrice = 0;
      let unitPrice = 0;

      if (type === 'customized') {
        hasCustomItems = true;
      } else if (dbProd) {
        originalPrice = Number(dbProd.price) || 0;
        unitPrice =
          dbProd.discountedPrice && dbProd.discountedPrice < originalPrice
            ? Number(dbProd.discountedPrice)
            : originalPrice;
      } else {
        originalPrice = Number(item.originalPrice || item.unitPrice || 0);
        unitPrice = Number(item.unitPrice || originalPrice || 0);
      }

      const lineTotal = unitPrice * quantity;
      subtotal += lineTotal;

      const giftWrap = Boolean(item.giftWrap);
      const giftWrapFee = giftWrap ? Math.round(wrapPricePerUnit * quantity) : 0;
      giftWrapTotal += giftWrapFee;

      return {
        productId: dbProd?._id || item.productId || item._id || undefined,
        itemCode: String(dbProd?.itemCode || item.itemCode || '').trim(),
        title: String(dbProd?.title || item.title || 'Gift Item').trim(),
        productType: type,
        size: String(item.size || dbProd?.size || '').trim(),
        material: String(item.material || '').trim(),
        color: String(item.color || '').trim(),
        imageUrl: String(dbProd?.imageUrl || item.imageUrl || '').trim(),
        saleLabel: String(dbProd?.saleLabel || item.saleLabel || '').trim(),
        originalPrice,
        unitPrice,
        lineTotal,
        quantity,
        giftWrap,
        giftWrapFee,
      };
    });

    const isLoggedInMember = Boolean(req.customer?.email);
    const memberDiscountPercent = isLoggedInMember
      ? Number(settings?.memberDiscountPercent ?? 10)
      : 0;
    const memberDiscountAmount = Math.round((subtotal * memberDiscountPercent) / 100);

    let appliedPromo = null;
    if (promoCode && String(promoCode).trim()) {
      const promoEval = await evaluatePromoCode({
        code: promoCode,
        subtotal,
        currencySymbol: settings?.currencySymbol || '₹',
      });
      if (!promoEval.valid) {
        return res.status(promoEval.status).json({ message: promoEval.message });
      }
      appliedPromo = promoEval;
    }

    const promoDiscountAmount = appliedPromo ? appliedPromo.discountAmount : 0;
    const finalTotal = Math.max(0, subtotal - memberDiscountAmount - promoDiscountAmount) + giftWrapTotal;

    const existingCount = await Inquiry.countDocuments();
    const dateStamp = new Date().toISOString().slice(2, 10).replace(/-/g, '');
    const invoiceNumber = `INV-${dateStamp}-${1001 + existingCount}`;
    const verificationCode = crypto.randomBytes(4).toString('hex').toUpperCase();

    const resolvedEmail = String(req.customer?.email || customerEmail || '')
      .trim()
      .toLowerCase();

    const inquiry = await Inquiry.create({
      invoiceNumber,
      verificationCode,
      customerName: customerName.trim(),
      customerEmail: resolvedEmail,
      isLoggedInMember,
      phone: phone.trim(),
      address: address.trim(),
      items: normalizedItems,
      subtotal,
      memberDiscountPercent,
      memberDiscountAmount,
      promoCode: appliedPromo ? appliedPromo.code : '',
      promoDiscountType: appliedPromo ? appliedPromo.discountType : '',
      promoDiscountValue: appliedPromo ? appliedPromo.discountValue : 0,
      promoDiscountAmount,
      giftWrapTotal,
      finalTotal,
      hasCustomItems,
      status: 'Pending',
    });

    if (appliedPromo?.promo?._id) {
      await PromoCode.findByIdAndUpdate(appliedPromo.promo._id, {
        $inc: { usedCount: 1 },
      });
    }

    if (req.customer?.customerId) {
      await Customer.findByIdAndUpdate(req.customer.customerId, {
        name: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
    }

    if (inquiry.customerEmail) {
      sendOrderStatusEmail({
        to: inquiry.customerEmail,
        eventType: 'pending',
        inquiry: inquiry.toObject(),
        settings,
      }).catch((err) => console.error('Pending receipt email error:', err.message));
    }

    res.status(201).json({
      inquiry,
      whatsappNumber: settings?.whatsappNumber || process.env.WHATSAPP_NUMBER || '918436601135',
      currencySymbol: settings?.currencySymbol || '₹',
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Public tamper-proof read-only invoice lookup by invoiceNumber + verificationCode.
 */
export async function getPublicInvoice(req, res, next) {
  try {
    const { invoiceNumber } = req.params;
    const code = String(req.query.code || '').trim().toUpperCase();

    if (!invoiceNumber || !code) {
      return res.status(400).json({ message: 'Invoice number and verification code are required.' });
    }

    const inquiry = await Inquiry.findOne({ invoiceNumber, verificationCode: code }).lean();
    if (!inquiry) {
      return res.status(404).json({ message: 'Verified invoice not found.' });
    }

    const settings = await Settings.findOne().lean();
    res.json({
      invoice: inquiry,
      store: {
        shopName: settings?.shopName || 'Tropixie Gifts',
        shopAddress: settings?.shopAddress || '',
        whatsappNumber: settings?.whatsappNumber || '918436601135',
        contactEmail: settings?.contactEmail || 'hello.tropixie@gmail.com',
        currencySymbol: settings?.currencySymbol || '₹',
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getInquiries(req, res, next) {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && ['Pending', 'Confirmed', 'Cancelled'].includes(status)) {
      filter.status = status;
    }

    const inquiries = await Inquiry.find(filter).sort({ createdAt: -1 }).lean();
    res.json(inquiries);
  } catch (err) {
    next(err);
  }
}

export async function getDueReminders(req, res, next) {
  try {
    const now = new Date();
    const due = await Inquiry.find({
      status: 'Pending',
      reminderAt: { $ne: null, $lte: now },
      reminderDismissed: false,
    })
      .sort({ reminderAt: 1 })
      .lean();

    res.json(due);
  } catch (err) {
    next(err);
  }
}

export async function updateInquiry(req, res, next) {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found.' });
    }

    const previousStatus = inquiry.status;

    const {
      status,
      reminderAt,
      reminderPreset,
      reminderNote,
      reminderDismissed,
      notes,
      finalTotal,
    } = req.body;

    if (status && ['Pending', 'Confirmed', 'Cancelled'].includes(status)) {
      inquiry.status = status;
      if (status !== 'Pending') {
        inquiry.reminderAt = null;
        inquiry.reminderDismissed = true;
      }
    }

    if (reminderPreset) {
      const now = new Date();
      if (reminderPreset === 'clear') {
        inquiry.reminderAt = null;
        inquiry.reminderDismissed = false;
      } else if (reminderPreset === '1d') {
        inquiry.reminderAt = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000);
        inquiry.reminderDismissed = false;
      } else if (reminderPreset === '3d') {
        inquiry.reminderAt = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
        inquiry.reminderDismissed = false;
      } else if (reminderPreset === '7d') {
        inquiry.reminderAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        inquiry.reminderDismissed = false;
      }
    } else if (reminderAt !== undefined) {
      inquiry.reminderAt = reminderAt ? new Date(reminderAt) : null;
      inquiry.reminderDismissed = false;
    }

    if (reminderNote !== undefined) inquiry.reminderNote = reminderNote.trim();
    if (reminderDismissed !== undefined) inquiry.reminderDismissed = Boolean(reminderDismissed);
    if (notes !== undefined) inquiry.notes = notes.trim();
    if (finalTotal !== undefined && finalTotal !== '') {
      const parsedTotal = Number(finalTotal);
      if (Number.isFinite(parsedTotal) && parsedTotal >= 0) {
        inquiry.finalTotal = parsedTotal;
      }
    }

    if (!inquiry.customerEmail && inquiry.phone) {
      const matchedCustomer = await Customer.findOne({ phone: inquiry.phone.trim() })
        .select('email')
        .lean();
      if (matchedCustomer?.email) {
        inquiry.customerEmail = matchedCustomer.email;
      }
    }

    await inquiry.save();

    let emailNotification = { sent: false, skipped: true, reason: '' };
    if (status && status !== previousStatus && (status === 'Confirmed' || status === 'Cancelled')) {
      if (!inquiry.customerEmail) {
        emailNotification = {
          sent: false,
          skipped: true,
          reason: 'No customer email saved on this order.',
        };
      } else {
        try {
          const settings = await Settings.findOne().lean();
          const mailRes = await sendOrderStatusEmail({
            to: inquiry.customerEmail,
            eventType: status === 'Confirmed' ? 'confirmed' : 'cancelled',
            inquiry: inquiry.toObject(),
            settings,
          });
          emailNotification = {
            sent: Boolean(mailRes?.sent),
            skipped: false,
            to: inquiry.customerEmail,
            reason: mailRes?.sent ? '' : 'SMTP is not configured on server.',
          };
        } catch (mailErr) {
          console.error('Order status email error:', mailErr.message);
          emailNotification = {
            sent: false,
            skipped: false,
            to: inquiry.customerEmail,
            reason: mailErr.message || 'SMTP send failed.',
          };
        }
      }
    }

    res.json({ ...inquiry.toObject(), emailNotification });
  } catch (err) {
    next(err);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const email = String(req.customer?.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(401).json({ message: 'Customer email is required.' });
    }

    const [orders, settings] = await Promise.all([
      Inquiry.find({ customerEmail: email }).sort({ createdAt: -1 }).lean(),
      Settings.findOne().lean(),
    ]);

    res.json({
      orders,
      currencySymbol: settings?.currencySymbol || '₹',
      whatsappNumber: settings?.whatsappNumber || process.env.WHATSAPP_NUMBER || '918436601135',
      shopName: settings?.shopName || 'Tropixie Gifts',
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteInquiry(req, res, next) {
  try {
    const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found.' });
    }
    res.json({ message: 'Inquiry deleted.' });
  } catch (err) {
    next(err);
  }
}
