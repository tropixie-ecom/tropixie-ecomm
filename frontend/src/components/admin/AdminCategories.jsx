import { Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { apiRequest, optimizeImageUrl } from '../../services/api';

const MAX_LOWER_SHOWCASE = 6;

export default function AdminCategories({ categories, onReload }) {
  const [name, setName] = useState('');
  const [order, setOrder] = useState('0');
  const [showInLower, setShowInLower] = useState(false);
  const [file, setFile] = useState(null);
  const [editingId, setEditingId] = useState('');
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState('');
  const [error, setError] = useState('');

  const lowerCount = categories.filter((c) => Boolean(c.showInLowerShowcase)).length;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const editingCat = editingId ? categories.find((c) => c._id === editingId) : null;
    if (showInLower && !editingCat?.showInLowerShowcase && lowerCount >= MAX_LOWER_SHOWCASE) {
      setError(`Maximum ${MAX_LOWER_SHOWCASE} categories can be shown on the homepage. Uncheck one first.`);
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', name.trim());
      fd.append('order', order);
      fd.append('showInLowerShowcase', String(showInLower));
      if (file) fd.append('image', file);

      await apiRequest(editingId ? `/categories/${editingId}` : '/categories', {
        method: editingId ? 'PUT' : 'POST',
        auth: true,
        isFormData: true,
        body: fd,
      });

      setName('');
      setOrder('0');
      setShowInLower(false);
      setFile(null);
      setEditingId('');
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not save category.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleLowerShowcase(cat) {
    setError('');
    const nextVal = !cat.showInLowerShowcase;
    if (nextVal && lowerCount >= MAX_LOWER_SHOWCASE) {
      setError(`You already selected ${MAX_LOWER_SHOWCASE} categories for the homepage. Tap an active Homepage button to turn it off first.`);
      return;
    }

    setTogglingId(cat._id);
    try {
      await apiRequest(`/categories/${cat._id}`, {
        method: 'PUT',
        auth: true,
        body: { showInLowerShowcase: nextVal },
      });
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not update category.');
    } finally {
      setTogglingId('');
    }
  }

  async function handleDelete(id) {
    setError('');
    if (!window.confirm('Delete this category?')) return;
    try {
      await apiRequest(`/categories/${id}`, { method: 'DELETE', auth: true });
      await onReload();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-bold text-zinc-900">
            {editingId ? 'Edit Category' : 'Add Category'}
          </h2>
          {editingId ? (
            <button
              type="button"
              onClick={() => {
                setEditingId('');
                setName('');
                setOrder('0');
                setShowInLower(false);
                setFile(null);
              }}
              className="text-xs font-semibold text-zinc-600 underline"
            >
              Cancel Edit
            </button>
          ) : null}
        </div>

        {error ? (
          <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
            {error}
          </p>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Personalized Gifts"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Display Order
            </label>
            <input
              type="number"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Icon / Photo (optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-xs border border-zinc-300 rounded-lg p-1.5"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#392063] cursor-pointer">
          <input
            type="checkbox"
            checked={showInLower}
            onChange={(e) => setShowInLower(e.target.checked)}
            className="w-4 h-4 accent-[#A8358F]"
          />
          <span>
            Show on Homepage &ldquo;Shop by Category&rdquo; with image ({lowerCount}/
            {MAX_LOWER_SHOWCASE} selected)
          </span>
        </label>

        <button
          type="submit"
          disabled={saving}
          className="min-h-[40px] px-4 rounded-xl bg-zinc-900 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? 'Saving...' : editingId ? 'Update Category' : 'Add Category'}</span>
        </button>
      </form>

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-zinc-900">
              Store Categories ({categories.length})
            </h3>
            <p className="text-xs text-zinc-500">
              Turn on <strong>Show on Home</strong> on up to 6 categories to choose which ones
              appear on the homepage with images. All active categories show by name in the mobile
              hamburger menu.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#FAE51E] text-[#392063]">
            Homepage 6: {lowerCount} / {MAX_LOWER_SHOWCASE}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className={`bg-white border rounded-xl p-3 flex items-center justify-between gap-3 ${
                cat.showInLowerShowcase ? 'border-[#A8358F]/50 bg-fuchsia-50/20' : 'border-zinc-200'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {cat.imageUrl ? (
                  <img
                    src={optimizeImageUrl(cat.imageUrl, 100)}
                    alt=""
                    className="w-9 h-9 rounded-full object-cover bg-zinc-100 shrink-0"
                  />
                ) : null}
                <div className="min-w-0">
                  <p className="text-sm font-bold text-zinc-900 truncate">{cat.name}</p>
                  <p className="text-[11px] text-zinc-500">Order: {cat.order}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={togglingId === cat._id}
                  onClick={() => toggleLowerShowcase(cat)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1 ${
                    cat.showInLowerShowcase
                      ? 'bg-[#392063] text-[#FAE51E] border-[#392063]'
                      : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:border-[#A8358F]'
                  }`}
                >
                  <Star
                    className={`w-3 h-3 ${cat.showInLowerShowcase ? 'fill-[#FAE51E]' : ''}`}
                  />
                  <span>{cat.showInLowerShowcase ? 'Homepage ✓' : 'Show on Home'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(cat._id);
                    setName(cat.name);
                    setOrder(String(cat.order || 0));
                    setShowInLower(Boolean(cat.showInLowerShowcase));
                  }}
                  className="p-2 rounded-lg border border-zinc-200 text-zinc-700"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat._id)}
                  className="p-2 rounded-lg border border-rose-200 text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
