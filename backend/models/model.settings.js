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
    youtubeUrl: {
      type: String,
      trim: true,
      default: 'https://youtube.com',
    },
    announcementText: {
      type: String,
      trim: true,
      default: '',
    },
    announcementLines: {
      type: [String],
      default: [],
    },
    announcementSpeed: {
      type: Number,
      default: 5,
      min: 1,
      max: 10,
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
    isOfferPopupActive: {
      type: Boolean,
      default: true,
    },
    isHelpPopupActive: {
      type: Boolean,
      default: true,
    },
    helpPopupDelayMinutes: {
      type: Number,
      default: 2,
      min: 0,
      max: 1440,
    },
    isSalePopupActive: {
      type: Boolean,
      default: false,
    },
    offerPopupDelayMinutes: {
      type: Number,
      default: 5,
      min: 0,
      max: 1440,
    },
    popupType: {
      type: String,
      enum: ['help', 'sale'],
      default: 'help',
    },
    popupTiming: {
      type: String,
      enum: ['delay', 'start'],
      default: 'delay',
    },
    popupDelaySeconds: {
      type: Number,
      default: 20,
      min: 0,
      max: 86400,
    },
    helpBadge: {
      type: String,
      trim: true,
      default: 'Need Help Choosing?',
    },
    helpTitle: {
      type: String,
      trim: true,
      default: 'Having trouble finding the right gift?',
    },
    helpMessage: {
      type: String,
      trim: true,
      default:
        'Tell us the occasion, budget, or person — our customer service team will help you pick the perfect gift on WhatsApp!',
    },
    helpCtaText: {
      type: String,
      trim: true,
      default: 'Chat with Customer Service',
    },
    offerBadge: {
      type: String,
      trim: true,
      default: 'Limited-Time Offer',
    },
    offerTitle: {
      type: String,
      trim: true,
      default: 'Festive Gift Sale',
    },
    offerHighlight: {
      type: String,
      trim: true,
      default: 'Get up to 25% Off + Extra 10% Member Discount',
    },
    offerDescription: {
      type: String,
      trim: true,
      default: 'Use promo code FLAT100 on orders ₹500+ or SAVE15 on orders ₹999+',
    },
    offerPromoCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: 'FLAT100',
    },
    offerEndsAt: {
      type: Date,
      default: null,
    },
    offerCtaText: {
      type: String,
      trim: true,
      default: 'GET THE DEAL',
    },
    offerImageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    offerImagePublicId: {
      type: String,
      default: '',
    },
    giftWrapPrice: {
      type: Number,
      default: 50,
      min: 0,
      max: 50000,
    },
  },
  { timestamps: true }
);

export const Settings = mongoose.model('Settings', settingsSchema);
