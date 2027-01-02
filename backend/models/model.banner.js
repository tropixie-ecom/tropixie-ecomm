import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      default: '',
    },
    subtitle: {
      type: String,
      trim: true,
      default: '',
    },
    imageUrl: {
      type: String,
      required: true,
    },
    imagePublicId: {
      type: String,
      default: '',
    },
    mobileImageUrl: {
      type: String,
      default: '',
    },
    mobileImagePublicId: {
      type: String,
      default: '',
    },
    linkUrl: {
      type: String,
      trim: true,
      default: '',
    },
    promoBadge: {
      type: String,
      trim: true,
      default: '',
    },
    placement: {
      type: String,
      enum: ['hero', 'poster_strip', 'poster_bento'],
      default: 'hero',
      index: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Banner = mongoose.model('Banner', bannerSchema);
