import { createContext, useContext, useEffect, useState } from 'react';
import { getEffectiveUnitPrice } from '../services/api';

const CartContext = createContext(null);
const STORAGE_KEY = 'tropixie_inquiry_cart_v2';
const BUY_NOW_STORAGE_KEY = 'tropixie_buy_now_item_v1';

function makeCartKey(productId, size, material = '', color = '', giftWrap = false) {
  return `${productId}__${(size || '').trim()}__${(material || '').trim()}__${(color || '').trim()}__${
    giftWrap ? 'wrap' : 'nowrap'
  }`;
}

function normalizeOptionsList(arr, fallbackStr = '') {
  if (Array.isArray(arr) && arr.length > 0) {
    return arr.map((v) => String(v).trim()).filter(Boolean);
  }
  if (fallbackStr && String(fallbackStr).trim()) {
    return String(fallbackStr)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function buildLineItem(
  product,
  chosenSize = '',
  quantity = 1,
  chosenMaterial = '',
  chosenColor = '',
  giftWrap = false
) {
  const availableSizes = normalizeOptionsList(product.sizes, product.size);
  const availableMaterials = normalizeOptionsList(product.materials);
  const availableColors = normalizeOptionsList(product.colors);

  const fallbackSize = chosenSize || availableSizes[0] || '';
  const fallbackMaterial = chosenMaterial || availableMaterials[0] || '';
  const fallbackColor = chosenColor || availableColors[0] || '';
  const wrapFlag = Boolean(giftWrap);
  const cartKey = makeCartKey(product._id, fallbackSize, fallbackMaterial, fallbackColor, wrapFlag);
  const unitPrice = getEffectiveUnitPrice(product);

  return {
    cartKey,
    _id: product._id,
    productId: product._id,
    itemCode: product.itemCode || '',
    title: product.title,
    productType: product.productType || 'non-customized',
    size: fallbackSize,
    material: fallbackMaterial,
    color: fallbackColor,
    giftWrap: wrapFlag,
    availableSizes,
    availableMaterials,
    availableColors,
    imageUrl: product.imageUrl,
    originalPrice: Number(product.price) || 0,
    unitPrice: unitPrice ?? 0,
    saleLabel: product.isOnSale ? product.saleLabel || 'ON SALE' : '',
    quantity: Math.max(1, Number(quantity) || 1),
  };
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

  const [buyNowItem, setBuyNowItem] = useState(() => {
    try {
      const saved = sessionStorage.getItem(BUY_NOW_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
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

  useEffect(() => {
    try {
      if (buyNowItem) {
        sessionStorage.setItem(BUY_NOW_STORAGE_KEY, JSON.stringify(buyNowItem));
      } else {
        sessionStorage.removeItem(BUY_NOW_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [buyNowItem]);

  function addToCart(
    product,
    chosenSize = '',
    chosenMaterial = '',
    chosenColor = '',
    giftWrap = false
  ) {
    const lineItem = buildLineItem(product, chosenSize, 1, chosenMaterial, chosenColor, giftWrap);
    setItems((prev) => {
      const existing = prev.find((i) => i.cartKey === lineItem.cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === lineItem.cartKey ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, lineItem];
    });
  }

  // Buy Now directly prepares the single-item checkout without modifying Cart
  function buyNow(
    product,
    chosenSize = '',
    quantity = 1,
    chosenMaterial = '',
    chosenColor = '',
    giftWrap = false
  ) {
    const lineItem = buildLineItem(
      product,
      chosenSize,
      quantity,
      chosenMaterial,
      chosenColor,
      giftWrap
    );
    setBuyNowItem(lineItem);
    setIsCartOpen(false);
    return lineItem;
  }

  function updateBuyNowQuantity(delta) {
    setBuyNowItem((prev) => {
      if (!prev) return null;
      return { ...prev, quantity: Math.max(1, prev.quantity + delta) };
    });
  }

  function updateBuyNowOptions(updates) {
    setBuyNowItem((prev) => {
      if (!prev) return null;
      const nextSize = updates.size !== undefined ? updates.size : prev.size || '';
      const nextMaterial =
        updates.material !== undefined ? updates.material : prev.material || '';
      const nextColor = updates.color !== undefined ? updates.color : prev.color || '';
      const nextGiftWrap =
        updates.giftWrap !== undefined ? Boolean(updates.giftWrap) : Boolean(prev.giftWrap);
      return {
        ...prev,
        ...updates,
        size: nextSize,
        material: nextMaterial,
        color: nextColor,
        giftWrap: nextGiftWrap,
        cartKey: makeCartKey(prev._id, nextSize, nextMaterial, nextColor, nextGiftWrap),
      };
    });
  }

  function toggleCartItemGiftWrap(cartKey) {
    setItems((prev) => {
      const target = prev.find((item) => (item.cartKey || item._id) === cartKey);
      if (!target) return prev;
      const nextGiftWrap = !Boolean(target.giftWrap);
      const nextCartKey = makeCartKey(
        target._id,
        target.size,
        target.material,
        target.color,
        nextGiftWrap
      );
      const duplicate = prev.find(
        (item) => (item.cartKey || item._id) === nextCartKey && item !== target
      );
      if (duplicate) {
        return prev
          .filter((item) => item !== target)
          .map((item) =>
            item === duplicate
              ? { ...item, quantity: item.quantity + target.quantity }
              : item
          );
      }
      return prev.map((item) =>
        item === target ? { ...item, giftWrap: nextGiftWrap, cartKey: nextCartKey } : item
      );
    });
  }

  function clearBuyNowItem() {
    setBuyNowItem(null);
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
        buyNowItem,
        updateBuyNowQuantity,
        updateBuyNowOptions,
        clearBuyNowItem,
        updateQuantity,
        toggleCartItemGiftWrap,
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
