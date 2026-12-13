import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { apiRequest, optimizeImageUrl } from '../../services/api';

export default function AdminCategories({ categories, onReload }) {
  const [name, setName] = useState('');
  const [order, setOrder] = useState('0');
  const [file, setFile] = useState(null);
  const [editingId, setEditingId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', name.trim());
      fd.append('order', order);
      if (file) fd.append('image', file);

      await apiRequest(editingId ? `/categories/${editingId}` : '/categories', {
        method: editingId ? 'PUT' : 'POST',
        auth: true,
        isFormData: true,
        body: fd,
      });

      setName('');
      setOrder('0');
      setFile(null);
      setEditingId('');
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not save category.');
    } finally {
      setSaving(false);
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

        <button
          type="submit"
          disabled={saving}
          className="min-h-[40px] px-4 rounded-xl bg-zinc-900 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? 'Saving...' : editingId ? 'Update Category' : 'Add Category'}</span>
        </button>
      </form>

      <div className="space-y-2">
        <h3 className="text-sm font-bold text-zinc-900">
          Store Categories ({categories.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="bg-white border border-zinc-200 rounded-xl p-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {cat.imageUrl ? (
                  <img
                    src={optimizeImageUrl(cat.imageUrl, 100)}
                    alt=""
                    className="w-9 h-9 rounded-full object-cover bg-zinc-100"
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
                  onClick={() => {
                    setEditingId(cat._id);
                    setName(cat.name);
                    setOrder(String(cat.order || 0));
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
