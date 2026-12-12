import { useEffect, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { RECIPES_COPY } from './recipes-copy';

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

export function ThemeViewTransitionDemo() {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale].themeTransition;
  const [mounted, setMounted] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<'dark' | 'light'>('dark');
  const [lastMethod, setLastMethod] = useState<'view-transition' | 'instant'>('view-transition');

  useEffect(() => {
    setMounted(true);
    setPreviewTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  }, []);

  const handleToggle = (event: MouseEvent<HTMLButtonElement>) => {
    const nextTheme = previewTheme === 'dark' ? 'light' : 'dark';
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const doc = document as DocumentWithViewTransition;

    if (prefersReducedMotion || typeof doc.startViewTransition !== 'function') {
      setLastMethod('instant');
      setPreviewTheme(nextTheme);
      return;
    }

    setLastMethod('view-transition');
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const root = document.documentElement;
    root.dataset.themeTransition = 'true';

    try {
      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          setPreviewTheme(nextTheme);
        });
      });

      transition.ready
        .then(() => {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${maxRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 380,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {});

      transition.finished
        .finally(() => {
          delete root.dataset.themeTransition;
        })
        .catch(() => {});
    } catch {
      delete root.dataset.themeTransition;
      setPreviewTheme(nextTheme);
    }
  };

  const iconState = mounted ? (previewTheme === 'dark' ? 'moon' : 'sun') : 'moon';
  const isDarkPreview = previewTheme === 'dark';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleToggle}
          aria-label={copy.toggleLabel}
          className="inline-flex min-h-11 min-w-11 items-center gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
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
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="4" fill="currentColor" />
              <line x1="12" y1="1.5" x2="12" y2="3.5" />
              <line x1="12" y1="20.5" x2="12" y2="22.5" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1.5" y1="12" x2="3.5" y2="12" />
              <line x1="20.5" y1="12" x2="22.5" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </g>
            <g className="theme-morph-moon">
              <path
                d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646Z"
                fill="currentColor"
              />
            </g>
          </svg>
          <span>{copy.toggleLabel}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
          <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1">
            color-scheme: {previewTheme}
          </span>
          <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1">
            {lastMethod}
          </span>
        </div>
      </div>

      {/* Scoped Polarity Preview */}
      <div
        className={`rounded-xl border p-5 transition-colors ${
          isDarkPreview
            ? 'border-white/10 bg-[#09090B] text-[#FAFAFA]'
            : 'border-[#E4E4E7] bg-white text-[#09090B]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs">
            {isDarkPreview ? (
              <Moon className="h-4 w-4 text-[#3387FF]" strokeWidth={1.75} />
            ) : (
              <Sun className="h-4 w-4 text-[#0069FF]" strokeWidth={1.75} />
            )}
            <span>{isDarkPreview ? copy.darkLabel : copy.lightLabel}</span>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] opacity-70">
            <Monitor className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>&lt;meta name=&quot;color-scheme&quot;&gt;</span>
          </span>
        </div>

        <div
          className={`mt-4 rounded-lg border p-4 ${
            isDarkPreview ? 'border-white/10 bg-[#111115]' : 'border-[#E4E4E7] bg-[#FAFAFA]'
          }`}
        >
          <p className="font-site-display text-sm font-semibold">{copy.previewTitle}</p>
          <p className="mt-1 text-xs opacity-75">{copy.previewBody}</p>
        </div>
      </div>
    </div>
  );
}
