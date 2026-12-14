import 'dotenv/config';
import { connectDB } from '../config/config.db.js';
import { Banner } from '../models/model.banner.js';
import { Category } from '../models/model.category.js';
import { Inquiry } from '../models/model.inquiry.js';
import { InstaPost } from '../models/model.insta.js';
import { Product } from '../models/model.product.js';
import { PromoCode } from '../models/model.promo.js';
import { Review } from '../models/model.review.js';
import { Settings } from '../models/model.settings.js';
import mongoose from 'mongoose';

const IMG = {
  mug1: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80',
  mug2: 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=800&q=80',
  mug3: 'https://images.unsplash.com/photo-1572119865084-43c285814d63?auto=format&fit=crop&w=800&q=80',
  mug4: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=800&q=80',

  candle1: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=800&q=80',
  candle2: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80',
  candle3: 'https://images.unsplash.com/photo-1572726729207-a78d6feb18d7?auto=format&fit=crop&w=800&q=80',
  candle4: 'https://images.unsplash.com/photo-1596433809252-260c2745dfdd?auto=format&fit=crop&w=800&q=80',

  hamper1: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80',
  hamper2: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=800&q=80',
  hamper3: 'https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=800&q=80',
  hamper4: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=800&q=80',

  frame1: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
  frame2: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
  frame3: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
  frame4: 'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=800&q=80',

  decor1: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
  decor2: 'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=800&q=80',
  decor3: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
  decor4: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=800&q=80',

  wallet1: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80',
  wallet2: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
  wallet3: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
  wallet4: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80',

  flowers1: 'https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=800&q=80',
  flowers2: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=80',
  flowers3: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=800&q=80',
  flowers4: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?auto=format&fit=crop&w=800&q=80',

  lamp1: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
  lamp2: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80',
  lamp3: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=800&q=80',
  lamp4: 'https://images.unsplash.com/photo-1534105615256-13940a56ff44?auto=format&fit=crop&w=800&q=80',
};

