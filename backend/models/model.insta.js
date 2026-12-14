import mongoose from 'mongoose';

const instaSchema = new mongoose.Schema(
  {
    postUrl: {
      type: String,
      required: true,
      trim: true,
    },
    platform: {
      type: String,
      default: 'youtube',
    },
    caption: {
      type: String,
      trim: true,
      default: '',
    },
    thumbnailUrl: {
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

export const InstaPost = mongoose.model('InstaPost', instaSchema);
