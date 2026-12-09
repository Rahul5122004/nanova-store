import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Sparkles, Flame, Shirt, ArrowUpRight } from 'lucide-react';

const SIZES = ['M', 'L', 'XL', 'XXL'];

/**
 * Compute shortest relative 3D slot index in [-2, -1, 0, 1, 2]
 * Adaptive for 1, 2, 3, 4, or 5+ products without cloning duplicates.
 */
function getCardSlot(index, activeIndex, total) {
  if (total === 1) return 0;
  if (total === 2) {
    return index === activeIndex ? 0 : 1;
  }
  if (total === 3) {
    const diff = (index - activeIndex + 3) % 3;
    if (diff === 0) return 0;
    if (diff === 1) return 1;
    return -1;
  }
  if (total === 4) {
    const diff = (index - activeIndex + 4) % 4;
    if (diff === 0) return 0;
    if (diff === 1) return 1;
    if (diff === 2) return 2;
    return -1;
  }
  // 5 or more: balanced [-2, -1, 0, +1, +2] circular window
  let diff = (index - activeIndex) % total;
  if (diff < 0) diff += total;
  if (diff > total / 2) diff -= total;
  return diff;
}

export default function LimitedShowcase({ products = [] }) {
  const navigate = useNavigate();

  // Filter all limited T-Shirt items with at least 1 available size in M, L, XL, XXL
  const limitedProducts = useMemo(() => {
    return products.filter((p) => {
      const isTees = p.brand_code === 'nanova_tees' || Number(p.brand_id) === 1;
      const isLimited = Number(p.is_limited_edition) === 1 || p.category_slug === 'limited-item';
      if (!isTees || !isLimited) return false;
      return (p.variants || []).some(
        (v) => SIZES.includes(String(v.size || '').trim().toUpperCase()) && Number(v.stock_quantity || 0) > 0
      );
    });
  }, [products]);

  // Precompute available products per size (only items with stock_quantity > 0 in that exact size)
  const productsBySize = useMemo(() => {
    const map = { M: [], L: [], XL: [], XXL: [] };
    for (const prod of limitedProducts) {
      for (const sz of SIZES) {
        const hasStock = (prod.variants || []).some(
          (v) => String(v.size || '').trim().toUpperCase() === sz && Number(v.stock_quantity || 0) > 0
        );
        if (hasStock) {
          map[sz].push(prod);
        }
      }
    }
    return map;
  }, [limitedProducts]);

  // Pick first available size initially
  const firstAvailableSize = useMemo(() => {
    return SIZES.find((sz) => productsBySize[sz].length > 0) || 'M';
  }, [productsBySize]);

  const [activeSize, setActiveSize] = useState(firstAvailableSize);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 640 : false));
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Keep activeSize synced if current size became empty after purchase or initial load
  useEffect(() => {
    if (productsBySize[activeSize]?.length === 0 && productsBySize[firstAvailableSize]?.length > 0) {
      setActiveSize(firstAvailableSize);
      setActiveIndex(0);
    }
  }, [firstAvailableSize, productsBySize, activeSize]);

  const sizeItems = productsBySize[activeSize] || [];
  const total = sizeItems.length;

  useEffect(() => {
    if (activeIndex >= total && total > 0) {
      setActiveIndex(0);
    }
  }, [total, activeIndex]);

  // Subtle auto-advance when user is not hovering/swiping and >1 product
  useEffect(() => {
    if (paused || total <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused, total]);

  // Hide entire showcase if zero limited products are in stock
  if (limitedProducts.length === 0) {
    return null;
  }

  const handleSizeSelect = (sz) => {
    setActiveSize(sz);
    setActiveIndex(0);
  };

  const handlePrev = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleTouchStart = (e) => {
    setPaused(true);
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current !== null && total > 1) {
      const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
      const diff = touchStartX.current - endX;
      if (diff > 36) handleNext();
      else if (diff < -36) handlePrev();
    }
    touchStartX.current = null;
    setPaused(false);
  };

  const getTransformStyle = (slot) => {
    const innerX = isMobile ? 106 : 196;
    const outerX = isMobile ? 176 : 338;

    if (slot === 0) {
      return {
        transform: 'translateX(0px) scale(1) perspective(1100px) rotateY(0deg)',
        zIndex: 40,
        opacity: 1
      };
    }
    if (slot === -1) {
      return {
        transform: `translateX(-${innerX}px) scale(0.81) perspective(1100px) rotateY(12deg)`,
        zIndex: 30,
        opacity: 0.92
      };
    }
    if (slot === 1) {
      return {
        transform: `translateX(${innerX}px) scale(0.81) perspective(1100px) rotateY(-12deg)`,
        zIndex: 30,
        opacity: 0.92
      };
    }
    if (slot === -2) {
      return {
        transform: `translateX(-${outerX}px) scale(0.64) perspective(1100px) rotateY(18deg)`,
        zIndex: 20,
        opacity: 0.68
      };
    }
    if (slot === 2) {
      return {
        transform: `translateX(${outerX}px) scale(0.64) perspective(1100px) rotateY(-18deg)`,
        zIndex: 20,
        opacity: 0.68
      };
    }
    return {
      transform: `translateX(${slot < 0 ? -outerX - 120 : outerX + 120}px) scale(0.45)`,
      zIndex: 1,
      opacity: 0,
      pointerEvents: 'none'
    };
  };

  return (
    <section
      className="relative py-6 sm:py-9 overflow-hidden border-b border-[#E6E0D2] bg-gradient-to-b from-[#072B26] via-[#0A463E] to-[#062E28] text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Subtle Heritage Emerald & Gold ambient glow + Emblem Watermarks */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[260px] bg-[#D9AE42]/15 blur-3xl rounded-full" />
      <img
        src="/logo-emerald-symbol.svg"
        alt=""
        aria-hidden="true"
        className="hidden md:block pointer-events-none select-none absolute left-6 top-6 w-28 h-28 opacity-[0.1]"
      />
      <img
        src="/logo-emerald-symbol.svg"
        alt=""
        aria-hidden="true"
        className="hidden md:block pointer-events-none select-none absolute right-6 bottom-4 w-28 h-28 opacity-[0.1]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-5">
        {/* Top Heading + Size Selector Pills (M | L | XL | XXL matching sketch) */}
        <div className="flex flex-col items-center text-center gap-3.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#D9AE42]/45 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#F5D06A] shadow-sm">
            <Flame className="w-3.5 h-3.5 text-[#F5D06A]" />
            <span>Limited Collection • Exclusive Drops</span>
          </div>

          <div>
            <h2 className="text-xl sm:text-3xl font-black font-syne tracking-tight text-white">
              Rare <span className="bg-gradient-to-r from-[#F7E08B] via-[#D9AE42] to-[#F7E08B] bg-clip-text text-transparent">1-of-1 Streetwear</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-emerald-100/80 mt-0.5">
              Choose your size below — once sold, it disappears forever.
            </p>
          </div>

          {/* Size Filter Row: M | L | XL | XXL */}
          <div className="flex items-center justify-center gap-2.5 sm:gap-4 pt-0.5">
            {SIZES.map((sz) => {
              const count = productsBySize[sz]?.length || 0;
              const isSelected = activeSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleSizeSelect(sz)}
                  className={`relative min-w-[60px] sm:min-w-[78px] px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl font-black text-xs sm:text-sm tracking-wider transition-all duration-200 border-2 flex items-center justify-center gap-1.5 ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#D9AE42] via-[#E8C563] to-[#C89B2B] text-[#072B26] border-[#F9E39B] shadow-[0_6px_22px_rgba(217,174,66,0.45)] scale-105'
                      : count > 0
                      ? 'bg-[#09362F]/90 text-white border-[#D9AE42]/35 hover:border-[#D9AE42] hover:bg-[#0D4D44]'
                      : 'bg-[#07241F]/60 text-white/40 border-white/10 hover:border-white/25'
                  }`}
                >
                  <span>{sz}</span>
                  {count > 0 && (
                    <span
                      className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full leading-none ${
                        isSelected
                          ? 'bg-[#072B26] text-[#F5D06A]'
                          : 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/30'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Adaptive Showcase Carousel Stage */}
        {total === 0 ? (
          <div className="max-w-md mx-auto py-10 px-5 rounded-2xl bg-white/5 border border-[#D9AE42]/25 text-center space-y-2.5">
            <Shirt className="w-7 h-7 text-[#D9AE42] mx-auto opacity-80" />
            <p className="text-xs sm:text-sm font-bold text-white">
              No Limited pieces currently left in size {activeSize}
            </p>
            <p className="text-[11px] text-emerald-100/75">
              Tap another available size above to explore exclusive single-piece drops.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Stage Area */}
            <div
              className="relative h-[300px] sm:h-[365px] w-full flex items-center justify-center select-none touch-pan-y"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {sizeItems.map((prod, idx) => {
                const slot = getCardSlot(idx, activeIndex, total);
                const isVisible = Math.abs(slot) <= 2;
                const isCenter = slot === 0;
                const style = getTransformStyle(slot);

                return (
                  <div
                    key={`${activeSize}-${prod.id}`}
                    style={style}
                    onClick={() => {
                      if (!isVisible) return;
                      if (isCenter) {
                        navigate(`/products/${prod.slug || prod.id}?size=${encodeURIComponent(activeSize)}`);
                      } else {
                        setActiveIndex(idx);
                      }
                    }}
                    className={`absolute w-[205px] sm:w-[260px] md:w-[275px] rounded-2xl overflow-hidden transition-all duration-500 ease-out cursor-pointer ${
                      isCenter
                        ? 'bg-white border-2 border-[#D9AE42] shadow-[0_20px_50px_rgba(0,0,0,0.45)] ring-2 ring-[#F5D06A]/35'
                        : 'bg-white/95 border border-[#E6E0D2] shadow-[0_12px_28px_rgba(0,0,0,0.32)] hover:brightness-105'
                    }`}
                  >
                    {/* Image Stage */}
                    <div className="relative aspect-[4/4.2] bg-gradient-to-b from-[#FAF8F2] to-[#F2ECE0] overflow-hidden border-b border-[#EAE3D3]">
                      {prod.front_image ? (
                        <img
                          src={prod.front_image}
                          alt={prod.name}
                          draggable={false}
                          className={`w-full h-full object-contain p-2.5 transition-transform duration-500 ${
                            isCenter ? 'scale-100 hover:scale-105' : 'scale-95'
                          }`}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#0A463E]/40">
                          <Shirt className="w-12 h-12" />
                        </div>
                      )}

                      {/* Top-Left Limited Size Badge */}
                      <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#072B26]/95 border border-[#D9AE42]/70 text-[#F5D06A] text-[9px] font-extrabold uppercase tracking-wider shadow">
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>Limited • {activeSize}</span>
                      </div>

                      {isCenter && (
                        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#0A463E] text-white flex items-center justify-center shadow">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>

                    {/* Smart Bottom Strip: Product Name (PN) Left + Price (P) Right */}
                    <div className="px-3 py-2.5 bg-white text-[#0F172A] flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[11px] sm:text-xs font-extrabold text-[#0F172A] truncate leading-tight">
                          {prod.name}
                        </h3>
                        <span className="text-[9px] sm:text-[10px] font-semibold text-[#64748B] block truncate">
                          {prod.variants?.find(
                            (v) => String(v.size || '').trim().toUpperCase() === activeSize && Number(v.stock_quantity || 0) > 0
                          )?.color || 'Exclusive Piece'}
                        </span>
                      </div>

                      <div className="flex-shrink-0 px-2.5 py-1 rounded-lg bg-[#EFF5F4] border border-[#0A463E]/20 text-right">
                        <span className="text-xs sm:text-sm font-black font-outfit text-[#0A463E]">
                          ₹{Number(prod.selling_price).toFixed(0)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Controls: <  ———  > matching sketch */}
            <div className="flex items-center justify-center gap-3 sm:gap-5 pt-1">
              <button
                type="button"
                onClick={handlePrev}
                disabled={total <= 1}
                aria-label="Previous limited product"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-[#D9AE42] text-white hover:text-[#072B26] border border-[#D9AE42]/50 flex items-center justify-center transition disabled:opacity-30 disabled:pointer-events-none shadow-md active:scale-95"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Progress Track + Dots */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/25 border border-white/10">
                <div className="flex items-center gap-1.5">
                  {sizeItems.map((p, i) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActiveIndex(i)}
                      aria-label={`View limited slide ${i + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        i === activeIndex
                          ? 'w-7 bg-gradient-to-r from-[#F7E08B] to-[#D9AE42]'
                          : 'w-2 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[10px] font-mono font-bold text-[#F5D06A] pl-1 border-l border-white/15">
                  {activeIndex + 1}/{total}
                </span>
              </div>

              <button
                type="button"
                onClick={handleNext}
                disabled={total <= 1}
                aria-label="Next limited product"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-[#D9AE42] text-white hover:text-[#072B26] border border-[#D9AE42]/50 flex items-center justify-center transition disabled:opacity-30 disabled:pointer-events-none shadow-md active:scale-95"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
