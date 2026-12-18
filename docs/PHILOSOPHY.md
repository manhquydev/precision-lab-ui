# Precision Lab UI — Product Philosophy & North Star

## North Star: AI Design Operating System for Web

Precision Lab UI is not a generic component library and not a passive style guide. It is an **AI Design Operating System for Web** that closes the loop between **creative taste**, **agent-executable patterns**, and **objective engineering verification**.

Every AI coding agent can emit working JSX, yet most AI-generated interfaces collapse into the same rounded-card, low-contrast, desktop-only boilerplate. Precision Lab UI prevents that failure mode by separating **Layer 2 Creative Design Axes** (what makes a product feel authored and memorable) from **Layer 1 Invariant Engineering Laws** (what keeps it accessible, fast, and regression-free on real mobile hardware).

---

## The Three Pillars

### Pillar 1: Creative Taste Engine
- **6 Aesthetic Archetypes:** `swiss-editorial`, `neo-brutalist`, `warm-organic`, `spatial-bento`, `high-craft-monochrome`, and `kinetic-typographic`.
- **5 Layout Grammars:** `editorial-monograph`, `bento-modular`, `asymmetric-split`, `dashboard-workbench`, and `narrative-scroll`.
- **5 Motion Archetypes:** `calm-zero-motion`, `tactical-canvas-2d`, `css-3d-micro-tilt`, `parallax-depth-2_5d`, and `kinetic-type-choreography`.
- **OKLCH + W3C DTCG Tokens:** Gamut-clamped OKLCH color synthesis for Obsidian Dark and Crisp Light polarities, exported simultaneously as CSS custom properties and W3C Design Tokens Community Group (`dtcgTokens`) JSON.
- **Dynamic Multi-Aesthetic `DESIGN.md`:** `synthesizeDesignDirection()` emits a bespoke, portable `DESIGN.md` tailored to the brand, domain, archetype, layout grammar, and motion tier—actively countering AI-slop cookie-cutter defaults.

### Pillar 2: Agent-First Pattern Registry
Adapted from the best ideas in **DesignBookmark Motion** (visual behavior recipes), **shadcn Registry** (single-source machine-readable catalog), and **NameThatUI** (reverse-lookup component terminology):
- **Single Source of Truth (`registry.json` & `terminology.json`):** Canonical manifests drive the MCP server (`search_pattern_registry`, `lookup_ui_terminology`, `precision-lab://registry/json`, `precision-lab://terminology`), skill documentation, and web workbench.
- **Stack-Agnostic Behavior Prompts:** Every pattern ships with a concise `Copy for Claude / Codex / Agent` behavior prompt describing layout invariants, compositor-only motion, and accessibility constraints—usable in React, Next.js, Vue, Svelte, or vanilla HTML/CSS.
- **Executable React 19 + Tailwind v4 References:** 35 production-tested, token-pure `.tsx` reference recipes plus 8 full-page `registry:block` blueprints (including 5 core interactive primitives, 5-archetype `FooterSystem`, WCAG `navigation-chrome`, `feedback-primitives`, `auth-and-settings-flow`, `pricing-and-booking-trust`, `onboarding-and-async-states`, `upload-and-media-dropzone`, `responsive-app-shell`, `kpi-and-sparkline-telemetry`, `ai-approval-and-diff-review`, `faceted-filter-and-wizard`, `ai-prompt-composer`, `billing-and-quota-plans`, `split-pane-triage-inspector`, `async-lifecycle-data-view`, `progressive-booking-and-form-flow`, `accessible-chart-and-telemetry`, and `accessible-kanban-and-board`) that pass `--strict` static auditing out of the box.
- **Bilingual Reverse-Lookup Glossary & 13 Disciplines:** `terminology.json` maps 74 canonical UI elements (100% 35/35 recipe coverage), 15 classic "vs." disambiguations, and 13 cross-discipline profiles (`UI`, `UX`, `IA`, `IxD`, `A11y`, `AX`, `Design Tokens`, `Visual Hierarchy`, `Laws of UX`, `Motion`, `Content Design`, `Performance UX`, `DX`) from everyday English/Vietnamese descriptions directly to `recipeSlug` and `blueprintSurface`.

### Pillar 3: Objective Engineering Critic
- **Non-Negotiable Contrast:** WCAG 2.2 AA (>= 4.5:1 normal, >= 3.0:1 large) and APCA-W3 Lc verification with automatic `--brand-foreground` and `--on-brand-gradient` ink selection.
- **Mobile & Touch Ergonomics:** >= 44x44px coarse-pointer touch targets, `touch-action: manipulation`, >= 16px inputs (`text-base md:text-sm`) to prevent iOS Safari auto-zoom, and `dvh` viewport discipline.
- **Vietnamese & IME Safety:** `isComposing || keyCode === 229` Enter-submit guards and diacritic-safe line-height/font stacks (`Be Vietnam Pro` / `Space Grotesk` / `Inter`).
- **iOS `WKWebView` GPU/VRAM Budgets:** Zero mobile `backdrop-blur` on large/stacked surfaces, `@layer components` `<dialog>` surface isolation, compositor-only animations (`transform`, `opacity`), and strict `prefers-reduced-motion` fallbacks.
- **Automated Enforcement:** **20 static rules** + **32 UX heuristics** (`audit-ui.mjs`, supporting multi-path, `--changed`/`--since`, `--hook-stdin`, `--write-baseline`/`--baseline`, `--fix`/`--fix-dry-run`, `--migrate-tokens`, `--format markdown`, and `--emit-hook`) + **13 multi-device Playwright checks** (`audit-live.mjs`, including `cls-threshold`, `visual-regression`, `--mask-selectors`, `--repair-prompt`, and `<dialog>` `::backdrop` contrast/polarity auditing) exposed over CLI and **13 MCP tools** (`19` resources, `6` prompts, `10` interaction blueprints, `14` canonical references), plus brownfield UI scanning & governance bootstrap (`precision-lab-scan --bootstrap` & `scan_project_ui`).

