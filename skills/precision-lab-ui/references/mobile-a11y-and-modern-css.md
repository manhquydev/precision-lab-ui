# Mobile WCAG 2.2 AA & Modern CSS

Non-negotiable mobile ergonomics, touch target rules, safe-area handling, and progressive CSS feature gates.

---

## 1. WCAG 2.2 AA Touch & Input Rules

| Rule | Implementation | Failure Prevented |
| :--- | :--- | :--- |
| **44x44px Touch Targets** (WCAG 2.5.5 / 2.5.8) | Enforce `--target-size: 44px` inside `@media (pointer: coarse)` for `button, [role='tab'], [role='button'], nav a, footer a`. Icon-only buttons MUST use `min-h-[44px] min-w-[44px]`. | Fat-finger mis-taps on mobile navigation, close buttons, and icon actions. |
| **Zero 300ms Tap Delay** | Apply `touch-action: manipulation` on all interactive controls (`button, a, [role='button'], input, select, textarea`). | Double-tap zoom delay and accidental pinch-zoom on rapid taps. |
| **iOS Safari Auto-Zoom Prevention** | Every `<input>`, `<textarea>`, and `<select>` MUST use `text-base md:text-sm` (>= 16px computed font size on mobile). | iOS Safari jarring viewport zoom on input focus, which breaks fixed headers and modals. |
| **Anchor Scroll Clearance** | Set `scroll-padding-top: calc(5rem + env(safe-area-inset-top, 0px))` on `html`. | Fixed `h-16` header overlapping `#section` anchor targets. |

---

## 2. Dynamic Viewport, Safe Areas & Virtual Keyboard

- **Use `dvh`, Never `100vh`:** Use `min-h-[100dvh]` or `max-h-[90dvh]` so mobile browser address bars do not clip bottom CTAs or modal footers.
- **Notch & Home Indicator Safe Areas:** Apply `.safe-top` (`padding-top: env(safe-area-inset-top, 0px)`) on fixed headers and `.safe-bottom` (`padding-bottom: env(safe-area-inset-bottom, 0px)`) on mobile drawers/sheets.
- **Virtual Keyboard-Safe Modals:** Position mobile dialogs near the top (`pt-4 sm:pt-[15vh]`, never `pt-[20vh]`) with `max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain` so the software keyboard never pushes the submit button off-screen.
- **Prevent Horizontal Overflow:** Wrap wide tables in `overflow-x-auto overscroll-x-contain max-w-full`; avoid `100vw` on elements inside padded containers.

---

## 3. Modern CSS Progressive Enhancement

### Native `<dialog>` Top-Layer Transitions

Use `@starting-style` + `transition-behavior: allow-discrete` for zero-JS enter/exit animations on `.command-palette-dialog`, `.mobile-nav-drawer`, and preview modals:

```css
dialog.lab-dialog {
  overscroll-behavior: contain;
  transition: opacity 180ms ease-out, transform 180ms ease-out,
    overlay 180ms allow-discrete, display 180ms allow-discrete;
}

dialog.lab-dialog:not([open]) {
  opacity: 0;
  transform: translateY(6px) scale(0.98);
}

@starting-style {
  dialog.lab-dialog[open] {
    opacity: 0;
    transform: translateY(6px) scale(0.98);
  }
}
```

### Scroll-Driven Animations & View Transitions

- **Scroll-Driven (`@supports (animation-timeline: scroll())`):**
  - `.reading-progress-bar`: `animation-timeline: scroll(root block)` with `--scroll-progress` JS fallback.
  - `.reveal-on-scroll`: Start at `opacity: 0.88` (content is **never** stuck at `opacity: 0` if scroll timelines are unsupported).
- **View Transitions:**
  - `@view-transition { navigation: auto; }` (180ms ease-out).
  - Wrap same-origin link clicks in `document.startViewTransition` via `ViewTransitionLink`, bypassing on `prefers-reduced-motion: reduce`, external URLs, `#` anchors, and `download`.
  - Disable all view transitions and continuous animations under `@media (prefers-reduced-motion: reduce)`.
