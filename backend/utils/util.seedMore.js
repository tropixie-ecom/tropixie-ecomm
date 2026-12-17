import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/config.db.js';
import { Category } from '../models/model.category.js';
import { Customer } from '../models/model.customer.js';
import { Inquiry } from '../models/model.inquiry.js';
import { Product } from '../models/model.product.js';
import { ProductReview } from '../models/model.productReview.js';
import { PromoCode } from '../models/model.promo.js';
import { Review } from '../models/model.review.js';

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
  frame3: 'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=800&q=80',
  frame4: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=800&q=80',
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
  corp1: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
  corp2: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=800&q=80',
  bottle1: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80',
  bottle2: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=800&q=80',
  watch1: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80',
  perfume1: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80',
  choco1: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=800&q=80',
  award1: 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=800&q=80',
};

const CATEGORY_CATALOG = {
  'personalized-gifts': [
    { title: 'Engraved Wooden Name Desk Stand', type: 'customized', sizes: ['6 inches', '8 inches', '10 inches'], imgs: [IMG.frame1, IMG.frame2, IMG.frame4, IMG.decor1], desc: 'Custom laser-engraved solid teak desk plaque with name, quote, or milestone date.' },
    { title: 'Custom Song Plaque with Wooden Base', type: 'customized', sizes: ['5x7 inches', '6x8 inches', '8x10 inches'], imgs: [IMG.frame2, IMG.lamp2, IMG.frame3, IMG.frame1], desc: 'Crystal-clear acrylic plaque featuring your favorite song photo and warm wood stand.' },
    { title: 'Personalized Star Map Night Frame', type: 'customized', sizes: ['A4', 'A3'], imgs: [IMG.frame3, IMG.frame4, IMG.lamp1, IMG.frame2], desc: 'Exact night sky map from your special date and city printed on museum-grade matte paper.' },
    { title: 'Monogram Pastel Leather Keychain', type: 'non-customized', price: 299, disc: 199, sizes: ['Standard'], imgs: [IMG.wallet1, IMG.wallet3, IMG.wallet4, IMG.wallet2], desc: 'Soft stitched vegan leather keychain neatly packed in a cute kraft gift pouch.' },
    { title: 'Photo Polaroid Fairy Light Kit', type: 'customized', sizes: ['12 Photos', '24 Photos', '36 Photos'], imgs: [IMG.frame4, IMG.lamp3, IMG.frame1, IMG.candle3], desc: 'Warm fairy string lights with mini wooden clips and printed polaroid memories.' },
    { title: 'Custom Initial Wax Seal Diary', type: 'non-customized', price: 599, disc: 449, sizes: ['A5'], imgs: [IMG.corp1, IMG.corp2, IMG.frame2, IMG.hamper2], desc: 'Hardcover linen-bound keepsake journal paired with brass initial emblem.' },
    { title: 'Custom Couple Illustration Frame', type: 'customized', sizes: ['6x8 inches', '8x12 inches', '12x16 inches'], imgs: [IMG.frame1, IMG.frame3, IMG.flowers1, IMG.frame4], desc: 'Hand-drawn minimalist digital portrait framed in warm natural oak wood.' },
    { title: 'Personalized Zodiac Soy Candle', type: 'non-customized', price: 699, disc: 499, sizes: ['200 g', '350 g'], imgs: [IMG.candle1, IMG.candle2, IMG.candle4, IMG.candle3], desc: 'Soothing bergamot & vanilla soy wax candle with star-sign label and ribbon box.' },
  ],
  'corporate-gifts': [
    { title: 'Executive Matte Diary & Pen Set', type: 'non-customized', price: 899, disc: 649, sizes: ['Standard Box'], imgs: [IMG.corp1, IMG.corp2, IMG.wallet1, IMG.hamper2], desc: 'Soft-touch hardbound notebook paired with a weighted matte metal ballpoint pen.' },
    { title: 'Desk Plant & Ceramic Cup Combo', type: 'non-customized', price: 1199, disc: 899, sizes: ['Set of 2'], imgs: [IMG.decor1, IMG.mug1, IMG.corp1, IMG.hamper3], desc: 'Clean office welcome kit with matte ceramic mug and minimal desk planter.' },
    { title: 'Logo Engraved Steel Tumbler', type: 'customized', sizes: ['350 ml', '500 ml'], imgs: [IMG.bottle1, IMG.bottle2, IMG.corp2, IMG.corp1], desc: 'Double-wall insulated coffee tumbler custom engraved with company logo or names.' },
    { title: 'Minimal Leather Card Holder', type: 'non-customized', price: 549, disc: 399, sizes: ['Slim'], imgs: [IMG.wallet1, IMG.wallet2, IMG.wallet4, IMG.corp1], desc: 'Compact 6-slot card organizer with RFID lining tucked into a neat gift sleeve.' },
    { title: 'Onboarding Welcome Box (5-in-1)', type: 'customized', sizes: ['Standard', 'Premium'], imgs: [IMG.hamper2, IMG.corp1, IMG.bottle1, IMG.corp2], desc: 'Curated employee joining kit featuring bottle, diary, metal pen, mug, and card.' },
    { title: 'Brass Fountain Pen Gift Case', type: 'non-customized', price: 1299, disc: 949, sizes: ['Single Pen'], imgs: [IMG.corp2, IMG.corp1, IMG.award1, IMG.wallet3], desc: 'Weighted brass-accent pen resting inside a soft velvet presentation box.' },
    { title: 'Conference Tote & Notepad Kit', type: 'non-customized', price: 699, disc: 499, sizes: ['Standard'], imgs: [IMG.corp1, IMG.hamper3, IMG.wallet3, IMG.corp2], desc: 'Sturdy canvas utility tote bundled with stitched pocket notes and pen.' },
    { title: 'Thank-You Gourmet Cookie Tin', type: 'non-customized', price: 799, disc: 599, sizes: ['250 g', '500 g'], imgs: [IMG.choco1, IMG.hamper1, IMG.hamper4, IMG.corp1], desc: 'Client appreciation box filled with butter cookies, truffles, and custom card.' },
  ],
  'gift-hampers': [
    { title: 'Cozy Sunday Self-Care Hamper', type: 'non-customized', price: 1499, disc: 1099, sizes: ['Standard', 'Deluxe'], imgs: [IMG.hamper1, IMG.candle1, IMG.mug3, IMG.flowers1], desc: 'Soy candle, matte ceramic mug, herbal tea sachets, and pastel satin ribbon box.' },
    { title: 'Midnight Chocolate Celebration Box', type: 'non-customized', price: 999, disc: 749, sizes: ['Regular', 'Grand'], imgs: [IMG.hamper2, IMG.choco1, IMG.hamper4, IMG.hamper3], desc: 'Assorted artisanal dark & milk chocolates arranged with dried blooms and note card.' },
    { title: 'Sunny Birthday Surprise Crate', type: 'non-customized', price: 1299, disc: 949, sizes: ['Medium', 'Large'], imgs: [IMG.hamper3, IMG.flowers2, IMG.candle2, IMG.hamper1], desc: 'Cheerful yellow-themed birthday box loaded with treats, mini bouquet, and candle.' },
    { title: 'Custom Curated Memory Hamper', type: 'customized', sizes: ['Mini (3 items)', 'Classic (5 items)', 'Grand (7 items)'], imgs: [IMG.hamper4, IMG.frame1, IMG.choco1, IMG.flowers3], desc: 'Handpick your favorite mugs, frames, chocolates, and notes for a one-of-a-kind box.' },
    { title: 'Rose & Vanilla Spa Gift Box', type: 'non-customized', price: 1699, disc: 1299, sizes: ['Standard'], imgs: [IMG.hamper1, IMG.perfume1, IMG.candle4, IMG.flowers1], desc: 'Relaxing aromatherapy hamper with scented candle, floral mist, and plush towel.' },
    { title: 'Coffee Lover Morning Basket', type: 'non-customized', price: 1199, disc: 899, sizes: ['Regular'], imgs: [IMG.hamper3, IMG.mug2, IMG.mug4, IMG.choco1], desc: 'Ceramic brew mug, artisan roast sachets, wooden stirrer, and dark choco barks.' },
    { title: 'Baby Shower Pastel Keepsake Box', type: 'customized', sizes: ['Boy Theme', 'Girl Theme', 'Neutral'], imgs: [IMG.hamper2, IMG.decor2, IMG.flowers3, IMG.hamper4], desc: 'Gentle pastel gift hamper tailored with soft keepsakes and handwritten blessing card.' },
    { title: 'Housewarming Glow Gift Crate', type: 'non-customized', price: 1899, disc: 1499, sizes: ['Standard'], imgs: [IMG.hamper4, IMG.lamp1, IMG.candle3, IMG.decor1], desc: 'Warm table accent, scented soy jar, coasters, and greeting card packed securely.' },
  ],
  'drinkware-bottles': [
    { title: 'Pastel Insulated Flask Bottle', type: 'non-customized', price: 699, disc: 499, sizes: ['500 ml', '750 ml'], imgs: [IMG.bottle1, IMG.bottle2, IMG.mug1, IMG.mug2], desc: 'BPA-free stainless steel flask that keeps drinks icy cold for 18 hrs or hot for 12 hrs.' },
    { title: 'Custom Name Vacuum Water Bottle', type: 'customized', sizes: ['500 ml', '750 ml', '1 L'], imgs: [IMG.bottle2, IMG.bottle1, IMG.corp1, IMG.hamper3], desc: 'Laser-engraved matte flask personalized with any name or short message.' },
    { title: 'Bamboo Lid Glass Cold Brew Jar', type: 'non-customized', price: 449, disc: 299, sizes: ['450 ml'], imgs: [IMG.mug4, IMG.bottle2, IMG.mug2, IMG.mug3], desc: 'Clear borosilicate iced-coffee tumbler with natural bamboo lid and glass straw.' },
    { title: 'Speckled Ceramic Tea Tumbler', type: 'non-customized', price: 549, disc: 399, sizes: ['320 ml'], imgs: [IMG.mug2, IMG.mug1, IMG.bottle1, IMG.mug4], desc: 'Travel-ready ceramic sipping cup with soft silicone grip band.' },
    { title: 'LED Temp Display Smart Flask', type: 'non-customized', price: 899, disc: 599, sizes: ['500 ml'], imgs: [IMG.bottle1, IMG.corp2, IMG.bottle2, IMG.watch1], desc: 'Sleek touch-cap flask that displays live drink temperature in bright LED digits.' },
    { title: 'Minimal Double-Wall Latte Glass', type: 'non-customized', price: 399, disc: 279, sizes: ['250 ml', '350 ml'], imgs: [IMG.mug3, IMG.mug4, IMG.mug1, IMG.bottle2], desc: 'Floating-effect insulated glass cup that stays cool to hold.' },
    { title: 'His & Hers Matching Flask Duo', type: 'non-customized', price: 1299, disc: 999, sizes: ['2 x 500 ml'], imgs: [IMG.bottle2, IMG.bottle1, IMG.hamper1, IMG.mug2], desc: 'Coordinated matte flask gift set boxed with a ribbon sleeve.' },
    { title: 'Desk Hydration Gift Set', type: 'non-customized', price: 1099, disc: 799, sizes: ['Bottle + Coaster'], imgs: [IMG.bottle1, IMG.decor1, IMG.mug1, IMG.corp1], desc: 'Stainless tumbler matched with cork desk coaster inside a rigid box.' },
  ],
  'home-decor': [
    { title: 'Warm Glow Bedside Table Lamp', type: 'non-customized', price: 1599, disc: 1199, sizes: ['Small', 'Medium'], imgs: [IMG.lamp1, IMG.lamp2, IMG.lamp3, IMG.decor1], desc: 'Soft minimalist accent lamp casting cozy amber light across nightstands and shelves.' },
    { title: 'Amber Glass Cedarwood Candle', type: 'non-customized', price: 499, disc: 349, sizes: ['180 g', '300 g'], imgs: [IMG.candle2, IMG.candle1, IMG.candle3, IMG.candle4], desc: 'Long-burning wooden wick soy candle with comforting cedar and sweet vanilla notes.' },
    { title: 'Boho Ceramic Shelf Accent Set', type: 'non-customized', price: 999, disc: 749, sizes: ['Set of 2'], imgs: [IMG.decor1, IMG.decor2, IMG.decor3, IMG.frame1], desc: 'Neutral matte ceramic decor pieces perfect for cozy corners and coffee tables.' },
    { title: 'Hanging Warm Pendant Mini Lamp', type: 'non-customized', price: 1399, disc: 999, sizes: ['Standard'], imgs: [IMG.lamp2, IMG.lamp1, IMG.lamp4, IMG.decor4], desc: 'Sculptural warm ambient lamp designed for calm reading nooks.' },
    { title: 'Lavender Cloud Candle Trio', type: 'non-customized', price: 899, disc: 649, sizes: ['3 x 100 g'], imgs: [IMG.candle3, IMG.candle4, IMG.candle1, IMG.hamper1], desc: 'Set of three floral pastel scented jars neatly ribboned in a gift box.' },
    { title: 'Plush Velvet Throw Cushion', type: 'non-customized', price: 699, disc: 499, sizes: ['16x16 inches', '18x18 inches'], imgs: [IMG.decor3, IMG.decor2, IMG.decor4, IMG.decor1], desc: 'Ultra-soft sofa cushion with invisible zipper and bouncy micro-fiber filling.' },
    { title: 'Minimal Gallery Wall Print Trio', type: 'non-customized', price: 1299, disc: 949, sizes: ['A4 Set', 'A3 Set'], imgs: [IMG.frame1, IMG.frame2, IMG.frame3, IMG.decor4], desc: 'Coordinated botanical art prints ready to hang in slim matte frames.' },
    { title: 'Custom Neon Name Wall Glow', type: 'customized', sizes: ['12 inches', '18 inches', '24 inches'], imgs: [IMG.lamp4, IMG.lamp3, IMG.lamp1, IMG.frame4], desc: 'Lightweight LED neon sign crafted with your chosen word, name, or cute icon.' },
  ],
  'frames-mugs': [
    { title: 'Cloud Handle Pastel Mug', type: 'non-customized', price: 399, disc: 269, sizes: ['320 ml'], imgs: [IMG.mug1, IMG.mug3, IMG.mug2, IMG.mug4], desc: 'Chunky adorable handle ceramic mug perfect for cozy cocoa and morning chai.' },
    { title: 'Custom Photo Magic Color Mug', type: 'customized', sizes: ['330 ml'], imgs: [IMG.mug2, IMG.mug1, IMG.mug4, IMG.frame1], desc: 'Matte black ceramic mug that reveals your favorite photo when hot liquid is poured.' },
    { title: 'Solid Oak Table Photo Frame', type: 'non-customized', price: 499, disc: 349, sizes: ['4x6 inches', '5x7 inches', '6x8 inches'], imgs: [IMG.frame1, IMG.frame4, IMG.frame2, IMG.frame3], desc: 'Timeless beveled oak wood frame with shatter-safe acrylic front and easel stand.' },
    { title: 'Golden Rim Espresso Cup Duo', type: 'non-customized', price: 649, disc: 479, sizes: ['Set of 2'], imgs: [IMG.mug4, IMG.mug1, IMG.mug2, IMG.mug3], desc: 'Petite glazed ceramic espresso cups edged in delicate warm gold trim.' },
    { title: 'Multi-Photo Collage Grid Frame', type: 'non-customized', price: 1199, disc: 849, sizes: ['4 Photos', '6 Photos'], imgs: [IMG.frame2, IMG.frame1, IMG.frame3, IMG.decor1], desc: 'Clean gallery-style frame built to showcase your favorite trip or birthday moments.' },
    { title: 'Handcrafted Speckled Chai Cup', type: 'non-customized', price: 299, disc: 199, sizes: ['200 ml'], imgs: [IMG.mug3, IMG.mug4, IMG.mug2, IMG.mug1], desc: 'Artisanal stoneware cup with warm earthy speckles and comfy grip.' },
    { title: 'Custom Birthday Quote Frame', type: 'customized', sizes: ['6x8 inches', '8x10 inches'], imgs: [IMG.frame3, IMG.frame1, IMG.frame4, IMG.hamper2], desc: 'Framed typography poster featuring a special message and date of your choice.' },
    { title: 'Mug & Coaster Gift Box Set', type: 'non-customized', price: 599, disc: 429, sizes: ['Standard'], imgs: [IMG.mug2, IMG.mug3, IMG.hamper1, IMG.decor2], desc: 'Matching matte mug paired with textured coaster inside a ribbon-tied box.' },
  ],
  'accessories-combos': [
    { title: 'Classic Tan Bi-Fold Wallet', type: 'non-customized', price: 699, disc: 499, sizes: ['Standard'], imgs: [IMG.wallet1, IMG.wallet4, IMG.wallet3, IMG.wallet2], desc: 'Smooth stitched tan wallet with roomy cash compartment and gift box.' },
    { title: 'Everyday Pastel Crossbody Bag', type: 'non-customized', price: 1499, disc: 1099, sizes: ['Medium'], imgs: [IMG.wallet2, IMG.wallet3, IMG.flowers1, IMG.perfume1], desc: 'Lightweight structured sling bag with adjustable strap and gold clasp.' },
    { title: 'Wallet & Pen Combo Box', type: 'non-customized', price: 999, disc: 699, sizes: ['2-in-1 Box'], imgs: [IMG.wallet4, IMG.corp2, IMG.wallet1, IMG.hamper2], desc: 'Matching minimalist wallet and sleek roller pen packed neatly for gifting.' },
    { title: 'Mini Leather Travel Pouch', type: 'non-customized', price: 599, disc: 419, sizes: ['Small', 'Large'], imgs: [IMG.wallet3, IMG.wallet2, IMG.wallet1, IMG.corp1], desc: 'Handy zippered organizer pouch for earphones, lip balm, chargers, and rings.' },
    { title: 'Custom Name Passport Cover', type: 'customized', sizes: ['Standard'], imgs: [IMG.wallet1, IMG.corp1, IMG.wallet4, IMG.hamper3], desc: 'Soft faux-leather passport jacket stamped with custom name and tiny charm.' },
    { title: 'Weekend Duffel & Tag Combo', type: 'non-customized', price: 2499, disc: 1899, sizes: ['Standard'], imgs: [IMG.wallet4, IMG.wallet3, IMG.watch1, IMG.corp2], desc: 'Roomy carry-on bag paired with a matching luggage tag.' },
    { title: 'Chic Watch & Bracelet Duo', type: 'non-customized', price: 1799, disc: 1299, sizes: ['Standard'], imgs: [IMG.watch1, IMG.perfume1, IMG.wallet2, IMG.hamper1], desc: 'Minimal dial wristwatch paired with a delicate cuff inside a velvet box.' },
    { title: 'Aesthetic Study Desk Combo', type: 'non-customized', price: 899, disc: 649, sizes: ['4-Piece Set'], imgs: [IMG.corp1, IMG.mug1, IMG.wallet3, IMG.corp2], desc: 'Pastel pouch, lined notebook, gel pen, and cute mug curated for daily joy.' },
  ],
  'awards-trophies': [
    { title: 'Crystal Star Appreciation Award', type: 'customized', sizes: ['6 inches', '8 inches', '10 inches'], imgs: [IMG.award1, IMG.corp2, IMG.frame1, IMG.lamp1], desc: 'Optical crystal star trophy precision-engraved with winner name and event title.' },
    { title: 'Golden Cup Victory Trophy', type: 'non-customized', price: 799, disc: 599, sizes: ['8 inches', '12 inches'], imgs: [IMG.award1, IMG.hamper2, IMG.corp1, IMG.frame2], desc: 'Classic glossy gold cup mounted on a weighted dark wooden base.' },
    { title: 'Custom Wooden Plaque Citation', type: 'customized', sizes: ['7x9 inches', '8x10 inches'], imgs: [IMG.frame1, IMG.award1, IMG.corp1, IMG.frame3], desc: 'Walnut-finish appreciation plaque fitted with brushed gold engraved plate.' },
    { title: 'Best Teacher Mini Desk Shield', type: 'customized', sizes: ['5 inches', '7 inches'], imgs: [IMG.award1, IMG.flowers2, IMG.frame4, IMG.corp2], desc: 'Heartfelt thank-you acrylic shield crafted for teachers, mentors, and coaches.' },
    { title: 'Best Employee Milestone Memento', type: 'customized', sizes: ['6 inches', '8 inches'], imgs: [IMG.award1, IMG.corp1, IMG.bottle1, IMG.frame2], desc: 'Sleek modern glass memento celebrating work anniversaries and top performers.' },
    { title: 'Classic Medal Set (Pack of 3)', type: 'non-customized', price: 399, disc: 299, sizes: ['Gold / Silver / Bronze'], imgs: [IMG.award1, IMG.hamper3, IMG.corp2, IMG.wallet4], desc: 'Heavy metal finish medals complete with satin tricolor neck ribbons.' },
    { title: 'Round Acrylic Laurels Standee', type: 'customized', sizes: ['6 inches', '8 inches'], imgs: [IMG.award1, IMG.lamp2, IMG.frame1, IMG.decor1], desc: 'Minimal circular acrylic keepsake resting inside a smooth beechwood groove.' },
    { title: 'Premium Velvet Certificate Tube', type: 'non-customized', price: 499, disc: 349, sizes: ['A4 Standard'], imgs: [IMG.corp1, IMG.award1, IMG.corp2, IMG.hamper4], desc: 'Rich velvet-lined scroll holder with golden end caps for special awards.' },
  ],
  'gift-for-her': [
    { title: 'Blush Rose Fresh Bouquet Box', type: 'non-customized', price: 999, disc: 749, sizes: ['12 Stems', '24 Stems'], imgs: [IMG.flowers1, IMG.flowers3, IMG.flowers2, IMG.hamper1], desc: 'Hand-tied blush pink roses wrapped in silky Korean paper with satin bow.' },
    { title: 'Floral Signature Eau de Parfum', type: 'non-customized', price: 1299, disc: 949, sizes: ['50 ml', '100 ml'], imgs: [IMG.perfume1, IMG.flowers1, IMG.candle4, IMG.hamper1], desc: 'Long-lasting soft peony & vanilla fragrance presented in a sculpted glass bottle.' },
    { title: 'Sweetheart Pastel Flower Vase', type: 'non-customized', price: 899, disc: 649, sizes: ['Standard'], imgs: [IMG.flowers3, IMG.decor1, IMG.flowers2, IMG.candle1], desc: 'Airy dried & pastel floral arrangement paired with a ceramic tabletop vase.' },
    { title: 'Birthday Queen Pamper Hamper', type: 'non-customized', price: 1599, disc: 1199, sizes: ['Classic', 'Luxe'], imgs: [IMG.hamper1, IMG.perfume1, IMG.choco1, IMG.flowers1], desc: 'Curated pink ribbon box featuring perfume mist, soy candle, chocolates, and card.' },
    { title: 'Velvet Evening Mini Sling Bag', type: 'non-customized', price: 1699, disc: 1249, sizes: ['One Size'], imgs: [IMG.wallet2, IMG.perfume1, IMG.flowers3, IMG.wallet3], desc: 'Soft feminine shoulder bag ideal for brunches, dinners, and celebrations.' },
    { title: 'Custom Name Floral Mug & Spoon', type: 'customized', sizes: ['320 ml'], imgs: [IMG.mug1, IMG.flowers2, IMG.mug3, IMG.hamper3], desc: 'Pastel floral ceramic mug personalized with her name and matching gold spoon.' },
    { title: 'Spring Meadow Wildflower Bunch', type: 'non-customized', price: 799, disc: 549, sizes: ['Regular'], imgs: [IMG.flowers2, IMG.flowers4, IMG.flowers1, IMG.candle3], desc: 'Bright cheerful seasonal blooms hand-wrapped to bring instant smiles.' },
    { title: 'Rosewater Candle & Frame Duo', type: 'non-customized', price: 1099, disc: 799, sizes: ['Gift Set'], imgs: [IMG.candle4, IMG.frame1, IMG.flowers3, IMG.hamper4], desc: 'Scented rosewater wax jar paired with a pastel wood table photo frame.' },
  ],
  'gift-for-him': [
    { title: 'Midnight Chronograph Dial Watch', type: 'non-customized', price: 2299, disc: 1599, sizes: ['Standard'], imgs: [IMG.watch1, IMG.wallet1, IMG.corp2, IMG.hamper2], desc: 'Sleek leather-strap analog timepiece presented in a cushioned matte black box.' },
    { title: 'Gentleman Leather Wallet & Belt', type: 'non-customized', price: 1599, disc: 1149, sizes: ['M (32-34)', 'L (36-38)'], imgs: [IMG.wallet1, IMG.wallet4, IMG.watch1, IMG.corp1], desc: 'Matched dark tan leather bi-fold wallet and brushed-buckle belt combo.' },
    { title: 'Woody Amber Fragrance Bottle', type: 'non-customized', price: 1399, disc: 999, sizes: ['50 ml', '100 ml'], imgs: [IMG.perfume1, IMG.watch1, IMG.wallet1, IMG.hamper4], desc: 'Crisp sandalwood, bergamot, and amber scent built for everyday confidence.' },
    { title: 'Custom Engraved Name Pen & Box', type: 'customized', sizes: ['Single'], imgs: [IMG.corp2, IMG.corp1, IMG.wallet1, IMG.watch1], desc: 'Weighted matte gunmetal pen engraved with initials in a magnetic gift case.' },
    { title: 'Minimal Matte Coffee Flask', type: 'non-customized', price: 749, disc: 529, sizes: ['500 ml'], imgs: [IMG.bottle1, IMG.bottle2, IMG.corp2, IMG.mug2], desc: 'Spill-proof office & gym insulated bottle in muted charcoal tone.' },
    { title: 'Slate Desk Organizer & Lamp Kit', type: 'non-customized', price: 1899, disc: 1399, sizes: ['Standard'], imgs: [IMG.lamp1, IMG.corp1, IMG.decor1, IMG.lamp2], desc: 'Clean work-from-home upgrade featuring warm adjustable desk lamp.' },
    { title: 'Canvas Weekend Travel Backpack', type: 'non-customized', price: 1999, disc: 1499, sizes: ['Standard'], imgs: [IMG.wallet4, IMG.wallet3, IMG.bottle1, IMG.watch1], desc: 'Durable everyday pack with padded laptop sleeve and warm leather trims.' },
    { title: 'Dark Chocolate & Roast Hamper', type: 'non-customized', price: 1099, disc: 799, sizes: ['Regular'], imgs: [IMG.choco1, IMG.mug2, IMG.hamper2, IMG.corp1], desc: 'Rich 70% dark chocolate bars paired with roasted coffee and matte mug.' },
  ],
  'couple-gifts': [
    { title: 'Together Forever Couple Mug Pair', type: 'non-customized', price: 699, disc: 499, sizes: ['Set of 2'], imgs: [IMG.mug2, IMG.mug1, IMG.mug4, IMG.hamper1], desc: 'Matching warm-toned mugs created for slow Sunday morning coffees together.' },
    { title: 'Custom Anniversary Date Lamp', type: 'customized', sizes: ['6 inches', '8 inches'], imgs: [IMG.lamp2, IMG.lamp3, IMG.frame1, IMG.candle1], desc: 'Warm glowing acrylic night lamp etched with both names and your special date.' },
    { title: 'Two-Tone Floral Love Bouquet', type: 'non-customized', price: 1199, disc: 899, sizes: ['Standard'], imgs: [IMG.flowers3, IMG.flowers1, IMG.flowers4, IMG.hamper1], desc: 'Romantic pastel roses and soft greenery styled with a handwritten card.' },
    { title: 'Couple Memory Photo Scrapbook', type: 'customized', sizes: ['20 Pages', '40 Pages'], imgs: [IMG.frame3, IMG.frame4, IMG.corp1, IMG.hamper4], desc: 'Thick textured linen scrapbook ready for ticket stubs, polaroids, and love notes.' },
    { title: 'Cozy Candlelight Dinner Kit', type: 'non-customized', price: 999, disc: 699, sizes: ['Standard'], imgs: [IMG.candle1, IMG.candle2, IMG.candle3, IMG.flowers2], desc: 'Pair of scented soy jars with mini matchbox jar and dried rose petals.' },
    { title: 'His & Hers Signature Perfume Duo', type: 'non-customized', price: 2199, disc: 1699, sizes: ['2 x 50 ml'], imgs: [IMG.perfume1, IMG.hamper1, IMG.flowers1, IMG.watch1], desc: 'Complementary warm woody and soft floral fragrances boxed as a pair.' },
    { title: 'Custom Coordinates Keychain Pair', type: 'customized', sizes: ['Set of 2'], imgs: [IMG.wallet1, IMG.wallet3, IMG.frame2, IMG.hamper2], desc: 'Matching engraved keepsake keychains marking the exact place you met.' },
    { title: 'Polaroid String Heart Gift Box', type: 'non-customized', price: 849, disc: 599, sizes: ['Box Set'], imgs: [IMG.frame4, IMG.choco1, IMG.lamp3, IMG.hamper3], desc: 'Fairy lights, wooden clips, ribboned box, and sweet truffles for date night.' },
  ],
  'festive-combos': [
    { title: 'Golden Festive Truffle Hamper', type: 'non-customized', price: 1199, disc: 849, sizes: ['Regular', 'Grand'], imgs: [IMG.choco1, IMG.hamper4, IMG.hamper1, IMG.candle2], desc: 'Decadent handmade truffles paired with warm tea-light holders and festive card.' },
    { title: 'Diwali Warmth Candle & Sweet Box', type: 'non-customized', price: 1399, disc: 999, sizes: ['Standard'], imgs: [IMG.hamper4, IMG.candle1, IMG.candle3, IMG.choco1], desc: 'Festive ribbon box combining scented amber candles with assorted chocolates.' },
    { title: 'Sunshine Marigold Decor Bouquet', type: 'non-customized', price: 699, disc: 499, sizes: ['Standard'], imgs: [IMG.flowers4, IMG.flowers2, IMG.decor1, IMG.hamper3], desc: 'Cheerful golden & peach blooms crafted to brighten festive entryways.' },
    { title: 'Family Celebration Mega Basket', type: 'non-customized', price: 2499, disc: 1899, sizes: ['Family Pack'], imgs: [IMG.hamper1, IMG.hamper2, IMG.choco1, IMG.candle2], desc: 'Generous sharing crate packed with mugs, chocolates, candles, and warm wishes.' },
    { title: 'Custom Festive Name Gift Crate', type: 'customized', sizes: ['Standard', 'Deluxe'], imgs: [IMG.hamper2, IMG.frame1, IMG.choco1, IMG.candle4], desc: 'Tailored holiday box embossed with family name and custom greeting message.' },
    { title: 'Cozy Winter Cocoa & Blanket Box', type: 'non-customized', price: 1799, disc: 1349, sizes: ['Standard'], imgs: [IMG.mug3, IMG.decor3, IMG.choco1, IMG.hamper3], desc: 'Soft woven cushion cover, speckled cocoa mug, and dark chocolate bar.' },
    { title: 'Mini Thank-You Favor Box (Pack of 4)', type: 'non-customized', price: 899, disc: 649, sizes: ['Pack of 4'], imgs: [IMG.hamper3, IMG.hamper4, IMG.choco1, IMG.flowers3], desc: 'Four adorable ribboned mini boxes filled with sweet bites for party guests.' },
    { title: 'Glowing Lantern & Fragrance Combo', type: 'non-customized', price: 1499, disc: 1099, sizes: ['Gift Set'], imgs: [IMG.lamp3, IMG.candle2, IMG.perfume1, IMG.hamper1], desc: 'Warm ambient mini lamp styled beside a floral room spray in a satin box.' },
  ],
};

