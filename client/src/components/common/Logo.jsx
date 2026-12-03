import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo({ variant = 'unified', size = 'default', showTagline = true, tone = 'light', compact = false }) {
  const isTees = variant === 'tees';
  const isSurprise = variant === 'surprise';
  const isDarkTone = tone === 'dark';

  const symbolClass = size === 'large' ? 'w-10 h-10 sm:w-12 sm:h-12' : size === 'small' ? 'w-7 h-7' : 'w-8 h-8 sm:w-10 sm:h-10';
  const textClass = size === 'large' ? 'text-xl sm:text-2xl' : size === 'small' ? 'text-sm sm:text-base' : 'text-base sm:text-xl';

  return (
    <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group select-none min-w-0">
      {/* Official Uploaded N-Shaped Logo Symbol inside Circular/Rounded Gold-Rimmed Badge */}
      <div
        className={`relative ${symbolClass} flex-shrink-0 transition-transform duration-300 group-hover:scale-105 flex items-center justify-center rounded-full bg-[#0A0A0D] p-1 border-2 ${
          isDarkTone ? 'border-amber-400/50 shadow-[0_2px_10px_rgba(255,255,255,0.18)]' : 'border-[#B58E2B]/70 shadow-md'
        }`}
      >
        <img
          src="/images/nanova-symbol.png"
          alt="NANOVA Logo"
          className="w-full h-full object-contain rounded-full"
        />
      </div>

      <div className="flex flex-col min-w-0">
        {isTees && (
          <>
            <span className={`font-syne font-black tracking-wider leading-tight truncate ${textClass} ${isDarkTone ? 'text-white' : 'text-[#0A463E]'}`}>
              NANOVA <span className={isDarkTone ? 'text-zinc-400 font-bold' : 'text-[#B58E2B] font-extrabold'}>TEES</span>
            </span>
            {showTagline && (
              <span className={`hidden sm:block text-[9px] sm:text-[10px] uppercase font-bold tracking-[0.18em] truncate ${isDarkTone ? 'text-zinc-400' : 'text-[#9A7418]'}`}>
                WEAR YOUR VIBE.
              </span>
            )}
          </>
        )}

        {isSurprise && (
          <>
            <span className={`font-outfit font-black tracking-wider leading-tight truncate ${textClass} ${isDarkTone ? 'gold-gradient-text' : 'text-[#0A463E]'}`}>
              SURPRISE <span className={isDarkTone ? 'text-amber-200' : 'text-[#B58E2B]'}>NANOVA</span>
            </span>
            {showTagline && (
              <span className={`hidden sm:block text-[9px] sm:text-[10px] uppercase font-bold tracking-[0.15em] truncate ${isDarkTone ? 'text-amber-300/80' : 'text-[#9A7418]'}`}>
                MAKE EVERY MOMENT SPECIAL.
              </span>
            )}
          </>
        )}

        {variant === 'unified' && (
          <>
            <span className={`font-syne font-black tracking-wider leading-tight truncate ${textClass} ${isDarkTone ? 'text-white' : 'text-[#0A463E]'}`}>
              NANOVA{!compact && <> <span className={isDarkTone ? 'text-amber-300' : 'text-[#B58E2B]'}>STORE</span></>}
            </span>
            {showTagline && (
              <span className={`hidden sm:block text-[9px] uppercase font-bold tracking-[0.2em] truncate ${isDarkTone ? 'text-zinc-400' : 'text-[#9A7418]'}`}>
                TEES &amp; PERSONALIZED GIFTS
              </span>
            )}
          </>
        )}
      </div>
    </Link>
  );
}
