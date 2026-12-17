import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import OfferFloatingWidget from './components/OfferFloatingWidget';
import { CartProvider } from './context/CartContext';
import { CustomerProvider } from './context/CustomerContext';
import { WishlistProvider } from './context/WishlistContext';
import AdminPage from './pages/AdminPage';
import CategoryPage from './pages/CategoryPage';
import CheckoutPage from './pages/CheckoutPage';
import HomePage from './pages/HomePage';
import InvoicePage from './pages/InvoicePage';
import MyOrdersPage from './pages/MyOrdersPage';
import PolicyPage from './pages/PolicyPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ReelsPage from './pages/ReelsPage';
import ReviewsPage from './pages/ReviewsPage';

export default function App() {
  return (
    <CustomerProvider>
      <WishlistProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<CategoryPage />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/shorts" element={<ReelsPage />} />
              <Route path="/reels" element={<Navigate to="/shorts" replace />} />
              <Route path="/reviews" element={<ReviewsPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/orders" element={<MyOrdersPage />} />
              <Route path="/privacy-policy" element={<PolicyPage type="privacy" />} />
              <Route path="/terms-and-conditions" element={<PolicyPage type="terms" />} />
              <Route path="/shipping-policy" element={<PolicyPage type="shipping" />} />
              <Route path="/refund-policy" element={<PolicyPage type="refund" />} />
              <Route path="/invoice/:invoiceNumber" element={<InvoicePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <OfferFloatingWidget />
          </BrowserRouter>
        </CartProvider>
      </WishlistProvider>
    </CustomerProvider>
  );
}
