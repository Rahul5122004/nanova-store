import React, { useState } from 'react';
import { ZoomIn, Sparkles, Shirt, FlipHorizontal } from 'lucide-react';

export default function ProductImageViewer({
  frontImage,
  backImage,
  productName = 'Product',
  isTees = true
}) {
  const [activeImage, setActiveImage] = useState(frontImage);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  const hasBackImage = Boolean(backImage && backImage !== frontImage);

  const imagesList = [
    { label: 'Front View', url: frontImage },
    ...(hasBackImage ? [{ label: 'Back View', url: backImage }] : [])
  ];

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  return (
    <div className="relative w-full bg-white rounded-3xl border border-[#E6E0D2] p-4 sm:p-6 overflow-hidden shadow-sm space-y-4">
      {/* Top Floating Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold bg-[#FAF8F2] text-[#0F172A] border border-[#E6E0D2]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>HD Studio Photography</span>
          </span>
          {isTees ? (
            <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-[#EFF5F4] text-[#0A463E] border border-[#0A463E]/15">
              <Shirt className="w-3.5 h-3.5" /> 100% Real Garment
            </span>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-[#FEF8EC] text-[#9A7418] border border-[#B58E2B]/30">
              <Sparkles className="w-3.5 h-3.5 text-[#B58E2B]" /> Handcrafted Gift
            </span>
          )}
        </div>

        {hasBackImage && (
          <button
            onClick={() => setActiveImage(activeImage === frontImage ? backImage : frontImage)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#0A463E] hover:bg-[#073630] text-white transition active:scale-95 shadow-sm"
            title="Switch Front and Back views"
          >
            <FlipHorizontal className="w-3.5 h-3.5" />
            <span>{activeImage === frontImage ? 'View Back' : 'View Front'}</span>
          </button>
        )}
      </div>

      {/* Main Image Display Box */}
      <div
        className="relative aspect-square sm:aspect-[4/5] max-h-[420px] sm:max-h-[540px] w-full rounded-2xl overflow-hidden bg-[#FAF8F2] border border-[#E6E0D2] flex items-center justify-center sm:cursor-crosshair group"
        onMouseEnter={() => {
          if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
            setIsZoomed(true);
          }
        }}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMove}
      >
        <img
          src={activeImage}
          alt={productName}
          className={`w-full h-full object-contain p-2 sm:p-4 transition-transform duration-200 ease-out ${
            isZoomed ? 'scale-150' : 'scale-100'
          }`}
          style={isZoomed ? { transformOrigin: `${mousePos.x}% ${mousePos.y}%` } : undefined}
        />

        {/* Hover Hint Overlay */}
        <div className="hidden sm:flex absolute bottom-3 right-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-lg border border-[#E6E0D2] text-[10px] font-bold text-[#0F172A] pointer-events-none items-center gap-1 shadow-xs">
          <ZoomIn className="w-3 h-3 text-[#0A463E]" />
          <span>Hover to Zoom In</span>
        </div>
      </div>

      {/* Thumbnails Gallery Row */}
      {imagesList.length > 1 && (
        <div className="flex items-center gap-3 pt-1">
          {imagesList.map((item, idx) => {
            const isSelected = activeImage === item.url;
            return (
              <button
                key={idx}
                onClick={() => setActiveImage(item.url)}
                className={`relative w-20 h-24 rounded-xl overflow-hidden bg-[#FAF8F2] border transition transform active:scale-95 p-1 ${
                  isSelected
                    ? 'border-[#0A463E] ring-2 ring-[#0A463E]/30 shadow-md scale-105'
                    : 'border-[#E6E0D2] hover:border-[#0A463E]/50 opacity-75 hover:opacity-100'
                }`}
              >
                <img src={item.url} alt={item.label} className="w-full h-full object-contain" />
                <span className="absolute bottom-1 inset-x-1 bg-[#0F172A]/85 text-[9px] font-bold text-center py-0.5 rounded text-white">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
