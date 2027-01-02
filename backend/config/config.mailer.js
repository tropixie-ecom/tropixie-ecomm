import nodemailer from 'nodemailer';

export function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getFrontendBaseUrl() {
  const raw = process.env.FRONTEND_URL || 'https://tropixie-ecomm.vercel.app';
  return raw.split(',')[0].trim().replace(/\/+$/, '');
}

function renderEmailShell({
  shopName = 'Tropixie Gifts',
  badgeText = '',
  badgeBg = '#A8358F',
  title = '',
  subtitle = '',
  bodyHtml = '',
  settings = null,
}) {
  const safeShop = escapeHtml(shopName);
  const contactEmail = escapeHtml(
    settings?.contactEmail || process.env.CONTACT_EMAIL || 'hello.tropixie@gmail.com'
  );
  const waNum = String(
    settings?.whatsappNumber || process.env.WHATSAPP_NUMBER || '918436601135'
  ).replace(/[^\d]/g, '');

  return `
    <div style="margin:0;padding:24px 12px;background-color:#faf8f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#392063;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:580px;margin:0 auto;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:16px;overflow:hidden;">
        <!-- Brand Header -->
        <tr>
          <td style="background-color:#392063;padding:20px 24px;border-bottom:4px solid #A8358F;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
              <tr>
                <td>
                  <div style="font-size:20px;font-weight:800;color:#FAE51E;letter-spacing:-0.3px;">${safeShop}</div>
                  <div style="font-size:11px;color:#e4e4e7;margin-top:2px;">Handpicked &amp; Personalized Gift Store</div>
                </td>
                ${
                  badgeText
                    ? `<td align="right" valign="middle">
                        <span style="display:inline-block;padding:5px 11px;border-radius:999px;background-color:${badgeBg};color:#ffffff;font-size:10px;font-weight:800;letter-spacing:0.5px;text-transform:uppercase;">${escapeHtml(
                          badgeText
                        )}</span>
                      </td>`
                    : ''
                }
              </tr>
            </table>
          </td>
        </tr>

        <!-- Title + Message -->
        <tr>
          <td style="padding:24px 24px 8px;">
            <h1 style="margin:0 0 8px;font-size:20px;line-height:1.3;font-weight:800;color:#392063;">${title}</h1>
            <p style="margin:0;font-size:14px;line-height:1.55;color:#52525b;">${subtitle}</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:14px 24px 24px;">
            ${bodyHtml}
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background-color:#392063;padding:16px 24px;text-align:center;color:#d4d4d8;font-size:11px;line-height:1.5;">
            <div style="color:#FAE51E;font-weight:700;margin-bottom:3px;">${safeShop}</div>
            <div>WhatsApp Support: +${escapeHtml(waNum)} &bull; Email: ${contactEmail}</div>
            ${
              settings?.shopAddress
                ? `<div style="margin-top:3px;color:#a1a1aa;">${escapeHtml(settings.shopAddress)}</div>`
                : ''
            }
          </td>
        </tr>
      </table>
    </div>
  `;
}

/**
 * Send a branded 6-digit OTP email via Nodemailer when SMTP is configured.
 */
