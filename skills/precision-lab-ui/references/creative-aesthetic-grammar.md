# Creative Aesthetic Grammar & Anti-Cookie-Cutter Engine

Precision Lab UI separates **Layer 1 Invariant Laws** (WCAG 2.2 AA / APCA contrast, 44px touch targets, IME safety, reduced-motion, zero UI emojis) from **Layer 2 Creative Design Axes** so products look bespoke without sacrificing engineering rigor.

## 1. Six Aesthetic Archetypes

| Archetype | Default Layout | Default Motion | Visual Signature |
| :--- | :--- | :--- | :--- |
| `swiss-editorial` | `editorial-monograph` | `calm-zero-motion` | 1px hairlines, tight display tracking (`-0.03em`), asymmetric whitespace |
| `neo-brutalist` | `asymmetric-split` | `tactical-canvas-2d` | 2px hard ink borders, `0-4px` corners, hard `4px 4px 0px` offset shadows |
| `warm-organic` | `narrative-scroll` | `parallax-depth-2_5d` | Warm stone neutrals (`#FAF8F5` / `#0E0C0A`), serif display + humanist sans |
| `spatial-bento` | `bento-modular` | `css-3d-micro-tilt` | Varied `2x2` / `2x1` / `1x1` grid cells, subtle specular rims |
| `high-craft-monochrome` | `dashboard-workbench` | `calm-zero-motion` | Luminance-stepped ink hierarchy, semantic-only color |
| `kinetic-typographic` | `narrative-scroll` | `kinetic-type-choreography` | Oversized display type (`-0.04em`), compositor-only kinetic motion |

### Archetype Selection Heuristic
- **Developer Tools, Docs & Engineering Consoles:** Start with `swiss-editorial` or `high-craft-monochrome` (`calm-zero-motion`).
- **AI Workspaces & Feature Matrices:** Pair `spatial-bento` with `bento-modular` and `adaptive-bento-grid.tsx`.
- **Editorial Launches & Storytelling:** Pair `warm-organic` or `kinetic-typographic` with `narrative-scroll` and `parallax-depth-stage.tsx`.
- **Bold Technical Campaigns:** Pair `neo-brutalist` with `asymmetric-split` and `tactile-3d-canvas.tsx`.

---

## 2. Five Layout Grammars & Five Motion Archetypes

### Layout Grammars
- `editorial-monograph`: Single-column narrative spine with asymmetric 12-col pull-quotes and sticky index rail (`68ch` max measure).
- `bento-modular`: Mixed-span CSS Grid (`2x2` hero, `2x1` telemetry, `1x1` metric tiles) with uniform `16px-20px` gutters (`60ch` max measure).
- `asymmetric-split`: `42/58` sticky thesis column paired with scrolling visual proof or interactive workbench (`58ch` max measure).
- `dashboard-workbench`: Compact top command bar, collapsible left rail, high-density tabular/inspector main canvas (`72ch` max measure).
- `narrative-scroll`: Full-bleed chapter bands alternating typographic statements with interactive focal stages (`64ch` max measure).

### Motion Archetypes & Reduced-Motion Contracts
| Motion Archetype | Tier | Allowed Properties | Duration | Reduced-Motion Fallback |
| :--- | :--- | :--- | :--- | :--- |
| `calm-zero-motion` | `static-first` | `opacity`, `color`, `border-color` | `140ms` | Immediate state switch (`0ms`), zero displacement |
| `tactical-canvas-2d` | `2d-canvas` | `transform`, `opacity` | `180ms` | Single static rendered lattice frame, no `rAF` loop |
| `css-3d-micro-tilt` | `css-3d` | `transform`, `opacity` | `220ms` | Flat 2D card with crisp border highlight |
| `parallax-depth-2_5d` | `scroll-depth` | `transform`, `opacity` | `320ms` | Stacked static sections, zero scroll translation |
| `kinetic-type-choreography` | `typographic-motion` | `transform`, `opacity` | `260ms` | Full-opacity static display headline |

Every motion archetype MUST animate compositor-only properties (`transform`, `opacity`) and gate hover/pointer effects behind `(hover: hover) and (pointer: fine)` + `(prefers-reduced-motion: no-preference)`.

---

## 3. OKLCH Dual-Polarity & Dynamic `DESIGN.md`

- Use `creative-engine.mjs` (`synthesizeDesignDirection`) or the MCP tool `synthesize_design_direction` to generate gamut-clamped OKLCH accents for both Crisp Light and Obsidian Dark polarities.
- `synthesizeDesignDirection()` outputs:
  1. `palette` (Crisp Light & Obsidian Dark surfaces + accents),
  2. `contrastReport` (WCAG 2.2 AA ratio + APCA-W3 Lc),
  3. `cssTokens` (drop-in CSS custom properties),
  4. `dtcgTokens` (W3C Design Tokens Community Group JSON),
  5. `designMd` (a complete, portable `DESIGN.md` tailored to your brand, domain, archetype, layout, and motion tier).
- Every solid or gradient accent surface must bind `--brand-foreground`, `--brand-secondary-foreground`, or `--on-brand-gradient`.
- Never pair `brand-gradient-surface` or `bg-[var(--brand-primary)]` with hardcoded `text-white` or `text-black`—especially for `monochrome-ink` dark mode where primary is `#FAFAFA`.

---

## 4. Anti-Cookie-Cutter Guardrails

1. **Reject Uniform 3-Column SaaS Card Grids:** Vary composition rhythm using `2x2` / `2x1` / `1x1` Bento spans (`adaptive-bento-grid.tsx`) or `42/58` asymmetric splits.
2. **Surface Contrast Over Drop Shadows:** Express elevation through luminance steps (`#09090B` -> `#111115` -> `#1C1C22`) and `1px` hairline borders before reaching for blurred drop shadows.
3. **Zero Mobile `backdrop-blur`:** Protect `iOS WKWebView` VRAM budgets by keeping frosted-glass blur off mobile sheets and stacked cards.
4. **Single Source of Truth (`registry.json`):** Query `search_pattern_registry` or `precision-lab://registry/json` to pull stack-agnostic behavior prompts and verified TSX recipes aligned with your chosen archetype.
5. **Dual Export:** Keep `cssTokens`, `dtcgTokens`, and `designMd` synchronized so design and engineering share one contract.
