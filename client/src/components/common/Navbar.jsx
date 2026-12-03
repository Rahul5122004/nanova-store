import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Menu, X, Truck, Phone, Sparkles, Shirt } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';
import Logo from './Logo';

export default function Navbar({ onOpenCart }) {
  const { totalItems } = useCart();
  const { siteTopAnnouncement, teesAnnouncement, giftsAnnouncement } = useSettings();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isTeesStore = location.pathname.startsWith('/tees');
  const isGiftsStore = location.pathname.startsWith('/gifts');

  let activeBrandVariant = 'unified';
  if (isTeesStore) activeBrandVariant = 'tees';
  if (isGiftsStore) activeBrandVariant = 'surprise';

  // Dynamic Announcement based on current storefront
  let currentAnnouncement = siteTopAnnouncement || 'Welcome to NANOVA • Streetwear Tees & Personalized Gifts';
  if (isTeesStore && teesAnnouncement) {
    currentAnnouncement = teesAnnouncement;
  } else if (isGiftsStore && giftsAnnouncement) {
    currentAnnouncement = giftsAnnouncement;
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E6E0D2] text-[#0F172A] shadow-sm transition-colors">
      {/* Top Emerald Announcement Bar */}
      <div className="bg-[#0A463E] text-[10px] sm:text-[11px] text-white/90 py-1.5 px-3 sm:px-4 text-center flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 transition-colors">
        <span className="truncate max-w-full font-medium">{currentAnnouncement}</span>
        <span className="hidden lg:inline text-white/40">•</span>
        <span className="hidden lg:inline">
          Free Express Delivery on orders above <strong className="text-amber-300 font-bold">₹999</strong>
        </span>
        <span className="hidden sm:inline text-white/40">•</span>
        <Link to="/track-order" className="underline font-bold text-amber-200 hover:text-white transition whitespace-nowrap">
          Track Your Order
        </Link>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo with Warm Ivory/Emerald/Gold Palette */}
        <Logo variant={activeBrandVariant} tone="light" />

        {/* Dual Brand Switcher & Nav Links (Laptop & Desktop) */}
        <nav className="hidden lg:flex items-center gap-1 p-1 bg-[#F4F1E8] rounded-full border border-[#E6E0D2] shadow-inner flex-shrink-0">
          <Link
            to="/"
            className={`px-3.5 xl:px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
              location.pathname === '/'
                ? 'bg-[#0A463E] text-white shadow-sm'
                : 'text-[#334155] hover:text-[#0A463E] hover:bg-white/70'
            }`}
          >
            All Collections
          </Link>

          <Link
            to="/tees"
            className={`flex items-center gap-1.5 px-3.5 xl:px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
              isTeesStore
                ? 'bg-[#0A463E] text-white shadow-sm'
                : 'text-[#334155] hover:text-[#0A463E] hover:bg-white/70'
            }`}
          >
            <Shirt className="w-3.5 h-3.5" />
            <span>NANOVA TEES</span>
          </Link>

          <Link
            to="/gifts"
            className={`flex items-center gap-1.5 px-3.5 xl:px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
              isGiftsStore
                ? 'bg-gradient-to-r from-[#0A463E] to-[#B58E2B] text-white font-extrabold shadow-sm'
                : 'text-[#8B6914] hover:text-[#0A463E] hover:bg-white/70'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>SURPRISE NANOVA</span>
          </Link>
        </nav>

        {/* Right Action Icons */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
          {/* Order Tracking */}
          <Link
            to="/track-order"
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold text-[#0F172A] hover:text-[#0A463E] bg-[#FAF8F2] hover:bg-[#EFF5F4] border border-[#E6E0D2] transition whitespace-nowrap"
            title="Track Order"
          >
            <Truck className="w-3.5 h-3.5 text-[#0A463E]" />
            <span className="hidden xl:inline">Track Order</span>
          </Link>

          {/* Contact Direct */}
          <Link
            to="/contact"
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold text-[#0F172A] hover:text-[#0A463E] bg-[#FAF8F2] hover:bg-[#EFF5F4] border border-[#E6E0D2] transition whitespace-nowrap"
            title="Contact Us"
          >
            <Phone className="w-3.5 h-3.5 text-[#0A463E]" />
            <span className="hidden xl:inline">Contact</span>
          </Link>

          {/* Shopping Cart Button with Item Counter */}
          <button
            onClick={onOpenCart}
            className="relative p-2.5 rounded-full bg-[#0A463E] text-white hover:bg-[#073630] transition shadow-md active:scale-95"
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#B58E2B] text-white text-[11px] font-black rounded-full flex items-center justify-center border-2 border-white">
                {totalItems}
              </span>
            )}
          </button>

          {/* Mobile & Tablet Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-[#0F172A] hover:text-[#0A463E] bg-[#FAF8F2] border border-[#E6E0D2]"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-[#E6E0D2] px-4 pt-3 pb-6 space-y-3 shadow-xl text-[#0F172A]">
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-[#E6E0D2]">
            <Link
              to="/tees"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0A463E] text-white font-extrabold text-xs shadow-sm"
            >
              <Shirt className="w-4 h-4" />
              <span>NANOVA TEES</span>
            </Link>
            <Link
              to="/gifts"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#B58E2B] to-[#9A7418] text-white font-extrabold text-xs shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              <span>SURPRISE NANOVA</span>
            </Link>
          </div>

          <div className="flex flex-col gap-1.5 text-sm font-semibold">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-lg text-[#0F172A] hover:bg-[#FAF8F2] hover:text-[#0A463E]"
            >
              All Collections
            </Link>
            <Link
              to="/track-order"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-lg text-[#0F172A] hover:bg-[#FAF8F2] hover:text-[#0A463E] flex items-center gap-2"
            >
              <Truck className="w-4 h-4 text-[#0A463E]" />
              <span>Track Your Order</span>
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-lg text-[#0F172A] hover:bg-[#FAF8F2] hover:text-[#0A463E] flex items-center gap-2"
            >
              <Phone className="w-4 h-4 text-[#0A463E]" />
              <span>Contact Us</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
