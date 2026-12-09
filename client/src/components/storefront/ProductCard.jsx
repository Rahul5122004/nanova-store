import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Eye, Sparkles, Shirt, Check, PhoneCall } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { getBrand } = useSettings();
  const [selectedVariant, setSelectedVariant] = useState(product.variants?.[0] || null);
  const [addedNotice, setAddedNotice] = useState(false);

  const isTees = product.brand_code === 'nanova_tees' || product.brand_id === 1;
  const isSurprise = product.brand_code === 'surprise_nanova' || product.brand_id === 2;

  const currentStock = selectedVariant ? Number(selectedVariant.stock_quantity) : Number(product.total_stock || 0);
  const isOutOfStock = currentStock <= 0;

  const brand = getBrand(product.brand_code || product.brand_id);
  const rawPhone = brand.whatsapp || brand.phone || (isTees ? '6382092001' : '8903541632');
  const brandPhone = rawPhone.replace(/\D/g, '');

  const whatsappMsg = `Hello ${isTees ? 'Nanova Tees' : 'Surprise Nova'}, I want to order "${product.name}" ${selectedVariant ? `(Size: ${selectedVariant.size})` : ''} for ₹${Number(product.selling_price).toFixed(0)}.`;
  const whatsappUrl = `https://wa.me/91${brandPhone}?text=${encodeURIComponent(whatsappMsg)}`;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock || !selectedVariant) return;

    addToCart(product, selectedVariant, 1);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 1800);
  };

  return (
    <div className="group relative bg-white rounded-xl overflow-hidden border border-[#E6E0D2] shadow-sm hover:shadow-xl hover:border-[#0A463E]/40 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between text-[#0F172A]">
      {/* Compact Amazon-Style Square Image Box */}
      <Link
        to={`/products/${product.slug || product.id}`}
        className="block relative aspect-square bg-[#FAF8F2] border-b border-[#F1ECE0] overflow-hidden"
      >
        <img
          src={product.front_image}
          alt={product.name}
          className="w-full h-full object-contain p-2.5 group-hover:scale-105 transition-transform duration-300 ease-out"
          loading="lazy"
        />

        {/* Top-Left Compact Status Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
          {(Number(product.is_limited_edition) === 1 || product.category_slug === 'limited-item') && (
            <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-[#072B26] text-[#F5D06A] border border-[#D9AE42]/70 shadow-sm">
              Limited
            </span>
          )}
          {product.is_new_arrival === 1 && (
            <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-[#0A463E] text-white shadow-sm">
              New
            </span>
          )}
          {product.is_best_seller === 1 && (
            <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-[#B58E2B] text-white shadow-sm">
              Best Seller
            </span>
          )}
        </div>

        {/* Top-Right Category Pill (Matching Reference Style) */}
        {product.category_name && (
          <div className="absolute top-2 right-2 z-10 max-w-[55%]">
            <span className="block truncate px-2 py-0.5 rounded-full text-[9px] font-bold bg-white/95 backdrop-blur-sm text-[#0A463E] border border-[#0A463E]/15 shadow-xs">
              {product.category_name}
            </span>
          </div>
        )}

        {/* Subtle Quick View Pill on Hover */}
        <div className="hidden sm:flex absolute inset-x-0 bottom-2 justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <span className="px-2.5 py-1 rounded-full bg-[#0F172A]/90 text-white text-[10px] font-bold flex items-center gap-1 shadow-md">
            <Eye className="w-3 h-3" />
            <span>Quick View</span>
          </span>
        </div>
      </Link>

      {/* Compact Card Body */}
      <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-2">
        <div className="space-y-1.5">
          {/* Brand Tag */}
          <div className="flex items-center justify-between text-[9.5px] font-extrabold tracking-wide uppercase">
            <span className={isTees ? 'text-[#0A463E] flex items-center gap-1' : 'text-[#9A7418] flex items-center gap-1'}>
              {isTees ? <Shirt className="w-2.5 h-2.5 flex-shrink-0" /> : <Sparkles className="w-2.5 h-2.5 flex-shrink-0" />}
              <span className="truncate">{product.brand_name || (isTees ? 'NANOVA TEES' : 'SURPRISE NANOVA')}</span>
            </span>
          </div>

          {/* Crisp 2-Line Product Title */}
          <Link to={`/products/${product.slug || product.id}`}>
            <h3 className="font-bold text-xs sm:text-[13px] text-[#0F172A] hover:text-[#0A463E] transition line-clamp-2 min-h-[2.2rem] leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Compact Single-Row Size Pills */}
          {product.variants && product.variants.length > 0 && (
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pb-0.5">
              {product.variants.map((v) => {
                const isSelected = selectedVariant?.id === v.id;
                const isVariantOut = Number(v.stock_quantity) <= 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedVariant(v);
                    }}
                    disabled={isVariantOut}
                    className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold transition border flex-shrink-0 ${
                      isSelected
                        ? 'bg-[#0A463E] text-white border-[#0A463E] shadow-xs'
                        : isVariantOut
                        ? 'bg-zinc-100 text-zinc-400 border-zinc-200 line-through cursor-not-allowed'
                        : 'bg-[#FAF8F2] text-[#334155] border-[#E6E0D2] hover:border-[#0A463E]'
                    }`}
                    title={isSurprise ? `${v.size} (${v.color})` : `${v.size} (${v.color}) - ${v.stock_quantity} left`}
                  >
                    {v.size}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Pricing & Compact Action Buttons */}
        <div className="pt-2 border-t border-[#F1ECE0] space-y-2 mt-auto">
          <div className="flex items-baseline justify-between gap-1">
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm sm:text-base font-black text-[#0F172A] font-outfit">
                ₹{Number(product.selling_price).toFixed(0)}
              </span>
              {product.purchase_cost && (
                <span className="text-[10px] text-[#64748B] line-through">
                  ₹{(Number(product.selling_price) * 1.3).toFixed(0)}
                </span>
              )}
            </div>
            <span className="text-[9.5px] font-bold whitespace-nowrap">
              {isOutOfStock ? (
                <span className="text-red-600">Out of Stock</span>
              ) : isSurprise ? (
                <span className="text-[#0A463E]">Available</span>
              ) : currentStock <= 5 ? (
                <span className="text-[#B58E2B]">Only {currentStock} left</span>
              ) : (
                <span className="text-[#0A463E]">In Stock</span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleQuickAdd}
              disabled={isOutOfStock}
              className={`flex-1 py-1.5 sm:py-2 px-2.5 rounded-lg font-extrabold text-[11px] flex items-center justify-center gap-1.5 transition active:scale-95 shadow-xs ${
                addedNotice
                  ? 'bg-[#16A34A] text-white'
                  : isOutOfStock
                  ? 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                  : isSurprise
                  ? 'bg-gradient-to-r from-[#0A463E] to-[#145C52] hover:from-[#073630] hover:to-[#0A463E] text-white'
                  : 'bg-[#0A463E] hover:bg-[#073630] text-white'
              }`}
              title="Add to Shopping Bag"
            >
              {addedNotice ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
              <span>{addedNotice ? 'Added!' : isOutOfStock ? 'Sold Out' : 'Add to Cart'}</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-1.5 sm:p-2 rounded-lg bg-[#25D366] hover:bg-[#1EB958] text-white flex items-center justify-center transition active:scale-95 shadow-xs flex-shrink-0"
              title="Quick Order on WhatsApp"
            >
              <PhoneCall className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
