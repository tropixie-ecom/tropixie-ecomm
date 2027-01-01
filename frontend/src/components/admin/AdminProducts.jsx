import {
  Award,
  Check,
  Eye,
  EyeOff,
  Flame,
  Pencil,
  Plus,
  Search,
  Star,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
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
  materials: '',
  colors: '',
  category: '',
  isBestSeller: false,
  isTrending: false,
  isFeatured: false,
  isOnSale: false,
  saleLabel: '',
  isActive: true,
  imageUrl: '',
  sideImageUrls: '',
};

const SIZE_PRESETS = ['Small', 'Medium', 'Large', '4 inch', '6 inch', '8 inch'];
const MATERIAL_PRESETS = ['Wood', 'Acrylic', 'Ceramic', 'Resin', 'Metal', 'Glass', 'Cotton'];
const COLOR_PRESETS = ['Warm White', 'Gold', 'Rose Pink', 'Black', 'Red', 'Pastel Blue'];

function splitOptions(text) {
  return Array.from(
    new Set(
      String(text || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
}

/**
 * Easy admin tag-chip input with instant comma/Enter splitting and 1-tap presets.
 */
function OptionChipInput({
  label,
  value,
  draftValue,
  onDraftChange,
  onChange,
  placeholder,
  presets = [],
}) {
  const items = splitOptions(value);

  function addRaw(rawText) {
    const incoming = splitOptions(rawText);
    if (incoming.length === 0) return;
    const merged = Array.from(new Set([...items, ...incoming]));
    onChange(merged.join(', '));
  }

  function removeItem(target) {
    onChange(items.filter((it) => it !== target).join(', '));
  }

  function togglePreset(preset) {
    if (items.includes(preset)) {
      removeItem(preset);
    } else {
      onChange([...items, preset].join(', '));
    }
  }

  function commitDraft() {
    if (!draftValue.trim()) return;
    addRaw(draftValue);
    onDraftChange('');
  }

  return (
    <div className="bg-zinc-50/80 border border-zinc-200 rounded-xl p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold text-zinc-800">{label}</label>
        <span className="text-[11px] text-zinc-500">
          {items.length > 0 ? `${items.length} added` : 'Optional — leave empty to hide'}
        </span>
      </div>

      {items.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {items.map((opt) => (
            <span
              key={opt}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#5C2C16] text-[#FFF7EE] text-xs font-bold"
            >
              <span>{opt}</span>
              <button
                type="button"
                onClick={() => removeItem(opt)}
                aria-label={`Remove ${opt}`}
                className="w-4 h-4 rounded-full hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      ) : null}

      <div className="flex gap-1.5">
        <input
          type="text"
          value={draftValue}
          onChange={(e) => {
            const val = e.target.value;
            if (val.includes(',')) {
              const parts = val.split(',');
              const trailing = parts.pop() || '';
              addRaw(parts.join(','));
              onDraftChange(trailing);
            } else {
              onDraftChange(val);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commitDraft();
            }
          }}
          onBlur={commitDraft}
          placeholder={placeholder}
          className="flex-1 px-3 py-1.5 text-xs sm:text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-[#5C2C16]"
        />
        <button
          type="button"
          onClick={commitDraft}
          className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-[#5C2C16] text-white text-xs font-bold shrink-0"
        >
          Add
        </button>
      </div>

      {presets.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-zinc-500">Quick tap:</span>
          {presets.map((preset) => {
            const active = items.includes(preset);
            return (
              <button
                key={preset}
                type="button"
                onClick={() => togglePreset(preset)}
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border transition-colors ${
                  active
                    ? 'bg-[#9D7555] text-white border-[#8E6849]'
                    : 'bg-white text-zinc-700 border-zinc-300 hover:border-[#5C2C16]'
                }`}
              >
                {active ? `✓ ${preset}` : `+ ${preset}`}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

const MARKING_OPTIONS = [
  {
    key: 'isBestSeller',
    label: 'Best Seller',
    shortLabel: 'Best Seller',
    hint: 'Exclusive Best Sellers section',
    icon: Award,
    cardActive: 'border-amber-500 bg-amber-50/90 text-amber-950 ring-1 ring-amber-400',
    iconActive: 'bg-amber-500 text-white',
    pillActive: 'bg-amber-500 text-white border-amber-500',
  },
  {
    key: 'isTrending',
    label: 'Trending Gift',
    shortLabel: 'Trending',
    hint: 'Trending Gifts section',
    icon: Flame,
    cardActive: 'border-orange-500 bg-orange-50/90 text-orange-950 ring-1 ring-orange-400',
    iconActive: 'bg-orange-500 text-white',
    pillActive: 'bg-orange-500 text-white border-orange-500',
  },
  {
    key: 'isFeatured',
    label: 'Featured Pick',
    shortLabel: 'Featured',
    hint: 'Featured Products section',
    icon: Star,
    cardActive: 'border-[#A8358F] bg-fuchsia-50/80 text-[#392063] ring-1 ring-[#A8358F]',
    iconActive: 'bg-[#A8358F] text-white',
    pillActive: 'bg-[#A8358F] text-white border-[#A8358F]',
  },
  {
    key: 'isOnSale',
    label: 'On Sale / Promo',
    shortLabel: 'On Sale',
    hint: 'Sale badge & Offers page',
    icon: Tag,
    cardActive: 'border-rose-500 bg-rose-50/90 text-rose-950 ring-1 ring-rose-400',
    iconActive: 'bg-rose-600 text-white',
    pillActive: 'bg-rose-600 text-white border-rose-600',
  },
];

const SALE_LABEL_PRESETS = ['HOT DEAL', 'FESTIVE SALE', '50% OFF', 'LIMITED OFFER', 'NEW ARRIVAL'];

export default function AdminProducts({ products, categories, onReload }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [optionDrafts, setOptionDrafts] = useState({ sizes: '', materials: '', colors: '' });
  const [file, setFile] = useState(null);
  const [sideFiles, setSideFiles] = useState([]);
  const [editingId, setEditingId] = useState('');
  const [saving, setSaving] = useState(false);
  const [togglingKey, setTogglingKey] = useState('');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [prodFilter, setProdFilter] = useState('all');

  const counts = useMemo(() => {
    return {
      all: products.length,
      bestSeller: products.filter((p) => p.isBestSeller).length,
      trending: products.filter((p) => p.isTrending).length,
      featured: products.filter((p) => p.isFeatured).length,
      sale: products.filter((p) => p.isOnSale).length,
      hidden: products.filter((p) => p.isActive === false).length,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (prodFilter === 'bestSeller' && !p.isBestSeller) return false;
      if (prodFilter === 'trending' && !p.isTrending) return false;
      if (prodFilter === 'featured' && !p.isFeatured) return false;
      if (prodFilter === 'sale' && !p.isOnSale) return false;
      if (prodFilter === 'fixed' && p.productType !== 'non-customized') return false;
      if (prodFilter === 'custom' && p.productType !== 'customized') return false;
      if (prodFilter === 'hidden' && p.isActive !== false) return false;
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
    const materialText = Array.isArray(prod.materials) ? prod.materials.join(', ') : '';
    const colorText = Array.isArray(prod.colors) ? prod.colors.join(', ') : '';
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
      materials: materialText,
      colors: colorText,
      category: prod.category?._id || prod.category || '',
      isBestSeller: Boolean(prod.isBestSeller),
      isTrending: Boolean(prod.isTrending),
      isFeatured: Boolean(prod.isFeatured),
      isOnSale: Boolean(prod.isOnSale),
      saleLabel: prod.saleLabel || '',
      isActive: prod.isActive !== false,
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
    setOptionDrafts({ sizes: '', materials: '', colors: '' });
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
      const mergedSizes = Array.from(
        new Set([...splitOptions(form.sizes), ...splitOptions(optionDrafts.sizes)])
      ).join(', ');
      const mergedMaterials = Array.from(
        new Set([...splitOptions(form.materials), ...splitOptions(optionDrafts.materials)])
      ).join(', ');
      const mergedColors = Array.from(
        new Set([...splitOptions(form.colors), ...splitOptions(optionDrafts.colors)])
      ).join(', ');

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
      fd.append('sizes', mergedSizes);
      fd.append('materials', mergedMaterials);
      fd.append('colors', mergedColors);
      fd.append('category', selectedCategory);
      fd.append('isBestSeller', String(form.isBestSeller));
      fd.append('isTrending', String(form.isTrending));
      fd.append('isFeatured', String(form.isFeatured));
      fd.append('isOnSale', String(form.isOnSale));
      fd.append('saleLabel', form.saleLabel.trim());
      fd.append('isActive', String(form.isActive));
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
    const key = `${prod._id}-${field}`;
    setTogglingKey(key);
    setError('');
    try {
      const currentVal = field === 'isActive' ? prod.isActive !== false : Boolean(prod[field]);
      const fd = new FormData();
      fd.append(field, String(!currentVal));
      await apiRequest(`/products/${prod._id}`, {
        method: 'PUT',
        auth: true,
        isFormData: true,
        body: fd,
      });
      await onReload();
    } catch (err) {
      setError(err.message || 'Could not update product marking.');
    } finally {
      setTogglingKey('');
    }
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
        className="bg-white border border-zinc-200 rounded-xl p-4 sm:p-5 space-y-4"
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

        {/* Easy Optional Buy-Now Customization Options (Material, Color, Size) */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <h3 className="text-xs sm:text-sm font-bold text-[#392063]">
              Buy Now Options — Material, Color &amp; Size (Optional)
            </h3>
            <p className="text-[11px] text-zinc-500">
              Only the fields you add options to will appear to customers on Buy Now.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <OptionChipInput
              label="Material Options"
              value={form.materials}
              draftValue={optionDrafts.materials}
              onDraftChange={(val) => setOptionDrafts((prev) => ({ ...prev, materials: val }))}
              onChange={(val) => setForm((prev) => ({ ...prev, materials: val }))}
              placeholder="Type & press Enter (e.g. Wood, Acrylic)"
              presets={MATERIAL_PRESETS}
            />
            <OptionChipInput
              label="Color Options"
              value={form.colors}
              draftValue={optionDrafts.colors}
              onDraftChange={(val) => setOptionDrafts((prev) => ({ ...prev, colors: val }))}
              onChange={(val) => setForm((prev) => ({ ...prev, colors: val }))}
              placeholder="Type & press Enter (e.g. Gold, Rose Pink)"
              presets={COLOR_PRESETS}
            />
            <OptionChipInput
              label="Size Options"
              value={form.sizes}
              draftValue={optionDrafts.sizes}
              onDraftChange={(val) => setOptionDrafts((prev) => ({ ...prev, sizes: val }))}
              onChange={(val) => setForm((prev) => ({ ...prev, sizes: val }))}
              placeholder="Type & press Enter (e.g. 5 inch, 8 inch)"
              presets={SIZE_PRESETS}
            />
          </div>
        </div>

        {/* Storefront Placement & Product Marking */}
        <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-[#392063]">
                Storefront Placement &amp; Product Marking
              </h3>
              <p className="text-[11px] text-zinc-500">
                Tap to choose which sections &amp; badges this gift gets on your store.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, isActive: !prev.isActive }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 border ${
                form.isActive
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-zinc-200 text-zinc-700 border-zinc-300'
              }`}
            >
              {form.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{form.isActive ? 'Visible in Store' : 'Hidden / Draft'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {MARKING_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = Boolean(form[opt.key]);
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setForm((prev) => ({ ...prev, [opt.key]: !prev[opt.key] }))}
                  className={`text-left p-2.5 rounded-xl border flex items-start gap-2.5 ${
                    active
                      ? opt.cardActive
                      : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      active ? opt.iconActive : 'bg-zinc-100 text-zinc-500'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold truncate">{opt.label}</span>
                      {active ? <Check className="w-3.5 h-3.5 shrink-0" /> : null}
                    </div>
                    <p className="text-[11px] opacity-75 leading-snug mt-0.5">{opt.hint}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {form.isOnSale ? (
            <div className="bg-white border border-rose-200 rounded-lg p-3 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <label className="text-xs font-semibold text-rose-900 shrink-0">
                  Sale Badge Label:
                </label>
                <input
                  type="text"
                  value={form.saleLabel}
                  onChange={(e) => setForm({ ...form, saleLabel: e.target.value })}
                  placeholder="e.g. HOT DEAL, 50% OFF or Festive Sale"
                  className="flex-1 px-3 py-1.5 text-xs border border-rose-300 rounded-lg"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-zinc-500 mr-1">Quick labels:</span>
                {SALE_LABEL_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, saleLabel: preset }))}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                      form.saleLabel === preset
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[42px] px-5 rounded-xl bg-[#392063] hover:bg-[#A8358F] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Saving...' : editingId ? 'Update Product' : 'Add Product'}</span>
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="min-h-[42px] px-4 rounded-xl border border-zinc-300 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      {/* Product List with Quick 1-Click Marking & Filters */}
      <div className="space-y-3">
        <div className="bg-white border border-zinc-200 rounded-xl p-3 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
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

            <p className="text-[11px] text-zinc-500">
              Tip: Click any tag button below a product to toggle its store section instantly.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: `All (${counts.all})` },
              { id: 'bestSeller', label: `Best Sellers (${counts.bestSeller})` },
              { id: 'trending', label: `Trending (${counts.trending})` },
              { id: 'featured', label: `Featured (${counts.featured})` },
              { id: 'sale', label: `On Sale (${counts.sale})` },
              { id: 'fixed', label: 'Fixed Price' },
              { id: 'custom', label: 'Customized' },
              { id: 'hidden', label: `Hidden (${counts.hidden})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setProdFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                  prodFilter === f.id
                    ? 'bg-[#392063] text-white border-[#392063]'
                    : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <h3 className="text-sm font-bold text-[#392063]">
          Showing {filteredProducts.length} of {products.length} Products
        </h3>
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-6 text-center text-sm text-zinc-500">
            No products match this filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {filteredProducts.map((prod) => {
              const isVisible = prod.isActive !== false;
              return (
                <div
                  key={prod._id}
                  className={`bg-white border rounded-xl p-3 flex gap-3 ${
                    isVisible ? 'border-zinc-200' : 'border-zinc-300 bg-zinc-50/70 opacity-80'
                  }`}
                >
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-zinc-100 shrink-0">
                    <img
                      src={optimizeImageUrl(prod.imageUrl, 200)}
                      alt={prod.title}
                      className="w-full h-full object-cover"
                    />
                    {!isVisible ? (
                      <span className="absolute inset-x-0 bottom-0 bg-zinc-900/85 text-white text-[9px] font-bold text-center py-0.5">
                        HIDDEN
                      </span>
                    ) : null}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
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
                            <span className="font-semibold text-[#A8358F]">Customized</span>
                          ) : prod.discountedPrice && prod.discountedPrice < prod.price ? (
                            <span>
                              <strong>₹{prod.discountedPrice}</strong>{' '}
                              <span className="line-through text-zinc-400">₹{prod.price}</span>
                            </span>
                          ) : (
                            <strong>₹{prod.price || 0}</strong>
                          )}{' '}
                          &bull; {prod.category?.name || 'Uncategorized'}
                          {prod.size ? ` • Size: ${prod.size}` : ''}
                          {prod.materials?.length ? ` • Material: ${prod.materials.join(', ')}` : ''}
                          {prod.colors?.length ? ` • Color: ${prod.colors.join(', ')}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(prod)}
                          title="Edit product"
                          className="px-2 py-1 rounded text-[11px] font-semibold border border-zinc-300 text-zinc-700 hover:bg-zinc-50 inline-flex items-center gap-1"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(prod._id)}
                          title="Delete product"
                          className="p-1.5 rounded text-[11px] font-semibold border border-rose-200 text-rose-600 hover:bg-rose-50 inline-flex items-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Quick 1-Click Marking Bar */}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {MARKING_OPTIONS.map((opt) => {
                        const Icon = opt.icon;
                        const active = Boolean(prod[opt.key]);
                        const busy = togglingKey === `${prod._id}-${opt.key}`;
                        const labelText =
                          opt.key === 'isOnSale' && active && prod.saleLabel
                            ? prod.saleLabel
                            : opt.shortLabel;

                        return (
                          <button
                            key={opt.key}
                            type="button"
                            disabled={busy}
                            onClick={() => quickToggle(prod, opt.key)}
                            className={`px-2 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 border disabled:opacity-50 ${
                              active
                                ? opt.pillActive
                                : 'bg-white text-zinc-600 border-zinc-300 hover:border-zinc-400'
                            }`}
                          >
                            <Icon className="w-3 h-3" />
                            <span>{labelText}</span>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        disabled={togglingKey === `${prod._id}-isActive`}
                        onClick={() => quickToggle(prod, 'isActive')}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 border disabled:opacity-50 ${
                          isVisible
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : 'bg-zinc-200 text-zinc-700 border-zinc-300'
                        }`}
                      >
                        {isVisible ? (
                          <Eye className="w-3 h-3" />
                        ) : (
                          <EyeOff className="w-3 h-3" />
                        )}
                        <span>{isVisible ? 'Visible' : 'Hidden'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