const EXTRA_REVIEWS = [
  { imageUrl: IMG.hamper1, customerName: 'Meera S.', note: 'My best friend literally cried happy tears opening this cute box!' },
  { imageUrl: IMG.candle2, customerName: 'Kabir D.', note: 'Vanilla candle smells heavenly and arrived wrapped in golden ribbon.' },
  { imageUrl: IMG.mug2, customerName: 'Ishita B.', note: 'Ordered 2 couple mugs on WhatsApp — reply was instant and delivery was super fast.' },
  { imageUrl: IMG.flowers1, customerName: 'Tanvi G.', note: 'Bouquet looked even prettier in real life than in the photos!' },
  { imageUrl: IMG.lamp1, customerName: 'Arpit N.', note: 'Such a cozy bedside lamp. Packaging had zero damage.' },
  { imageUrl: IMG.wallet1, customerName: 'Devika M.', note: 'Gifted the wallet combo to my dad and he loved the finish!' },
  { imageUrl: IMG.choco1, customerName: 'Riya P.', note: 'Chocolates were fresh and the handwritten card was such a sweet touch.' },
  { imageUrl: IMG.frame2, customerName: 'Siddharth K.', note: 'Got my anniversary date frame customized — exact lettering I asked for!' },
  { imageUrl: IMG.bottle1, customerName: 'Neha T.', note: 'Pastel bottle keeps my water cold all day at college. Obsessed!' },
  { imageUrl: IMG.perfume1, customerName: 'Sanya V.', note: 'Gentle floral scent lasts so long! Already ordered a second one for mom.' },
  { imageUrl: IMG.hamper3, customerName: 'Harsh J.', note: 'Saved me on a last-minute birthday gift. Verified invoice felt trustworthy.' },
  { imageUrl: IMG.decor1, customerName: 'Pooja L.', note: 'Cute little decor set transformed my study shelf right away.' },
  { imageUrl: IMG.award1, customerName: 'Karan S.', note: 'Ordered 5 trophies for our college fest — crisp engraving and shiny finish!' },
  { imageUrl: IMG.flowers3, customerName: 'Aditi C.', note: 'Super gentle wrapping and adorable color palette. 10/10 recommend!' },
  { imageUrl: IMG.corp1, customerName: 'Manav R.', note: 'Our office team loved the welcome diary boxes. Will definitely reorder.' },
  { imageUrl: IMG.candle4, customerName: 'Shreya D.', note: 'Simple website, easy WhatsApp checkout, and lovely quality gifts!' },
];

