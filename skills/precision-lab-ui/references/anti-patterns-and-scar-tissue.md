# Anti-Patterns & Commit-Evidenced Scar Tissue

Every rule below traces directly to a real production regression or cleanup commit. Avoid these failure modes by construction.

---

## 1. Layout, Image & Optical Regressions

| Anti-Pattern | Root Cause | Canonical Fix |
| :--- | :--- | :--- |
| **`min-w-0` flex/grid overflow trap** | Flex and grid items default to `min-width: auto`, causing long monospaced strings, code blocks, or tables inside cards to blow out mobile viewport width. | Add `min-w-0` to flex/grid children and `overflow-x-auto max-w-full` around wide tables. |
| **`content-visibility: auto` footer/sticky bug** | Applying `content-visibility: auto` on `.section-defer` wrappers above `<footer>` caused browsers to skip painting offscreen subtrees, breaking anchor jumps and footer reveal height. | Replace with `contain: layout style` on `.section-defer`; never defer painting on wrappers above `<footer>`. |
| **Image transform doubling & hardcoded `object-fit: cover`** | Applying a single `className` to both outer wrapper `<div>` and inner `<Image>` while hardcoding `style={{ objectFit: 'cover' }}` broke `object-contain` logos and doubled `scale()` transforms. | Split `wrapperClassName` and `imgClassName`, and pass an explicit `fit` prop (`'cover' \| 'contain'`). |
| **Clipped parallax veil edges** | Placing a radial-gradient dark scrim inside `.container-custom` created visible rectangular cutoff edges on wide viewports. | Mount the scrim on a full-bleed `absolute inset-0 z-30` layer outside the inner container. |
| **Hover lift clobbering 3D tilt** | Using `transform: translateY(-2px)` on `.lab-card:hover` overwrote `.tilt-3d-root`'s `transform: perspective(1000px) rotateX(...) rotateY(...)`. | Use the independent CSS `translate: 0 -2px` property so hover lift and 3D tilt compose cleanly. |
| **Heavy custom SVG/graphic bloat & glassmorphism orbs** | Multi-hundred-line illustrations and floating blurred orbs added visual noise and GPU overdraw. | Use Swiss editorial typography, `tabular-nums` metrics, 1px hairlines, and a 48px masked coordinate grid. |
| **`overflow-x: hidden` / `overflow-hidden` sticky trap** | Applying `overflow-hidden` or `overflow-x-hidden` on `html`, `body`, or outer layout shells creates an implicit scroll container that silently unpins `position: sticky` docs rails. | Use `overflow-x-clip` on ancestors, `md:sticky md:top-20 md:self-start md:max-h-[calc(100dvh-6rem)] md:overflow-y-auto md:overscroll-contain` on the rail, `min-w-0` on the reading column, and `scroll-mt-24` on headings. |

---

## 2. Hydration, Input, Performance & Accessibility Regressions

| Anti-Pattern | Root Cause | Canonical Fix |
| :--- | :--- | :--- |
| **Premature IME Enter submission** | Listening to `e.key === 'Enter'` without checking composition state submitted partial CJK/Vietnamese text when confirming an IME candidate (and Safari fires `compositionend` before `keydown`). | Guard every custom Enter handler with `if (e.nativeEvent.isComposing \|\| e.keyCode === 229) return;`. |
| **Desynced `<meta name="color-scheme">` on theme toggle** | Toggling `.dark` class without updating `<meta name="color-scheme">` and `documentElement.style.colorScheme` left native scrollbars, form controls, and `light-dark()` stuck in the wrong scheme. | Update both `root.style.colorScheme` and `meta[name="color-scheme"].content` inside `triggerThemeTransition`. |
| **Fixed header/sticky element overlaps (`fixedOverlaps`)** | Fixed `h-16` navbars or sticky action bars overlapped `#anchor` targets and modal triggers on short mobile viewports. | Set `scroll-padding-top: calc(5rem + env(safe-area-inset-top, 0px))` and verify `fixedOverlaps === 0` in `audit-live.mjs`. |
| **SSR hydration mismatch on theme/shortcut labels** | Reading `resolvedTheme === 'dark'` or OS shortcut keys during SSR caused server/client text mismatches. | Gate theme/platform labels with `mounted` state after `useEffect`. |
| **Unbounded `rAF` loops & iOS WebKit WebContent crashes** | Running 60fps `rAF` mutations (`--spot-x`/`--spot-y`) with `blur-[18px]` on mobile, stretching `<canvas>` to `1358px+` at `dpr 3` (`>4MB` backing store), or stacking `blur-3xl` + sticky `backdrop-blur` caused iOS `WKWebView` OOM/GPU panics. | Gate wordmark `blur-[18px]` bloom to desktop (`hidden md:block`) and run a throttled ~20fps coarse ambient sweep (zero mobile blur); run coarse-pointer canvases at a bounded 30fps loop with `<= 640x400` (`< 1 MB` VRAM) backing cap (desktop `<= 1280x720`), pausing on `prefers-reduced-motion`, `document.hidden`, or offscreen, and zero `canvas.width=0` on unmount. |
| **Unsanitized `useId()` in SVG `<mask>`** | React `useId()` includes `:` characters (`:r0:`), breaking `mask="url(#...)"` in WebKit and rendering hollow/corrupted icons in sticky headers. | Use mask-free layered `.theme-morph-sun` / `.theme-morph-moon` `<g>` spring rotation/scale/opacity morphs (0 SVG `<mask>`). |
| **Sub-44px mobile targets & stacked shadows** | Small icon buttons failed WCAG 2.2 AA touch targets, and stacked `box-shadow` blurs muddied Obsidian Dark surfaces. | Enforce `--target-size: 44px` on `(pointer: coarse)`, `touch-action: manipulation`, and crisp 1px hairlines. |
| **Multi-route layout drift** | Sibling routes generated in separate sessions picked different `max-w-*` containers (`max-w-4xl` vs `max-w-7xl`) or bypassed the shared `<PageShell>`. | Record `Page Max-Width` and `Page Shell` in `DESIGN.md`, and run `audit-ui.mjs --ux` across sibling routes to catch `multi-route-layout-drift`. |
| **Rigid desktop grids & fixed-px overflow** | Unprefixed `grid-cols-4`–`grid-cols-12` or `w-[420px]`/`min-w-[420px]` containers without mobile collapse overflowed 375px viewports. | Collapse to `grid-cols-1`/`grid-cols-2` with `md:grid-cols-*`, and guard fixed widths with `max-w-full` or `overflow-x-auto`. |
| **Unhandled async state triad** | Async queries or `fetch` + `.map()` lists rendered only the happy path, leaving blank screens on loading, error, or empty data. | Render explicit loading (`aria-busy` skeleton), error (`role="alert"` + retry), and empty (`EmptyState`) branches before mapping rows. |
| **Touch hover-only disclosure & unguarded delete** | Interactive controls hidden behind `opacity-0 group-hover:opacity-100` were unreachable on touchscreens, and bare delete buttons triggered irreversible mutations without confirmation. | Pair hover reveal with `focus-within:opacity-100` / `[@media(hover:none)]:opacity-100`, and gate destructive actions behind `AlertDialog` or confirmation state. |
| **Inaccessible SVG charts** | Data `<svg>` charts lacked `role="img"`, `aria-label`, `<title>`, and keyboard-focusable points, leaving screen-reader and keyboard users blind to telemetry. | Add `role="img"`, `aria-label`, `<title>`, `tabIndex={0}` data points, non-color stroke/dash encoding, and a toggleable `<table>` fallback. |
