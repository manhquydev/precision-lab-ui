import React, { useEffect, useState } from 'react';

export function PrecisionCleanCard() {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;
    const id = requestAnimationFrame(() => {});
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section
      className="lab-card rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#111115] p-6"
      style={{ maxWidth: 640 }}
    >
      <header className="flex items-center justify-between pb-4 border-b border-neutral-200 dark:border-white/10">
        <h2 className="font-site-display text-lg font-semibold">Telemetry</h2>
        <button
          type="button"
          aria-label="Close panel"
          className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg border border-white/10"
        >
          Close
        </button>
      </header>
      <div className="mt-4 pt-[15vh] sm:pt-4 max-h-[90dvh] overflow-y-auto">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter metrics"
          className="w-full rounded-lg border border-white/10 bg-transparent px-3 py-2 text-base md:text-sm"
        />
      </div>
    </section>
  );
}
