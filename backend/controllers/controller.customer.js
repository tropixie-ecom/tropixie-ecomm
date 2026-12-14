import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { Customer } from '../models/model.customer.js';
import { Settings } from '../models/model.settings.js';
import { isSmtpConfigured, sendOtpEmail } from '../config/config.mailer.js';

function hashOtp(otp) {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

export async function sendOtp(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const otpHash = hashOtp(otp);
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await Customer.findOneAndUpdate(
      { email },
      { email, otpHash, otpExpiresAt },
      { upsert: true, new: true }
    );

    const settings = await Settings.findOne().lean();
    const { sent } = await sendOtpEmail({
      to: email,
      otp,
      shopName: settings?.shopName || process.env.SHOP_NAME || 'Tropixie Gifts',
      memberDiscountPercent: Number(settings?.memberDiscountPercent ?? 10),
    });

    const response = {
      message: sent
        ? `OTP sent to ${email}. Please check your inbox.`
        : `SMTP not configured on server. Use test OTP shown below.`,
      emailSent: sent,
    };

    // Expose devOtp only when SMTP is not configured (e.g. local testing)
    if (!isSmtpConfigured()) {
      response.devOtp = otp;
    }

    res.json(response);
  } catch (err) {
    next(err);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '').trim();

    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required.' });
    }

    const customer = await Customer.findOne({ email });
    if (!customer || !customer.otpHash || !customer.otpExpiresAt) {
      return res.status(400).json({ message: 'No active OTP found. Please request a new OTP.' });
    }

    if (customer.otpExpiresAt < new Date()) {
      return res.status(400).json({ message: 'OTP expired. Please request a new one.' });
    }

    if (customer.otpHash !== hashOtp(otp)) {
      return res.status(401).json({ message: 'Invalid OTP code.' });
    }

    customer.otpHash = '';
    customer.otpExpiresAt = null;
    customer.isVerified = true;
    customer.lastLoginAt = new Date();
    await customer.save();

    const secret = process.env.JWT_SECRET || 'tropixie-dev-secret';
    const token = jwt.sign(
      { role: 'customer', customerId: customer._id.toString(), email: customer.email },
      secret,
      { expiresIn: '30d' }
    );

    res.json({
      token,
      customer: {
        _id: customer._id,
        email: customer.email,
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getCustomerProfile(req, res, next) {
  try {
    const customer = await Customer.findById(req.customer.customerId)
      .select('_id email name phone address isVerified')
      .lean();
    if (!customer) {
      return res.status(404).json({ message: 'Customer account not found.' });
    }
    res.json(customer);
  } catch (err) {
    next(err);
  }
}

export async function updateCustomerProfile(req, res, next) {
  try {
    const name = String(req.body.name || '').trim();
    const phone = String(req.body.phone || '').trim();
    const address = String(req.body.address || '').trim();

    if (!name || !phone || !address) {
      return res.status(400).json({
        message: 'Name, mobile number, and delivery address are required.',
      });
    }

    const customer = await Customer.findByIdAndUpdate(
      req.customer.customerId,
      { name, phone, address },
      { new: true }
    )
      .select('_id email name phone address isVerified')
      .lean();

    if (!customer) {
      return res.status(404).json({ message: 'Customer account not found.' });
    }

    res.json(customer);
  } catch (err) {
    next(err);
  }
}
