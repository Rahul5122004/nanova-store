import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Box, RefreshCcw, Sparkles, Shirt, Award, Search } from 'lucide-react';
import ProductCard from '../components/storefront/ProductCard';
import InstagramGallery from '../components/storefront/InstagramGallery';
import Pagination, { useResponsivePageSize } from '../components/common/Pagination';
import { useSettings } from '../context/SettingsContext';

export default function Home() {
  const { whyShopTitle, whyShopSubtitle, teesBrand, giftsBrand } = useSettings();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL'); // 'ALL' | 'nanova_tees' | 'surprise_nanova'
  const [searchTerm, setSearchTerm] = useState('');

  // Independent pagination states per section (Desktop: 5 cols x 2 rows = 10, Mobile: 2 cols x 3 rows = 6)
  const pageSize = useResponsivePageSize();
  const [teesPage, setTeesPage] = useState(1);
  const [giftsPage, setGiftsPage] = useState(1);
  const [filteredPage, setFilteredPage] = useState(1);

  const teesSectionRef = useRef(null);
  const giftsSectionRef = useRef(null);
  const filteredSectionRef = useRef(null);

  useEffect(() => {
    setFilteredPage(1);
    setTeesPage(1);
    setGiftsPage(1);
  }, [activeFilter, searchTerm, pageSize]);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.products) {
          setProducts(data.products);
        }
      })
      .catch((e) => console.warn('[Home load error]:', e))
      .finally(() => setLoading(false));
  }, []);

  const matchesSearch = (p) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.trim().toLowerCase();
    return (
      (p.name || '').toLowerCase().includes(q) ||
      (p.category_name || '').toLowerCase().includes(q) ||
      (p.brand_name || '').toLowerCase().includes(q)
    );
  };

  const teesProducts = products.filter((p) => (p.brand_code === 'nanova_tees' || p.brand_id === 1) && matchesSearch(p));
  const giftsProducts = products.filter((p) => (p.brand_code === 'surprise_nanova' || p.brand_id === 2) && matchesSearch(p));
  const combinedProducts = products.filter((p) => {
    if (activeFilter === 'nanova_tees') return (p.brand_code === 'nanova_tees' || p.brand_id === 1) && matchesSearch(p);
    if (activeFilter === 'surprise_nanova') return (p.brand_code === 'surprise_nanova' || p.brand_id === 2) && matchesSearch(p);
    return matchesSearch(p);
  });

  const paginate = (list, page) => {
    const start = (page - 1) * pageSize;
    return list.slice(start, start + pageSize);
  };

  const pagedTees = paginate(teesProducts, teesPage);
  const pagedGifts = paginate(giftsProducts, giftsPage);
  const pagedCombined = paginate(combinedProducts, filteredPage);

  const handlePageChange = (setter, ref) => (newPage) => {
    setter(newPage);
    if (ref?.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen transition-colors">
      {/* ========================================================== */}
      {/* TOP DIRECT COLLECTION HEADER + FILTER BAR (NO DUAL EXPLORE) */}
      {/* ========================================================== */}
      <section className="relative pt-5 pb-4 sm:pt-7 sm:pb-6 border-b border-[#E6E0D2] bg-white/75 backdrop-blur-sm overflow-hidden">
        {/* Crisp Darker Emerald-Gold Nanova Logo Filling Open Right Space */}
        <img
          src="/logo-emerald-symbol.svg"
          alt=""
          aria-hidden="true"
          className="hidden md:block pointer-events-none select-none absolute -top-2 right-8 w-28 h-28 opacity-[0.18] drop-shadow-sm"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-4">
          <div className="flex items-center gap-3.5 md:pr-32">
            <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-[#0A0A0D] p-2 border-2 border-[#B58E2B]/70 shadow-md items-center justify-center flex-shrink-0">
              <img src="/images/nanova-symbol.png" alt="NANOVA Emblem" className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black font-syne text-[#0F172A] tracking-tight">
                Our <span className="emerald-gold-text">Collection</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
                Explore {teesBrand.name} streetwear &amp; {giftsBrand.name} personalized gifts crafted for every occasion.
              </p>
            </div>
          </div>

          {/* Balanced Controls Row: Filter Pills Left + Wide Search Bar Right (Away from Logos) */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-none">
              <button
                onClick={() => setActiveFilter('ALL')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition shadow-xs flex-shrink-0 border ${
                  activeFilter === 'ALL'
                    ? 'bg-[#0A463E] text-white border-[#0A463E]'
                    : 'bg-white text-[#0F172A] border-[#E6E0D2] hover:border-[#0A463E] hover:text-[#0A463E]'
                }`}
              >
                All Collections ({products.length})
              </button>
              <button
                onClick={() => setActiveFilter('nanova_tees')}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition shadow-xs flex-shrink-0 border ${
                  activeFilter === 'nanova_tees'
                    ? 'bg-[#0A463E] text-white border-[#0A463E]'
                    : 'bg-white text-[#0F172A] border-[#E6E0D2] hover:border-[#0A463E] hover:text-[#0A463E]'
                }`}
              >
                <Shirt className="w-3.5 h-3.5" />
                <span>{teesBrand.name}</span>
              </button>
              <button
                onClick={() => setActiveFilter('surprise_nanova')}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition shadow-xs flex-shrink-0 border ${
                  activeFilter === 'surprise_nanova'
                    ? 'bg-gradient-to-r from-[#0A463E] to-[#B58E2B] text-white border-transparent'
                    : 'bg-white text-[#0F172A] border-[#E6E0D2] hover:border-[#B58E2B] hover:text-[#9A7418]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{giftsBrand.name}</span>
              </button>
            </div>

            {/* Search Box nicely filling right control slot with zero logo crowding */}
            <div className="relative w-full md:w-80 lg:w-96 flex-shrink-0">
              <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-[#0A463E]" />
              <input
                type="text"
                placeholder="Search tees, mugs, gifts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full store-input pl-10 pr-4 py-2 text-xs rounded-full shadow-xs"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================== */}
      {/* 5-IN-A-ROW AMAZON-STYLE COLLECTION GRIDS AT TOP OF PAGE     */}
      {/* ========================================================== */}
      {loading ? (
        <section className="py-8">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {Array.from({ length: pageSize }, (_, i) => i + 1).map((n) => (
                <div key={n} className="h-72 rounded-xl bg-white/80 animate-pulse border border-[#E6E0D2]" />
              ))}
            </div>
          </div>
        </section>
      ) : activeFilter !== 'ALL' || searchTerm.trim() ? (
        <section ref={filteredSectionRef} className="py-8 scroll-mt-24">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            {combinedProducts.length === 0 ? (
              <div className="text-center py-14 bg-white rounded-2xl border border-dashed border-[#D8D0BE] px-4 shadow-xs">
                <p className="text-sm font-bold text-[#0F172A]">No products found matching your selection</p>
                <button
                  onClick={() => { setActiveFilter('ALL'); setSearchTerm(''); }}
                  className="mt-3 px-4 py-2 bg-[#0A463E] text-white text-xs font-bold rounded-full hover:bg-[#073630] transition"
                >
                  Show All Collection
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                  {pagedCombined.map((prod) => (
                    <ProductCard key={prod.id} product={prod} />
                  ))}
                </div>
                <Pagination
                  currentPage={filteredPage}
                  totalItems={combinedProducts.length}
                  pageSize={pageSize}
                  onPageChange={handlePageChange(setFilteredPage, filteredSectionRef)}
                />
              </>
            )}
          </div>
        </section>
      ) : (
        <>
          {/* Streetwear Drop: Desktop 5x2 (10) / Mobile 2x3 (6) + Pagination */}
          <section ref={teesSectionRef} className="py-7 sm:py-9 scroll-mt-24">
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-5 gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#0A463E] tracking-wider uppercase mb-0.5">
                    <Shirt className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{teesBrand.name} • {teesBrand.tagline}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black font-syne text-[#0F172A] tracking-tight">
                    Streetwear <span className="emerald-gold-text">T-Shirts</span>
                  </h2>
                </div>
                <Link
                  to="/tees"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0A463E] hover:text-[#B58E2B] transition self-start sm:self-auto"
                >
                  <span>View All T-Shirts</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {teesProducts.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-[#D8D0BE] px-4">
                  <Shirt className="w-7 h-7 text-[#0A463E]/50 mx-auto mb-2" />
                  <p className="text-xs font-bold text-[#0F172A]">New Streetwear Drops Curating</p>
                  <p className="text-[11px] text-[#64748B] mt-1">Ready for your product entries via Admin.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                    {pagedTees.map((prod) => (
                      <ProductCard key={prod.id} product={prod} />
                    ))}
                  </div>
                  <Pagination
                    currentPage={teesPage}
                    totalItems={teesProducts.length}
                    pageSize={pageSize}
                    onPageChange={handlePageChange(setTeesPage, teesSectionRef)}
                  />
                </>
              )}
            </div>
          </section>

          {/* Curated Gifts: Desktop 5x2 (10) / Mobile 2x3 (6) + Pagination */}
          <section ref={giftsSectionRef} className="py-7 sm:py-9 border-t border-[#E6E0D2] scroll-mt-24">
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-5 gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#B58E2B] tracking-wider uppercase mb-0.5">
                    <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{giftsBrand.name} • {giftsBrand.tagline}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black font-outfit text-[#0F172A] tracking-tight">
                    Personalized <span className="emerald-gold-text">Gifts &amp; Hampers</span>
                  </h2>
                </div>
                <Link
                  to="/gifts"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0A463E] hover:text-[#B58E2B] transition self-start sm:self-auto"
                >
                  <span>View All Gifts</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {giftsProducts.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-[#D8D0BE] px-4">
                  <Sparkles className="w-7 h-7 text-[#B58E2B] mx-auto mb-2" />
                  <p className="text-xs font-bold text-[#0F172A]">Handcrafted Gifts Curating</p>
                  <p className="text-[11px] text-[#64748B] mt-1">Ready for your custom gift items via Admin.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                    {pagedGifts.map((prod) => (
                      <ProductCard key={prod.id} product={prod} />
                    ))}
                  </div>
                  <Pagination
                    currentPage={giftsPage}
                    totalItems={giftsProducts.length}
                    pageSize={pageSize}
                    onPageChange={handlePageChange(setGiftsPage, giftsSectionRef)}
                  />
                </>
              )}
            </div>
          </section>
        </>
      )}

      {/* ========================================================== */}
      {/* WHY CHOOSE US (WARM IVORY CARDS WITH LOGO ACCENTS)          */}
      {/* ========================================================== */}
      <section className="py-12 sm:py-16 border-t border-[#E6E0D2] relative overflow-hidden">
        <img
          src="/logo-emerald-symbol.svg"
          alt=""
          aria-hidden="true"
          className="hidden lg:block pointer-events-none select-none absolute -left-4 top-6 w-36 h-36 opacity-[0.14]"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF5F4] border border-[#0A463E]/15 text-[10px] uppercase font-extrabold tracking-[0.2em] text-[#0A463E]">
              BUILT FOR EXCELLENCE
            </span>
            <h2 className="text-2xl sm:text-3xl font-black font-syne text-[#0F172A] tracking-tight">
              {whyShopTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              {whyShopSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white p-5 rounded-2xl border border-[#E6E0D2] space-y-3 shadow-sm hover:shadow-md hover:border-[#0A463E]/40 transition text-[#0F172A]">
              <div className="w-11 h-11 rounded-xl bg-[#EFF5F4] border border-[#0A463E]/15 flex items-center justify-center text-[#0A463E]">
                <Box className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[#0F172A]">HD Studio Product View</h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                Inspect exact front prints, back typography graphics, and handcrafted gift details with zoom gallery views.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E6E0D2] space-y-3 shadow-sm hover:shadow-md hover:border-[#B58E2B]/50 transition text-[#0F172A]">
              <div className="w-11 h-11 rounded-xl bg-[#FEF8EC] border border-[#B58E2B]/30 flex items-center justify-center text-[#B58E2B]">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[#0F172A]">Live Size Inventories</h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                Every T-shirt size (S, M, L, XL, XXL) and gift variant tracks real-time stock so you order with confidence.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E6E0D2] space-y-3 shadow-sm hover:shadow-md hover:border-[#0A463E]/40 transition text-[#0F172A]">
              <div className="w-11 h-11 rounded-xl bg-[#EFF5F4] border border-[#0A463E]/15 flex items-center justify-center text-[#0A463E]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[#0F172A]">Direct UPI QR Checkout</h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                Scan and pay securely via any UPI app (GPay, PhonePe, Paytm) or Cash on Delivery with instant order bills.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E6E0D2] space-y-3 shadow-sm hover:shadow-md hover:border-[#25D366]/50 transition text-[#0F172A]">
              <div className="w-11 h-11 rounded-xl bg-[#ECFDF5] border border-[#25D366]/30 flex items-center justify-center text-[#16A34A]">
                <RefreshCcw className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-[#0F172A]">Fast WhatsApp Support</h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                Direct WhatsApp and phone ordering for personalized photo gifts, student bulk orders, and custom tees.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Community Instagram Gallery */}
      <InstagramGallery />
    </div>
  );
}
