# Mobile WCAG 2.2 AA & Modern CSS

Non-negotiable mobile ergonomics, touch target rules, safe-area handling, and progressive CSS feature gates.

---

## 1. WCAG 2.2 AA Touch & Input Rules

| Rule | Implementation | Failure Prevented |
| :--- | :--- | :--- |
| **44x44px Touch Targets** (WCAG 2.5.5 / 2.5.8) | Enforce `--target-size: 44px` inside `@media (pointer: coarse)` for `:where(button, [role='tab'], [role='button'], nav a, footer a)`. Icon-only buttons MUST use `min-h-11 min-w-11`. | Fat-finger mis-taps on mobile navigation, close buttons, and icon actions. |
| **Zero 300ms Tap Delay** | Apply `touch-action: manipulation` on `:where(a, button, [role='tab'], [role='button'], input, select, textarea)`. | Double-tap zoom delay and accidental pinch-zoom on rapid taps. |
| **iOS Safari Auto-Zoom Prevention** | Every `<input>`, `<textarea>`, and `<select>` MUST use `text-base md:text-sm` (>= 16px computed font size on mobile). | iOS Safari jarring viewport zoom on input focus, which breaks fixed headers and modals. |
| **Anchor Scroll Clearance** | Set `scroll-padding-top: calc(5rem + env(safe-area-inset-top, 0px))` on `html`. | Fixed `h-16` header overlapping `#section` anchor targets. |
| **IME-Safe Enter Submit** | Guard custom `Enter` handlers with `if (e.nativeEvent.isComposing \|\| e.keyCode === 229) return;`. | Premature form/command submission while confirming CJK/Vietnamese IME candidates. |

---

## 2. Dynamic Viewport, Safe Areas & Virtual Keyboard

- **Use `dvh`, Never `100vh`:** Use `min-h-[100dvh]` or `max-h-[calc(100dvh-2rem)]` so mobile browser address bars do not clip bottom CTAs or modal footers.
- **Notch & Home Indicator Safe Areas:** Apply `.safe-top` (`padding-top: env(safe-area-inset-top, 0px)`) on fixed headers and `.safe-bottom` (`padding-bottom: env(safe-area-inset-bottom, 0px)`) on mobile drawers/sheets.
- **Virtual Keyboard-Safe Modals:** Position mobile dialogs near the top (`mt-4 sm:mt-[14vh]`) with `max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain` so the software keyboard never pushes the submit button off-screen.
- **Flex/Grid Overflow Containment:** Add `min-w-0` on flex/grid children containing long text, code, or tables; wrap wide tables in `overflow-x-auto overscroll-x-contain max-w-full`.

---

## 3. Modern CSS Progressive Enhancement

### Native `<dialog>` Top-Layer Transitions & Scroll Containment

Use `@starting-style` + `transition-behavior: allow-discrete` + `overscroll-behavior: contain` on `.command-palette-dialog`, `.project-preview-dialog`, and `.mobile-nav-drawer`:

```css
dialog:modal {
  overscroll-behavior: contain;
}

dialog::backdrop {
  overflow: hidden;
  overscroll-behavior: contain;
}
```

- All `<dialog>` component classes (`.precision-dialog`, `.command-palette-dialog`, `.project-preview-dialog`, `.mobile-nav-drawer`) MUST live inside `@layer components` with opaque semantic surface defaults (`background-color: var(--surface-elevated)` or `var(--surface-canvas)` and `color: var(--text-primary)`), never unlayered `background: transparent; border: 0;`, so Tailwind v4 `@layer utilities` can cleanly override them and surfaces never flash transparent.
- Always open modal dialogs with `dialog.showModal()` and enable light-dismiss via `closedby="any"` plus a backdrop `onPointerDown` fallback (`e.target === dialogRef.current`) for Safari.
- Never lock body scroll by mutating `overflow: hidden` or `position: fixed` on `<html>` or `<body>`.

### Scroll-Driven Animations & View Transitions

- **Scroll-Driven (`@supports (animation-timeline: scroll())`):**
  - `.reading-progress-bar`: `animation-timeline: scroll(root block)` with `--scroll-progress` JS fallback.
  - `.reveal-on-scroll`: Start at `opacity: 0.88` (content is **never** stuck at `opacity: 0` if scroll timelines are unsupported).
  - `.timeline-spine-progress`: `animation-timeline: view()` scaling the vertical spine from `scaleY(0)` to `scaleY(1)`.
- **Theme & Route View Transitions:**
  - `@view-transition { navigation: auto; }` (180ms ease-out).
  - Circular `clipPath` ripple via `document.startViewTransition` (`triggerThemeTransition`), syncing both `<meta name="color-scheme">` and `documentElement.style.colorScheme`.
  - Wrap same-origin link clicks with `prefers-reduced-motion: reduce` bypass; disable continuous animations under `@media (prefers-reduced-motion: reduce)` without using a global `0.01ms` reset.

### Sticky Docs Shell & `overflow-x: clip` Law

- **Never use `overflow-hidden` or `overflow-x-hidden` on `html`, `body`, or layout/shell wrappers:** CSS `overflow-x: hidden` implicitly turns the ancestor into a scroll container, silently breaking `position: sticky` on sidebars and rails. Use `overflow-x-clip` (`overflow-x: clip`) instead.
- **Desktop Sticky Rail:** Pin the left rail with `md:sticky md:top-20 md:self-start md:max-h-[calc(100dvh-6rem)] md:overflow-y-auto md:overscroll-contain` and mark active items with `aria-current="page"`.
- **Mobile Disclosure & Reading Column:** On `<md`, collapse the rail behind a `min-h-11` trigger with `aria-expanded`; give the reading column `min-w-0` and anchored headings `scroll-mt-24`.
