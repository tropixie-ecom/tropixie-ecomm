import nodemailer from 'nodemailer';

export function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

/**
 * Send a 6-digit OTP email via Nodemailer when SMTP is configured.
 * Falls back to console logging in local dev when SMTP env vars are absent.
 */
export async function sendOtpEmail({ to, otp, shopName = 'Tropixie Gifts' }) {
  if (!isSmtpConfigured()) {
    console.log(`\n[DEV EMAIL OTP] To: ${to} | OTP: ${otp} (valid 10 mins)\n`);
    return { sent: false };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const from = process.env.SMTP_FROM || process.env.SMTP_USER;

  await transporter.sendMail({
    from: `"${shopName}" <${from}>`,
    to,
    subject: `Your ${shopName} Login OTP: ${otp}`,
    text: `Your one-time verification code for ${shopName} is ${otp}. It expires in 10 minutes.`,
    html: `
      <div style="font-family:sans-serif;max-width:440px;margin:0 auto;padding:20px;border:1px solid #e4e4e7;border-radius:12px;">
        <h2 style="margin:0 0 8px;color:#18181b;">${shopName}</h2>
        <p style="margin:0 0 16px;color:#52525b;font-size:14px;">Use this OTP to sign in and unlock your extra member discount:</p>
        <div style="font-size:28px;font-weight:bold;letter-spacing:6px;padding:14px;background:#faf9f7;border:1px solid #e4e4e7;border-radius:8px;text-align:center;color:#e11d48;">
          ${otp}
        </div>
        <p style="margin:16px 0 0;color:#71717a;font-size:12px;">This code expires in 10 minutes.</p>
      </div>
    `,
  });

  return { sent: true };
}
