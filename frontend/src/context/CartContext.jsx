import { createContext, useContext, useEffect, useState } from 'react';
import { getEffectiveUnitPrice } from '../services/api';

const CartContext = createContext(null);
const STORAGE_KEY = 'tropixie_inquiry_cart_v2';

function makeCartKey(productId, size) {
  return `${productId}__${(size || '').trim()}`;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  function addToCart(product, chosenSize = '') {
    const fallbackSize =
      chosenSize ||
      (Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes[0] : product.size || '');
    const cartKey = makeCartKey(product._id, fallbackSize);
    const unitPrice = getEffectiveUnitPrice(product);

    setItems((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          cartKey,
          _id: product._id,
          productId: product._id,
          itemCode: product.itemCode || '',
          title: product.title,
          productType: product.productType || 'non-customized',
          size: fallbackSize,
          imageUrl: product.imageUrl,
          originalPrice: Number(product.price) || 0,
          unitPrice: unitPrice ?? 0,
          saleLabel: product.isOnSale ? product.saleLabel || 'ON SALE' : '',
          quantity: 1,
        },
      ];
    });
  }

  function buyNow(product, chosenSize = '') {
    const fallbackSize =
      chosenSize ||
      (Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes[0] : product.size || '');
    const cartKey = makeCartKey(product._id, fallbackSize);
    const alreadyInCart = items.some((i) => i.cartKey === cartKey);
    if (!alreadyInCart) {
      addToCart(product, fallbackSize);
    }
    setIsCartOpen(true);
  }

  function updateQuantity(cartKey, delta) {
    setItems((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(cartKey) {
    setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  }

  function clearCart() {
    setItems([]);
  }

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        buyNow,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
