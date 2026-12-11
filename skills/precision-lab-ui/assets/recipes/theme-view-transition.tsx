/**
 * Precision Lab Recipe: Theme View Transition & Sun-Moon Morph Toggle
 * Includes: triggerThemeTransition, ThemeToggleMorph
 * Framework-port notes:
 * - Uses `document.startViewTransition` with circular `clipPath` ripple from click
 *   coordinates, syncing both `<meta name="color-scheme">` and `documentElement.style.colorScheme`.
 * - Falls back cleanly when `prefers-reduced-motion: reduce` or View Transitions API
 *   is unavailable.
 */
'use client';

import { useEffect, useId, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';

export interface TriggerThemeTransitionOptions {
  x?: number;
  y?: number;
  nextTheme: string;
  setTheme: (theme: string) => void;
  duration?: number;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

function syncColorSchemeMeta(nextTheme: string): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');

  if (nextTheme === 'dark' || nextTheme === 'light') {
    root.classList.toggle('dark', nextTheme === 'dark');
    root.classList.toggle('light', nextTheme === 'light');
    root.dataset.theme = nextTheme;
    root.style.colorScheme = nextTheme;
    if (meta) meta.content = nextTheme;
  } else {
    root.style.colorScheme = 'light dark';
    if (meta) meta.content = 'light dark';
  }
}

export function triggerThemeTransition({
  x,
  y,
  nextTheme,
  setTheme,
  duration = 380,
}: TriggerThemeTransitionOptions): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    setTheme(nextTheme);
    return;
  }

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const doc = document as DocumentWithViewTransition;

  if (prefersReducedMotion || typeof doc.startViewTransition !== 'function') {
    setTheme(nextTheme);
    syncColorSchemeMeta(nextTheme);
    return;
  }

  const originX =
    typeof x === 'number' && Number.isFinite(x)
      ? x
      : Math.max(window.innerWidth - 48, 0);
  const originY = typeof y === 'number' && Number.isFinite(y) ? y : 32;

  const maxRadius = Math.hypot(
    Math.max(originX, window.innerWidth - originX),
    Math.max(originY, window.innerHeight - originY)
  );

  const root = document.documentElement;
  root.dataset.themeTransition = 'true';

  try {
    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextTheme);
      });
      syncColorSchemeMeta(nextTheme);
    });

    transition.ready
      .then(() => {
        if (typeof root.animate === 'function') {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${originX}px ${originY}px)`,
                `circle(${maxRadius}px at ${originX}px ${originY}px)`,
              ],
            },
            {
              duration,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        }
      })
      .catch(() => {});

    transition.finished
      .finally(() => {
        delete root.dataset.themeTransition;
      })
      .catch(() => {});
  } catch {
    delete root.dataset.themeTransition;
    setTheme(nextTheme);
    syncColorSchemeMeta(nextTheme);
  }
}

export function ThemeToggleMorph({
  theme,
  onThemeChange,
  className = '',
}: {
  theme: 'light' | 'dark';
  onThemeChange: (nextTheme: 'light' | 'dark') => void;
  className?: string;
}) {
  const [mounted, setMounted] = useState(false);
  const maskId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  const nextTheme: 'light' | 'dark' = theme === 'dark' ? 'light' : 'dark';
  const iconState = mounted ? (theme === 'dark' ? 'moon' : 'sun') : 'moon';
  const label = mounted
    ? `Switch to ${nextTheme} theme`
    : 'Toggle color theme';

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;

    triggerThemeTransition({
      x,
      y,
      nextTheme,
      setTheme: (next) => onThemeChange(next === 'light' ? 'light' : 'dark'),
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-neutral-700 transition-colors hover:border-neutral-300 dark:border-white/10 dark:bg-[#111115] dark:text-neutral-200 dark:hover:border-white/20 ${className}`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        data-theme-icon={iconState}
        className="theme-morph-svg overflow-visible"
      >
        <defs>
          <mask id={maskId}>
            <rect x="0" y="0" width="24" height="24" fill="white" />
            <circle
              cx="24"
              cy="10"
              r="6"
              fill="black"
              className="theme-morph-cutout"
            />
          </mask>
        </defs>
        <circle
          cx="12"
          cy="12"
          r="5"
          fill="currentColor"
          mask={`url(#${maskId})`}
          className="theme-morph-core"
        />
        <g
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="theme-morph-rays"
        >
          <line x1="12" y1="1.5" x2="12" y2="3.5" />
          <line x1="12" y1="20.5" x2="12" y2="22.5" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1.5" y1="12" x2="3.5" y2="12" />
          <line x1="20.5" y1="12" x2="22.5" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </g>
      </svg>
    </button>
  );
}
