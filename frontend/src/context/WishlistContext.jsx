import { createContext, useContext, useEffect, useState } from 'react';

const WishlistContext = createContext(null);
const WISHLIST_KEY = 'tropixie_wishlist_v1';
const COMPARE_KEY = 'tropixie_compare_v1';

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [compareItems, setCompareItems] = useState(() => {
    try {
      const saved = localStorage.getItem(COMPARE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistItems));
    } catch {
      // ignore
    }
  }, [wishlistItems]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(compareItems));
    } catch {
      // ignore
    }
  }, [compareItems]);

  function toggleWishlist(product) {
    setWishlistItems((prev) => {
      const exists = prev.some((i) => i._id === product._id);
      if (exists) return prev.filter((i) => i._id !== product._id);
      return [product, ...prev];
    });
  }

  function isWishlisted(productId) {
    return wishlistItems.some((i) => i._id === productId);
  }

  function toggleCompare(product) {
    setCompareItems((prev) => {
      const exists = prev.some((i) => i._id === product._id);
      if (exists) return prev.filter((i) => i._id !== product._id);
      return [product, ...prev].slice(0, 4);
    });
    setIsCompareOpen(true);
  }

  function removeCompare(productId) {
    setCompareItems((prev) => prev.filter((i) => i._id !== productId));
  }

  function isCompared(productId) {
    return compareItems.some((i) => i._id === productId);
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        toggleWishlist,
        isWishlisted,
        isWishlistOpen,
        setIsWishlistOpen,
        compareItems,
        toggleCompare,
        removeCompare,
        isCompared,
        isCompareOpen,
        setIsCompareOpen,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
}
