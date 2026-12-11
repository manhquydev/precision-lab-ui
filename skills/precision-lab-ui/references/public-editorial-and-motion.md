# Public Editorial & Tactile Motion

Layout contracts, Swiss editorial discipline, spring physics, and pointer/scroll-gated interactive primitives for public-facing surfaces.

---

## 1. Swiss Editorial Layout Contracts

- **Header (`h-16`):** Fixed top bar with `.safe-top`, translucent `backdrop-blur`, active nav indicator (`2px` bottom bar in primary accent), `⌘K` Command Palette trigger, locale switcher, single-SVG eclipse theme toggle, and native `<dialog>` mobile drawer (`closedby="any"` + pointer fallback).
- **Hero (12-Column Split):** `lg:col-span-7` for headline, primary/secondary CTAs, and 3-stat `SpotlightGrid`; `lg:col-span-5` for a high-craft interactive artifact (e.g., tabbed terminal/code preview wrapped in `Tilt3DCard`). Use a 48px masked grid + single subtle radial wash — never floating glassmorphism orbs.
- **Swiss Monograph Sections:** Use numbered indices (`01`, `02`, `03`), 1px hairlines (`border-neutral-200/80 dark:border-white/[0.08]`), `tabular-nums` metrics, and border-divided topic rows. Avoid decorative illustration bloat.
- **Footer (Editorial Monolith):** CTA band with `.bg-precision-grid`, 4-column utility grid, optional collapsible `$ tree` sitemap drawer with filter highlighting, live `/api/health` status pill, and a viewport-gated `CinematicWordmark`.

---

## 2. Tactile Spring Curves (`linear()` Progressive Enhancement)

Provide cubic-bezier fallbacks and upgrade to multi-stop `linear()` springs where supported:

```css
:root {
  --ease-snappy: cubic-bezier(0.2, 0.8, 0.2, 1);
  --ease-spring-smooth: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-spring-bounce: cubic-bezier(0.34, 1.4, 0.64, 1);
}

@supports (animation-timing-function: linear(0, 1)) {
  :root {
    --ease-spring-smooth: linear(
      0, 0.009, 0.035 2.1%, 0.141 4.4%, 0.723 12.9%, 0.938 17.7%,
      1.035 22.8%, 1.012 34.3%, 1.001 47%, 1
    );
    --ease-spring-bounce: linear(
      0, 0.004, 0.016, 0.035, 0.063, 0.098, 0.141, 0.191, 0.25, 0.316,
      0.391 20%, 0.563, 0.766, 1.012, 1.152 38%, 1.164, 1.148, 1.113,
      1.068, 1.021 56%, 0.988, 0.973, 0.975, 0.988, 1.003 78%, 1
    );
  }
}
```

---

## 3. Optical & Pointer Primitives

| Primitive | Mechanism | Performance & A11y Gate |
| :--- | :--- | :--- |
| **`.lab-card` + `.spotlight-border`** | Tracks `--mx` / `--my` on `SpotlightGrid`; illuminates a 1px neighbor-bleeding border mask (`mask-composite: exclude`). | Gated to `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`. Cache `getBoundingClientRect()` via `ResizeObserver` + scroll/resize; update in a single `rAF`. |
| **Hover Lift Composition** | Use individual CSS property `translate: 0 -2px` instead of `transform: translateY(-2px)`. | Prevents clobbering `.tilt-3d-root` `transform: perspective(1000px) rotateX(...) rotateY(...)`. |
| **`.tilt-3d-root`** | Perspective tilt + `.tilt-3d-glare` radial specular highlight. | Disabled via `@media (prefers-reduced-motion: reduce), (hover: none)`. |
| **`.border-beam-card`** | `@property --beam-angle` conic-gradient 1px border spin (`4.5s linear infinite`). | Falls back to static gradient under `prefers-reduced-motion: reduce`. |
| **`MagneticButton`** | Subtle pointer pull (`maxOffset = 4px`), snaps back with `--ease-spring-bounce`. | Disabled on `(pointer: coarse)` and reduced motion. |
| **`CinematicWordmark`** | 4-layer optical spotlight (base, dim wash, torchlight, ambient sweep). | `IntersectionObserver`-gated `rAF` loop (0% CPU offscreen) + static fallback on reduced motion. |
| **`2.5D Parallax Cover`** | Multi-plane depth (`scene`, `mid`, `near`) with `rAF` scroll/pointer offsets. | Full-bleed `absolute inset-0 z-40` scrim so edges never clip inside `.container`. |

---

## 4. Compositor-Only 3-Tier Loading System

All loading animations use compositor-only properties (`transform`, `opacity`) — never animate `width`, `height`, `top`, or `left`.

1. **Tier 1 — App / Auth Splash (`BrandLogoSplash`):** Centered dual-glyph brand mark with `mq-breathe` pulse and subtle label.
2. **Tier 2 — Navigation & Inline (`BrandTopProgress`, `BrandSpinner`, `AiThinkingLoader`):** Route-click top bar (`mq-bar-slide`), orbiting ring spinner (`mq-q-orbit`), and 3-dot gradient breathing loader for async/AI responses.
3. **Tier 3 — Contextual Skeletons (`ContextualSkeletons`):** Shape-matched skeleton blocks (`mq-shimmer` via `translateX`) matching actual card/table geometry to prevent CLS.
