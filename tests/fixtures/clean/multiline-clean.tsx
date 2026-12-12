import React, { useState } from 'react';

export function MultilineCleanPanel() {
  const [filter, setFilter] = useState<string>('');

  return (
    <div className="rounded-xl border border-white/10 bg-[#111115] p-6">
      <button
        type="button"
        onClick={() => setFilter('')}
        aria-label="Reset filter"
        className="inline-flex h-9 w-9 min-h-[44px] min-w-[44px] items-center justify-center rounded-lg brand-gradient-surface text-[var(--on-brand-gradient)]"
      >
        Reset
      </button>

      <input
        type="search"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Search..."
        className="mt-4 w-full rounded-lg border border-white/10 px-3 py-2 text-base md:text-sm"
      />

      <table className="mt-4 w-full border-collapse">
        <tbody>
          <tr>
            <td className="py-2 text-sm">Row</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
