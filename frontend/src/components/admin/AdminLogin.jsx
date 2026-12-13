import { Gift, Lock } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, setAdminToken } from '../../services/api';

export default function AdminLogin({ onSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { username: username.trim(), password },
      });
      setAdminToken(data.token);
      onSuccess();
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#141628] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white border border-zinc-200 rounded-2xl p-6 space-y-5 shadow-xl">
        <div className="text-center space-y-1.5">
          <div className="w-12 h-12 rounded-xl bg-[#811F69] text-[#FCD829] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-lg font-bold text-[#141628]">Tropixie Store Admin</h1>
          <p className="text-xs text-zinc-500">
            Sign in to manage sales history, orders, catalog &amp; banners
          </p>
        </div>

        {error ? (
          <p className="text-xs font-medium text-[#F26727] bg-[#F26727]/10 border border-[#F26727]/30 rounded-lg p-2.5">
            {error}
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Username</label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full px-3 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-[#811F69]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-[#811F69]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] rounded-xl bg-[#141628] hover:bg-[#1f223d] text-white font-semibold text-sm disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In to Store Admin'}
          </button>
        </form>

        <div className="pt-2 border-t border-zinc-100 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#811F69] hover:text-[#BF5898]"
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Back to Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
