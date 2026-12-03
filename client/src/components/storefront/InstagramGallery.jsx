import React, { useState, useEffect } from 'react';
import { Instagram, ArrowUpRight, Heart } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export default function InstagramGallery() {
  const { teesBrand, giftsBrand } = useSettings();
  const [moments, setMoments] = useState([]);

  const defaultPosts = [
    { id: 1, title: 'Cyber Nova Heavyweight Streetwear Drop', likes_count: '1.2k', brand_name: teesBrand.name, image_url: '/images/products/tee-cyber-front.png', instagram_url: teesBrand.instagram_url },
    { id: 2, title: 'Golden Birthday Keepsake Luxury Hamper', likes_count: '2.4k', brand_name: giftsBrand.name, image_url: '/images/products/gift-box-gold.png', instagram_url: giftsBrand.instagram_url },
    { id: 3, title: 'Wear Your Vibe Monochrome Heavy Drop', likes_count: '980', brand_name: teesBrand.name, image_url: '/images/products/tee-vibe-front.png', instagram_url: teesBrand.instagram_url },
    { id: 4, title: 'Eternal Love Velvet Couple Memory Box', likes_count: '3.1k', brand_name: giftsBrand.name, image_url: '/images/products/gift-box-couple.png', instagram_url: giftsBrand.instagram_url },
    { id: 5, title: 'Custom Signature Initial Drop', likes_count: '840', brand_name: teesBrand.name, image_url: '/images/products/tee-custom-front.png', instagram_url: teesBrand.instagram_url },
    { id: 6, title: '4-Tier Exploding Photo Surprise Box', likes_count: '1.9k', brand_name: giftsBrand.name, image_url: '/images/products/gift-box-explode.png', instagram_url: giftsBrand.instagram_url }
  ];

  useEffect(() => {
    fetch('/api/gallery?activeOnly=true')
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.moments && data.moments.length > 0) {
          setMoments(data.moments);
        } else {
          setMoments(defaultPosts);
        }
      })
      .catch(() => setMoments(defaultPosts));
  }, []);

  const displayList = moments.length > 0 ? moments : defaultPosts;

  return (
    <section className="py-12 sm:py-16 relative overflow-hidden bg-transparent border-t border-[#E6E0D2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#DD2A7B] tracking-wider uppercase mb-1.5">
              <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shadow-xs">
                <Instagram className="w-3 h-3" />
              </span>
              <span>OFFICIAL SOCIAL COMMUNITY</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-[#0F172A] font-syne tracking-tight">
              COMMUNITY &amp; <span className="emerald-gold-text">MOMENTS GALLERY</span>
            </h2>
          </div>

          {/* Instagram App-Style Follow Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={teesBrand.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-white hover:border-[#DD2A7B]/50 border border-[#E6E0D2] text-[#0F172A] text-xs font-bold transition shadow-xs group"
            >
              <span className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shadow-xs">
                <Instagram className="w-3.5 h-3.5" />
              </span>
              <span>{teesBrand.instagram_handle}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#DD2A7B] transition" />
            </a>

            <a
              href={giftsBrand.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-white hover:border-[#DD2A7B]/50 border border-[#E6E0D2] text-[#0F172A] text-xs font-bold transition shadow-xs group"
            >
              <span className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shadow-xs">
                <Instagram className="w-3.5 h-3.5" />
              </span>
              <span>{giftsBrand.instagram_handle}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#DD2A7B] transition" />
            </a>
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {displayList.slice(0, 6).map((post) => {
            const isTees = post.brand_id === 1 || post.brand_name?.toLowerCase().includes('tees');
            const targetUrl = post.instagram_url || (isTees
              ? 'https://www.instagram.com/nanova_tees?utm_source=qr&psln=MXd1OXo3Z21rZmh1bQ=='
              : 'https://www.instagram.com/surprise_nanova?utm_source=qr&srtk=aWowazJlY3lzeGx1');

            return (
              <a
                key={post.id}
                href={targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square rounded-2xl overflow-hidden bg-white border border-[#E6E0D2] shadow-sm hover:shadow-lg transition block"
              >
                <img
                  src={post.image_url}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                />
                {/* App-Style Instagram Floating Icon Badge */}
                <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shadow-md">
                  <Instagram className="w-3.5 h-3.5" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3 text-white">
                  <span className={`text-[9px] font-bold uppercase tracking-wider ${isTees ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {isTees ? 'NANOVA TEES' : 'SURPRISE NANOVA'}
                  </span>
                  <p className="text-xs font-bold line-clamp-1">{post.title}</p>
                  <div className="flex items-center justify-between text-[10px] text-zinc-200 mt-1">
                    <span className="flex items-center gap-1 font-bold">
                      <Heart className="w-3 h-3 text-red-400 fill-red-400" /> {post.likes_count || '1.2k'}
                    </span>
                    <span className="flex items-center gap-1 text-pink-300 font-semibold">
                      Visit
                    </span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
