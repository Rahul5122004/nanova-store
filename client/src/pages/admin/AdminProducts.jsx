import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Box,
  Upload,
  X,
  Check,
  Shirt,
  Sparkles,
  Building2,
  SlidersHorizontal,
  DollarSign,
  Layers,
  Save,
  RefreshCw,
  Package
} from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useAuth } from '../../context/AuthContext';

const LIMITED_SIZES = ['M', 'L', 'XL', 'XXL'];

const FALLBACK_CATEGORIES = [
  { id: 1, brand_id: 1, name: 'Oversized T-Shirts', slug: 'oversized-tees' },
  { id: 2, brand_id: 1, name: 'Regular Fit T-Shirts', slug: 'regular-fit-tees' },
  { id: 3, brand_id: 1, name: 'Printed T-Shirts', slug: 'printed-tees' },
  { id: 4, brand_id: 1, name: 'Custom T-Shirts', slug: 'custom-tees' },
  { id: 5, brand_id: 1, name: 'New Arrivals', slug: 'new-arrivals-tees' },
  { id: 6, brand_id: 1, name: 'Best Sellers', slug: 'best-sellers-tees' },
  { id: 'limited-item', brand_id: 1, name: 'Limited Item', slug: 'limited-item' },
  { id: 7, brand_id: 2, name: 'Birthday Gifts', slug: 'birthday-gifts' },
  { id: 8, brand_id: 2, name: 'Anniversary Gifts', slug: 'anniversary-gifts' },
  { id: 9, brand_id: 2, name: 'Couple Gifts', slug: 'couple-gifts' },
  { id: 10, brand_id: 2, name: 'Personalized Gifts', slug: 'personalized-gifts' },
  { id: 11, brand_id: 2, name: 'Gift Hampers', slug: 'gift-hampers' },
  { id: 12, brand_id: 2, name: 'Surprise Boxes', slug: 'surprise-boxes' },
  { id: 13, brand_id: 2, name: 'Customized Gifts', slug: 'customized-gifts' },
  { id: 14, brand_id: 2, name: 'Special Occasion Gifts', slug: 'special-occasion-gifts' }
];

