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
      enum: ['instagram', 'youtube', 'video'],
      default: 'instagram',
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
    thumbnailPublicId: {
      type: String,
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
