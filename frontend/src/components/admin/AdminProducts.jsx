import { Flame, Pencil, Plus, Search, Tag, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { apiRequest, optimizeImageUrl } from '../../services/api';

const EMPTY_FORM = {
  title: '',
  itemCode: '',
  description: '',
  productType: 'non-customized',
  price: '',
  discountedPrice: '',
  sizes: '',
  category: '',
  isTrending: false,
  isOnSale: false,
  saleLabel: '',
  imageUrl: '',
  sideImageUrls: '',
};

export default function AdminProducts({ products, categories, onReload }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);
  const [sideFiles, setSideFiles] = useState([]);
  const [editingId, setEditingId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [prodFilter, setProdFilter] = useState('all');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (prodFilter === 'fixed' && p.productType !== 'non-customized') return false;
      if (prodFilter === 'custom' && p.productType !== 'customized') return false;
      if (prodFilter === 'sale' && !p.isOnSale) return false;
      if (prodFilter === 'trending' && !p.isTrending) return false;
      if (q) {
        const hay = `${p.itemCode || ''} ${p.title} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, prodFilter]);

  function startEdit(prod) {
    setEditingId(prod._id);
    const sizeText =
      Array.isArray(prod.sizes) && prod.sizes.length > 0
        ? prod.sizes.join(', ')
        : prod.size || '';
    const sideText = (prod.sideImages || []).map((s) => s.url).join('\n');

    setForm({
      title: prod.title || '',
      itemCode: prod.itemCode || '',
      description: prod.description || '',
      productType: prod.productType || 'non-customized',
      price: prod.price !== null && prod.price !== undefined ? String(prod.price) : '',
      discountedPrice:
        prod.discountedPrice !== null && prod.discountedPrice !== undefined
          ? String(prod.discountedPrice)
          : '',
      sizes: sizeText,
      category: prod.category?._id || prod.category || '',
      isTrending: Boolean(prod.isTrending),
      isOnSale: Boolean(prod.isOnSale),
      saleLabel: prod.saleLabel || '',
      imageUrl: '',
      sideImageUrls: sideText,
    });
    setFile(null);
    setSideFiles([]);
    setError('');
    window.scrollTo({ top: 0 });
  }

  function resetForm() {
    setEditingId('');
    setForm(EMPTY_FORM);
    setFile(null);
    setSideFiles([]);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const selectedCategory = form.category || categories[0]?._id || '';
    if (!selectedCategory) {
      setError('Please create a category first.');
      return;
    }

    if (form.productType === 'non-customized' && (!form.price || Number(form.price) <= 0)) {
      setError('Fixed price is required for non-customized products.');
      return;
    }

    if (!editingId && !file && !form.imageUrl.trim()) {
      setError('Please upload a main product image (or paste an image URL).');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title.trim());
      fd.append('itemCode', form.itemCode.trim());
      fd.append('description', form.description.trim());
      fd.append('productType', form.productType);
      fd.append('price', form.productType === 'non-customized' ? form.price : '');
      fd.append(
        'discountedPrice',
        form.productType === 'non-customized' ? form.discountedPrice : ''
      );
      fd.append('sizes', form.sizes.trim());
      fd.append('category', selectedCategory);
      fd.append('isTrending', String(form.isTrending));
      fd.append('isOnSale', String(form.isOnSale));
      fd.append('saleLabel', form.saleLabel.trim());
      if (file) fd.append('image', file);
      if (form.imageUrl.trim()) fd.append('imageUrl', form.imageUrl.trim());
      for (const sf of sideFiles.slice(0, 3)) {
        fd.append('sideImages', sf);
      }
      if (editingId || form.sideImageUrls.trim()) {
        fd.append('sideImageUrls', form.sideImageUrls.trim());
      }

      await apiRequest(editingId ? `/products/${editingId}` : '/products', {
        method: editingId ? 'PUT' : 'POST',
        auth: true,
        isFormData: true,
        body: fd,
      });

      resetForm();
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  }

  async function quickToggle(prod, field) {
    const fd = new FormData();
    fd.append(field, String(!prod[field]));
    await apiRequest(`/products/${prod._id}`, {
      method: 'PUT',
      auth: true,
      isFormData: true,
      body: fd,
    });
    await onReload();
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this product permanently?')) return;
    await apiRequest(`/products/${id}`, { method: 'DELETE', auth: true });
    await onReload();
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-bold text-zinc-900">
            {editingId ? 'Edit Product' : 'Add New Product'}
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
          <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
            {error}
          </p>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Product Type *
            </label>
            <select
              value={form.productType}
              onChange={(e) => setForm({ ...form, productType: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white font-medium"
            >
              <option value="non-customized">Non-Customized (Fixed Price)</option>
              <option value="customized">Customized (WhatsApp Quote)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Category *
            </label>
            <select
              value={form.category || categories[0]?._id || ''}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
            >
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Product Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Ceramic Couple Mug Set"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Manual Item ID / Code (sent on WhatsApp)
            </label>
            <input
              type="text"
              value={form.itemCode}
              onChange={(e) => setForm({ ...form, itemCode: e.target.value })}
              placeholder="e.g. TRP-101"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Sizes (optional, comma separated)
            </label>
            <input
              type="text"
              value={form.sizes}
              onChange={(e) => setForm({ ...form, sizes: e.target.value })}
              placeholder="e.g. 5 inches, 6 inches, 8 inches"
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          {form.productType === 'non-customized' ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Actual Price (MRP) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="e.g. 600"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Discounted Sale Price (optional)
                </label>
                <input
                  type="number"
                  min="1"
                  value={form.discountedPrice}
                  onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })}
                  placeholder="e.g. 499"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
                />
              </div>
            </>
          ) : null}

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Main Image (Cloudinary)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-xs border border-zinc-300 rounded-lg p-1.5"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Or Main Image URL
            </label>
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://..."
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Up to 3 Side Images (Cloudinary)
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setSideFiles(Array.from(e.target.files || []).slice(0, 3))}
              className="w-full text-xs border border-zinc-300 rounded-lg p-1.5"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Or Side Image URLs (up to 3, one per line)
            </label>
            <textarea
              rows={2}
              value={form.sideImageUrls}
              onChange={(e) => setForm({ ...form, sideImageUrls: e.target.value })}
              placeholder="https://...\nhttps://..."
              className="w-full px-3 py-1.5 text-xs border border-zinc-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Product Description *
          </label>
          <textarea
            required
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe the gift, materials, customization details..."
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isTrending}
              onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
              className="w-4 h-4 accent-amber-500"
            />
            <span>Mark as Trending</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isOnSale}
              onChange={(e) => setForm({ ...form, isOnSale: e.target.checked })}
              className="w-4 h-4 accent-rose-600"
            />
            <span>Mark On Sale / Promo</span>
          </label>

          {form.isOnSale ? (
            <input
              type="text"
              value={form.saleLabel}
              onChange={(e) => setForm({ ...form, saleLabel: e.target.value })}
              placeholder="e.g. 50% OFF or Festive Sale"
              className="px-3 py-1.5 text-xs border border-rose-300 rounded-lg"
            />
          ) : null}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="min-h-[42px] px-5 rounded-xl bg-zinc-900 text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? 'Saving...' : editingId ? 'Update Product' : 'Add Product'}</span>
        </button>
      </form>

      {/* Product List with Search & Filter */}
      <div className="space-y-3">
        <div className="bg-white border border-zinc-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products or item ID..."
              className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm bg-zinc-50 border border-zinc-200 rounded-lg"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: `All (${products.length})` },
              { id: 'fixed', label: 'Fixed Price' },
              { id: 'custom', label: 'Customized' },
              { id: 'sale', label: 'On Sale' },
              { id: 'trending', label: 'Trending' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setProdFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                  prodFilter === f.id
                    ? 'bg-[#141628] text-white border-[#141628]'
                    : 'bg-white text-zinc-700 border-zinc-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <h3 className="text-sm font-bold text-[#141628]">
          Showing {filteredProducts.length} of {products.length} Products
        </h3>
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-6 text-center text-sm text-zinc-500">
            No products match this filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredProducts.map((prod) => (
              <div
                key={prod._id}
                className="bg-white border border-zinc-200 rounded-xl p-3 flex gap-3"
              >
                <img
                  src={optimizeImageUrl(prod.imageUrl, 200)}
                  alt={prod.title}
                  className="w-20 h-20 rounded-lg object-cover bg-zinc-100 shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-sm font-bold text-zinc-900 truncate">
                    {prod.itemCode ? (
                      <span className="font-mono text-xs text-rose-600 mr-1.5">
                        [{prod.itemCode}]
                      </span>
                    ) : null}
                    {prod.title}
                  </p>
                  <p className="text-xs text-zinc-600">
                    {prod.productType === 'customized' ? (
                      <span className="font-semibold text-rose-600">Customized</span>
                    ) : prod.discountedPrice && prod.discountedPrice < prod.price ? (
                      <span>
                        <strong>₹{prod.discountedPrice}</strong>{' '}
                        <span className="line-through text-zinc-400">₹{prod.price}</span>
                      </span>
                    ) : (
                      <strong>₹{prod.price || 0}</strong>
                    )}{' '}
                    &bull; {prod.category?.name || 'Uncategorized'}
                    {prod.size ? ` • ${prod.size}` : ''}
                  </p>
                  <p className="text-xs text-zinc-500 line-clamp-1">{prod.description}</p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => quickToggle(prod, 'isTrending')}
                      className={`px-2 py-1 rounded text-[11px] font-semibold inline-flex items-center gap-1 border ${
                        prod.isTrending
                          ? 'bg-amber-400 text-zinc-950 border-amber-400'
                          : 'bg-white text-zinc-600 border-zinc-300'
                      }`}
                    >
                      <Flame className="w-3 h-3" />
                      <span>Trending</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => quickToggle(prod, 'isOnSale')}
                      className={`px-2 py-1 rounded text-[11px] font-semibold inline-flex items-center gap-1 border ${
                        prod.isOnSale
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white text-zinc-600 border-zinc-300'
                      }`}
                    >
                      <Tag className="w-3 h-3" />
                      <span>{prod.isOnSale ? prod.saleLabel || 'On Sale' : 'Sale'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => startEdit(prod)}
                      className="px-2 py-1 rounded text-[11px] font-semibold border border-zinc-300 text-zinc-700 inline-flex items-center gap-1"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(prod._id)}
                      className="px-2 py-1 rounded text-[11px] font-semibold border border-rose-200 text-rose-600 inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
