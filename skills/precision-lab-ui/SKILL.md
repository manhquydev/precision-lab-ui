---
name: precision-lab-ui
description: Design, build, and audit Precision AI Systems Lab UIs with Obsidian Dark and Crisp Light polarity, Swiss editorial discipline, Zero-WebGL 3D Canvas & 2.5D parallax, object-first Admin Ops, WCAG 2.2 AA mobile touch ergonomics, and Vietnamese typography. Use when creating or refactoring web apps, design systems, dashboards, or landing pages in React, Next.js, Vue, Svelte, or HTML/CSS. Not for native mobile SDKs (SwiftUI/Kotlin), Three.js/WebGL shader pipelines, or backend-only APIs.
when_to_use: Use when scaffolding a Precision Lab design system, building public editorial, Zero-WebGL 3D canvas, or admin ops interfaces, adding tactile CSS/motion/theme-transition primitives, or auditing UI code for mobile touch targets, iOS zoom, IME-safe Enter, reduced motion, and multi-device layout regressions.
license: MIT
metadata:
  author: manhquydev
  version: "5.0.0"
---

# Precision Lab UI

**Outcome:** Production-ready web interfaces combining Obsidian Dark / Crisp Light polarity, Swiss editorial restraint, Zero-WebGL 3D & compositor-friendly motion, object-first Admin Ops, and WCAG 2.2 AA mobile ergonomics.

**Authority:** Parameterize every brand via tokens and `DESIGN.md` rather than hardcoding personal names or fixed hex accents. Keep `SKILL.md` as the router; load only the reference files and recipes required by the active surface.

---

## Activation Boundary

- **Use for:** Web design systems, Tailwind v4 `@theme` token setup, public editorial pages, Zero-WebGL 3D Canvas & 2.5D parallax, interactive motion & theme-transition primitives, Admin Ops dashboards/forms/modals, bilingual (`vi`/`en`) typography, and static + multi-device live UI audits.
- **Do not use for:** Native iOS/Android UI toolkits (SwiftUI, Jetpack Compose), raw Three.js/GLSL shader pipelines, or backend-only services with no UI surface.

---

## Core Design Law

1. **Dual Polarity:** Default to Obsidian Dark (`#09090B` canvas, `#111115` elevated surface, `#FAFAFA` text, `border-white/10`) and Crisp Light (`#FFFFFF` canvas, `#FAFAFA` elevated surface, `#09090B` text, `#E4E4E7` border). Sync `<meta name="color-scheme">` and `documentElement.style.colorScheme` on every theme change.
2. **Brand Parameterization:** Express brand identity through a 135deg dual-stop gradient (`--brand-primary` -> `--brand-secondary`) plus `--spot-rgb`, `--beam-c1`, and `--beam-c2`. Never hardcode personal names into shared templates or recipes.
3. **Typography Discipline:** Pair a geometric display face (`Space Grotesk`, `Be Vietnam Pro` fallback), clean sans body (`Inter`), and `JetBrains Mono` (`tabular-nums`) strictly for identifiers, metrics, timestamps, keycaps, and terminal/code blocks. Apply `text-wrap: balance` on headings and `text-wrap: pretty` on prose.
4. **Zero UI Emojis:** Never render emojis in UI chrome, badges, empty states, or documentation. Use crisp stroke icons (`strokeWidth` 1.6-2) or monospaced keycaps.
5. **No Engine Jargon:** Never expose internal terms (`workflow`, `trigger`, `webhook`, `agent`, `prompt`, `cron`, raw template placeholders, raw JSON) in user-facing copy.
6. **Touch, IME & Top-Layer Safety:** Enforce 44x44px coarse-pointer targets, `touch-action: manipulation`, `text-base md:text-sm` inputs, `isComposing || keyCode === 229` Enter guards, and native `<dialog>` with `closedby="any"`, backdrop pointerdown fallback, and `overscroll-behavior: contain`.

---

## Conditional Routing (14 References, 20 Recipes)

Load only the reference or asset that matches the current task:

