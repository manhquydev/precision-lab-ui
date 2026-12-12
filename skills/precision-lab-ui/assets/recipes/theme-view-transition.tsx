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

import { useEffect, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';

export interface TriggerThemeTransitionOptions {
  x?: number;
  y?: number;
  nextTheme: string;
  setTheme: (theme: string) => void;
  duration?: number;
}

type ViewTransitionResult = {
  ready: Promise<void>;
  finished: Promise<void>;
};

type StartViewTransitionArg =
  | (() => void)
  | {
      update: () => void;
      types?: string[];
    };

type DocumentWithViewTransition = Document & {
  startViewTransition?: (arg: StartViewTransitionArg) => ViewTransitionResult;
};

function syncColorSchemeMeta(nextTheme: string): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="color-scheme"]');

  if (nextTheme === 'dark' || nextTheme === 'light') {
    root.classList.toggle('dark', nextTheme === 'dark');
    root.classList.toggle('light', nextTheme === 'light');
    root.dataset.theme = nextTheme;
    root.style.colorScheme = nextTheme;
    metas.forEach((meta) => {
      meta.content = nextTheme;
    });
  } else {
    root.style.colorScheme = 'light dark';
    metas.forEach((meta) => {
      meta.content = 'light dark';
    });
  }
}

let fallbackTimer = 0;
let activeTransitionId = 0;

function applyThemeFallback(nextTheme: string, setTheme: (theme: string) => void): void {
  const root = document.documentElement;
  if (fallbackTimer) {
    window.clearTimeout(fallbackTimer);
  }
  root.classList.add('theme-transition-fallback');
  setTheme(nextTheme);
  syncColorSchemeMeta(nextTheme);
  fallbackTimer = window.setTimeout(() => {
    root.classList.remove('theme-transition-fallback');
    fallbackTimer = 0;
  }, 260);
}

export function triggerThemeTransition({
  x,
  y,
  nextTheme,
  setTheme,
  duration = 500,
}: TriggerThemeTransitionOptions): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    setTheme(nextTheme);
    return;
  }

  const motionPref = document.documentElement.dataset.motion;
  const prefersReducedMotion =
    motionPref === 'reduced' ||
    (motionPref !== 'full' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  if (prefersReducedMotion) {
    setTheme(nextTheme);
    syncColorSchemeMeta(nextTheme);
    return;
  }

  const doc = document as DocumentWithViewTransition;

  if (typeof doc.startViewTransition !== 'function') {
    applyThemeFallback(nextTheme, setTheme);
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

  const transitionId = ++activeTransitionId;
  const root = document.documentElement;
  root.dataset.themeTransition = 'true';

  const update = () => {
    flushSync(() => {
      setTheme(nextTheme);
    });
    syncColorSchemeMeta(nextTheme);
  };

  try {
    let transition: ViewTransitionResult;
    try {
      transition = doc.startViewTransition({ update, types: ['theme-switch'] });
    } catch {
      transition = doc.startViewTransition(update);
    }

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
              easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        }
      })
      .catch(() => {});

    transition.finished
      .finally(() => {
        if (activeTransitionId === transitionId) {
          delete root.dataset.themeTransition;
        }
      })
      .catch(() => {});
  } catch {
    if (activeTransitionId === transitionId) {
      delete root.dataset.themeTransition;
    }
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

  useEffect(() => {
    setMounted(true);
  }, []);

  const nextTheme: 'light' | 'dark' = theme === 'dark' ? 'light' : 'dark';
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

  const iconState = mounted && theme === 'light' ? 'sun' : 'moon';

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      data-slot="theme-toggle"
      data-state={theme}
      className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] motion-reduce:transition-none ${className}`}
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
        <g
          className="theme-morph-sun"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" fill="currentColor" />
          <line x1="12" y1="2" x2="12" y2="4" />
          <line x1="12" y1="20" x2="12" y2="22" />
          <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
          <line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
          <line x1="2" y1="12" x2="4" y2="12" />
          <line x1="20" y1="12" x2="22" y2="12" />
          <line x1="4.93" y1="19.07" x2="6.34" y2="17.66" />
          <line x1="17.66" y1="6.34" x2="19.07" y2="4.93" />
        </g>
        <g className="theme-morph-moon">
          <path
            d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </button>
  );
}