export default function AdminProducts() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [brandFilter, setBrandFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Full Adjust & Edit Modal State
  const [adjustingProduct, setAdjustingProduct] = useState(null);
  const [adjustForm, setAdjustForm] = useState({
    brand_id: 1,
    category_id: 1,
    name: '',
    sku: '',
    description: '',
    selling_price: '',
    purchase_cost: '',
    is_best_seller: 0,
    is_new_arrival: 1,
    is_featured: 1,
    is_limited_edition: 0,
    is_active: 1,
    customization_allowed: 0,
    customization_placeholder: '',
    variants: []
  });
  const [adjustImageFile, setAdjustImageFile] = useState(null);
  const [adjustImagePreview, setAdjustImagePreview] = useState(null);
  const [savingAdjust, setSavingAdjust] = useState(false);
  const [adjustError, setAdjustError] = useState('');

  // New Product Form State
  const [formData, setFormData] = useState({
    brand_id: 1,
    category_id: 1,
    sku: '',
    name: '',
    description: '',
    selling_price: '',
    purchase_cost: '',
    model_3d_type: 'garment',
    customization_allowed: 0,
    customization_placeholder: '',
    is_featured: 1,
    is_new_arrival: 1,
    is_best_seller: 0,
    is_limited_edition: 0
  });

  const [limitedSelectedSizes, setLimitedSelectedSizes] = useState(['L']);
  const [limitedColor, setLimitedColor] = useState('Limited Edition');

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Variants to add
  const [variantsList, setVariantsList] = useState([
    { size: 'S', color: 'Black', color_hex: '#111111', stock_quantity: 10, low_stock_threshold: 5 },
    { size: 'M', color: 'Black', color_hex: '#111111', stock_quantity: 15, low_stock_threshold: 5 },
    { size: 'L', color: 'Black', color_hex: '#111111', stock_quantity: 20, low_stock_threshold: 5 },
    { size: 'XL', color: 'Black', color_hex: '#111111', stock_quantity: 12, low_stock_threshold: 5 },
    { size: 'XXL', color: 'Black', color_hex: '#111111', stock_quantity: 8, low_stock_threshold: 5 }
  ]);

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [modalError, setModalError] = useState('');

  const getDefaultVariantsForBrand = (brandId) =>
    Number(brandId) === 2
      ? [{ size: 'Standard', color: 'Default', color_hex: '#ffffff', stock_quantity: '10', low_stock_threshold: 5 }]
      : [
          { size: 'S', color: 'Black', color_hex: '#111111', stock_quantity: '10', low_stock_threshold: 5 },
          { size: 'M', color: 'Black', color_hex: '#111111', stock_quantity: '15', low_stock_threshold: 5 },
          { size: 'L', color: 'Black', color_hex: '#111111', stock_quantity: '20', low_stock_threshold: 5 },
          { size: 'XL', color: 'Black', color_hex: '#111111', stock_quantity: '12', low_stock_threshold: 5 },
          { size: 'XXL', color: 'Black', color_hex: '#111111', stock_quantity: '8', low_stock_threshold: 5 }
        ];

  const isLimitedCategory = (brandId, catId) => {
    if (Number(brandId) !== 1) return false;
    if (String(catId) === 'limited-item') return true;
    const match = categories.find((c) => String(c.id) === String(catId));
    return match?.slug === 'limited-item';
  };

  const getCategoriesForBrand = (brandId) => {
    const bId = Number(brandId);
    const list = categories.filter((c) => Number(c.brand_id) === bId);
    if (bId === 1 && !list.some((c) => c.slug === 'limited-item')) {
      return [...list, { id: 'limited-item', brand_id: 1, name: 'Limited Item', slug: 'limited-item' }];
    }
    return list;
  };

  const isAddLimitedMode = isLimitedCategory(formData.brand_id, formData.category_id);

  const toggleLimitedSize = (size) => {
    setLimitedSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const handleOpenAddModal = () => {
    const defaultBrand = brandFilter === 'surprise_nanova' ? 2 : 1;
    const defaultCats = getCategoriesForBrand(defaultBrand);
    setFormData({
      brand_id: defaultBrand,
      category_id: defaultCats[0]?.id || (defaultBrand === 1 ? 1 : 7),
      sku: '',
      name: '',
      description: '',
      selling_price: '',
      purchase_cost: '',
      model_3d_type: defaultBrand === 1 ? 'garment' : 'gift',
      customization_allowed: 0,
      customization_placeholder: '',
      is_featured: 1,
      is_new_arrival: 1,
      is_best_seller: 0,
      is_limited_edition: 0
    });
    setLimitedSelectedSizes(['L']);
    setLimitedColor('Limited Edition');
    setVariantsList(getDefaultVariantsForBrand(defaultBrand));
    setImageFile(null);
    setImagePreview(null);
    setModalError('');
    setShowAddModal(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0] || null;
    setImageFile(file);
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImagePreview(null);
    }
  };

  const handleBrandChange = (newBrandId) => {
    const brandId = Number(newBrandId);
    const defaultCats = getCategoriesForBrand(brandId);
    setFormData({
      ...formData,
      brand_id: brandId,
      category_id: defaultCats[0]?.id || (brandId === 1 ? 1 : 7),
      is_limited_edition: 0
    });
    setVariantsList(getDefaultVariantsForBrand(brandId));
  };

  useEffect(() => {
    fetch('/api/products/categories')
      .then((r) => r.json())
      .then((data) => {
        if (data.success && Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
      })
      .catch(() => {});
  }, []);

  const loadProducts = () => {
    setLoading(true);
    let url = `/api/products?activeOnly=false&brand=${brandFilter}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setProducts(data.products || []);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, [brandFilter, search]);

  const handleAddVariantRow = () => {
    setVariantsList([
      ...variantsList,
      { size: '', color: '', color_hex: '#000000', stock_quantity: 0, low_stock_threshold: 5 }
    ]);
  };

  const handleRemoveVariantRow = (index) => {
    setVariantsList(variantsList.filter((_, i) => i !== index));
  };

  const handleVariantChange = (index, field, value) => {
    const updated = [...variantsList];
    updated[index][field] = value;
    setVariantsList(updated);
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalError('');

    try {
      let cleanedVariants = [];
      if (isAddLimitedMode) {
        if (limitedSelectedSizes.length === 0) {
          throw new Error('Please select at least one size (M, L, XL, or XXL) for this Limited Item.');
        }
        cleanedVariants = limitedSelectedSizes.map((sz) => ({
          size: sz,
          color: (limitedColor || 'Limited Edition').trim(),
          color_hex: '#111111',
          stock_quantity: 1,
          low_stock_threshold: 1
        }));
      } else {
        cleanedVariants = variantsList.map((v) => ({
          size: (v.size || 'Standard').trim(),
          color: (v.color || 'Default').trim(),
          color_hex: v.color_hex || '#000000',
          stock_quantity: Math.max(0, parseInt(v.stock_quantity, 10) || 0),
          low_stock_threshold: Number(v.low_stock_threshold || 5)
        }));

        if (cleanedVariants.length === 0) {
          throw new Error('Please add at least one size / unit variant row.');
        }
      }

      const totalUnitsAdded = cleanedVariants.reduce((s, v) => s + v.stock_quantity, 0);

      const data = new FormData();
      Object.keys(formData).forEach((k) => {
        if (k === 'is_limited_edition') {
          data.append(k, isAddLimitedMode ? '1' : String(formData[k] || 0));
        } else {
          data.append(k, formData[k]);
        }
      });
      if (imageFile) data.append('front_image', imageFile);
      data.append('variants', JSON.stringify(cleanedVariants));
      data.append('variantsJson', JSON.stringify(cleanedVariants));
      data.append('initial_stock', String(totalUnitsAdded));

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: data
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to create product.');
      }

      setShowAddModal(false);
      setImageFile(null);
      setImagePreview(null);
      setStatusMsg(
        isAddLimitedMode
          ? `Limited Item "${formData.name}" published (${limitedSelectedSizes.join(', ')}) — now live in top showcase!`
          : `Product "${formData.name}" created with ${totalUnitsAdded} stock units!`
      );
      setTimeout(() => setStatusMsg(''), 5000);
      setFormData({
        brand_id: 1,
        category_id: 1,
        sku: '',
        name: '',
        description: '',
        selling_price: '',
        purchase_cost: '',
        model_3d_type: 'garment',
        customization_allowed: 0,
        customization_placeholder: '',
        is_featured: 1,
        is_new_arrival: 1,
        is_best_seller: 0,
        is_limited_edition: 0
      });
      setLimitedSelectedSizes(['L']);
      setVariantsList(getDefaultVariantsForBrand(1));
      loadProducts();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      loadProducts();
    } catch (err) {
      alert(err.message);
    }
  };

  // Open Full Adjust / Edit Modal
  const handleOpenAdjust = (prod) => {
    setAdjustingProduct(prod);
    setAdjustError('');
    setAdjustImageFile(null);
    setAdjustImagePreview(prod.front_image || null);
    const existingVariants = prod.variants && prod.variants.length > 0 ? prod.variants : [
      { id: null, size: 'Standard', color: 'Default', stock_quantity: prod.total_stock || 0 }
    ];
    setAdjustForm({
      brand_id: Number(prod.brand_id || 1),
      category_id: Number(prod.category_id || (Number(prod.brand_id) === 2 ? 7 : 1)),
      name: prod.name || '',
      sku: prod.sku || '',
      description: prod.description || '',
      selling_price: prod.selling_price ?? '',
      purchase_cost: prod.purchase_cost ?? '',
      is_best_seller: Number(prod.is_best_seller) === 1 ? 1 : 0,
      is_new_arrival: Number(prod.is_new_arrival) === 1 ? 1 : 0,
      is_featured: Number(prod.is_featured) === 1 ? 1 : 0,
      is_limited_edition: (Number(prod.is_limited_edition) === 1 || prod.category_slug === 'limited-item') ? 1 : 0,
      is_active: Number(prod.is_active ?? 1) === 1 ? 1 : 0,
      customization_allowed: Number(prod.customization_allowed) === 1 ? 1 : 0,
      customization_placeholder: prod.customization_placeholder || '',
      variants: existingVariants.map((v) => ({
        id: v.id,
        product_id: prod.id,
        size: v.size || 'Standard',
        color: v.color || 'Default',
        current_stock: Number(v.stock_quantity || 0),
        new_stock: Number(v.stock_quantity || 0)
      }))
    });
  };

  // Save Full Product Details & Stock Adjustments
  const handleSaveAdjust = async (e) => {
    e.preventDefault();
    setSavingAdjust(true);
    setAdjustError('');

    try {
      // 1. Update all product fields, image, badges & variant size/color metadata (plus any new variants)
      const form = new FormData();
      form.append('brand_id', String(adjustForm.brand_id));
      form.append('category_id', String(adjustForm.category_id));
      form.append('name', adjustForm.name.trim());
      form.append('sku', adjustForm.sku.trim());
      form.append('description', adjustForm.description || '');
      form.append('selling_price', String(adjustForm.selling_price));
      form.append('purchase_cost', String(adjustForm.purchase_cost));
      form.append('is_best_seller', String(adjustForm.is_best_seller));
      form.append('is_new_arrival', String(adjustForm.is_new_arrival));
      form.append('is_featured', String(adjustForm.is_featured));
      form.append('is_limited_edition', Number(adjustForm.brand_id) === 1 ? String(adjustForm.is_limited_edition) : '0');
      form.append('is_active', String(adjustForm.is_active));
      form.append('customization_allowed', String(adjustForm.customization_allowed));
      form.append('customization_placeholder', adjustForm.customization_placeholder || '');
      form.append(
        'variants',
        JSON.stringify(
          adjustForm.variants.map((v) => ({
            id: v.id || null,
            size: v.size || 'Standard',
            color: v.color || 'Default',
            stock_quantity: Math.max(0, parseInt(v.new_stock, 10) || 0)
          }))
        )
      );
      if (adjustImageFile) {
        form.append('front_image', adjustImageFile);
      }

      const pRes = await fetch(`/api/products/${adjustingProduct.id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: form
      });

      if (!pRes.ok) {
        const j = await pRes.json();
        throw new Error(j.message || 'Failed to update product details.');
      }

      // 2. Adjust existing variants stock if changed
      for (const v of adjustForm.variants) {
        if (!v.id) continue; // Newly added variants already got created with initial stock inside PUT above
        const targetUnits = Math.max(0, parseInt(v.new_stock, 10) || 0);
        const diff = targetUnits - Number(v.current_stock);
        if (diff !== 0) {
          const adjRes = await fetch('/api/inventory/adjust', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              variant_id: v.id,
              product_id: adjustingProduct.id,
              new_stock: targetUnits,
              quantity_change: diff,
              reason: 'Adjust Product & Stock from Admin'
            })
          });
          const adjJson = await adjRes.json();
          if (!adjRes.ok || !adjJson.success) {
            throw new Error(adjJson.message || 'Failed to adjust stock units.');
          }
        }
      }

      setAdjustingProduct(null);
      setAdjustImageFile(null);
      setStatusMsg(`Product "${adjustForm.name}" updated successfully!`);
      setTimeout(() => setStatusMsg(''), 4000);
      loadProducts();
    } catch (err) {
      setAdjustError(err.message);
    } finally {
      setSavingAdjust(false);
    }
  };

  return (
    <AdminLayout activeBrand={brandFilter} onSelectBrand={setBrandFilter}>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black font-syne text-zinc-900 dark:text-white tracking-tight flex items-center gap-2.5">
              <Package className="w-6 h-6 text-indigo-400" />
              <span>Products &amp; Stock Management</span>
            </h1>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
              Combined catalog covering both Nanova Tees and Surprise Nanova. Adjust prices, restock inventory, or create drops.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              onClick={handleOpenAddModal}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-black font-bold text-xs transition active:scale-95 shadow-lg"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Product</span>
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="p-3.5 bg-emerald-950/80 border border-emerald-700 text-emerald-200 text-xs font-bold rounded-2xl flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" />
              {statusMsg}
            </span>
            <button onClick={() => setStatusMsg('')} className="p-1 text-emerald-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Filter Bar: Brand Pills + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Brand Switcher Pills */}
          <div className="flex flex-wrap items-center gap-2 p-1.5 bg-zinc-200 dark:bg-zinc-900 rounded-2xl border border-zinc-300 dark:border-zinc-800">
            <button
              onClick={() => setBrandFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                brandFilter === 'all'
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-black shadow'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>All Stores ({products.length})</span>
            </button>

            <button
              onClick={() => setBrandFilter('nanova_tees')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                brandFilter === 'nanova_tees'
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-black shadow'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-white'
              }`}
            >
              <Shirt className="w-3.5 h-3.5" />
              <span>👕 Nanova Tees</span>
            </button>

            <button
              onClick={() => setBrandFilter('surprise_nanova')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                brandFilter === 'surprise_nanova'
                  ? 'bg-amber-500 text-black shadow'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-amber-400'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>✨ Surprise Nanova</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by name, SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 pl-9 pr-3 py-2 text-xs rounded-xl text-zinc-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>

        {/* Products List: Mobile Cards (< md) + Desktop Table (>= md) */}
        <div className="bg-[#0c0c10] rounded-2xl border border-zinc-800 overflow-hidden shadow-xl text-white">
          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-zinc-800">
            {products.length === 0 ? (
              <div className="py-12 px-4 text-center space-y-3">
                <Package className="w-10 h-10 text-zinc-600 mx-auto" />
                <p className="text-sm font-bold text-white">No products added yet</p>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                  Click "Add New Product" above to add T-Shirts or Gifts with your unit stock.
                </p>
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    onClick={handleOpenAddModal}
                    className="px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-black font-extrabold text-xs flex items-center gap-2 shadow-lg"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add First Product</span>
                  </button>
                </div>
              </div>
            ) : (
              products.map((p) => {
                const isTees = p.brand_code === 'nanova_tees' || p.brand_id === 1;
                return (
                  <div key={p.id} className="p-4 space-y-3 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-14 bg-zinc-900 rounded-lg p-1 border border-zinc-800 flex items-center justify-center flex-shrink-0">
                        {p.front_image ? (
                          <img
                            src={p.front_image}
                            alt={p.name}
                            onError={(e) => { e.target.style.display = 'none'; }}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <Package className="w-5 h-5 text-zinc-500" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-sm text-white block truncate">{p.name}</span>
                        <span className="text-[10px] text-zinc-400 font-mono block">SKU: {p.sku}</span>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                              isTees
                                ? 'bg-zinc-800 text-zinc-200 border border-zinc-700'
                                : 'bg-amber-950/80 text-amber-300 border border-amber-800/80'
                            }`}
                          >
                            {isTees ? 'NANOVA TEES' : 'SURPRISE NANOVA'}
                          </span>
                          {(Number(p.is_limited_edition) === 1 || p.category_slug === 'limited-item') && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-950/90 text-emerald-300 border border-emerald-600/60">
                              LIMITED
                            </span>
                          )}
                          <span className="text-[10px] text-zinc-400">{p.category_name}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-[#14141c] p-2.5 rounded-xl border border-zinc-800 text-center">
                      <div>
                        <span className="text-[10px] text-zinc-400 block">Selling</span>
                        <span className="font-bold text-white">₹{Number(p.selling_price).toFixed(0)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-400 block">Cost</span>
                        <span className="text-zinc-300">₹{Number(p.purchase_cost).toFixed(0)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-400 block">Stock</span>
                        <span className={`font-bold ${p.total_stock <= 5 ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {p.total_stock} Units
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleOpenAdjust(p)}
                        className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white text-xs font-bold transition"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>Adjust / Edit</span>
                      </button>

                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-red-950/60 hover:bg-red-900 border border-red-800 text-red-200 text-xs font-bold transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-[#14141c] text-[11px] uppercase font-bold text-zinc-300 border-b border-zinc-800">
                <tr>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Store Brand</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Selling Price</th>
                  <th className="py-3 px-4">Cost Price (COGS)</th>
                  <th className="py-3 px-4">Total Stock</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-zinc-400">
                      <div className="space-y-3">
                        <Package className="w-10 h-10 text-zinc-600 mx-auto" />
                        <p className="text-sm font-bold text-white">No products added yet</p>
                        <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                          Click below to add your products with exact size, color, price, and stock units.
                        </p>
                        <div className="flex items-center justify-center gap-2 pt-2">
                          <button
                            onClick={handleOpenAddModal}
                            className="px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-black font-extrabold text-xs flex items-center gap-2 shadow-lg"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add New Product</span>
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  products.map((p) => {
                    const isTees = p.brand_code === 'nanova_tees' || p.brand_id === 1;
                    return (
                      <tr key={p.id} className="hover:bg-zinc-900/60 transition">
                        <td className="py-3 px-4 flex items-center gap-3">
                          <div className="w-12 h-14 bg-zinc-900 rounded-lg p-1 border border-zinc-800 flex items-center justify-center flex-shrink-0">
                            {p.front_image ? (
                              <img
                                src={p.front_image}
                                alt={p.name}
                                onError={(e) => { e.target.style.display = 'none'; }}
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <Package className="w-5 h-5 text-zinc-500" />
                            )}
                          </div>
                          <div>
                            <span className="font-bold text-white block">{p.name}</span>
                            <div className="flex flex-wrap items-center gap-1 mt-0.5">
                              <span className="text-[10px] text-zinc-400 font-mono">SKU: {p.sku}</span>
                              {Number(p.is_best_seller) === 1 && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-bold">
                                  Best Seller
                                </span>
                              )}
                              {(Number(p.is_limited_edition) === 1 || p.category_slug === 'limited-item') && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[9px] font-bold">
                                  Limited Drop
                                </span>
                              )}
                              {Number(p.is_active) === 0 && (
                                <span className="px-1.5 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/40 text-[9px] font-bold">
                                  Hidden
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              isTees
                                ? 'bg-zinc-800 text-zinc-200 border border-zinc-700'
                                : 'bg-amber-950/80 text-amber-300 border border-amber-800/80'
                            }`}
                          >
                            {isTees ? 'NANOVA TEES' : 'SURPRISE NANOVA'}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-zinc-300">{p.category_name}</td>

                        <td className="py-3 px-4 font-bold text-white">
                          ₹{Number(p.selling_price).toFixed(2)}
                        </td>

                        <td className="py-3 px-4 text-orange-400 font-mono">
                          ₹{Number(p.purchase_cost).toFixed(2)}
                        </td>

                        <td className="py-3 px-4">
                          <span className={`font-bold block ${p.total_stock <= 5 ? 'text-amber-400' : 'text-emerald-400'}`}>
                            {p.total_stock} Units
                          </span>
                          {p.variants?.length > 0 && (
                            <span className="text-[10px] text-zinc-400 font-mono block truncate max-w-[160px]">
                              {p.variants.map((v) => `${v.size}:${v.stock_quantity}`).join(' • ')}
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => handleOpenAdjust(p)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs transition border border-zinc-700"
                            title="Adjust All Details & Stock"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            <span>Adjust / Edit</span>
                          </button>

                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-1.5 text-zinc-400 hover:text-red-400 rounded-lg transition"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ======================================================== */}
        {/* FULL ADJUST & EDIT PRODUCT MODAL */}
        {/* ======================================================== */}
        {adjustingProduct && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#0c0c11] border border-zinc-800 rounded-3xl max-w-2xl w-full p-6 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl text-white">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div>
                  <span className="text-[10px] uppercase font-bold text-indigo-400 block">Edit Product &amp; Adjust Stock</span>
                  <h3 className="font-bold text-base text-white">{adjustingProduct.name}</h3>
                </div>
                <button
                  onClick={() => setAdjustingProduct(null)}
                  className="p-1 text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {adjustError && (
                <div className="p-3 bg-red-950 border border-red-800 text-red-200 text-xs rounded-xl">
                  {adjustError}
                </div>
              )}

              <form onSubmit={handleSaveAdjust} className="space-y-4">
                {/* Brand, Category, Product Name, SKU */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-zinc-300 block mb-1">Store Brand *</label>
                    <select
                      value={adjustForm.brand_id}
                      onChange={(e) => {
                        const bId = Number(e.target.value);
                        setAdjustForm({
                          ...adjustForm,
                          brand_id: bId,
                          category_id: bId === 1 ? 1 : 7
                        });
                      }}
                      className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white font-semibold"
                    >
                      <option value={1}>NANOVA TEES</option>
                      <option value={2}>SURPRISE NANOVA</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-zinc-300 block mb-1">Category *</label>
                      <select
                        value={adjustForm.category_id}
                        onChange={(e) => {
                          const val = e.target.value;
                          const isLim = isLimitedCategory(adjustForm.brand_id, val);
                          setAdjustForm({
                            ...adjustForm,
                            category_id: val === 'limited-item' ? val : Number(val),
                            is_limited_edition: isLim ? 1 : adjustForm.is_limited_edition
                          });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white font-semibold"
                      >
                        {getCategoriesForBrand(adjustForm.brand_id).map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-zinc-300 block mb-1">Product Name *</label>
                    <input
                      type="text"
                      required
                      value={adjustForm.name}
                      onChange={(e) => setAdjustForm({ ...adjustForm, name: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-zinc-300 block mb-1">SKU</label>
                    <input
                      type="text"
                      value={adjustForm.sku}
                      onChange={(e) => setAdjustForm({ ...adjustForm, sku: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white font-mono uppercase"
                    />
                  </div>
                </div>

                {/* Price Adjustments */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-zinc-300 block mb-1">
                      Selling Price (₹) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={adjustForm.selling_price}
                      onChange={(e) => setAdjustForm({ ...adjustForm, selling_price: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-zinc-300 block mb-1">
                      Cost Price / COGS (₹) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={adjustForm.purchase_cost}
                      onChange={(e) => setAdjustForm({ ...adjustForm, purchase_cost: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-orange-300 font-mono font-bold"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-[11px] font-semibold text-zinc-300 block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={adjustForm.description}
                    onChange={(e) => setAdjustForm({ ...adjustForm, description: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white"
                  />
                </div>

                {/* Product Badges & Visibility Flags */}
                <div className="p-3.5 rounded-2xl bg-[#14141c] border border-zinc-800 space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 block">
                    Badges &amp; Options
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={adjustForm.is_best_seller === 1}
                        onChange={(e) => setAdjustForm({ ...adjustForm, is_best_seller: e.target.checked ? 1 : 0 })}
                        className="accent-amber-500 w-4 h-4 rounded"
                      />
                      <span className="font-semibold text-amber-300">Best Seller</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={adjustForm.is_new_arrival === 1}
                        onChange={(e) => setAdjustForm({ ...adjustForm, is_new_arrival: e.target.checked ? 1 : 0 })}
                        className="accent-emerald-500 w-4 h-4 rounded"
                      />
                      <span className="font-semibold text-emerald-300">New Drop</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={adjustForm.is_featured === 1}
                        onChange={(e) => setAdjustForm({ ...adjustForm, is_featured: e.target.checked ? 1 : 0 })}
                        className="accent-indigo-500 w-4 h-4 rounded"
                      />
                      <span className="font-semibold text-zinc-200">Featured</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={adjustForm.is_active === 1}
                        onChange={(e) => setAdjustForm({ ...adjustForm, is_active: e.target.checked ? 1 : 0 })}
                        className="accent-emerald-500 w-4 h-4 rounded"
                      />
                      <span className="font-semibold text-white">Show on Website</span>
                    </label>

                    {Number(adjustForm.brand_id) === 1 && (
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={adjustForm.is_limited_edition === 1}
                          onChange={(e) => setAdjustForm({ ...adjustForm, is_limited_edition: e.target.checked ? 1 : 0 })}
                          className="accent-emerald-400 w-4 h-4 rounded"
                        />
                        <span className="font-semibold text-emerald-300">Limited Top Showcase</span>
                      </label>
                    )}

                    <label className="flex items-center gap-2 cursor-pointer select-none sm:col-span-2">
                      <input
                        type="checkbox"
                        checked={adjustForm.customization_allowed === 1}
                        onChange={(e) => setAdjustForm({ ...adjustForm, customization_allowed: e.target.checked ? 1 : 0 })}
                        className="accent-amber-500 w-4 h-4 rounded"
                      />
                      <span className="font-semibold text-zinc-200">Allow Personalization Note</span>
                    </label>
                  </div>

                  {adjustForm.customization_allowed === 1 && (
                    <input
                      type="text"
                      placeholder="Custom note prompt placeholder (e.g. Enter name to print)"
                      value={adjustForm.customization_placeholder}
                      onChange={(e) => setAdjustForm({ ...adjustForm, customization_placeholder: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white"
                    />
                  )}
                </div>

                {/* Replace Product Image */}
                <div className="p-3.5 rounded-2xl bg-[#14141c] border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {adjustImagePreview && (
                      <img
                        src={adjustImagePreview}
                        alt="Preview"
                        className="w-12 h-12 object-contain rounded-lg bg-zinc-950 p-1 border border-zinc-700"
                      />
                    )}
                    <div>
                      <span className="text-xs font-semibold text-zinc-200 block">Change Product Image (Optional)</span>
                      <span className="text-[10px] text-zinc-400">Leave blank to keep existing photo</span>
                    </div>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0] || null;
                      setAdjustImageFile(f);
                      if (f) setAdjustImagePreview(URL.createObjectURL(f));
                    }}
                    className="text-xs text-zinc-300 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-white file:text-black hover:file:bg-zinc-200 cursor-pointer"
                  />
                </div>

                {/* Variant Size / Color & Stock Adjustments */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-semibold text-zinc-300">
                      Variants &amp; Stock Quantity (Size / Color / Units)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setAdjustForm({
                          ...adjustForm,
                          variants: [
                            ...adjustForm.variants,
                            { id: null, size: '', color: 'Default', current_stock: 0, new_stock: 10 }
                          ]
                        })
                      }
                      className="text-[11px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Add Size/Variant
                    </button>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {adjustForm.variants.map((v, i) => (
                      <div
                        key={v.id || `new-${i}`}
                        className="grid grid-cols-12 gap-2 items-center p-2.5 bg-zinc-950 rounded-xl border border-zinc-800 text-xs"
                      >
                        <div className="col-span-3">
                          <input
                            type="text"
                            placeholder="Size"
                            value={v.size}
                            onChange={(e) => {
                              const updated = [...adjustForm.variants];
                              updated[i].size = e.target.value;
                              setAdjustForm({ ...adjustForm, variants: updated });
                            }}
                            className="w-full bg-zinc-900 border border-zinc-700 px-2 py-1 text-xs font-bold text-white rounded-lg"
                          />
                        </div>

                        <div className="col-span-3">
                          <input
                            type="text"
                            placeholder="Color"
                            value={v.color}
                            onChange={(e) => {
                              const updated = [...adjustForm.variants];
                              updated[i].color = e.target.value;
                              setAdjustForm({ ...adjustForm, variants: updated });
                            }}
                            className="w-full bg-zinc-900 border border-zinc-700 px-2 py-1 text-xs text-zinc-200 rounded-lg"
                          />
                        </div>

                        <div className="col-span-6 flex items-center justify-end gap-1.5">
                          <span className="text-[10px] text-zinc-500 mr-1 hidden sm:inline">DB: {v.current_stock}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...adjustForm.variants];
                              updated[i].new_stock = Math.max(0, (parseInt(updated[i].new_stock, 10) || 0) - 1);
                              setAdjustForm({ ...adjustForm, variants: updated });
                            }}
                            className="w-7 h-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-bold flex items-center justify-center"
                          >
                            -
                          </button>

                          <input
                            type="number"
                            min="0"
                            value={v.new_stock}
                            onChange={(e) => {
                              const updated = [...adjustForm.variants];
                              const raw = e.target.value;
                              updated[i].new_stock = raw === '' ? '' : Math.max(0, parseInt(raw, 10) || 0);
                              setAdjustForm({ ...adjustForm, variants: updated });
                            }}
                            className="w-14 bg-zinc-900 border border-zinc-700 py-1 text-center text-xs font-mono font-bold text-white rounded-lg"
                          />

                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...adjustForm.variants];
                              updated[i].new_stock = (parseInt(updated[i].new_stock, 10) || 0) + 1;
                              setAdjustForm({ ...adjustForm, variants: updated });
                            }}
                            className="w-7 h-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-bold flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setAdjustingProduct(null)}
                    className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingAdjust}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingAdjust ? 'Saving...' : 'Save All Changes'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* ADD PRODUCT MODAL */}
        {/* ======================================================== */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#0e0e14] border border-zinc-800 rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl text-white">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <h3 className="font-syne font-bold text-lg text-white">Create New Product</h3>
                <button onClick={() => setShowAddModal(false)} className="p-1 text-zinc-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {modalError && (
                <div className="p-3 bg-red-950/60 border border-red-800 text-red-200 text-xs rounded-xl">
                  {modalError}
                </div>
              )}

              <form onSubmit={handleCreateProduct} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-300">Assign Brand *</label>
                    <select
                      value={formData.brand_id}
                      onChange={(e) => handleBrandChange(e.target.value)}
                      className="w-full bg-[#181822] border border-zinc-700 text-white px-3.5 py-2.5 text-xs rounded-xl focus:outline-none focus:border-zinc-500"
                    >
                      <option value={1}>NANOVA TEES</option>
                      <option value={2}>SURPRISE NANOVA</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-300">Category *</label>
                    <select
                      value={formData.category_id}
                      onChange={(e) => {
                        const val = e.target.value;
                        const isLim = isLimitedCategory(formData.brand_id, val);
                        setFormData({
                          ...formData,
                          category_id: val === 'limited-item' ? val : Number(val),
                          is_limited_edition: isLim ? 1 : 0
                        });
                      }}
                      className="w-full bg-[#181822] border border-zinc-700 text-white px-3.5 py-2.5 text-xs rounded-xl focus:outline-none focus:border-zinc-500"
                    >
                      {getCategoriesForBrand(formData.brand_id).map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-300">Product Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Acid Wash Heavyweight Tee"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-[#181822] border border-zinc-700 text-white placeholder-zinc-500 px-3.5 py-2.5 text-xs rounded-xl focus:outline-none focus:border-zinc-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-300">Selling Price (INR) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="799.00"
                      value={formData.selling_price}
                      onChange={(e) => setFormData({ ...formData, selling_price: e.target.value })}
                      className="w-full bg-[#181822] border border-zinc-700 text-white placeholder-zinc-500 px-3.5 py-2.5 text-xs rounded-xl focus:outline-none focus:border-zinc-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-300">Purchase Unit Cost (INR) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="320.00"
                      value={formData.purchase_cost}
                      onChange={(e) => setFormData({ ...formData, purchase_cost: e.target.value })}
                      className="w-full bg-[#181822] border border-zinc-700 text-white placeholder-zinc-500 px-3.5 py-2.5 text-xs rounded-xl focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-300">Description</label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-[#181822] border border-zinc-700 text-white placeholder-zinc-500 px-3.5 py-2 text-xs rounded-xl focus:outline-none focus:border-zinc-500"
                  />
                </div>

                {/* Single Image Upload */}
                <div className="p-4 rounded-2xl bg-[#14141c] border border-zinc-800 space-y-3">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                        <Upload className="w-4 h-4 text-amber-400" />
                        <span>Product Image *</span>
                      </label>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        Upload a single product photo (JPEG, PNG or WEBP)
                      </p>
                    </div>

                    <input
                      type="file"
                      accept="image/*"
                      required={!imageFile}
                      onChange={handleImageChange}
                      className="text-xs text-zinc-300 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-white file:text-black hover:file:bg-zinc-200 cursor-pointer"
                    />
                  </div>

                  {imagePreview && (
                    <div className="mt-2 flex items-center gap-3 p-2 bg-[#1c1c28] rounded-xl border border-zinc-700/60 max-w-sm">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-16 h-16 object-contain rounded-lg bg-zinc-950 p-1 border border-zinc-800"
                      />
                      <div className="text-xs text-zinc-300">
                        <span className="font-bold text-emerald-400 block">✓ Image Selected</span>
                        <span className="text-[10px] text-zinc-400 truncate block max-w-[200px]">
                          {imageFile?.name}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Size & Colour Variant Matrix Generator (Streamlined M/L/XL/XXL Picker for Limited Items) */}
                {isAddLimitedMode ? (
                  <div className="space-y-3 p-4 rounded-2xl bg-emerald-950/35 border border-emerald-700/60">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 mb-0.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span>Limited Item • Top Showcase Drop</span>
                        </span>
                        <h4 className="text-xs font-bold text-white">
                          Select Available Sizes (M, L, XL, XXL)
                        </h4>
                        <p className="text-[11px] text-zinc-400">
                          No unit count required — each chosen size is listed as an exclusive piece and automatically disappears once sold.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2.5 pt-1">
                      {LIMITED_SIZES.map((sz) => {
                        const active = limitedSelectedSizes.includes(sz);
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => toggleLimitedSize(sz)}
                            className={`py-3 rounded-xl font-black text-sm tracking-wide transition border-2 flex flex-col items-center justify-center gap-0.5 ${
                              active
                                ? 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white border-amber-400 shadow-lg scale-[1.02]'
                                : 'bg-[#14141c] text-zinc-400 border-zinc-700 hover:border-zinc-500 hover:text-white'
                            }`}
                          >
                            <span>{sz}</span>
                            <span className={`text-[9px] font-semibold ${active ? 'text-amber-300' : 'text-zinc-500'}`}>
                              {active ? '✓ Selected' : 'Tap to add'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-2 flex-1">
                        <label className="text-[11px] font-semibold text-zinc-300 whitespace-nowrap">
                          Color Tag:
                        </label>
                        <input
                          type="text"
                          value={limitedColor}
                          onChange={(e) => setLimitedColor(e.target.value)}
                          placeholder="e.g. Black / Washed Charcoal"
                          className="w-full sm:w-56 bg-[#181822] border border-zinc-700 text-white px-3 py-1.5 text-xs rounded-lg focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <span className="text-[11px] font-bold text-emerald-300">
                        Active in sizes: {limitedSelectedSizes.length > 0 ? limitedSelectedSizes.join(', ') : 'None'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                          Initial Size &amp; Colour Inventory Matrix
                        </h4>
                        <p className="text-[10px] text-zinc-400">Isolated stock tracked per Size + Colour</p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddVariantRow}
                        className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Add Variant
                      </button>
                    </div>

                    <div className="space-y-2">
                      {variantsList.map((row, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-12 gap-2 items-center bg-[#14141c] p-2.5 rounded-xl border border-zinc-800 text-xs"
                        >
                          <div className="col-span-3">
                            <input
                              type="text"
                              placeholder="Size (e.g. L)"
                              value={row.size}
                              onChange={(e) => handleVariantChange(idx, 'size', e.target.value)}
                              className="w-full bg-[#1c1c28] border border-zinc-700 text-white px-2 py-1.5 text-xs rounded-lg"
                            />
                          </div>
                          <div className="col-span-3">
                            <input
                              type="text"
                              placeholder="Color (e.g. Black)"
                              value={row.color}
                              onChange={(e) => handleVariantChange(idx, 'color', e.target.value)}
                              className="w-full bg-[#1c1c28] border border-zinc-700 text-white px-2 py-1.5 text-xs rounded-lg"
                            />
                          </div>
                          <div className="col-span-3">
                            <input
                              type="number"
                              min="0"
                              placeholder="Units"
                              value={row.stock_quantity}
                              onChange={(e) => {
                                const raw = e.target.value;
                                handleVariantChange(idx, 'stock_quantity', raw === '' ? '' : Math.max(0, parseInt(raw, 10) || 0));
                              }}
                              className="w-full bg-[#1c1c28] border border-zinc-700 text-white px-2 py-1.5 text-xs rounded-lg font-mono font-bold"
                            />
                          </div>
                          <div className="col-span-2 text-right">
                            <span className="text-[10px] text-zinc-400">Units</span>
                          </div>
                          <div className="col-span-1 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveVariantRow(idx)}
                              className="text-zinc-400 hover:text-red-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between px-3 py-2 bg-emerald-950/30 border border-emerald-800/50 rounded-xl text-xs">
                      <span className="text-zinc-300 font-semibold">Total Initial Stock Across All Variants:</span>
                      <span className="font-mono font-black text-emerald-400">
                        {variantsList.reduce((acc, row) => acc + (parseInt(row.stock_quantity, 10) || 0), 0)} Units
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-extrabold text-xs transition active:scale-95 disabled:opacity-50 shadow-lg"
                  >
                    {saving ? 'Creating Product...' : 'Save Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
