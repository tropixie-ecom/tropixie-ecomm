import { CheckCircle2, Mail, MapPin, Package, Phone, ShieldCheck, Sparkles, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCustomer } from '../context/CustomerContext';
import { apiRequest, getCustomerToken, setCustomerToken } from '../services/api';

export default function CustomerLoginModal({ memberDiscountPercent = 10 }) {
  const { customer, isLoggedIn, isLoginModalOpen, setIsLoginModalOpen, loginCustomer, updateCustomerState } =
    useCustomer();

  const [step, setStep] = useState('email'); // 'email' | 'otp' | 'profile'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [pendingToken, setPendingToken] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // When an already logged-in user opens modal (e.g. clicking their name pill), show profile editor
  useEffect(() => {
    if (!isLoginModalOpen) return;
    if (isLoggedIn && customer) {
      setStep('profile');
      setEmail(customer.email || '');
      setName(customer.name || '');
      setPhone(customer.phone || '');
      setAddress(customer.address || '');
      setPendingToken(getCustomerToken());
      setStatusMsg('');
      setError('');
    }
  }, [isLoginModalOpen, isLoggedIn, customer]);

  if (!isLoginModalOpen) return null;

  function resetAndClose() {
    if (!isLoggedIn && pendingToken) {
      setCustomerToken('');
    }
    setError('');
    setStatusMsg('');
    setDevOtpHint('');
    setOtp('');
    setPendingToken('');
    setStep('email');
    setIsLoginModalOpen(false);
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setDevOtpHint('');
    setLoading(true);
    try {
      const res = await apiRequest('/customer/send-otp', {
        method: 'POST',
        body: { email: email.trim() },
      });
      setStatusMsg(res.message);
      if (res.devOtp) setDevOtpHint(res.devOtp);
      setStep('otp');
    } catch (err) {
      setError(err.message || 'Could not send OTP.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/customer/verify-otp', {
        method: 'POST',
        body: { email: email.trim(), otp: otp.trim() },
      });

      const verifiedCustomer = res.customer || {};
      const hasCompleteProfile = Boolean(
        verifiedCustomer.name?.trim() &&
          verifiedCustomer.phone?.trim() &&
          verifiedCustomer.address?.trim()
      );

      if (hasCompleteProfile) {
        loginCustomer(res.token, verifiedCustomer, true);
        setStep('email');
        setOtp('');
        setDevOtpHint('');
        setPendingToken('');
      } else {
        // Save token after OTP is verified so profile step can save Name, Mobile & Address
        setCustomerToken(res.token);
        setPendingToken(res.token);
        setName(verifiedCustomer.name || '');
        setPhone(verifiedCustomer.phone || '');
        setAddress(verifiedCustomer.address || '');
        setOtp('');
        setDevOtpHint('');
        setStatusMsg('Email OTP verified! Save your name, mobile number & address to continue.');
        setStep('profile');
      }
    } catch (err) {
      setError(err.message || 'Invalid OTP.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setError('');
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError('Please enter your full name, mobile number, and delivery address.');
      return;
    }

    setLoading(true);
    try {
      const tokenToUse = pendingToken || getCustomerToken();
      if (tokenToUse) setCustomerToken(tokenToUse);

      const updated = await apiRequest('/customer/me', {
        method: 'PUT',
        customerAuth: true,
        body: {
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
        },
      });

      if (isLoggedIn) {
        updateCustomerState(updated);
        resetAndClose();
      } else {
        loginCustomer(tokenToUse, updated, true);
        setStep('email');
        setPendingToken('');
      }
    } catch (err) {
      setError(err.message || 'Could not save your details.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-sm bg-white rounded-2xl border border-zinc-200 p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            {Number(memberDiscountPercent) > 0 ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#A8358F] bg-[#A8358F]/10 border border-[#A8358F]/25 px-2 py-0.5 rounded-full">
                <Sparkles className="w-3 h-3" /> Extra {memberDiscountPercent}% Member Discount
              </span>
            ) : null}
            <h2 className="text-lg font-bold text-[#392063]">
              {step === 'profile'
                ? isLoggedIn
                  ? 'Change Name, Number & Address'
                  : 'Save Your Details'
                : 'Sign in with Email OTP'}
            </h2>
            <p className="text-xs text-zinc-500">
              {step === 'profile'
                ? 'Your details auto-fill at checkout and appear on your order receipts.'
                : Number(memberDiscountPercent) > 0
                  ? `Verify your email to unlock an extra ${memberDiscountPercent}% off on fixed-price gifts.`
                  : 'Verify your email to save your delivery details and track your orders.'}
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close login modal"
            className="w-8 h-8 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-600 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error ? (
          <p className="text-xs font-medium text-[#AC1F23] bg-[#ED1C25]/10 border border-[#ED1C25]/25 rounded-lg p-2.5">
            {error}
          </p>
        ) : null}

        {statusMsg ? (
          <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </p>
        ) : null}

        {devOtpHint ? (
          <div className="text-xs font-bold text-[#392063] bg-[#FBEB59]/45 border border-[#FAE51E] rounded-lg p-2.5">
            Test Mode OTP: <span className="text-base tracking-widest ml-1">{devOtpHint}</span>
          </div>
        ) : null}

        {step === 'email' ? (
          <form onSubmit={handleSendOtp} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-[#A8358F]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] rounded-xl bg-[#392063] hover:bg-[#A8358F] text-white font-semibold text-sm disabled:opacity-60"
            >
              {loading ? 'Sending OTP...' : 'Send OTP to Email'}
            </button>
          </form>
        ) : step === 'otp' ? (
          <form onSubmit={handleVerifyOtp} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Enter 6-Digit OTP sent to {email}
              </label>
              <div className="relative">
                <ShieldCheck className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="6-digit OTP"
                  className="w-full pl-9 pr-3 py-2.5 text-sm tracking-widest font-bold border border-zinc-300 rounded-lg focus:outline-none focus:border-[#A8358F]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] rounded-xl bg-[#A8358F] hover:bg-[#392063] text-white font-semibold text-sm disabled:opacity-60"
            >
              {loading ? 'Verifying...' : 'Verify OTP & Continue'}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('email');
                setOtp('');
                setError('');
              }}
              className="w-full text-xs font-medium text-zinc-600 underline"
            >
              Change email or resend OTP
            </button>
          </form>
        ) : (
          <form onSubmit={handleSaveProfile} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aditya Bhakat"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-[#A8358F]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Mobile / WhatsApp Number *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-[#A8358F]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Delivery Address *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House no., Street, City, Pincode"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-[#A8358F]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] rounded-xl bg-[#FAE51E] hover:bg-[#F79535] text-[#392063] font-extrabold text-sm disabled:opacity-60"
            >
              {loading ? 'Saving...' : 'Save & Continue'}
            </button>

            {isLoggedIn ? (
              <Link
                to="/orders"
                onClick={resetAndClose}
                className="w-full min-h-[40px] rounded-xl border border-zinc-300 bg-zinc-50 hover:border-[#A8358F] text-[#392063] font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Package className="w-3.5 h-3.5 text-[#A8358F]" />
                <span>View My Past Orders</span>
              </Link>
            ) : null}
          </form>
        )}
      </div>
    </div>
  );
}
