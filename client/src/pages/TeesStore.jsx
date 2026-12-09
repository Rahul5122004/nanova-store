import React, { useState, useEffect, useRef } from 'react';
import { Search, Shirt } from 'lucide-react';
import ProductCard from '../components/storefront/ProductCard';
import Pagination, { useResponsivePageSize } from '../components/common/Pagination';
import { useSettings } from '../context/SettingsContext';

export default function TeesStore() {
  const { teesBrand, teesBannerTitle, teesBannerSubtitle } = useSettings();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSize, setSelectedSize] = useState('ALL');
  const pageSize = useResponsivePageSize();
  const [page, setPage] = useState(1);
  const gridRef = useRef(null);

  useEffect(() => {
    setPage(1);
  }, [activeCategory, searchQuery, selectedSize, pageSize]);

  const categories = [
    { id: 'ALL', name: 'All Collections' },
    { id: 'oversized-tees', name: 'Oversized T-Shirts' },
    { id: 'regular-fit-tees', name: 'Regular Fit' },
    { id: 'printed-tees', name: 'Printed Tees' },
    { id: 'custom-tees', name: 'Custom Tees' },
    { id: 'new-arrivals-tees', name: 'New Arrivals' },
    { id: 'best-sellers-tees', name: 'Best Sellers' },
    { id: 'limited-item', name: 'Limited Item' }
  ];

  const sizes = ['ALL', 'S', 'M', 'L', 'XL', 'XXL'];

  useEffect(() => {
    setLoading(true);
    let url = '/api/products?brand=nanova_tees';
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

  // Client-side size filter + hide sold-out Limited Items automatically
  const filteredProducts = products.filter((p) => {
    const isLim = Number(p.is_limited_edition) === 1 || p.category_slug === 'limited-item';
    if (isLim && Number(p.total_stock || 0) <= 0) return false;
    if (selectedSize === 'ALL') return true;
    return p.variants?.some((v) => v.size === selectedSize && Number(v.stock_quantity) > 0);
  });

  const pagedProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="min-h-screen py-5 sm:py-8 bg-transparent">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6">
        {/* Store Banner with Brand Logo Watermark */}
        <div className="relative rounded-2xl p-5 sm:p-8 overflow-hidden bg-white border border-[#E6E0D2] shadow-sm text-[#0F172A]">
          <img
            src="/logo-emerald-symbol.svg"
            alt=""
            aria-hidden="true"
            className="hidden sm:block pointer-events-none select-none absolute right-6 top-1/2 -translate-y-1/2 w-32 h-32 opacity-[0.2]"
          />
          <div className="max-w-2xl space-y-2 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF5F4] border border-[#0A463E]/15 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-[#0A463E]">
              <Shirt className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{teesBrand.name} • OFFICIAL STOREFRONT</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black font-syne text-[#0F172A] tracking-tight leading-tight">
              <span className="emerald-gold-text">{teesBannerTitle || teesBrand.tagline}</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#475569]">
              {teesBannerSubtitle}
            </p>
          </div>
        </div>

        {/* Search & Filter Controls */}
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

          {/* Search Input & Size Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto flex-shrink-0">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#0A463E]" />
              <input
                type="text"
                placeholder="Search tees..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full store-input pl-9 pr-3 py-2 text-xs rounded-xl shadow-xs"
              />
            </div>

            {/* Size Filter Strip */}
            <div className="flex items-center gap-1 bg-white border border-[#E6E0D2] p-1 rounded-xl shadow-xs overflow-x-auto scrollbar-none">
              <span className="text-[10px] font-bold text-[#64748B] px-2 uppercase flex-shrink-0">Size:</span>
              {sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSize(s)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex-shrink-0 ${
                    selectedSize === s
                      ? 'bg-[#0A463E] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#0A463E]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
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
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl p-8 border border-[#E6E0D2] shadow-sm text-[#0F172A]">
              <Shirt className="w-10 h-10 text-[#0A463E]/50 mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#0F172A]">No T-shirts match your filter</h3>
              <p className="text-xs text-[#475569] mt-1 max-w-sm mx-auto">
                Try selecting another category or size, or reset search parameters.
              </p>
              <button
                onClick={() => { setActiveCategory('ALL'); setSelectedSize('ALL'); setSearchQuery(''); }}
                className="mt-4 px-5 py-2 bg-[#0A463E] text-white font-bold text-xs rounded-full shadow-sm hover:bg-[#073630] transition"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                {pagedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              <Pagination
                currentPage={page}
                totalItems={filteredProducts.length}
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