async function runSeed() {
  await connectDB();

  // Clear existing dummy collections so re-seeding gives clean test state
  await Promise.all([
    Category.deleteMany({}),
    Product.deleteMany({}),
    Banner.deleteMany({}),
    InstaPost.deleteMany({}),
    Review.deleteMany({}),
    Inquiry.deleteMany({}),
    PromoCode.deleteMany({}),
    Settings.deleteMany({}),
  ]);

  await Settings.create({
    shopName: 'Tropixie Gifts',
    whatsappNumber: process.env.WHATSAPP_NUMBER || '918436601135',
    contactEmail: process.env.CONTACT_EMAIL || 'hello.tropixie@gmail.com',
    instagramUrl: 'https://instagram.com',
    announcementText:
      'Festive Gift Sale! Login with Email OTP for an extra 10% OFF on fixed-price gifts',
    isAnnouncementActive: true,
    shopAddress:
      'Swajan, Michael Madhusudan Nagar, Midnapur Town, Dist. Paschim Midnapore (West Bengal) Pin-721101',
    footerNote:
      'Handpicked gifts & personalized keepsakes. Add to cart & get an instant verified WhatsApp invoice.',
    memberDiscountPercent: 10,
    currencySymbol: '₹',
    isOfferPopupActive: true,
    offerBadge: 'Limited-Time Offer',
    offerTitle: 'Festive Gift Sale',
    offerHighlight: 'Get up to 25% Off + Extra 10% Member Discount',
    offerDescription: 'Apply promo code FLAT100 on orders ₹500+ or SAVE15 on orders ₹999+',
    offerPromoCode: 'FLAT100',
    offerEndsAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    offerCtaText: 'GET THE DEAL',
    offerImageUrl: IMG.hamper1,
  });

  const categories = await Category.insertMany([
    { name: 'Personalized Gifts', slug: 'personalized-gifts', imageUrl: IMG.frame1, order: 1 },
    { name: 'Gift Hampers', slug: 'gift-hampers', imageUrl: IMG.hamper1, order: 2 },
    { name: 'Home Decor', slug: 'home-decor', imageUrl: IMG.candle1, order: 3 },
    { name: 'Frames & Mugs', slug: 'frames-mugs', imageUrl: IMG.mug1, order: 4 },
    { name: 'Accessories & Combos', slug: 'accessories-combos', imageUrl: IMG.wallet1, order: 5 },
  ]);

  const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  const products = await Product.insertMany([
    {
      title: 'Ceramic Couple Coffee Mug Set',
      itemCode: 'TRP-101',
      description:
        'Matte pastel ceramic mugs (set of 2) with gold-rimmed handles and gift box packaging.',
      productType: 'non-customized',
      price: 600,
      discountedPrice: 499,
      sizes: ['300 ml', '450 ml'],
      size: '300 ml, 450 ml',
      category: catBySlug['frames-mugs'],
      imageUrl: IMG.mug1,
      sideImages: [{ url: IMG.mug2 }, { url: IMG.mug3 }, { url: IMG.mug4 }],
      isTrending: true,
      isOnSale: true,
      saleLabel: '17% OFF',
    },
    {
      title: 'Custom Engraved LED Photo Frame',
      itemCode: 'TRP-102',
      description:
        'Warm-white LED acrylic & wooden frame custom engraved with your photo, names, and special date.',
      productType: 'customized',
      price: null,
      discountedPrice: null,
      sizes: ['5 inches', '6 inches', '8 inches', '10 inches'],
      size: '5 inches, 6 inches, 8 inches, 10 inches',
      category: catBySlug['personalized-gifts'],
      imageUrl: IMG.frame1,
      sideImages: [{ url: IMG.frame2 }, { url: IMG.frame3 }, { url: IMG.frame4 }],
      isTrending: true,
      isOnSale: false,
    },
    {
      title: 'Aromatic Soy Candle Gift Box',
      itemCode: 'TRP-103',
      description:
        'Hand-poured vanilla & lavender soy wax candles in amber glass jars. Burn time ~35 hours.',
      productType: 'non-customized',
      price: 799,
      discountedPrice: 599,
      sizes: ['5 inches', '6 inches'],
      size: '5 inches, 6 inches',
      category: catBySlug['home-decor'],
      imageUrl: IMG.candle1,
      sideImages: [{ url: IMG.candle2 }, { url: IMG.candle3 }, { url: IMG.candle4 }],
      isTrending: true,
      isOnSale: true,
      saleLabel: '25% OFF',
    },
    {
      title: 'Luxury Ribbon Gift Hamper Box',
      itemCode: 'TRP-104',
      description:
        'Curated celebration box featuring gourmet treats, scented mini candle, and satin ribbon finish.',
      productType: 'non-customized',
      price: 1299,
      discountedPrice: 999,
      sizes: [],
      size: '',
      category: catBySlug['gift-hampers'],
      imageUrl: IMG.hamper1,
      sideImages: [{ url: IMG.hamper2 }, { url: IMG.hamper3 }, { url: IMG.hamper4 }],
      isTrending: true,
      isOnSale: true,
      saleLabel: 'BESTSELLER',
    },
    {
      title: 'Personalized Name Desk Lamp',
      itemCode: 'TRP-105',
      description:
        'Modern warm-glow table lamp customized with your message or initials on the shade.',
      productType: 'customized',
      price: null,
      discountedPrice: null,
      sizes: ['8 inches', '12 inches'],
      size: '8 inches, 12 inches',
      category: catBySlug['personalized-gifts'],
      imageUrl: IMG.lamp1,
      sideImages: [{ url: IMG.lamp2 }, { url: IMG.lamp3 }, { url: IMG.lamp4 }],
      isTrending: false,
      isOnSale: true,
      saleLabel: 'CUSTOM DEAL',
    },
    {
      title: 'Classic Tan Leather Wallet & Combo',
      itemCode: 'TRP-106',
      description:
        'Soft genuine-feel vegan leather wallet with matching keychain in a sleek black gift box.',
      productType: 'non-customized',
      price: 850,
      discountedPrice: 699,
      sizes: ['Standard'],
      size: 'Standard',
      category: catBySlug['accessories-combos'],
      imageUrl: IMG.wallet1,
      sideImages: [{ url: IMG.wallet2 }, { url: IMG.wallet3 }, { url: IMG.wallet4 }],
      isTrending: false,
      isOnSale: true,
      saleLabel: 'SAVE ₹151',
    },
    {
      title: 'Nordic Velvet Accent Cushion Set',
      itemCode: 'TRP-107',
      description:
        'Set of 2 plush living room cushions in warm blush & cream tones for cozy home gifting.',
      productType: 'non-customized',
      price: 950,
      discountedPrice: null,
      sizes: ['12 inches', '16 inches'],
      size: '12 inches, 16 inches',
      category: catBySlug['home-decor'],
      imageUrl: IMG.decor1,
      sideImages: [{ url: IMG.decor2 }, { url: IMG.decor3 }, { url: IMG.decor4 }],
      isTrending: false,
      isOnSale: false,
    },
    {
      title: 'Pastel Forever Bouquet Box',
      itemCode: 'TRP-108',
      description:
        'Long-lasting preserved floral arrangement wrapped in Korean kraft paper with greeting card.',
      productType: 'non-customized',
      price: 550,
      discountedPrice: 449,
      sizes: ['5 inches', '8 inches'],
      size: '5 inches, 8 inches',
      category: catBySlug['gift-hampers'],
      imageUrl: IMG.flowers1,
      sideImages: [{ url: IMG.flowers2 }, { url: IMG.flowers3 }, { url: IMG.flowers4 }],
      isTrending: true,
      isOnSale: true,
      saleLabel: 'FLASH DEAL',
    },
    {
      title: 'Custom Birthday Polaroid Memory Box',
      itemCode: 'TRP-109',
      description:
        'Handmade exploding memory box holding 12 custom Polaroid prints and handwritten note cards.',
      productType: 'customized',
      price: null,
      discountedPrice: null,
      sizes: ['6 inches', '8 inches'],
      size: '6 inches, 8 inches',
      category: catBySlug['frames-mugs'],
      imageUrl: IMG.hamper3,
      sideImages: [{ url: IMG.frame2 }, { url: IMG.hamper2 }, { url: IMG.mug2 }],
      isTrending: false,
      isOnSale: false,
    },
    {
      title: 'Minimalist Brass Candle Centerpiece',
      itemCode: 'TRP-110',
      description:
        'Handcrafted brushed brass holder ideal for housewarming gifts and festive table styling.',
      productType: 'non-customized',
      price: 499,
      discountedPrice: null,
      sizes: ['4 inches', '6 inches'],
      size: '4 inches, 6 inches',
      category: catBySlug['home-decor'],
      imageUrl: IMG.candle3,
      sideImages: [{ url: IMG.candle4 }, { url: IMG.decor2 }, { url: IMG.candle1 }],
      isTrending: false,
      isOnSale: false,
    },
  ]);

  await Banner.insertMany([
    {
      title: 'Festive Gift Hampers & Combos',
      subtitle: 'Flat discounts on ready-to-ship hampers + extra 10% off when you log in!',
      promoBadge: 'UP TO 25% OFF',
      placement: 'hero',
      imageUrl: IMG.hamper1,
      order: 1,
      isActive: true,
    },
    {
      title: 'Custom Engraved Frames & LED Lamps',
      subtitle: 'Made to order with your favorite memories. Get an instant WhatsApp quote.',
      promoBadge: 'CUSTOMIZED GIFTS',
      placement: 'hero',
      imageUrl: IMG.frame2,
      order: 2,
      isActive: true,
    },
    {
      title: 'Cozy Home Decor & Soy Candles',
      subtitle: 'Starting at ₹449 — perfect for birthdays, anniversaries & housewarmings.',
      promoBadge: 'NEW ARRIVALS',
      placement: 'hero',
      imageUrl: IMG.candle2,
      order: 3,
      isActive: true,
    },
    // 4-Poster Strip Grid
    {
      title: 'Couple Coffee Mugs',
      subtitle: 'Starting at ₹499',
      promoBadge: '17% OFF',
      placement: 'poster_strip',
      imageUrl: IMG.mug1,
      order: 1,
      isActive: true,
    },
    {
      title: 'Luxury Hampers',
      subtitle: 'Ready to gift boxes',
      promoBadge: 'BESTSELLER',
      placement: 'poster_strip',
      imageUrl: IMG.hamper2,
      order: 2,
      isActive: true,
    },
    {
      title: 'Scented Soy Candles',
      subtitle: 'Hand-poured aroma',
      promoBadge: '25% OFF',
      placement: 'poster_strip',
      imageUrl: IMG.candle1,
      order: 3,
      isActive: true,
    },
    {
      title: 'Leather Wallet Combos',
      subtitle: 'Sleek gift packaging',
      promoBadge: 'TOP RATED',
      placement: 'poster_strip',
      imageUrl: IMG.wallet1,
      order: 4,
      isActive: true,
    },
    // Bento Collage Posters (1 big + 2 side)
    {
      title: 'Custom Engraved LED Photo Frames',
      subtitle: 'Upload your photo & names — crafted to order with warm LED glow',
      promoBadge: 'MOST LOVED CUSTOM GIFT',
      placement: 'poster_bento',
      imageUrl: IMG.frame1,
      order: 1,
      isActive: true,
    },
    {
      title: 'Personalized Name Lamps',
      subtitle: 'Unique bedroom & desk gift',
      promoBadge: 'CUSTOM QUOTE',
      placement: 'poster_bento',
      imageUrl: IMG.lamp1,
      order: 2,
      isActive: true,
    },
    {
      title: 'Forever Floral Gift Boxes',
      subtitle: 'Wrapped with ribbon & note card',
      promoBadge: 'FLASH DEAL',
      placement: 'poster_bento',
      imageUrl: IMG.flowers1,
      order: 3,
      isActive: true,
    },
  ]);

  await InstaPost.insertMany([
    {
      postUrl: 'https://www.instagram.com/',
      caption: 'Unboxing our luxury chocolate & rose hamper!',
      thumbnailUrl: IMG.hamper2,
    },
    {
      postUrl: 'https://www.instagram.com/',
      caption: 'Behind the scenes: engraving custom LED frames',
      thumbnailUrl: IMG.frame1,
    },
    {
      postUrl: 'https://www.instagram.com/',
      caption: 'Pastel ceramic mugs restocked in 2 sizes',
      thumbnailUrl: IMG.mug1,
    },
    {
      postUrl: 'https://www.instagram.com/',
      caption: 'Fresh soy candle batch pouring today!',
      thumbnailUrl: IMG.candle1,
    },
  ]);

  await Review.insertMany([
    {
      imageUrl: IMG.hamper4,
      customerName: 'Ananya R.',
      note: 'Thank you so much! The hamper arrived right on time for my sister’s birthday.',
    },
    {
      imageUrl: IMG.frame3,
      customerName: 'Rohan M.',
      note: 'LED frame glow looks super clean! Worth every rupee.',
    },
    {
      imageUrl: IMG.mug3,
      customerName: 'Sneha K.',
      note: 'Ordered the couple mug set via WhatsApp — super smooth experience!',
    },
    {
      imageUrl: IMG.flowers2,
      customerName: 'Vikram P.',
      note: 'Packaging was so neat and aesthetic. Will order again!',
    },
  ]);

  // Seed 2 sample inquiries (1 due reminder for testing Alert Box, 1 confirmed)
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  await Inquiry.insertMany([
    {
      invoiceNumber: 'INV-261211-1001',
      verificationCode: 'DEMO1001',
      customerName: 'Priya Sharma',
      customerEmail: 'priya@example.com',
      isLoggedInMember: true,
      phone: '9876543210',
      address: 'Midnapur Town, Dist. Paschim Midnapore 721101',
      items: [
        {
          productId: products[0]._id,
          itemCode: products[0].itemCode,
          title: products[0].title,
          productType: 'non-customized',
          size: '300 ml',
          imageUrl: products[0].imageUrl,
          originalPrice: 600,
          unitPrice: 499,
          lineTotal: 998,
          quantity: 2,
        },
      ],
      subtotal: 998,
      memberDiscountPercent: 10,
      memberDiscountAmount: 100,
      finalTotal: 898,
      hasCustomItems: false,
      status: 'Pending',
      reminderAt: oneHourAgo,
      reminderNote: 'Asked to call back after 1 week to confirm gift wrap color',
      reminderDismissed: false,
    },
    {
      invoiceNumber: 'INV-261211-1002',
      verificationCode: 'DEMO1002',
      customerName: 'Arjun Verma',
      customerEmail: '',
      isLoggedInMember: false,
      phone: '9811122233',
      address: 'Station Road, Midnapur Town 721101',
      items: [
        {
          productId: products[3]._id,
          itemCode: products[3].itemCode,
          title: products[3].title,
          productType: 'non-customized',
          size: '',
          imageUrl: products[3].imageUrl,
          originalPrice: 1299,
          unitPrice: 999,
          lineTotal: 999,
          quantity: 1,
        },
      ],
      subtotal: 999,
      memberDiscountPercent: 0,
      memberDiscountAmount: 0,
      finalTotal: 999,
      hasCustomItems: false,
      status: 'Confirmed',
    },
  ]);

  await PromoCode.insertMany([
    {
      code: 'GIFT50',
      discountType: 'flat',
      discountValue: 50,
      minOrderAmount: 0,
      description: 'Flat ₹50 off on any gift order',
      isActive: true,
    },
    {
      code: 'FLAT100',
      discountType: 'flat',
      discountValue: 100,
      minOrderAmount: 500,
      description: 'Flat ₹100 off on orders above ₹500',
      isActive: true,
    },
    {
      code: 'SAVE15',
      discountType: 'percentage',
      discountValue: 15,
      minOrderAmount: 999,
      maxDiscountAmount: 300,
      description: '15% off (up to ₹300) on orders ₹999+',
      isActive: true,
    },
  ]);

  console.log(
    `Dummy data seeded: ${categories.length} categories, ${products.length} products, 3 banners, 4 insta posts, 4 reviews, 3 promo codes, 2 sample inquiries.`
  );
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