---

## Explicit Anti-Scope: What We Deliberately Never Build

Precision Lab UI is **Web-First** and **framework-agnostic** at the token, prompt, and audit layers:
1. **No Native Mobile SDKs:** No SwiftUI, UIKit, Jetpack Compose, or React Native runtime wrappers.
2. **No Heavy WebGL / Three.js Game Engines:** No shader graphs, physics engines, or multi-megabyte 3D asset pipelines; depth is achieved with Zero-WebGL Canvas 2D and CSS 3D transforms.
3. **No Root npm Runtime Dependencies:** Root `package.json` strictly maintains **0 runtime and 0 dev dependencies** (pure Node >= 20 ESM) so the CLI, token engine, static auditor, and MCP server install and boot instantaneously anywhere.

---

## Benchmark Matrix (`ak-xia` Competitive Positioning)

| System / Reference | Core Strength | Gap Closed by `precision-lab-ui` |
| :--- | :--- | :--- |
| **DesignBookmark Motion** | Curated tactile micro-interaction inspiration & motion feel | Adds machine-readable `registry.json`, stack-agnostic agent prompts, and automated reduced-motion/compositor enforcement |
| **shadcn MCP / Registry** | Canonical JSON registry & copy-paste React/Tailwind primitives | Adds 6 aesthetic archetypes beyond one default look, OKLCH dual-polarity auto-contrast, 8 full-page `registry:block` blueprints, and built-in static + Playwright QA |
| **21st.dev** | Broad community component marketplace | Replaces inconsistent third-party quality with strict 20-rule static audit, 44px mobile ergonomics, and zero-dependency MCP delivery |
| **`DESIGN.md` / getdesign** | Human/agent-readable design direction documents | Upgrades static templates into dynamic OKLCH-synthesized `DESIGN.md` paired with W3C DTCG JSON and contrast proofs |
| **Motion Primitives** | Focused React motion building blocks | Adds compositor-only / `WKWebView` VRAM budgets, `(hover: hover)` gating, and non-React prompt portability |
| **Shopify Polaris** | Mature enterprise admin ergonomics & accessibility rigor | Generalizes object-first Admin Ops + editorial/spatial archetypes without locking teams into a single commerce React package |
| **NameThatUI** | Visual reverse-lookup dictionary for everyday UI descriptions & AI prompt snippets | Delivers an open MIT bilingual EN/VI SSOT (`terminology.json`) wired directly to MCP tool #12 (`lookup_ui_terminology`), 13 beyond-UI/UX disciplines, 15 disambiguations, 74 terms across all 35 recipe slugs, and live dual-polarity `/glossary` |

---

## 2026 Real-World AI-UI User Persona & Pain-Point Matrix

| Persona | Primary Pain Point in AI-Generated UI | Precision Lab UI `v6.7.0` Solution |
| :--- | :--- | :--- |
| **Vibe-Coding Founder** | Knows the product vibe ("like Linear ops" or "warm local bookshop"), not CSS hex/archetype jargon; gets generic SaaS purple cards. | Natural-language `--intent` (`recommendDesignIntent` / `synthesize_design_direction`) + `--emit-preview` renders a 375px + 1440px HTML stage before touching files. |
| **Brownfield Full-Stack Dev** | Existing Next.js/Vite repo lacks `DESIGN.md`, hooks, component signatures, `@precision-lab` registry wiring, and consistent route shells. | `precision-lab-scan --bootstrap` (`--dry-run` / `--doctor`) inventories `components.json` (`/r/base.json`), CVA/TS `componentSignatures`, and `routeShell`, while `--migrate-tokens` converts hardcoded neutral Tailwind colors to semantic CSS variables. |
| **Design-Systems / Staff Engineer** | Separate AI sessions drift across sibling routes, hide touch actions behind hover, or ship inaccessible charts/boards. | 32 UX heuristics (`touch-hover-only-disclosure`, `destructive-action-unguarded`, `accessible-chart-and-svg`, `multi-route-layout-drift`) + `audit-live.mjs --repair-prompt` enforce runtime & cross-route parity. |
| **Rebrand / Agency Builder** | Needs to extract real brand tokens from an existing live site without manual DevTools copying. | SSRF-guarded `brand-extractor.mjs --from-url` parses HTML/CSS/DevTools into WCAG/APCA-verified `@theme inline` CSS and `DESIGN.md`. |
