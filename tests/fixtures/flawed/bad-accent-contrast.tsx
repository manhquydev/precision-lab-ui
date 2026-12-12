import React from 'react';

export function BadAccentContrast() {
  return (
    <div className="p-6">
      <button
        type="button"
        className="min-h-[44px] px-4 py-2 rounded-lg brand-gradient-surface text-white"
      >
        Deploy
      </button>
      <a
        href="/docs"
        className="min-h-[44px] inline-flex items-center px-4 bg-[var(--brand-primary)] text-[#000000]"
      >
        Docs
      </a>
    </div>
  );
}
