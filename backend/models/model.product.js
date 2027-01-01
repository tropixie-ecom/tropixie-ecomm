import mongoose from 'mongoose';

const sideImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    itemCode: {
      type: String,
      trim: true,
      default: '',
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    productType: {
      type: String,
      enum: ['non-customized', 'customized'],
      default: 'non-customized',
      index: true,
    },
    price: {
      type: Number,
      default: null,
      min: 0,
    },
    discountedPrice: {
      type: Number,
      default: null,
      min: 0,
    },
    sizes: {
      type: [String],
      default: [],
    },
    size: {
      type: String,
      trim: true,
      default: '',
    },
    materials: {
      type: [String],
      default: [],
    },
    colors: {
      type: [String],
      default: [],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    imagePublicId: {
      type: String,
      default: '',
    },
    sideImages: {
      type: [sideImageSchema],
      default: [],
    },
    isTrending: {
      type: Boolean,
      default: false,
      index: true,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isOnSale: {
      type: Boolean,
      default: false,
    },
    saleLabel: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Product = mongoose.model('Product', productSchema);