export async function sendOtpEmail({
  to,
  otp,
  shopName = 'Tropixie Gifts',
  memberDiscountPercent = 10,
}) {
  if (!isSmtpConfigured()) {
    console.log(`\n[DEV EMAIL OTP] To: ${to} | OTP: ${otp} (valid 10 mins)\n`);
    return { sent: false };
  }

  const transporter = createTransporter();
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;

  const pct = Number(memberDiscountPercent) || 0;
  const discountClause = pct > 0 ? ` and unlock your ${pct}% member discount` : '';

  const bodyHtml = `
    <div style="margin:8px 0 16px;padding:18px;background-color:#faf8f5;border:2px dashed #A8358F;border-radius:12px;text-align:center;">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#A8358F;margin-bottom:6px;">
        One-Time Verification Code
      </div>
      <div style="font-size:32px;font-weight:800;letter-spacing:8px;color:#392063;font-family:monospace;">
        ${escapeHtml(otp)}
      </div>
    </div>
    <p style="margin:0;font-size:12px;color:#71717a;">
      Enter this 6-digit code within <strong>10 minutes</strong> to verify your account, save your delivery details${discountClause}.
    </p>
  `;

  await transporter.sendMail({
    from: `"${shopName}" <${from}>`,
    to,
    subject: `Your ${shopName} Login OTP: ${otp}`,
    text: `Your one-time verification code for ${shopName} is ${otp}. It expires in 10 minutes.`,
    html: renderEmailShell({
      shopName,
      badgeText: 'Login Verification',
      badgeBg: '#A8358F',
      title: 'Verify your email to sign in',
      subtitle: `Use the verification code below to log in to ${escapeHtml(shopName)}${
        pct > 0 ? ` and unlock your exclusive ${pct}% member discount` : ''
      }.`,
      bodyHtml,
    }),
  });

  return { sent: true };
}

/**
 * Send branded e-commerce order lifecycle emails:
 * - 'pending'   -> Receipt when checkout is created (awaiting WhatsApp verification)
 * - 'confirmed' -> Order verified & confirmed by store owner
 * - 'cancelled' -> Order cancelled notice
 */