const EXTRA_PROMOS = [
  { code: 'CUTE50', discountType: 'flat', discountValue: 50, minOrderAmount: 299, description: '₹50 off cute gifts above ₹299', isActive: true },
  { code: 'WELCOME10', discountType: 'percentage', discountValue: 10, minOrderAmount: 0, maxDiscountAmount: 250, description: '10% off your first gift order', isActive: true },
  { code: 'BIRTHDAY150', discountType: 'flat', discountValue: 150, minOrderAmount: 1000, description: 'Flat ₹150 off birthday hampers above ₹1,000', isActive: true },
  { code: 'COUPLE12', discountType: 'percentage', discountValue: 12, minOrderAmount: 799, maxDiscountAmount: 300, description: '12% off couple & anniversary combos', isActive: true },
  { code: 'FESTIVE200', discountType: 'flat', discountValue: 200, minOrderAmount: 1499, description: 'Flat ₹200 off orders above ₹1,499', isActive: true },
  { code: 'CANDLE75', discountType: 'flat', discountValue: 75, minOrderAmount: 499, description: '₹75 off home decor & candle boxes', isActive: true },
  { code: 'BIGGIFT20', discountType: 'percentage', discountValue: 20, minOrderAmount: 2499, maxDiscountAmount: 600, description: '20% off (max ₹600) on orders ₹2,499+', isActive: true },
  { code: 'HAMPER125', discountType: 'flat', discountValue: 125, minOrderAmount: 899, description: '₹125 off curated gift hampers', isActive: true },
  { code: 'SURPRISE5', discountType: 'percentage', discountValue: 5, minOrderAmount: 0, maxDiscountAmount: 150, description: 'Extra 5% sweet surprise off', isActive: true },
  { code: 'OFFICE250', discountType: 'flat', discountValue: 250, minOrderAmount: 1999, description: '₹250 off corporate bulk gifts', isActive: true },
  { code: 'WINTER15', discountType: 'percentage', discountValue: 15, minOrderAmount: 1200, maxDiscountAmount: 400, description: 'Winter special 15% off', isActive: true },
  { code: 'FLASH300', discountType: 'flat', discountValue: 300, minOrderAmount: 2999, description: 'Paused flash sale voucher', isActive: false },
];

