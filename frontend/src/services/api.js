const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export function getAdminToken() {
  return localStorage.getItem('tropixie_admin_token') || '';
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem('tropixie_admin_token', token);
  } else {
    localStorage.removeItem('tropixie_admin_token');
  }
}

export function getCustomerToken() {
  return localStorage.getItem('tropixie_customer_token') || '';
}

export function setCustomerToken(token) {
  if (token) {
    localStorage.setItem('tropixie_customer_token', token);
  } else {
    localStorage.removeItem('tropixie_customer_token');
  }
}

export async function apiRequest(
  path,
  { method = 'GET', body, auth = false, customerAuth = false, isFormData = false } = {}
) {
  const headers = {};
  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth) {
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  if (customerAuth) {
    const cToken = getCustomerToken();
    if (cToken) headers['x-customer-token'] = cToken;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

/**
 * Inject Cloudinary auto-format & width optimization for ultra-fast mobile loads.
 */
export function optimizeImageUrl(url, width = 600) {
  if (!url || typeof url !== 'string') return '';
  if (
    url.includes('res.cloudinary.com') &&
    url.includes('/upload/') &&
    !url.includes('/upload/f_auto')
  ) {
    return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`);
  }
  return url;
}

export function getEffectiveUnitPrice(product) {
  if (!product || product.productType === 'customized') return null;
  const base = Number(product.price) || 0;
  const disc = Number(product.discountedPrice);
  if (Number.isFinite(disc) && disc > 0 && disc < base) {
    return disc;
  }
  return base;
}

export function formatItemOptions(item, { includeGiftWrap = true, currency = '' } = {}) {
  if (!item) return [];
  const parts = [];
  if (item.size) parts.push(`Size: ${item.size}`);
  if (item.material) parts.push(`Material: ${item.material}`);
  if (item.color) parts.push(`Color: ${item.color}`);
  if (includeGiftWrap && item.giftWrap) {
    parts.push(
      Number(item.giftWrapFee) > 0
        ? `Gift Wrap (+${currency}${item.giftWrapFee})`
        : 'Gift Wrap'
    );
  }
  return parts;
}

export function formatItemOptionsText(item, separator = ' • ', options = {}) {
  return formatItemOptions(item, options).join(separator);
}

/**
 * Format saved Invoice + customer details into a structured WhatsApp message.
 */
export function buildWhatsAppInvoiceUrl(whatsappNumber, { shopName, currency = '₹', inquiry }) {
  const cleanPhone = String(whatsappNumber || '').replace(/[^\d]/g, '');
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const verifyLink =
    inquiry.invoiceNumber && inquiry.verificationCode && origin
      ? `${origin}/invoice/${inquiry.invoiceNumber}?code=${inquiry.verificationCode}`
      : '';

  const lines = [
    `*OFFICIAL INVOICE: ${inquiry.invoiceNumber || 'NEW ORDER'}*`,
    `*${shopName || 'Tropixie Gifts'}*`,
    `Date: ${new Date(inquiry.createdAt || Date.now()).toLocaleDateString()}`,
    ...(inquiry.verificationCode ? [`Verify Ref: ${inquiry.verificationCode}`] : []),
    '',
    '*Items:*',
    ...inquiry.items.map((item, idx) => {
      const codePrefix = item.itemCode ? `[ID: ${item.itemCode}] ` : '';
      const opts = formatItemOptions(item, { currency });
      const optsText = opts.length > 0 ? ` (${opts.join(', ')})` : '';
      if (item.productType === 'customized') {
        return `${idx + 1}. ${codePrefix}${item.title}${optsText} x${item.quantity} — Custom Quote`;
      }
      return `${idx + 1}. ${codePrefix}${item.title}${optsText} x${item.quantity} @ ${currency}${item.unitPrice} = *${currency}${item.lineTotal}*`;
    }),
    '',
    `Subtotal: ${currency}${inquiry.subtotal || 0}`,
  ];

  if (inquiry.isLoggedInMember && inquiry.memberDiscountAmount > 0) {
    lines.push(
      `Member Discount (${inquiry.memberDiscountPercent}%): -${currency}${inquiry.memberDiscountAmount}`
    );
  }

  if (inquiry.promoCode && inquiry.promoDiscountAmount > 0) {
    lines.push(
      `Promo Code (${inquiry.promoCode}): -${currency}${inquiry.promoDiscountAmount}`
    );
  }

  if (Number(inquiry.giftWrapTotal) > 0) {
    lines.push(`Gift Wrap Charges: +${currency}${inquiry.giftWrapTotal}`);
  }

  lines.push(`*GRAND TOTAL: ${currency}${inquiry.finalTotal || 0}*`);

  if (inquiry.hasCustomItems) {
    lines.push('_(Note: Customized item prices will be confirmed in chat)_');
  }

  lines.push(
    '',
    '*Customer Details:*',
    `Name: ${inquiry.customerName}`,
    `Phone: ${inquiry.phone}`,
    ...(inquiry.customerEmail ? [`Email: ${inquiry.customerEmail}`] : []),
    `Address: ${inquiry.address}`
  );

  if (verifyLink) {
    lines.push('', `View Verified Read-Only Invoice: ${verifyLink}`);
  }

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}
