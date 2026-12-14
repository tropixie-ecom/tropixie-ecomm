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
      default: false,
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
  },
  { timestamps: true }
);

export const Settings = mongoose.model('Settings', settingsSchema);
