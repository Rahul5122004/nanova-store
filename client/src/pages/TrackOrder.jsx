import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Download, AlertTriangle } from 'lucide-react';

export default function TrackOrder() {
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('id') || searchParams.get('orderNumber') || '');
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    if (orderNumber) {
      handleTrack(null, orderNumber, phone);
    }
  }, []);

  const handleTrack = async (e, directId, directPhone) => {
    if (e) e.preventDefault();
    const idToSearch = directId || orderNumber;
    const phoneToSearch = directPhone || phone;

    if (!idToSearch) return;

    setLoading(true);
    setErrorMsg(null);
    setOrder(null);

    try {
      let url = `/api/orders/track/${encodeURIComponent(idToSearch.trim())}`;
      if (phoneToSearch) {
        url += `?phone=${encodeURIComponent(phoneToSearch.trim())}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'No order found matching these details.');
      }

      setOrder(data.order);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const statuses = ['NEW', 'CONFIRMED', 'PROCESSING', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED'];
  const statusStepMap = {
    NEW: 0,
    PENDING: 0,
    CONFIRMED: 1,
    PROCESSING: 2,
    PACKED: 2,
    READY_TO_SHIP: 3,
    SHIPPED: 4,
    DISPATCHED: 4,
    DELIVERED: 5,
    COMPLETED: 5
  };
  const normalizedStatus = order
    ? String(order.order_status || 'NEW').trim().toUpperCase().replace(/[\s-]+/g, '_')
    : '';
  const currentStepIndex = order
    ? (statusStepMap[normalizedStatus] ?? (statuses.includes(normalizedStatus) ? statuses.indexOf(normalizedStatus) : 0))
    : -1;

  return (
    <div className="min-h-screen py-12 bg-transparent text-[#0F172A] transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-[#EFF5F4] border border-[#0A463E]/15 text-[10px] uppercase font-extrabold tracking-widest text-[#0A463E]">
            Real-Time Fulfillment Tracking
          </span>
          <h1 className="text-3xl font-black font-syne text-[#0F172A] tracking-tight">
            TRACK YOUR <span className="emerald-gold-text">ORDER</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#475569]">
            Enter your unique Order Number (e.g. NAN-2026-0001) to check live status and download your bill.
          </p>
        </div>

        {/* Search Card */}
        <form onSubmit={handleTrack} className="bg-white border border-[#E6E0D2] p-6 sm:p-8 rounded-3xl shadow-sm space-y-4 text-[#0F172A]">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6 space-y-1">
              <label className="text-xs font-bold text-[#334155]">Order ID *</label>
              <input
                type="text"
                required
                placeholder="NAN-2026-0001"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="w-full store-input px-3.5 py-2.5 text-xs rounded-xl font-mono uppercase"
              />
            </div>
            <div className="sm:col-span-4 space-y-1">
              <label className="text-xs font-bold text-[#334155]">Mobile Number (Optional)</label>
              <input
                type="tel"
                placeholder="10-digit phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full store-input px-3.5 py-2.5 text-xs rounded-xl"
              />
            </div>
            <div className="sm:col-span-2 flex items-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#0A463E] hover:bg-[#073630] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm disabled:opacity-50"
              >
                <Search className="w-4 h-4" />
                <span>{loading ? 'Searching...' : 'Track'}</span>
              </button>
            </div>
          </div>
        </form>

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold text-center flex items-center justify-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Order Details Display */}
        {order && (
          <div className="bg-white border border-[#E6E0D2] p-6 sm:p-8 rounded-3xl shadow-sm space-y-7 text-[#0F172A]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE4D6] pb-6">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#B58E2B]">
                  {order.brand_name}
                </span>
                <h2 className="text-2xl font-mono font-black text-[#0F172A] mt-0.5">
                  #{order.order_number}
                </h2>
                <p className="text-xs text-[#64748B] mt-1">
                  Placed on {new Date(order.created_at).toLocaleString('en-IN')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                  order.order_status === 'DELIVERED'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : order.order_status === 'CANCELLED'
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-amber-50 text-[#9A7418] border border-amber-200'
                }`}>
                  Status: {order.order_status}
                </span>

                <a
                  href={`/api/orders/${order.id}/invoice`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-[#0A463E] hover:bg-[#073630] text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Bill (PDF)</span>
                </a>
              </div>
            </div>

            {order.order_status !== 'CANCELLED' ? (
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                  Fulfillment Status Timeline
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {statuses.map((st, idx) => {
                    const isDone = idx <= currentStepIndex;
                    const isCurrent = idx === currentStepIndex;
                    const displayLabel = idx === 5 && normalizedStatus === 'COMPLETED' ? 'COMPLETED' : st.replace(/_/g, ' ');
                    return (
                      <div
                        key={st}
                        className={`p-3 rounded-xl border text-center transition ${
                          isCurrent
                            ? 'bg-[#0A463E] text-white border-[#0A463E] shadow-sm font-bold'
                            : isDone
                            ? 'bg-[#EFF5F4] border-[#0A463E]/30 text-[#0A463E]'
                            : 'bg-[#FAF8F2] border-[#E6E0D2] text-[#64748B]'
                        }`}
                      >
                        <span className="text-[10px] font-extrabold uppercase block tracking-wider">
                          {displayLabel}
                        </span>
                        <span className="text-[10px] mt-1 block">
                          {isCurrent ? (normalizedStatus === 'COMPLETED' || normalizedStatus === 'DELIVERED' ? 'Completed' : 'Current') : isDone ? 'Done' : 'Upcoming'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs">
                <strong>Order Cancelled:</strong> {order.cancellation_reason || 'This order was cancelled.'}
              </div>
            )}

            <div className="space-y-3 pt-4 border-t border-[#EAE4D6]">
              <h4 className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                Order Items ({order.items?.length || 0})
              </h4>
              <div className="divide-y divide-[#EAE4D6]">
                {order.items?.map((item) => (
                  <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <h5 className="font-bold text-[#0F172A]">{item.product_name}</h5>
                      <p className="text-[#64748B] text-[11px]">
                        Size: {item.size} • Colour: {item.color} • Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="font-bold text-[#0A463E]">₹{Number(item.subtotal).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#EAE4D6] text-xs">
              <div className="p-4 rounded-xl bg-[#FAF8F2] border border-[#E6E0D2] space-y-1">
                <span className="text-[10px] font-extrabold text-[#0A463E] uppercase tracking-wider">Delivery To:</span>
                <p className="font-bold text-[#0F172A]">{order.customer_name}</p>
                <p className="text-[#475569]">{order.address}</p>
                <p className="text-[#475569]">{order.city}, {order.state} - {order.pin_code}</p>
                <p className="text-[#475569]">Phone: {order.customer_phone}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF8F2] border border-[#E6E0D2] space-y-1">
                <span className="text-[10px] font-extrabold text-[#0A463E] uppercase tracking-wider">Payment Details:</span>
                <p className="font-bold text-[#0F172A]">Method: {order.payment_method}</p>
                <p className="text-[#9A7418] font-bold">Payment Status: {order.payment_status}</p>
                {order.upi_ref_id && <p className="text-[#475569] font-mono">UPI Ref: {order.upi_ref_id}</p>}
                <p className="font-black text-[#0A463E] text-sm pt-1">Total: ₹{Number(order.final_amount).toFixed(2)}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
