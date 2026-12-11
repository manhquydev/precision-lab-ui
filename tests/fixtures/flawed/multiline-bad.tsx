import React, { useState } from 'react';

export function MultilineBadPanel() {
  const [name, setName] = useState('');

  return (
    <div>
      <button
        type="button"
        onClick={() => setName('')}
        className="inline-flex h-8 w-8 items-center justify-center rounded"
      >
        X
      </button>

      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full rounded border px-3 py-2 text-sm"
      />

      <table
        id="bad-table"
        className="w-full bg-gradient-to-r from-blue-500 to-emerald-500"
      >
        <tbody>
          <tr>
            <td>Cell</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