| Condition / Surface | Read or Use |
| :--- | :--- |
| Setting up tokens, CSS custom properties, brand presets, or `DESIGN.md` | [references/design-tokens-and-polarity.md](references/design-tokens-and-polarity.md) |
| Choosing aesthetic archetypes, layout/motion grammars, or OKLCH palettes | [references/creative-aesthetic-grammar.md](references/creative-aesthetic-grammar.md) |
| Building `Combobox`, `AdminDataTable`, `Tabs`, `Accordion`, `BottomSheet`, or `FormField` validation | [references/core-interactive-primitives.md](references/core-interactive-primitives.md) |
| Building public marketing/editorial sections, parallax, or tactile motion | [references/public-editorial-and-motion.md](references/public-editorial-and-motion.md) |
| Building 5-archetype footers, `StatusPill`, `$ tree` sitemap, or `/api/health` | [references/editorial-footer-architecture.md](references/editorial-footer-architecture.md) |
| Building `SkipToContent`, `BackToTop`, `Breadcrumbs`, `ScrollSpyToc`, `Toast`, `Popover`, `EmptyState` | [references/navigation-and-feedback-chrome.md](references/navigation-and-feedback-chrome.md) |
| Translating casual English/Vietnamese UI descriptions to canonical terms & disciplines | [references/ui-terminology-and-disciplines.md](references/ui-terminology-and-disciplines.md) |
| Building Zero-WebGL 3D Canvas 2D lattices, `useCanvasLoop`, or 3D card tilt | [references/tactical-3d-and-canvas.md](references/tactical-3d-and-canvas.md) |
| Designing touch/tap ergonomics, focus/hover/press states, or IME-safe Enter | [references/touch-tap-and-interactions.md](references/touch-tap-and-interactions.md) |
| Implementing `<dialog>` light-dismiss, `@starting-style`, View Transitions, or scroll-driven CSS | [references/modern-web-baseline.md](references/modern-web-baseline.md) |
| Building admin tables, object detail lenses, forms, modals, or save bars | [references/admin-ux-law.md](references/admin-ux-law.md) |
| Checking mobile touch targets, iOS zoom, `dvh`, safe areas, or CSS `@supports` | [references/mobile-a11y-and-modern-css.md](references/mobile-a11y-and-modern-css.md) |
| Authoring Vietnamese copy, diacritics, currency, or bilingual locale guards | [references/vietnamese-conventions.md](references/vietnamese-conventions.md) |
| Reviewing PRs or avoiding regressions (`min-w-0`, `content-visibility`, IME, `fixedOverlaps`) | [references/anti-patterns-and-scar-tissue.md](references/anti-patterns-and-scar-tissue.md) |
| Generating project `DESIGN.md` from brand parameters | [assets/DESIGN.template.md](assets/DESIGN.template.md) |
| Modern CSS primitives (`@starting-style`, 3D tilt, border-beam, touch guards) | [assets/precision-modern-ui.css](assets/precision-modern-ui.css) |
| UI Terminology, 13 Disciplines & 12 Disambiguations SSOT | [assets/terminology.json](assets/terminology.json) |
| Pattern Registry JSON (20 recipes, categories, agent prompts) | [assets/registry.json](assets/registry.json) |
| Copy-ready React + Tailwind v4 recipes (20 total) | [ai-agent-surface.tsx](assets/recipes/ai-agent-surface.tsx), [tactile-controls.tsx](assets/recipes/tactile-controls.tsx), [adaptive-bento-grid.tsx](assets/recipes/adaptive-bento-grid.tsx), [command-palette.tsx](assets/recipes/command-palette.tsx), [cinematic-wordmark.tsx](assets/recipes/cinematic-wordmark.tsx), [motion-primitives.tsx](assets/recipes/motion-primitives.tsx), [admin-surface-patterns.tsx](assets/recipes/admin-surface-patterns.tsx), [loading-system.tsx](assets/recipes/loading-system.tsx), [tactical-3d-canvas.tsx](assets/recipes/tactical-3d-canvas.tsx), [parallax-depth-stage.tsx](assets/recipes/parallax-depth-stage.tsx), [theme-view-transition.tsx](assets/recipes/theme-view-transition.tsx), [editorial-overlays.tsx](assets/recipes/editorial-overlays.tsx), [footer-architectures.tsx](assets/recipes/footer-architectures.tsx), [navigation-chrome.tsx](assets/recipes/navigation-chrome.tsx), [feedback-primitives.tsx](assets/recipes/feedback-primitives.tsx), [accessible-combobox.tsx](assets/recipes/accessible-combobox.tsx), [admin-data-table.tsx](assets/recipes/admin-data-table.tsx), [tabs-and-accordion.tsx](assets/recipes/tabs-and-accordion.tsx), [bottom-sheet.tsx](assets/recipes/bottom-sheet.tsx), [form-validation-kit.tsx](assets/recipes/form-validation-kit.tsx) |

