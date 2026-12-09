import React, { useState, useEffect, useRef } from 'react';
import { Search, Sparkles, Gift } from 'lucide-react';
import ProductCard from '../components/storefront/ProductCard';
import Pagination, { useResponsivePageSize } from '../components/common/Pagination';
import { useSettings } from '../context/SettingsContext';

export default function GiftsStore() {
  const { giftsBrand, giftsBannerTitle, giftsBannerSubtitle } = useSettings();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const pageSize = useResponsivePageSize();
  const [page, setPage] = useState(1);
  const gridRef = useRef(null);

  useEffect(() => {
    setPage(1);
  }, [activeCategory, searchQuery, pageSize]);

  const categories = [
    { id: 'ALL', name: 'All Gift Collections' },
    { id: 'birthday-gifts', name: 'Birthday Gifts' },
    { id: 'anniversary-gifts', name: 'Anniversary Gifts' },
    { id: 'couple-gifts', name: 'Couple Gifts' },
    { id: 'personalized-gifts', name: 'Personalized Gifts' },
    { id: 'gift-hampers', name: 'Gift Hampers' },
    { id: 'surprise-boxes', name: 'Surprise Boxes' },
    { id: 'customized-gifts', name: 'Customized Gifts' },
    { id: 'special-occasion-gifts', name: 'Special Occasion' }
  ];

  useEffect(() => {
    setLoading(true);
    let url = '/api/products?brand=surprise_nanova';
    if (activeCategory !== 'ALL') {
      url += `&category=${activeCategory}`;
    }
    if (searchQuery) {
      url += `&search=${encodeURIComponent(searchQuery)}`;
    }

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.products) {
          setProducts(data.products);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, [activeCategory, searchQuery]);

  const availableGifts = products.filter((p) => Number(p.total_stock || 0) > 0);

  return (
    <div className="min-h-screen py-5 sm:py-8 bg-transparent">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6">
        {/* Luxury Ivory Banner with Logo Emblem */}
        <div className="relative rounded-2xl p-5 sm:p-8 overflow-hidden bg-white border border-[#E6E0D2] shadow-sm text-[#0F172A]">
          <img
            src="/logo-emerald-symbol.svg"
            alt=""
            aria-hidden="true"
            className="hidden sm:block pointer-events-none select-none absolute right-6 top-1/2 -translate-y-1/2 w-32 h-32 opacity-[0.2]"
          />
          <div className="max-w-2xl space-y-2 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF8EC] border border-[#B58E2B]/30 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-[#9A7418]">
              <Sparkles className="w-3.5 h-3.5 text-[#B58E2B] flex-shrink-0" />
              <span>{giftsBrand.name} • LUXURY GIFTING STUDIO</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black font-outfit tracking-tight leading-tight">
              <span className="emerald-gold-text">{giftsBannerTitle || giftsBrand.tagline}</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#475569]">
              {giftsBannerSubtitle}
            </p>
          </div>
        </div>

        {/* Search & Categories Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none w-full lg:w-auto">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition shadow-xs flex-shrink-0 border ${
                  activeCategory === cat.id
                    ? 'bg-[#0A463E] text-white border-[#0A463E]'
                    : 'bg-white text-[#0F172A] border-[#E6E0D2] hover:border-[#0A463E] hover:text-[#0A463E]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-72 flex-shrink-0">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#0A463E]" />
            <input
              type="text"
              placeholder="Search hampers & surprises..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full store-input pl-9 pr-3 py-2 text-xs rounded-xl shadow-xs"
            />
          </div>
        </div>

        {/* 5-Column x 2-Row (Desktop) / 2-Column x 3-Row (Mobile) Products Grid */}
        <div ref={gridRef} className="scroll-mt-24">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {Array.from({ length: pageSize }, (_, i) => i + 1).map((n) => (
                <div key={n} className="h-72 rounded-xl bg-white/80 animate-pulse border border-[#E6E0D2]" />
              ))}
            </div>
          ) : availableGifts.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl p-8 border border-[#E6E0D2] shadow-sm text-[#0F172A]">
              <Gift className="w-10 h-10 text-[#B58E2B] mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#0F172A]">No gifts found</h3>
              <p className="text-xs text-[#475569] mt-1 max-w-sm mx-auto">
                Try selecting another category or check back for new custom hampers.
              </p>
              <button
                onClick={() => { setActiveCategory('ALL'); setSearchQuery(''); }}
                className="mt-4 px-5 py-2 bg-[#0A463E] text-white font-bold text-xs rounded-full shadow-sm hover:bg-[#073630] transition"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                {availableGifts.slice((page - 1) * pageSize, page * pageSize).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              <Pagination
                currentPage={page}
                totalItems={availableGifts.length}
                pageSize={pageSize}
                onPageChange={(nextPage) => {
                  setPage(nextPage);
                  gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
