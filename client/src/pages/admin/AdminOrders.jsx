import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Phone,
  MessageCircle,
  Download,
  X,
  Tag,
  Percent,
  FileText,
  Plus,
  Trash2,
  CheckCircle2,
  Check,
  Clock,
  Shirt,
  Sparkles,
  User,
  MapPin,
  Receipt
} from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useAuth } from '../../context/AuthContext';

export default function AdminOrders() {
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'manual-bill' ? 'manual-bill' : 'list';

  const [activeTab, setActiveTab] = useState(initialTab); // 'list' | 'manual-bill'
  const [orders, setOrders] = useState([]);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [brandFilter, setBrandFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  // Selected Order Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [adminDiscount, setAdminDiscount] = useState('');
  const [updatingDiscount, setUpdatingDiscount] = useState(false);

  // Manual Bill Form State
  const [billBrand, setBillBrand] = useState('nanova_tees');
  const [customer, setCustomer] = useState({
    full_name: '',
    phone: '',
    address: 'Direct Store Sale / Counter',
    city: 'Coimbatore',
    pin_code: '641001'
  });
  const [items, setItems] = useState([
    {
      product_id: '',
      variant_id: '',
      product_name: '',
      size: 'Standard',
      color: 'Default',
      quantity: 1,
      unit_price: '',
      unit_cost: ''
    }
  ]);
  const [paymentStatus, setPaymentStatus] = useState('PAID');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [deliveryCharges, setDeliveryCharges] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [notes, setNotes] = useState('');
  const [submittingBill, setSubmittingBill] = useState(false);
  const [billError, setBillError] = useState('');
  const [successBill, setSuccessBill] = useState(null);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'manual-bill') {
      setActiveTab('manual-bill');
    }
  }, [searchParams]);

  useEffect(() => {
    if (selectedOrder) {
      setAdminDiscount(Number(selectedOrder.discount_amount || 0));
    }
  }, [selectedOrder?.id]);

  const loadOrders = () => {
    setLoading(true);
    let url = `/api/orders?brand=${brandFilter}&status=${statusFilter}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;

    fetch(url, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setOrders(data.orders || []);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  const loadCatalogProducts = () => {
    fetch('/api/products?activeOnly=false')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setCatalogProducts(data.products || []);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadOrders();
  }, [brandFilter, statusFilter, search, token]);

  useEffect(() => {
    loadCatalogProducts();
  }, []);

  const handleUpdateDiscount = async (orderId, amount) => {
    const numAmount = Math.max(0, parseFloat(amount || 0));
    setUpdatingDiscount(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/discount`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ discount_amount: numAmount })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to update discount.');
      }
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({
          ...selectedOrder,
          discount_amount: json.order.discount_amount,
          final_amount: json.order.final_amount
        });
      }
      loadOrders();
      alert(`Discount of ₹${numAmount.toFixed(2)} applied successfully to order #${selectedOrder?.order_number || orderId}!`);
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingDiscount(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    let reason = '';
    if (newStatus === 'CANCELLED') {
      reason = window.prompt('Enter cancellation reason (stock will be restored automatically):');
      if (!reason) return;
      setCancelReason(reason);
    }

    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          order_status: newStatus,
          cancellation_reason: reason || cancelReason || undefined
        })
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to update order status.');
      }

      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, order_status: newStatus });
      }
      loadOrders();
      loadCatalogProducts();
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleViewOrder = async (orderId) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.order) {
        setSelectedOrder(data.order);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Manual Bill Item Helpers
  const brandCatalogOptions = [];
  catalogProducts
    .filter((p) => (billBrand === 'surprise_nanova' ? p.brand_id === 2 || p.brand_code === 'surprise_nanova' : p.brand_id === 1 || p.brand_code === 'nanova_tees'))
    .forEach((p) => {
      if (p.variants?.length > 0) {
        p.variants.forEach((v) => {
          brandCatalogOptions.push({
            variant_id: v.id,
            product_id: p.id,
            product_name: p.name,
            size: v.size,
            color: v.color,
            selling_price: p.selling_price,
            purchase_cost: p.purchase_cost,
            stock_quantity: v.stock_quantity
          });
        });
      }
    });

  const handleSelectCatalogVariant = (idx, variantIdStr) => {
    const updated = [...items];
    if (!variantIdStr) {
      updated[idx] = {
        ...updated[idx],
        product_id: '',
        variant_id: ''
      };
      setItems(updated);
      return;
    }

    const match = brandCatalogOptions.find((opt) => String(opt.variant_id) === String(variantIdStr));
    if (match) {
      updated[idx] = {
        ...updated[idx],
        product_id: match.product_id,
        variant_id: match.variant_id,
        product_name: match.product_name,
        size: match.size,
        color: match.color,
        unit_price: match.selling_price,
        unit_cost: match.purchase_cost
      };
      setItems(updated);
    }
  };

  const handleAddItemRow = () => {
    setItems([
      ...items,
      {
        product_id: '',
        variant_id: '',
        product_name: '',
        size: billBrand === 'nanova_tees' ? 'L' : 'Standard',
        color: billBrand === 'nanova_tees' ? 'Black' : 'Default',
        quantity: 1,
        unit_price: '',
        unit_cost: ''
      }
    ]);
  };

  const handleRemoveItemRow = (index) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const calculatedSubtotal = items.reduce((acc, it) => {
    const price = parseFloat(it.unit_price) || 0;
    const qty = parseInt(it.quantity, 10) || 0;
    return acc + price * qty;
  }, 0);

  const calculatedTotalCogs = items.reduce((acc, it) => {
    const cost = parseFloat(it.unit_cost) || 0;
    const qty = parseInt(it.quantity, 10) || 0;
    return acc + cost * qty;
  }, 0);

  const finalBillAmount = Math.max(
    0,
    calculatedSubtotal + (parseFloat(deliveryCharges) || 0) - (parseFloat(discountAmount) || 0)
  );
  const estimatedGrossProfit = finalBillAmount - calculatedTotalCogs;

  const handleCreateBill = async (e) => {
    e.preventDefault();
    setBillError('');

    if (!customer.full_name.trim() || !customer.phone.trim()) {
      setBillError('Customer Name and Mobile Phone Number are required.');
      return;
    }

    const validItems = items.filter((it) => it.product_name.trim() && parseFloat(it.unit_price) >= 0);
    if (validItems.length === 0) {
      setBillError('Please enter or select at least one product with selling price.');
      return;
    }

    setSubmittingBill(true);

    try {
      const res = await fetch('/api/orders/manual-bill', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          brand_code: billBrand,
          customer,
          items: validItems,
          payment_status: paymentStatus,
          payment_method: paymentMethod,
          delivery_charges: parseFloat(deliveryCharges) || 0,
          discount_amount: parseFloat(discountAmount) || 0,
          notes
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to create manual bill.');
      }

      setSuccessBill(data);
      loadOrders();
      loadCatalogProducts();

      setCustomer({
        full_name: '',
        phone: '',
        address: 'Direct Store Sale / Counter',
        city: 'Coimbatore',
        pin_code: '641001'
      });
      setItems([
        {
          product_id: '',
          variant_id: '',
          product_name: '',
          size: billBrand === 'nanova_tees' ? 'L' : 'Standard',
          color: billBrand === 'nanova_tees' ? 'Black' : 'Default',
          quantity: 1,
          unit_price: '',
          unit_cost: ''
        }
      ]);
      setDeliveryCharges(0);
      setDiscountAmount(0);
      setNotes('');
    } catch (err) {
      setBillError(err.message);
    } finally {
      setSubmittingBill(false);
    }
  };

  return (
    <AdminLayout activeBrand={brandFilter} onSelectBrand={setBrandFilter}>
      <div className="space-y-6">
        {/* Top Header + Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black font-syne text-zinc-900 dark:text-white tracking-tight">
              Orders &amp; Delivery
            </h1>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
              Manage online orders, track delivery, create manual bills, and download bill with Thank Card PDF.
            </p>
          </div>

          <div className="flex items-center gap-2 p-1 bg-zinc-200 dark:bg-zinc-900 rounded-xl border border-zinc-300 dark:border-zinc-800 self-start sm:self-auto">
            <button
              onClick={() => {
                setActiveTab('list');
                setSearchParams({});
                setSuccessBill(null);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'list'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>All Orders ({orders.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('manual-bill');
                setSearchParams({ tab: 'manual-bill' });
              }}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'manual-bill'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-zinc-700 dark:text-zinc-300 hover:text-emerald-500'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Add Manual Bill</span>
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: ADD MANUAL BILL */}
        {/* ======================================================== */}
        {activeTab === 'manual-bill' && (
          <div className="space-y-6">
            {/* Success Banner: ONLY ONE Download Bill + Thank Card Button */}
            {successBill && (
              <div className="p-5 rounded-2xl bg-emerald-950/75 border border-emerald-600/80 text-white shadow-xl space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-emerald-400 flex-shrink-0">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-emerald-300">
                        Bill #{successBill.order.orderNumber} Created!
                      </h3>
                      <p className="text-xs text-zinc-300 mt-0.5">
                        Total: <strong>₹{Number(successBill.order.finalAmount).toFixed(2)}</strong> • Added to Store Revenue &amp; Profit/Loss.
                      </p>
                    </div>
                  </div>

                  <button onClick={() => setSuccessBill(null)} className="p-1 rounded-lg text-zinc-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-emerald-800/80">
                  <a
                    href={successBill.invoiceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-black text-xs transition shadow-lg active:scale-95"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Bill &amp; Thank Card (PDF)</span>
                  </a>

                  <button
                    onClick={() => {
                      setActiveTab('list');
                      setSearchParams({});
                    }}
                    className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold transition border border-zinc-700 ml-auto"
                  >
                    View in Orders &amp; Delivery &rarr;
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleCreateBill} className="bg-[#0c0c11] rounded-3xl border border-zinc-800 p-6 sm:p-8 text-white shadow-2xl space-y-6">
              {billError && (
                <div className="p-3.5 rounded-xl bg-red-950/80 border border-red-700 text-red-200 text-xs font-bold">
                  {billError}
                </div>
              )}

              {/* 1. Store Select */}
              <div>
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-2">
                  1. SELECT STORE
                </span>
                <div className="grid grid-cols-2 gap-3 max-w-md">
                  <button
                    type="button"
                    onClick={() => setBillBrand('nanova_tees')}
                    className={`p-3 rounded-2xl border text-left transition flex items-center gap-3 ${
                      billBrand === 'nanova_tees'
                        ? 'bg-zinc-800 border-white text-white shadow-md'
                        : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-black border border-zinc-700 flex items-center justify-center">
                      <Shirt className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-white">Nanova Tees</div>
                      <div className="text-[10px] text-zinc-400">T-Shirts</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBillBrand('surprise_nanova')}
                    className={`p-3 rounded-2xl border text-left transition flex items-center gap-3 ${
                      billBrand === 'surprise_nanova'
                        ? 'bg-amber-950/60 border-amber-500 text-amber-200 shadow-md'
                        : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-black border border-amber-900/80 flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-amber-400" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-amber-300">Surprise Nanova</div>
                      <div className="text-[10px] text-zinc-400">Gifts</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* 2. Customer Info */}
              <div>
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-2">
                  2. CUSTOMER DETAILS
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-zinc-300 block mb-1">Full Name *</label>
                    <div className="relative">
                      <User className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-500" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ramesh Kumar"
                        value={customer.full_name}
                        onChange={(e) => setCustomer({ ...customer, full_name: e.target.value })}
                        className="w-full bg-zinc-900/80 border border-zinc-700 pl-9 pr-3 py-2 text-xs rounded-xl text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-zinc-300 block mb-1">Phone Number *</label>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-500" />
                      <input
                        type="tel"
                        required
                        placeholder="e.g. 9876543210"
                        value={customer.phone}
                        onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                        className="w-full bg-zinc-900/80 border border-zinc-700 pl-9 pr-3 py-2 text-xs rounded-xl text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-zinc-300 block mb-1">City</label>
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-500" />
                      <input
                        type="text"
                        value={customer.city}
                        onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                        className="w-full bg-zinc-900/80 border border-zinc-700 pl-9 pr-3 py-2 text-xs rounded-xl text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-zinc-300 block mb-1">Address / Counter</label>
                    <input
                      type="text"
                      value={customer.address}
                      onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                      className="w-full bg-zinc-900/80 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Line Items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                    3. BILL ITEMS (PICK CATALOG PRODUCT TO AUTO-REDUCE STOCK OR TYPE CUSTOM)
                  </span>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-bold border border-zinc-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {items.map((it, idx) => {
                    const rowPrice = parseFloat(it.unit_price) || 0;
                    const rowQty = parseInt(it.quantity, 10) || 1;
                    const rowTotal = rowPrice * rowQty;

                    return (
                      <div key={idx} className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2.5">
                        {/* Optional Catalog Product Selector */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 justify-between border-b border-zinc-800/70 pb-2">
                          <div className="flex items-center gap-2 flex-1">
                            <span className="w-5 h-5 rounded-full bg-zinc-800 text-zinc-400 text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                              {idx + 1}
                            </span>
                            <select
                              value={it.variant_id || ''}
                              onChange={(e) => handleSelectCatalogVariant(idx, e.target.value)}
                              className="w-full sm:max-w-md bg-zinc-900 border border-zinc-700 px-3 py-1.5 text-xs rounded-lg text-zinc-200"
                            >
                              <option value="">-- Custom Item (Manual Name) OR Select Stock Item --</option>
                              {brandCatalogOptions.map((opt) => (
                                <option key={opt.variant_id} value={opt.variant_id}>
                                  {opt.product_name} ({opt.size}, {opt.color}) — ₹{opt.selling_price} [Stock: {opt.stock_quantity}]
                                </option>
                              ))}
                            </select>
                          </div>

                          {it.variant_id ? (
                            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-800">
                              ✓ Linked to Stock (Deducts {rowQty} unit{rowQty > 1 ? 's' : ''})
                            </span>
                          ) : null}
                        </div>

                        <div className="flex flex-col md:flex-row items-start md:items-center gap-3">
                          <div className="flex-1 w-full">
                            <label className="text-[10px] text-zinc-400 block mb-0.5">Product Name *</label>
                            <input
                              type="text"
                              required
                              placeholder="Enter product name"
                              value={it.product_name}
                              onChange={(e) => handleItemChange(idx, 'product_name', e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-700 px-3 py-1.5 text-xs rounded-lg text-white"
                            />
                          </div>

                          <div className="w-full md:w-28">
                            <label className="text-[10px] text-zinc-400 block mb-0.5">Size / Variant</label>
                            <input
                              type="text"
                              value={it.size}
                              onChange={(e) => handleItemChange(idx, 'size', e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-700 px-2.5 py-1.5 text-xs rounded-lg text-white"
                            />
                          </div>

                          <div className="w-full md:w-20">
                            <label className="text-[10px] text-zinc-400 block mb-0.5">Qty</label>
                            <input
                              type="number"
                              min="1"
                              value={it.quantity}
                              onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-700 px-2.5 py-1.5 text-xs rounded-lg text-white text-center font-bold font-mono"
                            />
                          </div>

                          <div className="w-full md:w-28">
                            <label className="text-[10px] text-zinc-400 block mb-0.5">Price (₹) *</label>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              required
                              placeholder="599"
                              value={it.unit_price}
                              onChange={(e) => handleItemChange(idx, 'unit_price', e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-700 px-2.5 py-1.5 text-xs rounded-lg text-white font-mono font-bold text-right"
                            />
                          </div>

                          <div className="w-full md:w-28">
                            <label className="text-[10px] text-zinc-400 block mb-0.5">Cost Price (₹)</label>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="250"
                              value={it.unit_cost}
                              onChange={(e) => handleItemChange(idx, 'unit_cost', e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-700 px-2.5 py-1.5 text-xs rounded-lg text-orange-300 font-mono text-right"
                            />
                          </div>

                          <div className="w-full md:w-28 text-right flex-shrink-0">
                            <label className="text-[10px] text-zinc-400 block mb-0.5">Line Total</label>
                            <span className="font-mono font-bold text-xs text-white block">₹{rowTotal.toFixed(2)}</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveItemRow(idx)}
                            disabled={items.length <= 1}
                            className="p-2 rounded-lg text-zinc-500 hover:text-red-400 disabled:opacity-30"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4. Payment Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-300 block mb-1.5">Bill Status *</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentStatus('PAID')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1 ${
                        paymentStatus === 'PAID' ? 'bg-emerald-600 text-white' : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" /> PAID
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentStatus('PENDING')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1 ${
                        paymentStatus === 'PENDING' ? 'bg-amber-600 text-white' : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" /> PENDING
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-300 block mb-1.5">Payment Mode</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white"
                  >
                    <option value="UPI">UPI / GPay / PhonePe</option>
                    <option value="Cash">Cash on Counter</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-300 block mb-1.5">Delivery Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={deliveryCharges}
                    onChange={(e) => setDeliveryCharges(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white font-mono"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-300 block mb-1.5">Internal Discount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs rounded-xl text-white font-mono"
                  />
                </div>
              </div>

              {/* Bill Summary */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-zinc-900 via-zinc-950 to-black border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-400 block">Final Bill Total</span>
                  <span className="text-2xl font-black font-outfit text-white">₹{finalBillAmount.toFixed(2)}</span>
                </div>
                <div className="bg-emerald-950/40 border border-emerald-800/80 px-4 py-2 rounded-xl text-right">
                  <span className="text-[10px] uppercase font-bold text-emerald-400 block">Added to Store P&amp;L</span>
                  <span className="text-sm font-mono font-bold text-emerald-300">
                    Gross Profit: ₹{estimatedGrossProfit.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('list');
                    setSearchParams({});
                  }}
                  className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingBill}
                  className="px-7 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-lg flex items-center gap-2 disabled:opacity-50"
                >
                  <Receipt className="w-4 h-4" />
                  <span>{submittingBill ? 'Generating Bill...' : 'Save Bill & Generate Invoice'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: ALL ORDERS & DELIVERIES */}
        {/* ======================================================== */}
        {activeTab === 'list' && (
          <>
            {/* Filters Bar */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none w-full md:w-auto">
                {['ALL', 'NEW', 'CONFIRMED', 'PROCESSING', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED', 'CANCELLED'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                      statusFilter === st
                        ? 'bg-zinc-900 text-white dark:bg-white dark:text-black shadow-sm'
                        : 'bg-white text-zinc-600 hover:text-black border border-zinc-200 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white dark:border-zinc-800'
                    }`}
                  >
                    {st.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search Order ID, customer, phone..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full glass-input pl-9 pr-3 py-2 text-xs rounded-xl"
                />
              </div>
            </div>

            {/* Orders List */}
            <div className="bg-[#0c0c10] rounded-2xl border border-zinc-800 overflow-hidden shadow-xl text-white">
              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-zinc-800">
                {orders.length === 0 ? (
                  <div className="py-12 px-4 text-center text-xs text-zinc-400">
                    No orders match the selected filters.
                  </div>
                ) : (
                  orders.map((o) => (
                    <div key={o.id} className="p-4 space-y-3 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono font-black text-sm text-white block">#{o.order_number}</span>
                          <span className="text-[10px] text-zinc-400 font-mono">
                            {new Date(o.created_at).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                        <span className="font-mono font-black text-sm text-white">₹{Number(o.final_amount).toFixed(2)}</span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-white block">{o.customer_name}</span>
                          <span className="text-[10px] text-zinc-400 font-mono">{o.customer_phone}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              o.brand_code === 'nanova_tees'
                                ? 'bg-zinc-800 text-zinc-200 border border-zinc-700'
                                : 'bg-amber-950/80 text-amber-300 border border-amber-800/80'
                            }`}
                          >
                            {o.brand_name}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              o.payment_status === 'VERIFIED' || o.payment_status === 'PAID'
                                ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
                                : 'bg-amber-950/80 text-amber-300 border border-amber-800'
                            }`}
                          >
                            {o.payment_status}
                          </span>
                        </div>
                      </div>

                      {o.items?.length > 0 && (
                        <div className="bg-[#14141c] p-2.5 rounded-xl border border-zinc-800 space-y-1">
                          {o.items.map((it, idx) => (
                            <div key={idx} className="truncate text-[11px] text-zinc-200">
                              {it.quantity}x {it.product_name} ({it.size}, {it.color})
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={o.order_status}
                          onChange={(e) => handleUpdateStatus(o.id, e.target.value)}
                          className="col-span-2 bg-[#181822] border border-zinc-700 text-xs rounded-xl px-2.5 py-2 font-semibold text-white"
                        >
                          <option value="NEW">NEW</option>
                          <option value="CONFIRMED">CONFIRMED</option>
                          <option value="PROCESSING">PROCESSING</option>
                          <option value="READY_TO_SHIP">READY TO SHIP</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="COMPLETED">COMPLETED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>

                        <a
                          href={`/api/orders/${o.id}/invoice`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white hover:bg-zinc-200 text-black text-xs font-extrabold"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Bill &amp; Card</span>
                        </a>

                        <button
                          onClick={() => handleViewOrder(o.id)}
                          className="py-2 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 text-xs font-bold"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs text-zinc-300">
                  <thead className="bg-[#14141c] text-[11px] uppercase font-bold text-zinc-300 border-b border-zinc-800">
                    <tr>
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Store</th>
                      <th className="py-3 px-4">Items Summary</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-4">Payment</th>
                      <th className="py-3 px-4">Delivery Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800 font-medium">
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-12 text-center text-zinc-400">
                          No orders match the selected filters.
                        </td>
                      </tr>
                    ) : (
                      orders.map((o) => (
                        <tr key={o.id} className="hover:bg-zinc-900/60 transition">
                          <td className="py-3 px-4 font-mono font-bold text-white">#{o.order_number}</td>
                          <td className="py-3 px-4 font-mono text-[11px] text-zinc-400">
                            {new Date(o.created_at).toLocaleDateString('en-IN')}
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-bold text-white block">{o.customer_name}</span>
                            <span className="text-[10px] text-zinc-400">{o.customer_phone}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                o.brand_code === 'nanova_tees'
                                  ? 'bg-zinc-800 text-zinc-200 border border-zinc-700'
                                  : 'bg-amber-950/80 text-amber-300 border border-amber-800/80'
                              }`}
                            >
                              {o.brand_name}
                            </span>
                          </td>
                          <td className="py-3 px-4 max-w-xs">
                            {o.items?.map((it, idx) => (
                              <div key={idx} className="truncate text-[11px] text-zinc-200">
                                {it.quantity}x {it.product_name} ({it.size}, {it.color})
                              </div>
                            ))}
                          </td>
                          <td className="py-3 px-4 font-bold text-white font-mono text-sm">
                            ₹{Number(o.final_amount).toFixed(2)}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                o.payment_status === 'VERIFIED' || o.payment_status === 'PAID'
                                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
                                  : 'bg-amber-950/80 text-amber-300 border border-amber-800'
                              }`}
                            >
                              {o.payment_status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={o.order_status}
                              onChange={(e) => handleUpdateStatus(o.id, e.target.value)}
                              className="bg-[#181822] border border-zinc-700 text-xs rounded-lg px-2.5 py-1.5 font-semibold text-white cursor-pointer"
                            >
                              <option value="NEW">NEW</option>
                              <option value="CONFIRMED">CONFIRMED</option>
                              <option value="PROCESSING">PROCESSING</option>
                              <option value="READY_TO_SHIP">READY TO SHIP</option>
                              <option value="SHIPPED">SHIPPED</option>
                              <option value="DELIVERED">DELIVERED</option>
                              <option value="COMPLETED">COMPLETED</option>
                              <option value="CANCELLED">CANCELLED</option>
                            </select>
                          </td>
                          <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                            <a
                              href={`/api/orders/${o.id}/invoice`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-bold transition shadow-sm"
                              title="Download Bill & Thank Card (PDF)"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Bill &amp; Card</span>
                            </a>
                            <button
                              onClick={() => handleViewOrder(o.id)}
                              className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white border border-zinc-700 text-xs font-bold transition"
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ORDER DETAILS MODAL */}
        {selectedOrder && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#0f0f14] border border-zinc-800 rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl text-white">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Order Details • {selectedOrder.brand_name}
                  </span>
                  <h3 className="font-mono font-black text-xl text-white">#{selectedOrder.order_number}</h3>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="p-1 text-zinc-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={selectedOrder.callUrl}
                  className="py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs flex items-center justify-center gap-2 border border-zinc-700"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Customer ({selectedOrder.customer_phone})</span>
                </a>

                <a
                  href={selectedOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Open WhatsApp Chat</span>
                </a>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Purchased Items ({selectedOrder.items?.length || 0})
                </h4>
                <div className="divide-y divide-zinc-800 border border-zinc-800 rounded-2xl bg-[#14141c] p-3">
                  {selectedOrder.items?.map((item) => (
                    <div key={item.id} className="py-3 flex items-center justify-between text-xs">
                      <div>
                        <h5 className="font-bold text-white text-sm">{item.product_name}</h5>
                        <p className="text-zinc-400 text-xs mt-0.5">
                          Size: <strong className="text-zinc-200">{item.size}</strong> • Colour: <strong className="text-zinc-200">{item.color}</strong> • Qty: <strong className="text-zinc-200">{item.quantity}</strong>
                        </p>
                        {item.custom_note && (
                          <p className="text-[11px] text-amber-300 italic mt-0.5">Personalization: "{item.custom_note}"</p>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-white text-sm">₹{Number(item.subtotal).toFixed(2)}</span>
                        <p className="text-[10px] text-zinc-400">Unit: ₹{Number(item.unit_price).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-[#14141c] border border-zinc-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Delivery Address:</span>
                  <p className="font-bold text-white text-sm">{selectedOrder.customer_name}</p>
                  <p className="text-zinc-300">{selectedOrder.address}</p>
                  <p className="text-zinc-300">{selectedOrder.city}, {selectedOrder.district}, {selectedOrder.state} - {selectedOrder.pin_code}</p>
                  <p className="text-zinc-400 font-mono">Mobile: {selectedOrder.customer_phone}</p>
                </div>

                <div className="p-4 rounded-2xl bg-[#14141c] border border-zinc-800 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Payment Summary:</span>
                  <div className="flex justify-between text-zinc-300">
                    <span>Subtotal:</span>
                    <span className="text-white font-mono">₹{Number(selectedOrder.subtotal).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-300">
                    <span>Delivery Charges:</span>
                    <span className="text-white font-mono">₹{Number(selectedOrder.delivery_charges).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-white font-bold pt-1 border-t border-zinc-800">
                    <span>Final Amount:</span>
                    <span className="text-sm font-mono text-emerald-400">₹{Number(selectedOrder.final_amount).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Admin Internal Discount Controller */}
              <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-800/60 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-amber-400" />
                    <span>Internal Price Adjustment / Discount</span>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-2.5 text-xs text-zinc-400 font-bold">₹</span>
                    <input
                      type="number"
                      min="0"
                      step="10"
                      value={adminDiscount}
                      onChange={(e) => setAdminDiscount(e.target.value)}
                      placeholder="Enter discount in rupees"
                      className="w-full pl-7 pr-3 py-2 text-xs rounded-xl bg-[#181822] border border-zinc-700 font-mono font-bold text-white"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={updatingDiscount}
                    onClick={() => handleUpdateDiscount(selectedOrder.id, adminDiscount)}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-black text-xs font-bold flex items-center gap-1.5"
                  >
                    <Percent className="w-3.5 h-3.5" />
                    <span>{updatingDiscount ? 'Saving...' : 'Apply'}</span>
                  </button>
                </div>
              </div>

              {/* Single Bill + Thank Card Download Action */}
              <div className="flex justify-between items-center pt-4 border-t border-zinc-800">
                <a
                  href={`/api/orders/${selectedOrder.id}/invoice`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black text-xs font-extrabold flex items-center gap-2 transition shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Bill &amp; Thank Card (PDF)</span>
                </a>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
