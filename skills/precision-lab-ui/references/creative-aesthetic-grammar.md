# Creative Aesthetic Grammar & Anti-Cookie-Cutter Engine

Precision Lab UI separates **Layer 1 Invariant Laws** (contrast, 44px touch targets, IME safety, reduced-motion, zero UI emojis) from **Layer 2 Creative Design Axes** so products look bespoke without sacrificing engineering rigor.

## 1. Six Aesthetic Archetypes

| Archetype | Default Layout | Default Motion | Visual Signature |
| :--- | :--- | :--- | :--- |
| `swiss-editorial` | `editorial-monograph` | `calm-zero-motion` | 1px hairlines, tight display tracking, asymmetric whitespace |
| `neo-brutalist` | `asymmetric-split` | `tactical-canvas-2d` | 2px hard ink borders, 0-4px corners, hard offset shadows |
| `warm-organic` | `narrative-scroll` | `parallax-depth-2_5d` | Warm stone neutrals, serif display + humanist sans |
| `spatial-bento` | `bento-modular` | `css-3d-micro-tilt` | Varied 2x2 / 2x1 / 1x1 grid cells, subtle specular rims |
| `high-craft-monochrome` | `dashboard-workbench` | `calm-zero-motion` | Luminance-stepped ink hierarchy, semantic-only color |
| `kinetic-typographic` | `narrative-scroll` | `kinetic-type-choreography` | Oversized display type, compositor-only kinetic motion |

## 2. Five Layout Grammars & Five Motion Archetypes

- **Layout Grammars:** `editorial-monograph`, `bento-modular`, `asymmetric-split`, `dashboard-workbench`, `narrative-scroll`.
- **Motion Archetypes:** `calm-zero-motion`, `tactical-canvas-2d`, `css-3d-micro-tilt`, `parallax-depth-2_5d`, `kinetic-type-choreography`.
- Every motion archetype must animate compositor-only properties (`transform`, `opacity`) and collapse cleanly under `prefers-reduced-motion: reduce`.

## 3. OKLCH Dual-Polarity & Auto-Contrast Guarantee

- Use `creative-engine.mjs` (`synthesizeDesignDirection`) or the MCP tool `synthesize_design_direction` to generate gamut-clamped OKLCH accents for both Crisp Light and Obsidian Dark polarities.
- Every solid or gradient accent surface must bind `--brand-foreground`, `--brand-secondary-foreground`, or `--on-brand-gradient` (computed via WCAG 2.2 relative luminance + APCA-W3 Lc).
- Never pair `brand-gradient-surface` or `bg-[var(--brand-primary)]` with hardcoded `text-white` or `text-black`—especially for `monochrome-ink` dark mode where primary is `#FAFAFA`.

## 4. Anti-Cookie-Cutter Guardrails

1. Vary composition rhythm rather than defaulting to uniform 3-column SaaS card grids.
2. Express elevation through surface contrast and 1px hairline borders before reaching for blurred drop shadows.
3. Export both drop-in CSS custom properties (`cssTokens`) and W3C DTCG JSON (`dtcgTokens`) so design and engineering share one source of truth.
