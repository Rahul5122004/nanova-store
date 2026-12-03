import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Sparkles, Shirt } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function CartDrawer({ isOpen, onClose }) {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    subtotal,
    discount,
    deliveryFee,
    finalTotal,
    freeThreshold
  } = useCart();

  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleProceedCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  const remainingForFreeShipping = Math.max(0, freeThreshold - subtotal);
  const progressPercent = Math.min(100, (subtotal / freeThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden store-drawer">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
        <div className="w-screen max-w-[calc(100vw-1rem)] sm:max-w-md bg-white border-l border-[#E6E0D2] text-[#0F172A] flex flex-col shadow-2xl transition-colors">
          {/* Header */}
          <div className="p-5 border-b border-[#E6E0D2] flex items-center justify-between bg-[#FAF8F2]">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-[#0A463E]" />
              <h2 className="text-lg font-black font-syne tracking-wide text-[#0F172A]">Shopping Bag</h2>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EFF5F4] text-[#0A463E] border border-[#0A463E]/15">
                {cart.length} {cart.length === 1 ? 'item' : 'items'}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#EAE4D6] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Delivery Bar */}
          <div className="px-5 py-3 bg-[#FAF8F2] border-b border-[#E6E0D2]">
            <div className="flex justify-between items-center text-xs font-medium mb-1.5">
              <span className="text-[#475569]">
                {remainingForFreeShipping > 0 ? (
                  <>Add <strong className="text-[#0F172A]">₹{remainingForFreeShipping.toFixed(0)}</strong> more for <strong>FREE Delivery</strong></>
                ) : (
                  <span className="text-[#0A463E] font-bold flex items-center gap-1">
                    You unlocked FREE Delivery!
                  </span>
                )}
              </span>
              <span className="text-[#0A463E] font-bold">{progressPercent.toFixed(0)}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#E6E0D2] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0A463E] to-[#25D366] transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-white">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#475569]">
                <ShoppingBag className="w-16 h-16 text-[#D8D0BE] stroke-1 mb-4" />
                <h3 className="text-base font-bold text-[#0F172A] mb-1">Your bag is empty</h3>
                <p className="text-xs text-[#64748B] mb-6 max-w-xs">
                  Explore streetwear drops from NANOVA TEES or curated keepsake hampers from SURPRISE NANOVA.
                </p>
                <div className="flex flex-col gap-2 w-full max-w-xs">
                  <button
                    onClick={() => { onClose(); navigate('/tees'); }}
                    className="w-full py-2.5 rounded-xl bg-[#0A463E] text-white font-bold text-xs hover:bg-[#073630] transition shadow-xs"
                  >
                    Shop NANOVA TEES
                  </button>
                  <button
                    onClick={() => { onClose(); navigate('/gifts'); }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#B58E2B] to-[#9A7418] text-white font-bold text-xs transition shadow-xs"
                  >
                    Shop SURPRISE NANOVA
                  </button>
                </div>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={`${item.product_id}-${item.variant_id}`}
                  className="bg-[#FAF8F2] p-3 rounded-xl flex gap-3 relative group border border-[#E6E0D2]"
                >
                  {/* Thumbnail */}
                  <div className="w-20 h-20 bg-white rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center p-1 border border-[#E6E0D2]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div className="pr-5">
                      <div className="flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase mb-0.5">
                        {item.brand_code === 'nanova_tees' ? (
                          <span className="text-[#0A463E] flex items-center gap-1">
                            <Shirt className="w-3 h-3" /> NANOVA TEES
                          </span>
                        ) : (
                          <span className="text-[#B58E2B] flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> SURPRISE NANOVA
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-bold text-[#0F172A] truncate">{item.name}</h4>
                      <p className="text-xs text-[#475569] mt-0.5">
                        Size: <strong className="text-[#0F172A]">{item.size}</strong> • Colour: <strong className="text-[#0F172A]">{item.color}</strong>
                      </p>
                      {item.custom_note && (
                        <p className="text-[11px] text-[#9A7418] italic truncate mt-0.5">
                          Note: "{item.custom_note}"
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-2.5">
                      <div className="flex items-center border border-[#E6E0D2] rounded-lg bg-white">
                        <button
                          onClick={() => updateQuantity(item.variant_id, -1)}
                          className="p-1.5 hover:text-[#0A463E] text-[#475569] transition"
                          title="Decrease"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-[#0F172A]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.variant_id, 1)}
                          disabled={item.quantity >= item.max_stock}
                          className="p-1.5 hover:text-[#0A463E] text-[#475569] disabled:opacity-40 transition"
                          title="Increase"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-sm font-extrabold text-[#0A463E]">
                        ₹{(item.unit_price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.variant_id)}
                    className="absolute top-2 right-2 p-1 text-[#64748B] hover:text-red-600 transition"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-[#E6E0D2] bg-[#FAF8F2] space-y-4">
              <div className="space-y-1.5 text-xs text-[#475569]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-[#0F172A] font-semibold">₹{subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#0A463E] font-semibold">
                    <span>Discount</span>
                    <span>-₹{discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Estimated Delivery</span>
                  <span className="text-[#0F172A] font-semibold">
                    {deliveryFee === 0 ? <strong className="text-[#0A463E]">FREE</strong> : `₹${deliveryFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#E6E0D2] flex justify-between text-sm font-bold text-[#0F172A]">
                  <span>Final Total</span>
                  <span className="text-base font-black text-[#0A463E] font-outfit">₹{finalTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleProceedCheckout}
                className="w-full py-3.5 rounded-xl bg-[#0A463E] hover:bg-[#073630] text-white font-extrabold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] shadow-md"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[10px] text-[#64748B]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0A463E]" />
                <span>UPI QR Payment • Cash on Delivery • Verified Dispatch</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
