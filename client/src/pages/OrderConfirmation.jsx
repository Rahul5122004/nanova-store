import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { CheckCircle2, Download, Truck, ShieldCheck } from 'lucide-react';

export default function OrderConfirmation() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const [orderData, setOrderData] = useState(location.state?.order || null);

  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {}

    if (!orderData) {
      fetch(`/api/orders/track/${orderNumber}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.success && data.order) {
            setOrderData(data.order);
          }
        })
        .catch(() => {});
    }
  }, [orderNumber]);

  return (
    <div className="min-h-screen py-14 flex items-center justify-center">
      <div className="max-w-2xl w-full mx-4 bg-white p-8 sm:p-12 rounded-3xl border border-[#E6E0D2] text-center space-y-7 shadow-xl text-[#0F172A]">
        <div className="w-20 h-20 bg-[#EFF5F4] border border-[#0A463E]/25 rounded-full flex items-center justify-center mx-auto text-[#0A463E]">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase font-extrabold tracking-widest text-[#0A463E]">
            Order Placed Successfully
          </span>
          <h1 className="text-3xl sm:text-4xl font-black font-syne text-[#0F172A] tracking-tight">
            THANK YOU FOR YOUR <span className="emerald-gold-text">ORDER!</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] max-w-md mx-auto">
            Your order has been recorded in our system. You can download your official bill or track fulfillment live.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#FAF8F2] border border-[#E6E0D2] space-y-2">
          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
            Your Unique Order ID
          </span>
          <span className="text-2xl sm:text-3xl font-mono font-black text-[#0A463E] tracking-widest">
            {orderNumber}
          </span>
          <p className="text-[11px] text-[#475569]">
            Payment Status:{' '}
            <strong className="text-[#B58E2B] font-extrabold uppercase">
              {orderData?.payment_status || 'PENDING VERIFICATION'}
            </strong>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          {orderData?.id && (
            <a
              href={`/api/orders/${orderData.id}/invoice`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#0A463E] hover:bg-[#073630] text-white font-bold text-xs flex items-center justify-center gap-2 transition active:scale-95 shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>Download Bill (PDF)</span>
            </a>
          )}

          <Link
            to={`/track-order?orderNumber=${orderNumber}`}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#FAF8F2] hover:bg-[#EFF5F4] text-[#0F172A] border border-[#E6E0D2] font-bold text-xs flex items-center justify-center gap-2 transition"
          >
            <Truck className="w-4 h-4 text-[#0A463E]" />
            <span>Track Order Progress</span>
          </Link>
        </div>

        <div className="pt-6 border-t border-[#EAE4D6] flex flex-col sm:flex-row items-center justify-between text-xs text-[#64748B] gap-3">
          <span className="flex items-center gap-1.5 font-semibold text-[#0A463E]">
            <ShieldCheck className="w-4 h-4" />
            <span>Official Invoice Generated</span>
          </span>
          <Link to="/" className="text-[#0A463E] font-extrabold hover:underline">
            Return to Store →
          </Link>
        </div>
      </div>
    </div>
  );
}
