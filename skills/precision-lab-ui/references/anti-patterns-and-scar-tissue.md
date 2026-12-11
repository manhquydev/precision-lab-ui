# Anti-Patterns & Commit-Evidenced Scar Tissue

Every rule below traces directly to a real production regression or cleanup commit. Avoid these failure modes by construction.

---

## 1. Layout, Image & Optical Regressions

| Anti-Pattern | Root Cause | Canonical Fix |
| :--- | :--- | :--- |
| **Image transform doubling & hardcoded `object-fit: cover`** | Applying a single `className` to both outer wrapper `<div>` and inner `<Image>` while hardcoding `style={{ objectFit: 'cover' }}` broke `object-contain` logos and doubled `scale()` transforms. | Split `wrapperClassName` and `imgClassName`, and pass an explicit `fit` prop (`'cover' \| 'contain'`). |
| **Clipped parallax veil edges** | Placing a radial-gradient dark scrim inside `.container-custom` created visible rectangular cutoff edges on wide viewports. | Mount the scrim on a full-bleed `absolute inset-0 z-40` layer outside the inner container. |
| **Hover lift clobbering 3D tilt** | Using `transform: translateY(-2px)` on `.lab-card:hover` overwrote `.tilt-3d-root`'s `transform: perspective(1000px) rotateX(...) rotateY(...)`. | Use the independent CSS `translate: 0 -2px` property so hover lift and 3D tilt compose cleanly. |
| **Heavy custom SVG/graphic bloat** | Multi-hundred-line custom illustration components cluttered editorial pages and slowed maintenance. | Replace decorative SVG bloat with Swiss editorial typography, `tabular-nums` metrics, 1px hairlines, and `16x16` architectural emblems. |
| **Floating glassmorphism orbs** | Multiple blurred floating orbs and decorative symbols added visual noise and GPU overdraw in hero sections. | Use a single subtle radial wash + crisp 48px masked coordinate grid. |

---

## 2. Hydration, Performance & Accessibility Regressions

| Anti-Pattern | Root Cause | Canonical Fix |
| :--- | :--- | :--- |
| **SSR hydration mismatch on theme labels** | Reading `resolvedTheme === 'dark'` during SSR in `CommandPalette` caused server/client text mismatches. | Gate theme-dependent labels with `mounted && resolvedTheme === 'dark'` after `useEffect` mount. |
| **Unbounded `rAF` loops on offscreen components** | Running `requestAnimationFrame` continuously in `CinematicWordmark` burned CPU even when the footer was offscreen or reduced motion was active. | Gate `rAF` with `IntersectionObserver` (`isVisible`) + `prefers-reduced-motion` static fallback. |
| **Sub-44px mobile targets & anchor header overlap** | Small icon buttons failed WCAG 2.2 AA touch targets, and `#anchor` links scrolled under the fixed `h-16` header. | Enforce `--target-size: 44px` on `(pointer: coarse)`, `touch-action: manipulation`, and `scroll-padding-top: calc(5rem + env(safe-area-inset-top, 0px))`. |
| **Unbranded loading states & dead code** | Ad-hoc spinners and unused modules created inconsistent loading UX and bundle bloat. | Consolidate into the 3-tier loading system (`BrandLogoSplash`, `BrandTopProgress` / `BrandSpinner`, `ContextualSkeletons`). |
| **Stacked heavy box-shadows** | Layering multiple `box-shadow` blurs across cards muddied Obsidian Dark surfaces. | Use crisp 1px hairline borders (`border-white/10` / `border-neutral-200`) and subtle surface luminance steps. |
| **Comment noise in TSX/TS** | Redundant inline comments narrating obvious JSX props degraded readability. | Keep components self-documenting; reserve comments only for non-obvious browser/perf invariants. |
