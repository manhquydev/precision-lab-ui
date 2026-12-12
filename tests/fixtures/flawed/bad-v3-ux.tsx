import React from 'react';

export function BadSearchAndTheme({ onSubmit }: { onSubmit: () => void }) {
  const toggleTheme = () => {
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', 'dark');
  };

  return (
    <div className="relative">
      <div className="absolute -right-8 top-0 w-32 h-32" />
      <input
        type="text"
        className="text-base"
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            onSubmit();
          }
        }}
      />
      <pre>const longUnwrappedCodeLine = true;</pre>
      <button type="button" onClick={toggleTheme} className="min-h-[44px] min-w-[44px]">
        Theme
      </button>
    </div>
  );
}