export async function sendOrderStatusEmail({
  to,
  eventType = 'pending',
  inquiry,
  settings = null,
}) {
  if (!to || !inquiry) return { sent: false };

  const shopName = settings?.shopName || process.env.SHOP_NAME || 'Tropixie Gifts';
  const currency = settings?.currencySymbol || '₹';
  const waNum = String(
    settings?.whatsappNumber || process.env.WHATSAPP_NUMBER || '918436601135'
  ).replace(/[^\d]/g, '');
  const baseUrl = getFrontendBaseUrl();
  const invoiceLink = inquiry.verificationCode
    ? `${baseUrl}/invoice/${encodeURIComponent(inquiry.invoiceNumber)}?code=${encodeURIComponent(
        inquiry.verificationCode
      )}`
    : '';

  const waFollowupMsg = encodeURIComponent(
    `Hello ${shopName}! Regarding Order ${inquiry.invoiceNumber} (${inquiry.customerName}).`
  );
  const waLink = waNum ? `https://wa.me/${waNum}?text=${waFollowupMsg}` : '';

  const configMap = {
    pending: {
      subject: `Order Receipt ${inquiry.invoiceNumber} — Awaiting WhatsApp Verification | ${shopName}`,
      badgeText: 'Awaiting WhatsApp Verification',
      badgeBg: '#F16526',
      title: `Order Receipt #${escapeHtml(inquiry.invoiceNumber)}`,
      subtitle: `Hi ${escapeHtml(
        inquiry.customerName
      )}, thank you for ordering! Your items are saved below and waiting for verification on WhatsApp. Please send your invoice message on WhatsApp if you haven't already.`,
    },
    confirmed: {
      subject: `Order Verified & Confirmed! (${inquiry.invoiceNumber}) | ${shopName}`,
      badgeText: 'Order Verified',
      badgeBg: '#059669',
      title: `Your Order #${escapeHtml(inquiry.invoiceNumber)} is Verified!`,
      subtitle: `Great news ${escapeHtml(
        inquiry.customerName
      )}! Our store team has verified and confirmed your order. Keep your verified invoice below for reference.`,
    },
    cancelled: {
      subject: `Order Cancelled (${inquiry.invoiceNumber}) | ${shopName}`,
      badgeText: 'Order Cancelled',
      badgeBg: '#ED1C25',
      title: `Order #${escapeHtml(inquiry.invoiceNumber)} Cancelled`,
      subtitle: `Hi ${escapeHtml(
        inquiry.customerName
      )}, your order #${escapeHtml(
        inquiry.invoiceNumber
      )} has been cancelled. If you have any questions or would like to place a new order, message us on WhatsApp anytime.`,
    },
  };

  const cfg = configMap[eventType] || configMap.pending;

  if (!isSmtpConfigured()) {
    console.log(
      `\n[DEV ORDER EMAIL:${eventType.toUpperCase()}] To: ${to} | Invoice: ${inquiry.invoiceNumber}\n`
    );
    return { sent: false };
  }

  const itemRows = (inquiry.items || [])
    .map((item) => {
      const codePrefix = item.itemCode ? `[${escapeHtml(item.itemCode)}] ` : '';
      const optionParts = [
        item.size ? `Size: ${escapeHtml(item.size)}` : '',
        item.material ? `Material: ${escapeHtml(item.material)}` : '',
        item.color ? `Color: ${escapeHtml(item.color)}` : '',
        item.giftWrap
          ? `Gift Wrap${
              Number(item.giftWrapFee) > 0
                ? ` (+${escapeHtml(currency)}${Number(item.giftWrapFee)})`
                : ''
            }`
          : '',
      ].filter(Boolean);
      const sizeText = optionParts.length
        ? `<div style="font-size:11px;color:#71717a;">${optionParts.join(' &bull; ')}</div>`
        : '';
      const priceText =
        item.productType === 'customized'
          ? '<span style="color:#A8358F;font-weight:700;">Custom Quote</span>'
          : `${escapeHtml(currency)}${Number(item.lineTotal) || 0}`;

      return `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #e4e4e7;font-size:13px;color:#18181b;">
            <div style="font-weight:700;">${codePrefix}${escapeHtml(item.title)}</div>
            ${sizeText}
          </td>
          <td align="center" style="padding:10px 8px;border-bottom:1px solid #e4e4e7;font-size:13px;color:#392063;font-weight:700;">
            &times;${Number(item.quantity) || 1}
          </td>
          <td align="right" style="padding:10px 8px;border-bottom:1px solid #e4e4e7;font-size:13px;color:#392063;font-weight:700;white-space:nowrap;">
            ${priceText}
          </td>
        </tr>
      `;
    })
    .join('');

  const bodyHtml = `
    <!-- Order Meta -->
    <div style="background-color:#faf8f5;border:1px solid #e4e4e7;border-radius:10px;padding:12px 14px;margin-bottom:16px;font-size:12px;color:#3f3f46;line-height:1.6;">
      <div><strong style="color:#392063;">Invoice No:</strong> ${escapeHtml(inquiry.invoiceNumber)}</div>
      <div><strong style="color:#392063;">Customer:</strong> ${escapeHtml(
        inquiry.customerName
      )} (${escapeHtml(inquiry.phone)})</div>
      <div><strong style="color:#392063;">Delivery Address:</strong> ${escapeHtml(
        inquiry.address
      )}</div>
    </div>

    <!-- Items Table -->
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;margin-bottom:14px;">
      <thead>
        <tr style="background-color:#392063;color:#FAE51E;">
          <th align="left" style="padding:8px;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;border-radius:6px 0 0 0;">Item</th>
          <th align="center" style="padding:8px;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;">Qty</th>
          <th align="right" style="padding:8px;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;border-radius:0 6px 0 0;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
      </tbody>
    </table>

    <!-- Totals -->
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="font-size:13px;margin-bottom:18px;">
      <tr>
        <td style="padding:4px 0;color:#52525b;">Subtotal</td>
        <td align="right" style="padding:4px 0;font-weight:600;color:#392063;">${escapeHtml(
          currency
        )}${Number(inquiry.subtotal) || 0}</td>
      </tr>
      ${
        Number(inquiry.memberDiscountAmount) > 0
          ? `<tr>
              <td style="padding:4px 0;color:#047857;font-weight:600;">Member Discount (${Number(
                inquiry.memberDiscountPercent
              )}%)</td>
              <td align="right" style="padding:4px 0;color:#047857;font-weight:600;">-${escapeHtml(
                currency
              )}${Number(inquiry.memberDiscountAmount)}</td>
            </tr>`
          : ''
      }
      ${
        Number(inquiry.promoDiscountAmount) > 0
          ? `<tr>
              <td style="padding:4px 0;color:#A8358F;font-weight:600;">Promo Code (${escapeHtml(
                inquiry.promoCode
              )})</td>
              <td align="right" style="padding:4px 0;color:#A8358F;font-weight:600;">-${escapeHtml(
                currency
              )}${Number(inquiry.promoDiscountAmount)}</td>
            </tr>`
          : ''
      }
      ${
        Number(inquiry.giftWrapTotal) > 0
          ? `<tr>
              <td style="padding:4px 0;color:#4F6043;font-weight:600;">Gift Wrap Charges</td>
              <td align="right" style="padding:4px 0;color:#4F6043;font-weight:600;">+${escapeHtml(
                currency
              )}${Number(inquiry.giftWrapTotal)}</td>
            </tr>`
          : ''
      }
      <tr>
        <td style="padding:10px 0 4px;border-top:2px solid #392063;font-size:15px;font-weight:800;color:#392063;">Grand Total</td>
        <td align="right" style="padding:10px 0 4px;border-top:2px solid #392063;font-size:16px;font-weight:800;color:#F16526;">${escapeHtml(
          currency
        )}${Number(inquiry.finalTotal) || 0}</td>
      </tr>
    </table>

    ${
      inquiry.hasCustomItems
        ? `<p style="margin:0 0 16px;font-size:12px;color:#A8358F;font-weight:600;">* Customized item quotes are finalized directly on WhatsApp.</p>`
        : ''
    }

    <!-- Action Buttons -->
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
      <tr>
        ${
          waLink
            ? `<td style="padding-bottom:8px;">
                <a href="${waLink}" target="_blank" rel="noreferrer" style="display:block;text-align:center;padding:12px 16px;border-radius:10px;background-color:#25D366;color:#141628;font-size:13px;font-weight:800;text-decoration:none;">
                  ${eventType === 'pending' ? 'Verify Order on WhatsApp' : 'Message Store on WhatsApp'}
                </a>
              </td>`
            : ''
        }
      </tr>
      ${
        invoiceLink && eventType !== 'cancelled'
          ? `<tr>
              <td>
                <a href="${invoiceLink}" target="_blank" rel="noreferrer" style="display:block;text-align:center;padding:11px 16px;border-radius:10px;background-color:#FAE51E;color:#392063;font-size:13px;font-weight:800;text-decoration:none;">
                  View Read-Only Verified Invoice
                </a>
              </td>
            </tr>`
          : ''
      }
    </table>
  `;

  const plainItems = (inquiry.items || [])
    .map((it) => {
      const opts = [
        it.size ? `Size: ${it.size}` : '',
        it.material ? `Material: ${it.material}` : '',
        it.color ? `Color: ${it.color}` : '',
        it.giftWrap
          ? `Gift Wrap${Number(it.giftWrapFee) > 0 ? ` (+${currency}${Number(it.giftWrapFee)})` : ''}`
          : '',
      ].filter(Boolean);
      const optSuffix = opts.length ? ` (${opts.join(', ')})` : '';
      return `- ${it.title}${optSuffix} x${it.quantity} (${
        it.productType === 'customized' ? 'Custom' : `${currency}${it.lineTotal}`
      })`;
    })
    .join('\n');

  const plainGiftWrap =
    Number(inquiry.giftWrapTotal) > 0
      ? `\nGift Wrap Charges: +${currency}${Number(inquiry.giftWrapTotal)}`
      : '';

  const transporter = createTransporter();
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;

  await transporter.sendMail({
    from: `"${shopName}" <${from}>`,
    to,
    subject: cfg.subject,
    text: `${cfg.title}\n\n${cfg.subtitle}\n\nItems:\n${plainItems}${plainGiftWrap}\n\nGrand Total: ${currency}${inquiry.finalTotal}\nInvoice: ${invoiceLink}`,
    html: renderEmailShell({
      shopName,
      badgeText: cfg.badgeText,
      badgeBg: cfg.badgeBg,
      title: cfg.title,
      subtitle: cfg.subtitle,
      bodyHtml,
      settings,
    }),
  });

  return { sent: true };
}
