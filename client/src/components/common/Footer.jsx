import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MessageCircle, Instagram, Shield, ArrowUpRight, Shirt, Sparkles } from 'lucide-react';
import Logo from './Logo';
import { useSettings } from '../../context/SettingsContext';

export default function Footer() {
  const { teesBrand, giftsBrand, contactEmail, footerAboutText } = useSettings();

  const cleanPhone = (p) => (p || '').replace(/\D/g, '');
  const teesPhoneDigits = cleanPhone(teesBrand.phone);
  const teesWaDigits = cleanPhone(teesBrand.whatsapp) || teesPhoneDigits;
  const giftsPhoneDigits = cleanPhone(giftsBrand.phone);
  const giftsWaDigits = cleanPhone(giftsBrand.whatsapp) || giftsPhoneDigits;

  return (
    <footer className="relative overflow-hidden bg-[#F4F1E8] border-t border-[#E4DEC9] text-[#475569] text-xs mt-16 transition-colors">
      {/* Rich Emerald-Gold Logo Watermark in Footer Empty Space */}
      <img
        src="/logo-emerald-symbol.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-6 -bottom-6 w-56 h-56 opacity-[0.14]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Col 1: Brand Master Identity */}
          <div className="lg:col-span-1 space-y-4">
            <Logo variant="unified" size="large" tone="light" />
            <p className="text-[#475569] leading-relaxed text-xs">
              {footerAboutText}
            </p>
            <div className="pt-1 flex items-center gap-2 text-[#0A463E] font-semibold text-[11px]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>All systems fully operational</span>
            </div>

            {/* Circular Brand Logo Emblem Showcase in Sidebar Space */}
            <div className="pt-2 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#0A0A0D] p-1.5 border border-[#B58E2B]/60 shadow-sm flex items-center justify-center">
                <img src="/images/nanova-symbol.png" alt="Nanova Badge" className="w-full h-full object-contain" />
              </div>
              <span className="text-[11px] font-bold text-[#0F172A]">Official Nanova Enterprises</span>
            </div>
          </div>

          {/* Col 2: Business 1: NANOVA TEES */}
          <div className="bg-white p-5 rounded-2xl border border-[#E6E0D2] space-y-3.5 shadow-sm text-[#0F172A]">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#EFF5F4] border border-[#0A463E]/15 text-[#0A463E] shadow-xs">
                <Shirt className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-syne font-bold text-[#0A463E] text-sm">{teesBrand.name}</h4>
                <p className="text-[10px] uppercase tracking-wider text-[#B58E2B] font-bold">{teesBrand.tagline}</p>
              </div>
            </div>
            <p className="text-[11px] text-[#475569]">
              Heavyweight 240+ GSM dropped shoulder streetwear, custom graphics &amp; high-density puff prints.
            </p>
            <div className="pt-2.5 border-t border-[#EAE4D6] space-y-2.5">
              <a
                href={`tel:${teesPhoneDigits}`}
                className="flex items-center justify-between text-[#0F172A] hover:text-[#0A463E] transition group"
              >
                <span className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-[#EFF5F4] text-[#0A463E] flex items-center justify-center">
                    <Phone className="w-3.5 h-3.5" />
                  </span>
                  <span className="font-bold">{teesBrand.phone}</span>
                </span>
                <span className="text-[10px] font-bold text-[#0A463E] group-hover:underline">Call Now</span>
              </a>
              <a
                href={`https://wa.me/91${teesWaDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between text-[#0F172A] hover:text-[#16A34A] transition font-semibold"
              >
                <span className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-sm">
                    <MessageCircle className="w-3.5 h-3.5" />
                  </span>
                  <span>WhatsApp Chat</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#16A34A]" />
              </a>
            </div>
          </div>

          {/* Col 3: Business 2: SURPRISE NANOVA */}
          <div className="bg-white p-5 rounded-2xl border border-[#E6E0D2] space-y-3.5 shadow-sm text-[#0F172A]">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#FEF8EC] border border-[#B58E2B]/30 text-[#B58E2B] shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-outfit font-bold text-[#0A463E] text-sm">{giftsBrand.name}</h4>
                <p className="text-[10px] uppercase tracking-wider text-[#B58E2B] font-bold">{giftsBrand.tagline}</p>
              </div>
            </div>
            <p className="text-[11px] text-[#475569]">
              Personalized celebration hampers, couple keepsake boxes, exploding albums &amp; bespoke gifts.
            </p>
            <div className="pt-2.5 border-t border-[#EAE4D6] space-y-2.5">
              <a
                href={`tel:${giftsPhoneDigits}`}
                className="flex items-center justify-between text-[#0F172A] hover:text-[#0A463E] transition group"
              >
                <span className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-[#FEF8EC] text-[#B58E2B] flex items-center justify-center">
                    <Phone className="w-3.5 h-3.5" />
                  </span>
                  <span className="font-bold">{giftsBrand.phone}</span>
                </span>
                <span className="text-[10px] font-bold text-[#0A463E] group-hover:underline">Call Now</span>
              </a>
              <a
                href={`https://wa.me/91${giftsWaDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between text-[#0F172A] hover:text-[#16A34A] transition font-semibold"
              >
                <span className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-sm">
                    <MessageCircle className="w-3.5 h-3.5" />
                  </span>
                  <span>WhatsApp Chat</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#16A34A]" />
              </a>
            </div>
          </div>

          {/* Col 4: Connect With Nanova (App-Style Circular Social Icons & Quick Navigation) */}
          <div className="space-y-4">
            <h4 className="font-extrabold uppercase tracking-wider text-[#0F172A] text-xs">
              Connect With Nanova
            </h4>

            {/* App-Style Circular Icon Row + Brand Cards */}
            <div className="space-y-2.5">
              {/* Nanova Tees Instagram */}
              <a
                href={teesBrand.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-[#E6E0D2] hover:border-[#DD2A7B]/50 text-[#0F172A] transition group shadow-xs"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shadow-md flex-shrink-0">
                  <Instagram className="w-4 h-4" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-bold text-xs truncate text-[#0F172A]">{teesBrand.instagram_handle}</span>
                  <span className="text-[10px] text-[#64748B]">Nanova Tees • Instagram</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#DD2A7B] ml-auto" />
              </a>

              {/* Surprise Nanova Instagram */}
              <a
                href={giftsBrand.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-[#E6E0D2] hover:border-[#DD2A7B]/50 text-[#0F172A] transition group shadow-xs"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shadow-md flex-shrink-0">
                  <Instagram className="w-4 h-4" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-bold text-xs truncate text-[#0F172A]">{giftsBrand.instagram_handle}</span>
                  <span className="text-[10px] text-[#64748B]">Surprise Nanova • Instagram</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#DD2A7B] ml-auto" />
              </a>
            </div>

            <div className="pt-1 text-[11px] text-[#475569]">
              <span className="block text-[#64748B]">Official Business Email:</span>
              <a href={`mailto:${contactEmail}`} className="font-bold text-[#0A463E] hover:underline transition">
                {contactEmail}
              </a>
            </div>

            <div className="space-y-1.5 text-xs pt-2 text-[#475569] border-t border-[#E4DEC9]">
              <Link to="/track-order" className="block hover:text-[#0A463E] font-medium transition">
                • Track Customer Order
              </Link>
              <Link to="/tees" className="block hover:text-[#0A463E] font-medium transition">
                • Nanova Tees Storefront
              </Link>
              <Link to="/gifts" className="block hover:text-[#0A463E] font-medium transition">
                • Surprise Nanova Storefront
              </Link>
              <Link to="/admin" className="block text-[#0A463E] hover:text-[#B58E2B] font-bold transition flex items-center gap-1 pt-1">
                <Shield className="w-3.5 h-3.5" /> Centralized Admin Panel
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-6 border-t border-[#E4DEC9] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#64748B] text-center sm:text-left">
          <p>© {new Date().getFullYear()} NANOVA Enterprises. All rights reserved.</p>
          <div className="flex flex-col items-center sm:items-end gap-1">
            <div className="flex items-center gap-2">
              <img src="/logo-symbol.svg" alt="" aria-hidden="true" className="w-4 h-4 opacity-70" />
              <span className="font-medium text-[#475569]">Streetwear &amp; Personalized Gifts</span>
            </div>
            <a
              href="https://www.linkedin.com/in/kandasamy-m-331095309/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-[#64748B] hover:text-[#0A463E] transition group"
            >
              <span>Website created by</span>
              <span className="font-bold text-[#0A463E] group-hover:underline">Kandasamy M</span>
              <ArrowUpRight className="w-3 h-3 text-[#B58E2B]" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
