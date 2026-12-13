import { Category } from '../models/model.category.js';
import { Settings } from '../models/model.settings.js';

const DEFAULT_CATEGORIES = [
  { name: 'Personalized Gifts', slug: 'personalized-gifts', order: 1 },
  { name: 'Gift Hampers', slug: 'gift-hampers', order: 2 },
  { name: 'Home Decor', slug: 'home-decor', order: 3 },
  { name: 'Frames & Mugs', slug: 'frames-mugs', order: 4 },
  { name: 'Accessories & Combos', slug: 'accessories-combos', order: 5 },
];

/**
 * Ensure initial settings and 5 default gift shop categories exist on first run.
 */
export async function seedDefaults() {
  const settingsCount = await Settings.countDocuments();
  if (settingsCount === 0) {
    await Settings.create({
      shopName: process.env.SHOP_NAME || 'Tropixie Gifts',
      whatsappNumber: process.env.WHATSAPP_NUMBER || '918436601135',
      contactEmail: process.env.CONTACT_EMAIL || 'hello.tropixie@gmail.com',
      shopAddress:
        'Swajan, Michael Madhusudan Nagar, Midnapur Town, Dist. Paschim Midnapore (West Bengal) Pin-721101',
    });
  }

  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    await Category.insertMany(DEFAULT_CATEGORIES);
  }
}
