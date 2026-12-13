import { Mail, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { useCustomer } from '../context/CustomerContext';
import { apiRequest } from '../services/api';

export default function CustomerLoginModal({ memberDiscountPercent = 10 }) {
  const { isLoginModalOpen, setIsLoginModalOpen, loginCustomer } = useCustomer();

  const [step, setStep] = useState('email'); // 'email' | 'otp'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isLoginModalOpen) return null;

  function resetAndClose() {
    setError('');
    setStatusMsg('');
    setDevOtpHint('');
    setOtp('');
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
      loginCustomer(res.token, res.customer);
      setStep('email');
      setOtp('');
      setDevOtpHint('');
    } catch (err) {
      setError(err.message || 'Invalid OTP.');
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
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
              <Sparkles className="w-3 h-3" /> Extra {memberDiscountPercent}% Member Discount
            </span>
            <h2 className="text-lg font-bold text-zinc-900">Sign in with Email OTP</h2>
            <p className="text-xs text-zinc-500">
              Optional login! Verify your email to unlock an extra {memberDiscountPercent}% off on
              fixed-price products.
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
          <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
            {error}
          </p>
        ) : null}

        {statusMsg ? (
          <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
            {statusMsg}
          </p>
        ) : null}

        {devOtpHint ? (
          <div className="text-xs font-bold text-amber-900 bg-amber-50 border border-amber-300 rounded-lg p-2.5">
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
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] rounded-xl bg-zinc-900 text-white font-semibold text-sm disabled:opacity-60"
            >
              {loading ? 'Sending OTP...' : 'Send OTP to Email'}
            </button>
          </form>
        ) : (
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
                  className="w-full pl-9 pr-3 py-2.5 text-sm tracking-widest font-bold border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] rounded-xl bg-rose-600 text-white font-semibold text-sm disabled:opacity-60"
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
              Use a different email
            </button>
          </form>
        )}

        <button
          type="button"
          onClick={resetAndClose}
          className="w-full text-xs font-medium text-zinc-500 pt-1 border-t border-zinc-100"
        >
          Continue as Guest (without login)
        </button>
      </div>
    </div>
  );
}
