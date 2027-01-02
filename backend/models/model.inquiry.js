import mongoose from 'mongoose';

const inquiryItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
    },
    itemCode: {
      type: String,
      trim: true,
      default: '',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    productType: {
      type: String,
      enum: ['non-customized', 'customized'],
      default: 'non-customized',
    },
    size: {
      type: String,
      trim: true,
      default: '',
    },
    material: {
      type: String,
      trim: true,
      default: '',
    },
    color: {
      type: String,
      trim: true,
      default: '',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    saleLabel: {
      type: String,
      trim: true,
      default: '',
    },
    originalPrice: {
      type: Number,
      default: 0,
    },
    unitPrice: {
      type: Number,
      default: 0,
    },
    lineTotal: {
      type: Number,
      default: 0,
    },
    quantity: {
      type: Number,
      default: 1,
      min: 1,
    },
    giftWrap: {
      type: Boolean,
      default: false,
    },
    giftWrapFee: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false }
);

const inquirySchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      trim: true,
      index: true,
    },
    verificationCode: {
      type: String,
      trim: true,
      default: '',
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    isLoggedInMember: {
      type: Boolean,
      default: false,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    items: {
      type: [inquiryItemSchema],
      required: true,
      validate: [(arr) => arr.length > 0, 'At least one item is required.'],
    },
    subtotal: {
      type: Number,
      default: 0,
    },
    memberDiscountPercent: {
      type: Number,
      default: 0,
    },
    memberDiscountAmount: {
      type: Number,
      default: 0,
    },
    promoCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    promoDiscountType: {
      type: String,
      trim: true,
      default: '',
    },
    promoDiscountValue: {
      type: Number,
      default: 0,
    },
    promoDiscountAmount: {
      type: Number,
      default: 0,
    },
    giftWrapTotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    finalTotal: {
      type: Number,
      default: 0,
    },
    hasCustomItems: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
    reminderAt: {
      type: Date,
      default: null,
      index: true,
    },
    reminderNote: {
      type: String,
      trim: true,
      default: '',
    },
    reminderDismissed: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

export const Inquiry = mongoose.model('Inquiry', inquirySchema);
