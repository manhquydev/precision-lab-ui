# Modern Web Platform Baseline

Browser-native primitives for top-layer overlays, theme transitions, scroll-driven effects, and typography wrapping.

---

## 1. Native `<dialog>` Top-Layer & Light-Dismiss

Prefer native `<dialog>` opened with `dialog.showModal()` over custom React portals:

- **Light-Dismiss (`closedby="any"` + Fallback):** Add `closedby="any"` on `<dialog>` for declarative backdrop + `Esc` dismissal in modern Chromium/Firefox, AND attach a `pointerdown` listener checking `e.target === dialogRef.current` for Safari compatibility.
- **Scroll Containment:** Apply `overscroll-behavior: contain` on `dialog:modal` and `overflow: hidden; overscroll-behavior: contain;` on `dialog::backdrop`. Never mutate `overflow: hidden` or `position: fixed` on `<html>`/`<body>`.
- **Entry & Exit Animation:** Use `@starting-style` inside `[open]` and `transition-property: opacity, transform, display, overlay;` with `transition-behavior: allow-discrete;` declared separately (never inside the `transition` shorthand).
- **Tailwind v4 Cascade & Opaque Surface Default:** Declare `<dialog>` component classes inside `@layer components` with an opaque semantic background (`background-color: var(--surface-elevated)` or `var(--surface-canvas)`) and `color: var(--text-primary)` — never unlayered `background: transparent; border: 0;`, which outranks Tailwind v4 `@layer utilities` (`bg-*`, `border-*`) and leaves dialogs transparent over `::backdrop`.

---

## 2. Theme View Transitions & `<meta name="color-scheme">`

- **Root Cascade:** Keep `<meta name="color-scheme" content="light dark">` in `<head>` and update both `meta.content` and `document.documentElement.style.colorScheme` when toggling themes (`theme-view-transition.tsx`).
- **Circular Reveal:** Use `document.startViewTransition` with `flushSync` and an `Element.animate()` `clipPath` circle expanding from the toggle button's `(x, y)` coordinates on `::view-transition-new(root)`.
- **Reduced Motion:** Bypass `startViewTransition` when `(prefers-reduced-motion: reduce)` matches and switch tokens immediately.

---

## 3. Scroll-Driven Animations & Safe Containment

- **Reading Progress & Spine:** Gate `animation-timeline: scroll(root block)` and `animation-timeline: view()` inside `@media (prefers-reduced-motion: no-preference)` and `@supports`.
- **Never Start Invisible:** `.reveal-on-scroll` starts at `opacity: 0.88` so content remains readable if scroll timelines are unsupported.
- **Safe `.section-defer`:** Use `contain: layout style` instead of `content-visibility: auto` on sections above `<footer>` so offscreen subtrees and anchor targets never fail to paint.

---

## 4. Typography Wrapping & `@property`

- **Optical Line Wrapping:** Apply `text-wrap: balance` on `h1, h2, h3` and `text-wrap: pretty` on `p` to prevent orphan words in editorial copy.
- **Typed Custom Properties:** Register `@property --beam-angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }` so conic-gradient border beams animate smoothly on the GPU without JS timers.
- **Spring Easing:** Define `cubic-bezier(...)` fallbacks first, then upgrade `--ease-spring-snappy`, `--ease-spring-smooth`, and `--ease-spring-bounce` inside `@supports (animation-timing-function: linear(0, 1))`.
