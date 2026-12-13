import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import compression from 'compression';

import { connectDB } from './config/config.db.js';
import { configureCloudinary } from './config/config.cloudinary.js';
import { seedDefaults } from './utils/util.seed.js';

import authRoutes from './routes/route.auth.js';
import customerRoutes from './routes/route.customer.js';
import categoryRoutes from './routes/route.category.js';
import productRoutes from './routes/route.product.js';
import bannerRoutes from './routes/route.banner.js';
import instaRoutes from './routes/route.insta.js';
import reviewRoutes from './routes/route.review.js';
import inquiryRoutes from './routes/route.inquiry.js';
import promoRoutes from './routes/route.promo.js';
import settingsRoutes from './routes/route.settings.js';

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : '*',
    credentials: true,
  })
);
app.use(compression());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/insta', instaRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/promos', promoRoutes);
app.use('/api/settings', settingsRoutes);

// Global error handler
app.use((err, req, res, next) => {
  if (err?.name === 'MulterError') {
    return res.status(400).json({ message: `Upload error: ${err.message}` });
  }
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'Internal server error',
  });
});

async function start() {
  try {
    configureCloudinary();
    await connectDB();
    await seedDefaults();
    app.listen(PORT, () => {
      console.log(`Tropixie backend running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
