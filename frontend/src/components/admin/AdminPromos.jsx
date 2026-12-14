import { Pencil, Percent, Plus, Save, Tag, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api';

const EMPTY_PROMO = {
  code: '',
  discountType: 'flat',
  discountValue: '',
  minOrderAmount: '0',
  maxDiscountAmount: '',
  description: '',
  expiresAt: '',
  usageLimit: '',
  isActive: true,
};

export default function AdminPromos({ promos, settings, currency = '₹', onReload }) {
  const [form, setForm] = useState(EMPTY_PROMO);
  const [editingId, setEditingId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [loginDiscount, setLoginDiscount] = useState(() =>
    String(settings?.memberDiscountPercent ?? 10)
  );
  const [savingLoginDiscount, setSavingLoginDiscount] = useState(false);
  const [loginDiscountMsg, setLoginDiscountMsg] = useState('');
  const [loginDiscountError, setLoginDiscountError] = useState('');

  useEffect(() => {
    if (settings) {
      setLoginDiscount(String(settings.memberDiscountPercent ?? 10));
    }
  }, [settings]);

  async function saveLoginDiscountValue(rawVal) {
    const parsed = Number(rawVal);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 90) {
      setLoginDiscountError('Please enter a percentage between 0 and 90.');
      return;
    }
    setSavingLoginDiscount(true);
    setLoginDiscountMsg('');
    setLoginDiscountError('');
    try {
      await apiRequest('/settings', {
        method: 'PUT',
        auth: true,
        body: { memberDiscountPercent: parsed },
      });
      await onReload();
      setLoginDiscount(String(parsed));
      setLoginDiscountMsg(
        parsed > 0
          ? `Customer login discount updated to ${parsed}% OFF!`
          : 'Customer login discount turned off (0%).'
      );
    } catch (err) {
      setLoginDiscountError(err.message || 'Could not update login discount.');
    } finally {
      setSavingLoginDiscount(false);
    }
  }

  function handleLoginDiscountSubmit(e) {
    e.preventDefault();
    saveLoginDiscountValue(loginDiscount === '' ? 0 : loginDiscount);
  }

  function startEdit(p) {
    setEditingId(p._id);
    setForm({
      code: p.code || '',
      discountType: p.discountType || 'flat',
      discountValue: String(p.discountValue || ''),
      minOrderAmount: String(p.minOrderAmount ?? 0),
      maxDiscountAmount:
        p.maxDiscountAmount !== null && p.maxDiscountAmount !== undefined
          ? String(p.maxDiscountAmount)
          : '',
      description: p.description || '',
      expiresAt: p.expiresAt ? new Date(p.expiresAt).toISOString().slice(0, 10) : '',
      usageLimit:
        p.usageLimit !== null && p.usageLimit !== undefined ? String(p.usageLimit) : '',
      isActive: Boolean(p.isActive),
    });
    setError('');
    window.scrollTo({ top: 0 });
  }

  function resetForm() {
    setEditingId('');
    setForm(EMPTY_PROMO);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        code: form.code.trim().toUpperCase(),
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount) || 0,
        maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : '',
        description: form.description.trim(),
        expiresAt: form.expiresAt || null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : '',
        isActive: form.isActive,
      };

      await apiRequest(editingId ? `/promos/${editingId}` : '/promos', {
        method: editingId ? 'PUT' : 'POST',
        auth: true,
        body: payload,
      });

      resetForm();
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not save promo code.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(p) {
    await apiRequest(`/promos/${p._id}`, {
      method: 'PUT',
      auth: true,
      body: { isActive: !p.isActive },
    });
    await onReload();
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this promo code?')) return;
    await apiRequest(`/promos/${id}`, { method: 'DELETE', auth: true });
    await onReload();
  }

  const currentLoginPct = Number(settings?.memberDiscountPercent ?? 10);

  return (
    <div className="space-y-5">
      {/* Customer Login Discount Control */}
      <form
        onSubmit={handleLoginDiscountSubmit}
        className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#392063] inline-flex items-center gap-2">
              <Percent className="w-4 h-4 text-[#A8358F]" />
              <span>Customer Login Discount (%)</span>
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Automatic extra discount unlocked when customers sign in with Email OTP. Set{' '}
              <strong>0%</strong> to disable.
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
              currentLoginPct > 0
                ? 'bg-[#FAE51E] text-[#392063]'
                : 'bg-zinc-100 text-zinc-600'
            }`}
          >
            {currentLoginPct > 0 ? `Currently ${currentLoginPct}% OFF` : 'Currently Off (0%)'}
          </span>
        </div>

        {loginDiscountMsg ? (
          <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
            {loginDiscountMsg}
          </p>
        ) : null}

        {loginDiscountError ? (
          <p className="text-xs font-medium text-[#F16526] bg-[#F16526]/10 border border-[#F16526]/30 rounded-lg p-2.5">
            {loginDiscountError}
          </p>
        ) : null}

        <div className="flex flex-wrap items-end gap-3">
          <div className="w-40">
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Login Discount (%)
            </label>
            <input
              type="number"
              min="0"
              max="90"
              step="any"
              value={loginDiscount}
              onChange={(e) => setLoginDiscount(e.target.value)}
              className="w-full px-3 py-2 text-sm font-bold text-[#392063] border border-zinc-300 rounded-lg"
            />
          </div>

          <button
            type="submit"
            disabled={savingLoginDiscount}
            className="min-h-[38px] px-4 rounded-lg bg-[#392063] text-[#FAE51E] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savingLoginDiscount ? 'Saving...' : 'Save Login Discount'}</span>
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-zinc-500 mr-0.5">Quick set:</span>
            {[0, 5, 10, 15, 20].map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={savingLoginDiscount}
                onClick={() => {
                  setLoginDiscount(String(preset));
                  saveLoginDiscountValue(preset);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                  Number(loginDiscount) === preset
                    ? 'bg-[#A8358F] text-white border-[#A8358F]'
                    : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-400'
                }`}
              >
                {preset === 0 ? '0% (Off)' : `${preset}%`}
              </button>
            ))}
          </div>
        </div>
      </form>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-bold text-[#392063] inline-flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#A8358F]" />
            <span>{editingId ? 'Edit Promo Code' : 'Create Promo Code'}</span>
          </h2>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-zinc-600 underline"
            >
              Cancel Edit
            </button>
          ) : null}
        </div>

        {error ? (
          <p className="text-xs font-medium text-[#F16526] bg-[#F16526]/10 border border-[#F16526]/30 rounded-lg p-2.5">
            {error}
          </p>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Promo Code *
            </label>
            <input
              type="text"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="e.g. FESTIVE150"
              className="w-full px-3 py-2 text-sm font-mono uppercase border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Discount Type *
            </label>
            <select
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
            >
              <option value="flat">Flat Discount ({currency})</option>
              <option value="percentage">Percentage Discount (%)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              {form.discountType === 'percentage'
                ? 'Discount Percentage (%) *'
                : `Flat Discount Amount (${currency}) *`}
            </label>
            <input
              type="number"
              required
              min="1"
              max={form.discountType === 'percentage' ? '95' : undefined}
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
              placeholder={form.discountType === 'percentage' ? 'e.g. 15' : 'e.g. 100'}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Minimum Order Size ({currency})
            </label>
            <input
              type="number"
              min="0"
              value={form.minOrderAmount}
              onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
              placeholder="0 for no minimum"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          {form.discountType === 'percentage' ? (
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Max Discount Cap ({currency}, optional)
              </label>
              <input
                type="number"
                min="1"
                value={form.maxDiscountAmount}
                onChange={(e) => setForm({ ...form, maxDiscountAmount: e.target.value })}
                placeholder="e.g. 300"
                className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
              />
            </div>
          ) : null}

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Expiry Date (optional)
            </label>
            <input
              type="date"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Usage Limit (optional)
            </label>
            <input
              type="number"
              min="1"
              value={form.usageLimit}
              onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
              placeholder="Unlimited if blank"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Short Note / Description (optional)
            </label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="e.g. Flat ₹100 off on orders above ₹500"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-800 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            className="w-4 h-4 accent-[#A8358F]"
          />
          <span>Promo Code Active</span>
        </label>

        <div>
          <button
            type="submit"
            disabled={saving}
            className="min-h-[42px] px-5 rounded-xl bg-[#392063] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Saving...' : editingId ? 'Update Promo Code' : 'Create Promo Code'}</span>
          </button>
        </div>
      </form>

      {/* Promo Codes List */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-[#392063]">All Promo Codes ({promos.length})</h3>
        {promos.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-6 text-center text-sm text-zinc-500">
            No promo codes created yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {promos.map((p) => (
              <div
                key={p._id}
                className="bg-white border border-zinc-200 rounded-xl p-3.5 flex items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-sm px-2.5 py-0.5 rounded bg-[#392063] text-[#FAE51E]">
                      {p.code}
                    </span>
                    <span className="text-xs font-bold text-[#A8358F]">
                      {p.discountType === 'percentage'
                        ? `${p.discountValue}% OFF${
                            p.maxDiscountAmount ? ` (max ${currency}${p.maxDiscountAmount})` : ''
                          }`
                        : `${currency}${p.discountValue} FLAT OFF`}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-600">
                    Min Order:{' '}
                    <strong>
                      {p.minOrderAmount > 0 ? `${currency}${p.minOrderAmount}` : 'No Minimum'}
                    </strong>{' '}
                    &bull; Used: <strong>{p.usedCount || 0}</strong>
                    {p.usageLimit ? ` / ${p.usageLimit}` : ''}
                    {p.expiresAt ? ` • Expires ${new Date(p.expiresAt).toLocaleDateString()}` : ''}
                  </p>
                  {p.description ? (
                    <p className="text-[11px] text-zinc-500">{p.description}</p>
                  ) : null}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleActive(p)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold border ${
                      p.isActive
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-zinc-100 text-zinc-600 border-zinc-300'
                    }`}
                  >
                    {p.isActive ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    className="p-1.5 rounded border border-zinc-200 text-zinc-700"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p._id)}
                    className="p-1.5 rounded border border-rose-200 text-[#F16526]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