async function runSeedMore() {
  await connectDB();

  const categories = await Category.find().lean();
  const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  // 1. Seed 96 new products (TRP-201 .. TRP-296) -> 120 total (5x of 24!)
  const existingProducts = await Product.find({}, { itemCode: 1 }).lean();
  const existingCodes = new Set(existingProducts.map((p) => p.itemCode));

  const newProductDocs = [];
  let seq = 201;

  for (const [slug, items] of Object.entries(CATEGORY_CATALOG)) {
    const categoryId = catBySlug[slug];
    if (!categoryId) continue;

    items.forEach((item, idx) => {
      const itemCode = `TRP-${seq}`;
      seq += 1;
      if (existingCodes.has(itemCode)) return;

      const isCustom = item.type === 'customized';
      const discountPct =
        !isCustom && item.price && item.disc && item.disc < item.price
          ? Math.round(((item.price - item.disc) / item.price) * 100)
          : 0;

      newProductDocs.push({
        title: item.title,
        itemCode,
        description: item.desc,
        productType: item.type,
        price: isCustom ? null : item.price,
        discountedPrice: isCustom ? null : item.disc,
        sizes: item.sizes,
        size: item.sizes.join(', '),
        category: categoryId,
        imageUrl: item.imgs[0],
        sideImages: item.imgs.slice(1, 4).map((url) => ({ url })),
        isTrending: idx === 0 || idx === 3,
        isBestSeller: idx === 1 || idx === 4,
        isFeatured: idx === 0 || idx === 2 || idx === 5,
        isOnSale: discountPct >= 25,
        saleLabel: discountPct > 0 ? `${discountPct}% OFF` : '',
        isActive: true,
      });
    });
  }

  let insertedProducts = [];
  if (newProductDocs.length > 0) {
    insertedProducts = await Product.insertMany(newProductDocs);
  }

  const allProducts = await Product.find().lean();

  // 2. Seed 16 more WhatsApp customer review screenshots (4 -> 20 total = 5x!)
  const existingReviewNames = new Set(
    (await Review.find({}, { customerName: 1 }).lean()).map((r) => r.customerName)
  );
  const newReviews = EXTRA_REVIEWS.filter((r) => !existingReviewNames.has(r.customerName));
  if (newReviews.length > 0) {
    await Review.insertMany(newReviews);
  }

  // 3. Seed 12 more promo codes (3 -> 15 total = 5x!)
  const existingPromoCodes = new Set(
    (await PromoCode.find({}, { code: 1 }).lean()).map((p) => p.code)
  );
  const newPromos = EXTRA_PROMOS.filter((p) => !existingPromoCodes.has(p.code)).map((p, idx) => ({
    ...p,
    usedCount: (idx * 3) % 14,
    expiresAt: new Date(Date.now() + (15 + idx * 7) * 24 * 60 * 60 * 1000),
  }));
  if (newPromos.length > 0) {
    await PromoCode.insertMany(newPromos);
  }

  // 4. Seed 20 more per-product star reviews (4 -> 24 total = 6x!)
  const demoCustomer = await Customer.findOne({ email: 'priya@example.com' });
  const fallbackCustomer = demoCustomer || (await Customer.findOne());
  const existingProdRevComments = new Set(
    (await ProductReview.find({}, { comment: 1 }).lean()).map((r) => r.comment)
  );

  const reviewTemplates = [
    { name: 'Ananya R.', rating: 5, comment: 'Absolutely adorable! Gift box presentation made it feel so special.' },
    { name: 'Rohan M.', rating: 5, comment: 'Super neat packing and delivered right before the birthday surprise.' },
    { name: 'Sneha K.', rating: 4, comment: 'Really lovely quality for the price. Would happily buy again.' },
    { name: 'Vikram P.', rating: 5, comment: 'Quick WhatsApp confirmation and exact match to the photos.' },
    { name: 'Meera S.', rating: 5, comment: 'Bought this for my sister and she keeps smiling about it!' },
    { name: 'Kabir D.', rating: 4, comment: 'Nice sturdy finish and soft aesthetic colors.' },
    { name: 'Ishita B.', rating: 5, comment: 'Packed with so much care — zero scratches or dents.' },
    { name: 'Tanvi G.', rating: 5, comment: 'So cute and thoughtful! Best gift shop find this season.' },
    { name: 'Arpit N.', rating: 5, comment: 'Great value after the member login discount too!' },
    { name: 'Devika M.', rating: 4, comment: 'Sweet little keepsake, loved the handwritten touch.' },
    { name: 'Riya P.', rating: 5, comment: 'My friends immediately asked where I got this from.' },
    { name: 'Siddharth K.', rating: 5, comment: 'Custom detailing came out crisp and clean.' },
    { name: 'Neha T.', rating: 5, comment: 'Color looks super pretty in person, not harsh at all.' },
    { name: 'Sanya V.', rating: 5, comment: 'Easy ordering experience and super friendly owner support.' },
    { name: 'Harsh J.', rating: 4, comment: 'Good size, well worth it for gifting.' },
    { name: 'Pooja L.', rating: 5, comment: 'Instant favorite! Already shortlisted two more gifts.' },
    { name: 'Karan S.', rating: 5, comment: 'Awesome finishing — everyone at the event appreciated it.' },
    { name: 'Aditi C.', rating: 5, comment: 'Warm pastel aesthetic that matches the website photos.' },
    { name: 'Manav R.', rating: 4, comment: 'Team loved the combo boxes, clean ribbon wrapping.' },
    { name: 'Shreya D.', rating: 5, comment: 'Pure perfection from ordering to unboxing!' },
  ];

  if (fallbackCustomer && allProducts.length > 0) {
    const newProdRevs = reviewTemplates
      .filter((t) => !existingProdRevComments.has(t.comment))
      .map((t, i) => {
        const target = allProducts[(i * 5) % allProducts.length];
        return {
          productId: target._id,
          customerId: fallbackCustomer._id,
          customerEmail: fallbackCustomer.email,
          customerName: t.name,
          rating: t.rating,
          comment: t.comment,
        };
      });
    if (newProdRevs.length > 0) {
      await ProductReview.insertMany(newProdRevs);
    }
  }

  // 5. Seed 12 more realistic inquiries / orders (3 -> 15 total = 5x!)
  const existingInvNums = new Set(
    (await Inquiry.find({}, { invoiceNumber: 1 }).lean()).map((i) => i.invoiceNumber)
  );
  const fixedProducts = allProducts.filter(
    (p) => p.productType !== 'customized' && Number(p.discountedPrice || p.price) > 0
  );

  const sampleBuyers = [
    { name: 'Meera Sen', email: 'meera.sen@example.com', phone: '9830011223', addr: 'Rabindra Nagar, Midnapur 721101', status: 'Confirmed', daysAgo: 1, member: true, promo: 'FLAT100', promoVal: 100 },
    { name: 'Kabir Das', email: '', phone: '9830022334', addr: 'Kharagpur Main Road 721301', status: 'Confirmed', daysAgo: 2, member: false, promo: '', promoVal: 0 },
    { name: 'Ishita Bose', email: 'ishita.b@example.com', phone: '9830033445', addr: 'Keranitala, Midnapur Town 721101', status: 'Pending', daysAgo: 0, member: true, reminderHours: -2, note: 'Confirm gift note wording on WhatsApp' },
    { name: 'Tanvi Gupta', email: 'tanvi.g@example.com', phone: '9830044556', addr: 'Tamluk Town, Purba Medinipur 721636', status: 'Confirmed', daysAgo: 4, member: true, promo: 'GIFT50', promoVal: 50 },
    { name: 'Arpit Nair', email: '', phone: '9830055667', addr: 'Haldia Township 721607', status: 'Pending', daysAgo: 1, member: false, reminderHours: 48, note: 'Customer deciding between medium and large hamper' },
    { name: 'Devika Mitra', email: 'devika.m@example.com', phone: '9830066778', addr: 'Inda, Kharagpur 721305', status: 'Confirmed', daysAgo: 6, member: true, promo: '', promoVal: 0 },
    { name: 'Riya Paul', email: '', phone: '9830077889', addr: 'Collectorate Road, Midnapur 721101', status: 'Cancelled', daysAgo: 5, member: false, promo: '', promoVal: 0 },
    { name: 'Siddharth Kar', email: 'sid.kar@example.com', phone: '9830088990', addr: 'Vidyasagar Park, Midnapur 721102', status: 'Confirmed', daysAgo: 8, member: true, promo: 'SAVE15', promoVal: 150 },
    { name: 'Neha Tiwari', email: '', phone: '9830099001', addr: 'Station Bazaar, Kharagpur 721301', status: 'Pending', daysAgo: 0, member: false, reminderHours: 24, note: 'Needs Saturday delivery confirmation' },
    { name: 'Sanya Verma', email: 'sanya.v@example.com', phone: '9830100112', addr: 'Salt Lake Sector 2, Kolkata 700091', status: 'Confirmed', daysAgo: 11, member: true, promo: 'CUTE50', promoVal: 50 },
    { name: 'Harsh Joshi', email: '', phone: '9830111223', addr: 'Park Street, Kolkata 700016', status: 'Confirmed', daysAgo: 14, member: false, promo: '', promoVal: 0 },
    { name: 'Pooja Lahiri', email: 'pooja.l@example.com', phone: '9830122334', addr: 'Ballygunge, Kolkata 700019', status: 'Cancelled', daysAgo: 12, member: true, promo: '', promoVal: 0 },
  ];

  const newInquiries = [];
  sampleBuyers.forEach((b, i) => {
    const invoiceNumber = `INV-SEED5X-${2001 + i}`;
    if (existingInvNums.has(invoiceNumber) || fixedProducts.length < 2) return;

    const p1 = fixedProducts[(i * 7) % fixedProducts.length];
    const p2 = fixedProducts[(i * 7 + 3) % fixedProducts.length];
    const qty1 = (i % 2) + 1;
    const unit1 = Number(p1.discountedPrice && p1.discountedPrice < p1.price ? p1.discountedPrice : p1.price);
    const unit2 = Number(p2.discountedPrice && p2.discountedPrice < p2.price ? p2.discountedPrice : p2.price);

    const items = [
      {
        productId: p1._id,
        itemCode: p1.itemCode || '',
        title: p1.title,
        productType: 'non-customized',
        size: p1.sizes?.[0] || p1.size || '',
        imageUrl: p1.imageUrl,
        originalPrice: Number(p1.price) || unit1,
        unitPrice: unit1,
        lineTotal: unit1 * qty1,
        quantity: qty1,
      },
    ];
    if (i % 2 === 0) {
      items.push({
        productId: p2._id,
        itemCode: p2.itemCode || '',
        title: p2.title,
        productType: 'non-customized',
        size: p2.sizes?.[0] || p2.size || '',
        imageUrl: p2.imageUrl,
        originalPrice: Number(p2.price) || unit2,
        unitPrice: unit2,
        lineTotal: unit2,
        quantity: 1,
      });
    }

    const subtotal = items.reduce((sum, it) => sum + it.lineTotal, 0);
    const memberDiscountPercent = b.member ? 10 : 0;
    const memberDiscountAmount = Math.round((subtotal * memberDiscountPercent) / 100);
    const promoDiscountAmount = b.promoVal || 0;
    const finalTotal = Math.max(0, subtotal - memberDiscountAmount - promoDiscountAmount);
    const createdAt = new Date(Date.now() - b.daysAgo * 24 * 60 * 60 * 1000);

    newInquiries.push({
      invoiceNumber,
      verificationCode: `SD5X${2001 + i}`,
      customerName: b.name,
      customerEmail: b.email,
      isLoggedInMember: b.member,
      phone: b.phone,
      address: b.addr,
      items,
      subtotal,
      memberDiscountPercent,
      memberDiscountAmount,
      promoCode: b.promo || '',
      promoDiscountType: b.promo === 'SAVE15' ? 'percentage' : b.promo ? 'flat' : '',
      promoDiscountValue: b.promo === 'SAVE15' ? 15 : b.promoVal || 0,
      promoDiscountAmount,
      finalTotal,
      hasCustomItems: false,
      status: b.status,
      reminderAt:
        b.reminderHours !== undefined
          ? new Date(Date.now() + b.reminderHours * 60 * 60 * 1000)
          : null,
      reminderNote: b.note || '',
      reminderDismissed: false,
      createdAt,
      updatedAt: createdAt,
    });
  });

  if (newInquiries.length > 0) {
    await Inquiry.insertMany(newInquiries);
  }

  console.log(
    `Added: +${insertedProducts.length} products, +${newReviews.length} reviews, +${newPromos.length} promos, +${newInquiries.length} inquiries.`
  );

  // Print final collection counts
  const db = mongoose.connection.db;
  const cols = await db.listCollections().toArray();
  console.log('=== UPDATED DB COUNTS ===');
  for (const col of cols) {
    const c = await db.collection(col.name).countDocuments();
    console.log(`${col.name}: ${c}`);
  }

  await mongoose.disconnect();
}

runSeedMore().catch((err) => {
  console.error('Seed more error:', err);
  process.exit(1);
});
