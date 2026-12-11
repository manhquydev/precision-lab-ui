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

---

## 2. Hydration, Input, Performance & Accessibility Regressions

| Anti-Pattern | Root Cause | Canonical Fix |
| :--- | :--- | :--- |
| **Premature IME Enter submission** | Listening to `e.key === 'Enter'` without checking composition state submitted partial CJK/Vietnamese text when confirming an IME candidate (and Safari fires `compositionend` before `keydown`). | Guard every custom Enter handler with `if (e.nativeEvent.isComposing \|\| e.keyCode === 229) return;`. |
| **Desynced `<meta name="color-scheme">` on theme toggle** | Toggling `.dark` class without updating `<meta name="color-scheme">` and `documentElement.style.colorScheme` left native scrollbars, form controls, and `light-dark()` stuck in the wrong scheme. | Update both `root.style.colorScheme` and `meta[name="color-scheme"].content` inside `triggerThemeTransition`. |
| **Fixed header/sticky element overlaps (`fixedOverlaps`)** | Fixed `h-16` navbars or sticky action bars overlapped `#anchor` targets and modal triggers on short mobile viewports. | Set `scroll-padding-top: calc(5rem + env(safe-area-inset-top, 0px))` and verify `fixedOverlaps === 0` in `audit-live.mjs`. |
| **SSR hydration mismatch on theme/shortcut labels** | Reading `resolvedTheme === 'dark'` or OS shortcut keys during SSR caused server/client text mismatches. | Gate theme/platform labels with `mounted` state after `useEffect`. |
| **Unbounded `rAF` loops & unthrottled Canvas DPR** | Running `requestAnimationFrame` offscreen or rendering at DPR 3 on mobile burned battery and dropped frames. | Use `useCanvasLoop` (`IntersectionObserver` + `visibilitychange` + `prefers-reduced-motion` static frame) and cap DPR at `1.5` on `(pointer: coarse)`. |
| **Sub-44px mobile targets & stacked shadows** | Small icon buttons failed WCAG 2.2 AA touch targets, and stacked `box-shadow` blurs muddied Obsidian Dark surfaces. | Enforce `--target-size: 44px` on `(pointer: coarse)`, `touch-action: manipulation`, and crisp 1px hairlines. |
