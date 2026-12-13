# Tropixie Gifts — Lightweight WhatsApp-First Gift Store

A zero-animation, mobile-first gift shop catalog and inquiry store built with React + Vite + Tailwind CSS v4 on the frontend and Express + MongoDB + Cloudinary on the backend.

## Features

### Storefront (Mobile-First, Zero Animations)
- **Navbar** with announcement promo strip, search bar, and live Inquiry Bag counter.
- **Auto-Rotating Banner Carousel** managed by the owner.
- **Category Filter** (5 default gift shop categories, fully editable in Admin) + **On Sale** filter.
- **Product Cards & Quick View** showing image, description, size, sale badge, and trending tag (no prices displayed; pricing happens on WhatsApp).
- **Trending Items** section.
- **Insta Online Visibility** section linking to Instagram reels/posts added by the owner.
- **Customer Reviews** section showcasing uploaded WhatsApp review screenshots with tap-to-zoom.
- **Inquiry Bag & WhatsApp Checkout**: Collects customer **Name**, **Phone**, and **Address**, saves the inquiry to MongoDB, and opens WhatsApp with the pre-filled inquiry message.

### Owner Admin Panel (`/admin`)
- **Inquiries & Follow-Up Reminders**:
  - Three order statuses: **Order Pending**, **Order Confirmed**, **Order Cancelled**.
  - Pending follow-up reminder buttons: **1 Day**, **3 Days**, **1 Week**, or custom date/time + note.
  - Prominent **Follow-Up Reminder Alert Box** at the top of the Admin Panel when a pending inquiry's reminder is due (with one-tap Call, WhatsApp follow-up, Snooze +1 Week, Confirm, or Done).
- **Products**: Add, edit, delete, mark Trending, mark On Sale with custom promo label (e.g., `50% OFF`).
- **Categories**: Add, edit, delete categories.
- **Banners**: Upload banners to Cloudinary with optional promo badges and links.
- **Insta Links**: Add Instagram post/reel links with optional thumbnail upload.
- **Reviews**: Upload WhatsApp chat screenshots to Cloudinary.
- **Store Settings**: Update Shop Name, WhatsApp Number, Instagram URL, Announcement Bar, Address, and Footer note.

## Local Development

1. **Backend**:
   ```bash
   cd backend
   cp .env.example .env
   # Fill in MONGODB_URI, CLOUDINARY_*, ADMIN_PASSWORD, JWT_SECRET, WHATSAPP_NUMBER
   npm run dev
   ```
2. **Frontend**:
   ```bash
   cd frontend
   cp .env.example .env
   npm run dev
   ```
   Open `http://localhost:5173` for the storefront and `http://localhost:5173/admin` for the owner admin panel.

## Deployment
- **Backend (Render)**: Deploy `backend/` using `render.yaml` (`npm install`, `npm start`, health check `/api/health`).
- **Frontend (Vercel / Netlify / Render Static)**: Deploy `frontend/` (`npm run build`, output `dist`) with `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
