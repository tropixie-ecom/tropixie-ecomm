import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    shopName: {
      type: String,
      trim: true,
      default: 'Tropixie Gifts',
    },
    whatsappNumber: {
      type: String,
      trim: true,
      default: '918436601135',
    },
    contactEmail: {
      type: String,
      trim: true,
      default: 'hello.tropixie@gmail.com',
    },
    instagramUrl: {
      type: String,
      trim: true,
      default: 'https://instagram.com',
    },
    announcementText: {
      type: String,
      trim: true,
      default: '',
    },
    isAnnouncementActive: {
      type: Boolean,
      default: false,
    },
    shopAddress: {
      type: String,
      trim: true,
      default:
        'Swajan, Michael Madhusudan Nagar, Midnapur Town, Dist. Paschim Midnapore (West Bengal) Pin-721101',
    },
    footerNote: {
      type: String,
      trim: true,
      default: 'Curated gifts & custom hampers. Add items to your bag and get an instant WhatsApp invoice.',
    },
    memberDiscountPercent: {
      type: Number,
      default: 10,
      min: 0,
      max: 90,
    },
    currencySymbol: {
      type: String,
      trim: true,
      default: '₹',
    },
  },
  { timestamps: true }
);

export const Settings = mongoose.model('Settings', settingsSchema);
