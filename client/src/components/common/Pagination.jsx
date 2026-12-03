import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Returns responsive grid page size:
 * - Desktop (lg >= 1024px): 10 products (5 columns x 2 rows)
 * - Mobile / Tablet (< 1024px): 6 products (2 columns x 3 rows on phone, 3 columns x 2 rows on tablet)
 */
export function useResponsivePageSize() {
  const getSize = () => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      return 10;
    }
    return 6;
  };

  const [pageSize, setPageSize] = useState(getSize);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setPageSize(mq.matches ? 10 : 6);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return pageSize;
}

/**
 * Clean numbered pagination control: <- 1 2 3 4 ... ->
 */
export default function Pagination({ currentPage, totalItems, pageSize, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = (safePage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, safePage * pageSize);

  // Build compact numbered page list (shows up to 10 direct numbers; collapses cleanly beyond 10)
  const buildPages = () => {
    if (totalPages <= 10) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = new Set([1, 2, totalPages - 1, totalPages]);
    for (let p = safePage - 2; p <= safePage + 2; p++) {
      if (p >= 1 && p <= totalPages) pages.add(p);
    }
    const sorted = Array.from(pages).sort((a, b) => a - b);
    const out = [];
    for (let i = 0; i < sorted.length; i++) {
      if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
        out.push(`ellipsis-${sorted[i - 1]}`);
      }
      out.push(sorted[i]);
    }
    return out;
  };

  const pageEntries = buildPages();

  return (
    <div className="mt-6 flex flex-col items-center justify-center gap-2">
      <nav
        aria-label="Pagination"
        className="inline-flex flex-wrap items-center justify-center gap-1 bg-white border border-[#E6E0D2] px-2.5 py-1.5 rounded-full shadow-xs"
      >
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-[#EFF5F4] hover:text-[#0A463E] disabled:opacity-35 disabled:hover:bg-transparent transition"
          aria-label="Previous Page"
          title="Previous Page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {pageEntries.map((entry) => {
          if (typeof entry === 'string') {
            return (
              <span key={entry} className="px-1.5 text-xs font-bold text-[#64748B] select-none">
                ...
              </span>
            );
          }
          const isActive = entry === safePage;
          return (
            <button
              key={entry}
              type="button"
              onClick={() => onPageChange(entry)}
              className={`min-w-[2rem] h-8 px-2 rounded-full text-xs font-extrabold transition ${
                isActive
                  ? 'bg-[#0A463E] text-white shadow-sm'
                  : 'text-[#0F172A] hover:bg-[#EFF5F4] hover:text-[#0A463E]'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              {entry}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-[#EFF5F4] hover:text-[#0A463E] disabled:opacity-35 disabled:hover:bg-transparent transition"
          aria-label="Next Page"
          title="Next Page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </nav>

      <p className="text-[11px] font-medium text-[#64748B]">
        Showing <strong className="text-[#0F172A]">{startItem}–{endItem}</strong> of{' '}
        <strong className="text-[#0F172A]">{totalItems}</strong> products • Page {safePage} of {totalPages}
      </p>
    </div>
  );
}
