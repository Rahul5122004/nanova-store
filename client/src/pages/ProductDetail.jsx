import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Check, ShieldCheck, Truck, Sparkles, Shirt, AlertTriangle, PhoneCall } from 'lucide-react';
import ProductImageViewer from '../components/storefront/ProductImageViewer';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';

export default function ProductDetail() {
  const { idOrSlug } = useParams();
  const [searchParams] = useSearchParams();
  const requestedSize = searchParams.get('size');
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { getBrand } = useSettings();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [customNote, setCustomNote] = useState('');
  const [addedToast, setAddedToast] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products/${idOrSlug}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.product) {
          setProduct(data.product);
          const matchingRequested = requestedSize
            ? data.product.variants?.find(
                (v) =>
                  String(v.size || '').trim().toUpperCase() === String(requestedSize).trim().toUpperCase() &&
                  Number(v.stock_quantity) > 0
              )
            : null;
          const inStockVar = matchingRequested || data.product.variants?.find((v) => Number(v.stock_quantity) > 0);
          setSelectedVariant(inStockVar || data.product.variants?.[0] || null);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, [idOrSlug]);

  if (loading) {
    return (
      <div className="min-h-screen max-w-7xl mx-auto px-4 py-16 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#E6E0D2] border-t-[#0A463E] rounded-full animate-spin mx-auto" />
          <p className="text-xs text-[#475569] font-semibold">Loading Product Studio...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen max-w-7xl mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="text-2xl font-bold text-[#0F172A]">Product Not Found</h2>
        <p className="text-xs text-[#475569]">The requested product could not be located in our catalog.</p>
        <Link to="/" className="inline-block px-5 py-2.5 bg-[#0A463E] text-white text-xs font-bold rounded-full shadow-sm">
          Back to Store
        </Link>
      </div>
    );
  }

  const isTees = product.brand_code === 'nanova_tees' || product.brand_id === 1;
  const isSurprise = product.brand_code === 'surprise_nanova' || product.brand_id === 2;

  const availableStock = selectedVariant ? Number(selectedVariant.stock_quantity) : 0;
  const isOutOfStock = availableStock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock || !selectedVariant) return;
    addToCart(product, selectedVariant, quantity, customNote);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2000);
  };

  const handleBuyNow = () => {
    if (isOutOfStock || !selectedVariant) return;
    addToCart(product, selectedVariant, quantity, customNote);
    navigate('/checkout');
  };

  const brand = getBrand(product.brand_code || product.brand_id);
  const rawPhone = brand.whatsapp || brand.phone || (isTees ? '6382092001' : '8903541632');
  const brandPhone = rawPhone.replace(/\D/g, '');
  const whatsappMsg = `Hello ${isTees ? 'Nanova Tees' : 'Surprise Nova'}, I want to order "${product.name}" ${selectedVariant ? `(Size: ${selectedVariant.size})` : ''} for ₹${Number(product.selling_price).toFixed(0)}.`;
  const whatsappUrl = `https://wa.me/91${brandPhone}?text=${encodeURIComponent(whatsappMsg)}`;

  const uniqueSizes = Array.from(new Set(product.variants?.map((v) => v.size) || []));
  const uniqueColors = Array.from(new Set(product.variants?.map((v) => v.color) || []));

  return (
    <div className="min-h-screen py-8 sm:py-10 bg-transparent text-[#0F172A] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Breadcrumb Back */}
        <Link
          to={isTees ? '/tees' : '/gifts'}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#0A463E] hover:text-[#B58E2B] transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {isTees ? 'NANOVA TEES' : 'SURPRISE NANOVA'}</span>
        </Link>

        {/* Product Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left Column: Real Product Photo Gallery */}
          <div className="lg:col-span-7 space-y-3">
            <ProductImageViewer
              frontImage={product.front_image}
              backImage={product.back_image}
              productName={product.name}
              isTees={isTees}
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-[#475569] px-2">
              <span className="font-medium">
                100% Real Studio Photography • Exact Product Views
              </span>
              <span className="font-bold text-[#0A463E]">Verified Quality</span>
            </div>
          </div>

          {/* Right Column: White Luxury Details & Controls Card */}
          <div className="lg:col-span-5 bg-white border border-[#E6E0D2] p-5 sm:p-7 rounded-3xl shadow-sm space-y-5 text-[#0F172A]">
            <div>
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider mb-2">
                {isTees ? (
                  <span className="text-[#0A463E] flex items-center gap-1">
                    <Shirt className="w-3.5 h-3.5" /> NANOVA TEES • WEAR YOUR VIBE.
                  </span>
                ) : (
                  <span className="text-[#B58E2B] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> SURPRISE NANOVA • MAKE EVERY MOMENT SPECIAL.
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-black font-syne text-[#0F172A] tracking-tight leading-snug">
                {product.name}
              </h1>

              {/* Price & SKU */}
              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-3xl font-black text-[#0A463E] font-outfit">
                  ₹{Number(product.selling_price).toFixed(0)}
                </span>
                <span className="text-xs text-[#64748B] font-mono">
                  SKU: {selectedVariant?.sku || product.sku}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed border-t border-[#EAE4D6] pt-4">
              {product.description}
            </p>

            {/* SIZE SELECTION MATRIX */}
            {uniqueSizes.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-[#475569] uppercase tracking-wider">
                    Select Size: <strong className="text-[#0F172A]">{selectedVariant?.size}</strong>
                  </span>
                  <span className="text-[#64748B] font-medium text-[11px]">
                    Real-time stock
                  </span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {uniqueSizes.map((s) => {
                    const v = product.variants?.find((item) =>
                      item.size === s && (!selectedVariant || item.color === selectedVariant.color)
                    ) || product.variants?.find((item) => item.size === s);

                    const stockQty = v ? Number(v.stock_quantity) : 0;
                    const isSelected = selectedVariant?.size === s;
                    const isOut = stockQty <= 0;

                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => v && setSelectedVariant(v)}
                        disabled={isOut}
                        className={`py-2.5 rounded-xl text-xs font-bold flex flex-col items-center justify-center transition border ${
                          isSelected
                            ? 'bg-[#0A463E] text-white border-[#0A463E] shadow-sm'
                            : isOut
                            ? 'bg-zinc-100 text-zinc-400 border-zinc-200 line-through cursor-not-allowed'
                            : 'bg-[#FAF8F2] text-[#0F172A] border-[#E6E0D2] hover:border-[#0A463E]'
                        }`}
                      >
                        <span className="text-sm">{s}</span>
                        {!isSurprise && (
                          <span className="text-[9px] font-semibold opacity-80">
                            {isOut ? 'Out' : `${stockQty} left`}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* COLOUR SELECTION */}
            {uniqueColors.length > 1 && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#475569] uppercase tracking-wider block">
                  Select Colour: <strong className="text-[#0F172A]">{selectedVariant?.color}</strong>
                </span>
                <div className="flex flex-wrap gap-2">
                  {uniqueColors.map((c) => {
                    const match = product.variants?.find((item) => item.color === c);
                    const isSelected = selectedVariant?.color === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => match && setSelectedVariant(match)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 border transition ${
                          isSelected
                            ? 'bg-[#0A463E] text-white border-[#0A463E] shadow-xs'
                            : 'bg-[#FAF8F2] text-[#0F172A] border-[#E6E0D2] hover:border-[#0A463E]'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-black/20"
                          style={{ backgroundColor: match?.color_hex || '#000000' }}
                        />
                        <span>{c}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STOCK STATUS BOX (Gifts hide exact stock count cleanly) */}
            <div className="p-3.5 rounded-xl bg-[#FAF8F2] border border-[#E6E0D2] flex items-center justify-between text-xs">
              <span className="text-[#475569] font-medium">
                {isSurprise ? 'Availability:' : 'Available Inventory:'}
              </span>
              {isOutOfStock ? (
                <span className="text-red-600 font-bold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> {isSurprise ? 'Currently Unavailable' : 'Out of Stock'}
                </span>
              ) : isSurprise ? (
                <span className="text-[#0A463E] font-bold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Available
                </span>
              ) : availableStock <= 5 ? (
                <span className="text-[#B58E2B] font-bold">
                  Low Stock: Only {availableStock} remaining!
                </span>
              ) : (
                <span className="text-[#0A463E] font-bold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> {availableStock} in stock
                </span>
              )}
            </div>

            {/* Customization Note */}
            {(product.customization_allowed === 1 || product.customization_placeholder) && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#9A7418] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#B58E2B]" />
                  <span>Personalization Note (Optional)</span>
                </label>
                <textarea
                  rows={2}
                  placeholder={product.customization_placeholder || 'Enter recipient name, anniversary date, or custom quote...'}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  className="w-full store-input p-3 text-xs rounded-xl shadow-xs"
                />
              </div>
            )}

            {/* Quantity Selector & Action Buttons */}
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[#E6E0D2] rounded-xl bg-[#FAF8F2] px-2 py-1 shadow-xs">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-2 py-1 text-[#475569] hover:text-[#0F172A] font-bold"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-xs font-bold text-[#0F172A]">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
                    disabled={quantity >= availableStock}
                    className="px-2 py-1 text-[#475569] hover:text-[#0F172A] font-bold disabled:opacity-30"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`flex-1 py-3.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition active:scale-95 shadow-sm ${
                    addedToast
                      ? 'bg-[#16A34A] text-white'
                      : isOutOfStock
                      ? 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                      : 'bg-[#0A463E] hover:bg-[#073630] text-white'
                  }`}
                >
                  {addedToast ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                  <span>{addedToast ? 'Added to Bag!' : isOutOfStock ? 'Currently Unavailable' : 'Add to Shopping Bag'}</span>
                </button>
              </div>

              <button
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className={`w-full py-3.5 rounded-xl font-black text-xs uppercase tracking-wider transition active:scale-95 shadow-sm ${
                  isOutOfStock
                    ? 'hidden'
                    : isSurprise
                    ? 'bg-gradient-to-r from-[#B58E2B] to-[#9A7418] hover:from-[#C49B38] hover:to-[#B58E2B] text-white'
                    : 'bg-[#0F172A] hover:bg-[#1E293B] text-white'
                }`}
              >
                Instant Buy with UPI QR / COD
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EB958] text-white transition active:scale-95 shadow-sm"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Order on WhatsApp</span>
              </a>
            </div>

            {/* Guarantee Pills */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#EAE4D6] text-[11px] text-[#475569]">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#0A463E]" /> Express Dispatch Across India
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0A463E]" /> 100% Quality Inspected
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
