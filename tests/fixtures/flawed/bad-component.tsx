import React from 'react';

export function BadComponent() {
  return (
    <div className="min-h-[100vh] shadow-lg shadow-2xl">
      <h1>Launch 🚀</h1>
      <span>{{BRAND_NAME}}</span>
      <button type="button" className="h-8 w-8">
        X
      </button>
      <input type="text" className="text-sm border px-2 py-1" />
      <table className="bg-gradient-to-r from-blue-500 to-emerald-500">
        <tbody>
          <tr>
            <td>Row</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
