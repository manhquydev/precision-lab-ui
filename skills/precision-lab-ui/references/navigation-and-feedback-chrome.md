# Navigation & Feedback Chrome

`assets/recipes/navigation-chrome.tsx` and `assets/recipes/feedback-primitives.tsx` provide WCAG 2.2 AA navigation landmarks and non-blocking feedback primitives for Obsidian Dark and Crisp Light surfaces.

## 1. Navigation Chrome (`navigation-chrome.tsx`)

- **`SkipToContent`**: First focusable link in the DOM (`sr-only focus:not-sr-only`), jumping to `#main-content` with `min-h-[44px]` and `brand-gradient-surface focus:text-[var(--on-brand-gradient)]`.
- **`BackToTop`**: Appears only after `window.scrollY > thresholdPx` via a passive scroll listener. Uses `env(safe-area-inset-bottom)` offset, `min-h-[44px] min-w-[44px]`, `touch-manipulation`, and switches `behavior` from `'smooth'` to `'auto'` when `(prefers-reduced-motion: reduce)` matches.
- **`Breadcrumbs`**: `<nav aria-label="Breadcrumb">` wrapping an `<ol>` with `ChevronRight` (`strokeWidth={1.75}`), `aria-current="page"` on the active leaf, `min-h-[44px]` links, and `min-w-0 truncate` to prevent 375px horizontal overflow.
- **`ScrollSpyToc`**: `<nav aria-label="Table of contents">` tracking active headings via `IntersectionObserver` (`rootMargin: '-20% 0px -65% 0px'`), setting `aria-current="location"` on the active link.
- **`Pagination`**: `<nav aria-label="Pagination">` with `tabular-nums` page buttons (`min-h-[44px] min-w-[44px]`, `aria-current="page"`), disabled boundary states, and `touch-manipulation`.

## 2. Feedback & Micro-Overlay Primitives (`feedback-primitives.tsx`)

- **`ToastProvider` / `ToastRegion` / `useToast`**: Single `role="status" aria-live="polite"` region anchored with `env(safe-area-inset-bottom)`, auto-dismiss timer, and `44x44px` manual dismiss button.
- **`Tooltip`**: Non-interactive label revealed on hover/focus and dismissed on blur/leave/Escape, wired via `aria-describedby` and `role="tooltip"`. Never place essential form instructions or clickable links inside a Tooltip.
- **`Popover`**: Click-triggered (`aria-expanded`, `aria-controls`) floating panel for interactive controls or telemetry, dismissing on Escape or outside `pointerdown`.
- **`EmptyState`**: Crisp `1.6px` stroke icon (zero UI emojis), `text-wrap: balance` heading, `text-wrap: pretty` description, and optional `44px` primary CTA (`brand-gradient-surface text-[var(--on-brand-gradient)]`).
- **`CopyCodeButton`**: Writes to `navigator.clipboard`, announces copy state via `aria-live="polite"`, and respects `motion-reduce:transition-none`.
