import React from 'react';
import { Phone, MessageCircle, Instagram, Clock, ShieldCheck, Shirt, Sparkles } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export default function ContactSection() {
  const { teesBrand, giftsBrand, contactEmail, contactHeading, contactSubtitle } = useSettings();

  const cleanPhone = (p) => (p || '').replace(/\D/g, '');
  const teesPhoneDigits = cleanPhone(teesBrand.phone);
  const teesWaDigits = cleanPhone(teesBrand.whatsapp) || teesPhoneDigits;
  const giftsPhoneDigits = cleanPhone(giftsBrand.phone);
  const giftsWaDigits = cleanPhone(giftsBrand.whatsapp) || giftsPhoneDigits;

  return (
    <section className="py-12 sm:py-16 relative overflow-hidden bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <span className="inline-block px-3 py-1 rounded-full bg-[#EFF5F4] border border-[#0A463E]/15 text-[10px] uppercase font-extrabold tracking-[0.2em] text-[#0A463E]">
            DIRECT CUSTOMER SUPPORT
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-syne text-[#0F172A] tracking-tight mt-2 mb-3">
            {contactHeading}
          </h2>
          <p className="text-xs sm:text-sm text-[#475569]">
            {contactSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-4xl mx-auto">
          {/* Card 1: Nanova Tees */}
          <div className="bg-white border border-[#E6E0D2] p-6 sm:p-8 rounded-3xl space-y-5 shadow-sm text-[#0F172A]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-[#EFF5F4] border border-[#0A463E]/20 flex items-center justify-center text-[#0A463E] flex-shrink-0">
                <Shirt className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-syne font-black text-lg sm:text-xl text-[#0A463E] truncate">{teesBrand.name}</h3>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#B58E2B] truncate">{teesBrand.tagline}</p>
              </div>
            </div>

            <p className="text-xs text-[#475569] leading-relaxed">
              Streetwear apparel inquiries, bulk orders, size consultations, and custom print requests.
            </p>

            <div className="space-y-2.5 pt-1">
              <a
                href={`tel:${teesPhoneDigits}`}
                className="w-full py-3 px-4 rounded-2xl bg-[#0A463E] hover:bg-[#073630] text-white font-extrabold text-xs flex items-center justify-between gap-2 transition shadow-sm"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Phone className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">Call {teesBrand.phone}</span>
                </span>
                <span className="text-[10px] uppercase tracking-wider flex-shrink-0">Direct Call</span>
              </a>

              <a
                href={`https://wa.me/91${teesWaDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-2xl bg-[#25D366] hover:bg-[#1EB958] text-white font-bold text-xs flex items-center justify-between gap-2 transition shadow-sm"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <MessageCircle className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">WhatsApp {teesBrand.whatsapp}</span>
                </span>
                <span className="text-[10px] font-bold flex-shrink-0">Chat Now →</span>
              </a>

              <a
                href={teesBrand.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-2xl bg-[#FAF8F2] hover:bg-[#F4F1E8] text-[#0F172A] border border-[#E6E0D2] font-bold text-xs flex items-center justify-between gap-2 transition"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center flex-shrink-0">
                    <Instagram className="w-3.5 h-3.5" />
                  </span>
                  <span className="truncate">Instagram: {teesBrand.instagram_handle}</span>
                </span>
                <span className="text-[10px] font-mono text-[#64748B] flex-shrink-0">Follow ↗</span>
              </a>
            </div>
          </div>

          {/* Card 2: Surprise Nanova */}
          <div className="bg-white border border-[#E6E0D2] p-6 sm:p-8 rounded-3xl space-y-5 shadow-sm text-[#0F172A]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-[#FEF8EC] border border-[#B58E2B]/30 flex items-center justify-center text-[#B58E2B] flex-shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-outfit font-black text-lg sm:text-xl text-[#0A463E] truncate">{giftsBrand.name}</h3>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#B58E2B] truncate">{giftsBrand.tagline}</p>
              </div>
            </div>

            <p className="text-xs text-[#475569] leading-relaxed">
              Curated surprise boxes, personalized photo keepsakes, anniversary hampers &amp; milestone celebrations.
            </p>

            <div className="space-y-2.5 pt-1">
              <a
                href={`tel:${giftsPhoneDigits}`}
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#B58E2B] to-[#9A7418] hover:from-[#C49B38] hover:to-[#B58E2B] text-white font-extrabold text-xs flex items-center justify-between gap-2 transition shadow-sm"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Phone className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">Call {giftsBrand.phone}</span>
                </span>
                <span className="text-[10px] uppercase tracking-wider flex-shrink-0">Direct Call</span>
              </a>

              <a
                href={`https://wa.me/91${giftsWaDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-2xl bg-[#25D366] hover:bg-[#1EB958] text-white font-bold text-xs flex items-center justify-between gap-2 transition shadow-sm"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <MessageCircle className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">WhatsApp {giftsBrand.whatsapp}</span>
                </span>
                <span className="text-[10px] font-bold flex-shrink-0">Chat Now →</span>
              </a>

              <a
                href={giftsBrand.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-2xl bg-[#FAF8F2] hover:bg-[#F4F1E8] text-[#0F172A] border border-[#E6E0D2] font-bold text-xs flex items-center justify-between gap-2 transition"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center flex-shrink-0">
                    <Instagram className="w-3.5 h-3.5" />
                  </span>
                  <span className="truncate">Instagram: {giftsBrand.instagram_handle}</span>
                </span>
                <span className="text-[10px] font-mono text-[#64748B] flex-shrink-0">Follow ↗</span>
              </a>
            </div>
          </div>
        </div>

        {/* Support Note */}
        <div className="mt-10 text-center text-[#475569] text-xs flex flex-wrap items-center justify-center gap-6">
          <span className="flex items-center gap-1.5 font-bold text-[#0F172A]">
            ✉ Email: <a href={`mailto:${contactEmail}`} className="text-[#0A463E] hover:underline">{contactEmail}</a>
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#0A463E]" /> Monday - Sunday: 9:00 AM - 10:00 PM IST
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0A463E]" /> Fast Response via WhatsApp &amp; Phone
          </span>
        </div>
      </div>
    </section>
  );
}