---

## Authoring Workflow

> **Script path note:** `npx skills add` installs this skill to `.agents/skills/precision-lab-ui/scripts/...`, whereas a full repo checkout uses `skills/precision-lab-ui/scripts/...`. Replace `<skill-dir>` below with your installed skill directory.

1. **Initialize Tokens & Design Doc (when starting a project or rebranding):**
   ```bash
   node <skill-dir>/scripts/init-tokens.mjs --brand "Acme Lab" --preset a4-duo --out ./src/styles --design-doc ./DESIGN.md
   ```
   Supported presets: `a4-duo`, `indigo-cyan`, `amber-rose`, `monochrome-ink` (or `--primary` / `--secondary`). Use `--dry-run` to preview.
2. **Load Surface Reference + Recipe:**
   Read only the matching file(s) in `references/` before writing components. Adapt the matching TSX recipe in `assets/recipes/` to your framework.
3. **Static & Multi-Device Live UI Audit:**
   Run the static UI auditor against your target directory:
   ```bash
   node <skill-dir>/scripts/audit-ui.mjs ./src --strict
   ```
   Optionally run multi-device Playwright QA against a running dev/preview server:
   ```bash
   node <skill-dir>/scripts/audit-live.mjs http://localhost:3000 --devices iphone-se,iphone-15,pixel-7,desktop --routes /,/about
   ```
4. **Validate Skill Integrity (when modifying this skill):**
   ```bash
   node <skill-dir>/scripts/validate-skill.mjs
   ```

---

## MCP Tool Routing (12 Tools)

When the `precision-lab-ui` MCP server (`node mcp/server.mjs`) is connected, prefer its tools:

| Tool | Purpose |
| :--- | :--- |
| `get_design_tokens` | Return Obsidian Dark / Crisp Light tokens, auto-contrast foregrounds, and `--spot-rgb`/`--beam-c1`/`--beam-c2` |
| `synthesize_design_direction` | Generate bespoke aesthetic/layout/motion direction, OKLCH palette, WCAG/APCA report, CSS, W3C DTCG JSON, and `designMd` |
| `compile_dtcg_tokens` | Bidirectionally compile W3C DTCG 2025.10 JSON, Tailwind v4 `@theme` CSS, and `DESIGN.md` with WCAG AA & APCA verification |
| `search_pattern_registry` | Search all 20 recipes in `registry.json` by query, category, or aesthetic with agent & framework-adapted starter code (`react`, `vue`, `svelte`, `web-components`) |
| `lookup_ui_terminology` | Reverse-lookup casual English/Vietnamese UI descriptions to canonical terms, 13 disciplines, 12 disambiguations, recipes, and blueprints |
| `scaffold_design_system` | Generate token CSS and `DESIGN.md` for a brand name and preset or custom hex pair |
| `get_component_recipe` | Fetch any of the 20 TSX recipes or 14 reference guides |
| `audit_ui_code` | Run 18 static WCAG 2.2 AA, OKLCH/APCA contrast, accent-foreground, iOS zoom, IME, reduced-motion, and token checks |
| `audit_live_ui` | Run 13 multi-device/preset Playwright layout, CLS, visual regression, overflow, `accent-contrast-aa`, `fixedOverlaps`, and tap-target checks |
| `audit_ux_surface` | Run 18 static rules + deep UX/3D/rAF/`<dialog>` heuristics and return a UX score with `suggestedPatches` |
| `scaffold_mobile_qa` | Generate parameterized Playwright mobile UX config and multi-device spec |
| `get_interaction_blueprint` | Return structured UX/3D/Baseline/Footer blueprints for key interactive surfaces |

---

## Observable Definition of Done

- `DESIGN.md` and token CSS files are generated or aligned with Obsidian Dark / Crisp Light polarity.
- Every interactive control meets 44x44px coarse-pointer targets, `touch-action: manipulation`, and `text-base md:text-sm` inputs, with IME-safe Enter guards.
- Motion, pointer spotlights, 3D tilt, and `rAF` loops are gated behind `(hover: hover)` and `(prefers-reduced-motion: no-preference)`.
- `audit-ui.mjs <targetDir> --strict` exits `0` with zero errors/warnings on the authored UI.
- Zero UI emojis, zero engine jargon in user copy, and zero personal brand leaks in shared templates.
