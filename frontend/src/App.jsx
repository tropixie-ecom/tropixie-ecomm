import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { CustomerProvider } from './context/CustomerContext';
import AdminPage from './pages/AdminPage';
import HomePage from './pages/HomePage';
import InvoicePage from './pages/InvoicePage';
import ProductDetailPage from './pages/ProductDetailPage';

export default function App() {
  return (
    <CustomerProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/invoice/:invoiceNumber" element={<InvoicePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </CustomerProvider>
  );
}
