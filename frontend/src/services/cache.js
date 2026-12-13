export const CACHE_TTL_24H = 24 * 60 * 60 * 1000;
const STOREFRONT_CACHE_KEY = 'tropixie_storefront_cache_v1';
const PRODUCT_CACHE_PREFIX = 'tropixie_product_cache_v1_';

export function readCache(key, ttlMs = CACHE_TTL_24H) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.savedAt || !('data' in parsed)) {
      return null;
    }
    const age = Date.now() - Number(parsed.savedAt);
    if (!Number.isFinite(age) || age > ttlMs) {
      localStorage.removeItem(key);
      return null;
    }
    return {
      data: parsed.data,
      savedAt: parsed.savedAt,
      ageMs: age,
    };
  } catch {
    return null;
  }
}

export function writeCache(key, data) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        savedAt: Date.now(),
        data,
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function getStorefrontCache() {
  return readCache(STOREFRONT_CACHE_KEY, CACHE_TTL_24H);
}

export function setStorefrontCache(data) {
  writeCache(STOREFRONT_CACHE_KEY, data);
}

export function clearStorefrontCache() {
  try {
    localStorage.removeItem(STOREFRONT_CACHE_KEY);
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith(PRODUCT_CACHE_PREFIX)) {
        localStorage.removeItem(k);
      }
    });
  } catch {
    // Ignore storage errors
  }
}

export function getProductCache(productId) {
  const direct = readCache(`${PRODUCT_CACHE_PREFIX}${productId}`, CACHE_TTL_24H);
  if (direct?.data) return direct.data;

  // Fallback: pull product & settings from cached storefront list if already loaded
  const storefront = getStorefrontCache();
  const cachedProduct = storefront?.data?.products?.find((p) => p._id === productId);
  if (cachedProduct) {
    const sameCat = (storefront.data.products || [])
      .filter((p) => {
        const pCat = p.category?._id || p.category;
        const targetCat = cachedProduct.category?._id || cachedProduct.category;
        return p._id !== cachedProduct._id && pCat && targetCat && pCat === targetCat;
      })
      .slice(0, 8);

    return {
      product: cachedProduct,
      settings: storefront.data.settings || null,
      relatedProducts: sameCat,
    };
  }
  return null;
}

export function setProductCache(productId, payload) {
  writeCache(`${PRODUCT_CACHE_PREFIX}${productId}`, payload);
}
