---
name: precision-lab-ui
description: Design, build, and audit Precision AI Systems Lab UIs with Obsidian Dark and Crisp Light polarity, Swiss editorial discipline, object-first Admin Ops, WCAG 2.2 AA mobile ergonomics, and Vietnamese typography. Use when creating or refactoring web apps, design systems, dashboards, or landing pages in React, Next.js, Vue, Svelte, or HTML/CSS. Not for native mobile SDKs (SwiftUI/Kotlin), 3D WebGL shaders, or backend-only APIs.
when_to_use: Use when scaffolding a Precision Lab design system, building public editorial or admin ops interfaces, adding tactile CSS/motion primitives, or auditing UI code for mobile touch targets, iOS zoom, reduced motion, and emoji/gradient violations.
license: MIT
metadata:
  author: manhquydev
  version: "2.0.1"
---

# Precision Lab UI

**Outcome:** Production-ready web interfaces combining Obsidian Dark / Crisp Light polarity, Swiss editorial restraint, tactile compositor-friendly motion, object-first Admin Ops, and WCAG 2.2 AA mobile ergonomics.

**Authority:** Parameterize every brand via tokens and `DESIGN.md` rather than hardcoding personal names or fixed hex accents. Keep `SKILL.md` as the router; load only the reference files and recipes required by the active surface.

---

## Activation Boundary

- **Use for:** Web design systems, Tailwind v4 `@theme` token setup, public editorial pages, interactive motion primitives, Admin Ops dashboards/forms/modals, bilingual (`vi`/`en`) typography, and static UI audits.
- **Do not use for:** Native iOS/Android UI toolkits (SwiftUI, Jetpack Compose), raw Three.js/GLSL shader pipelines, or backend-only services with no UI surface.

---

## Core Design Law

1. **Dual Polarity:** Default to Obsidian Dark (`#09090B` canvas, `#111115` elevated surface, `#FAFAFA` text, `border-white/10`) and Crisp Light (`#FFFFFF` canvas, `#FAFAFA` elevated surface, `#09090B` text, `#E4E4E7` border).
2. **Brand Parameterization:** Express brand identity through a 135deg dual-stop gradient (`--brand-primary` -> `--brand-secondary`) with dark-mode luminance lift. Never hardcode a personal brand name into shared templates or recipes.
3. **Typography Discipline:** Pair a geometric display face (`Space Grotesk`, `Be Vietnam Pro` fallback), clean sans body (`Inter`), and `JetBrains Mono` (`tabular-nums`) strictly for identifiers, metrics, timestamps, keycaps, and terminal/code blocks.
4. **Zero UI Emojis:** Never render emojis in UI chrome, badges, empty states, or documentation. Use crisp stroke icons (`strokeWidth` 1.6-2) or monospaced keycaps.
5. **No Engine Jargon:** Never expose internal terms (`workflow`, `trigger`, `webhook`, `agent`, `prompt`, `cron`, raw template placeholders, raw JSON) in user-facing copy.
6. **Guardrails Over Bloat:** Prefer 1px hairlines, `tabular-nums`, and Swiss editorial spacing over decorative illustration bloat, floating glassmorphism orbs, or stacked shadows.

---

## Conditional Routing

Load only the reference or asset that matches the current task:

| Condition / Surface | Read or Use |
| :--- | :--- |
| Setting up tokens, CSS custom properties, brand presets, or `DESIGN.md` | [references/design-tokens-and-polarity.md](references/design-tokens-and-polarity.md) |
| Building public marketing/editorial sections, parallax, or tactile motion | [references/public-editorial-and-motion.md](references/public-editorial-and-motion.md) |
| Building admin tables, object detail lenses, forms, modals, or save bars | [references/admin-ux-law.md](references/admin-ux-law.md) |
| Checking mobile touch targets, iOS zoom, `dvh`, `<dialog>`, or CSS `@supports` | [references/mobile-a11y-and-modern-css.md](references/mobile-a11y-and-modern-css.md) |
| Authoring Vietnamese copy, diacritics, currency, or bilingual locale guards | [references/vietnamese-conventions.md](references/vietnamese-conventions.md) |
| Reviewing PRs or avoiding known regressions (hydration, cover-fit, rAF leaks) | [references/anti-patterns-and-scar-tissue.md](references/anti-patterns-and-scar-tissue.md) |
| Generating project `DESIGN.md` from brand parameters | [assets/DESIGN.template.md](assets/DESIGN.template.md) |
| Copy-ready React + Tailwind v4 component recipes | [assets/recipes/command-palette.tsx](assets/recipes/command-palette.tsx), [assets/recipes/cinematic-wordmark.tsx](assets/recipes/cinematic-wordmark.tsx), [assets/recipes/motion-primitives.tsx](assets/recipes/motion-primitives.tsx), [assets/recipes/admin-surface-patterns.tsx](assets/recipes/admin-surface-patterns.tsx), [assets/recipes/loading-system.tsx](assets/recipes/loading-system.tsx) |

---

## Authoring Workflow

> **Script path note:** `npx skills add` installs this skill to `.agents/skills/precision-lab-ui/scripts/...`, whereas a full repo checkout uses `skills/precision-lab-ui/scripts/...`. Replace `<skill-dir>` below with your installed skill directory.

1. **Initialize Tokens & Design Doc (when starting a project or rebranding):**
   Run the token generator with your brand name and preset or custom hex pair:
   ```bash
   node <skill-dir>/scripts/init-tokens.mjs --brand "Acme Lab" --preset a4-duo --out ./src/styles --design-doc ./DESIGN.md
   ```
   Supported presets: `a4-duo`, `indigo-cyan`, `amber-rose`, `monochrome-ink` (or pass `--primary` and `--secondary` hex values). Use `--dry-run` to preview output before writing.
2. **Load Surface Reference + Recipe:**
   Read the relevant file in `references/` before writing components. Adapt the matching TSX recipe in `assets/recipes/` to your framework (each recipe notes Vue/Svelte/vanilla CSS port points).
3. **Static & Live UI Audit:**
   Run the static UI auditor against your target directory:
   ```bash
   node <skill-dir>/scripts/audit-ui.mjs ./src --strict
   ```
   Fix all reported errors (`no-ui-emoji`, `ios-input-zoom`, `forbidden-surface-gradient`) and warnings (`touch-target-44`, `dvh-viewport`, `reduced-motion-guard`, `shadow-stacking`, `no-raw-template-leak`).
   Optionally run the Playwright runtime QA audit against a running dev/preview server:
   ```bash
   node <skill-dir>/scripts/audit-live.mjs http://localhost:3000
   ```
4. **Validate Skill Integrity (when modifying this skill):**
   ```bash
   node <skill-dir>/scripts/validate-skill.mjs
   ```

---

## MCP Tool Routing

When the `precision-lab-ui` MCP server (`node mcp/server.mjs`) is connected, prefer its tools for structured token, recipe, and audit calls:

| Tool | Purpose |
| :--- | :--- |
| `get_design_tokens` | Return Obsidian Dark / Crisp Light tokens and preset palette values (`a4-duo`, `indigo-cyan`, `amber-rose`, `monochrome-ink`) |
| `scaffold_design_system` | Generate token CSS and `DESIGN.md` for a brand name and preset or custom hex pair |
| `get_component_recipe` | Fetch a React + Tailwind v4 recipe (`command-palette`, `cinematic-wordmark`, `motion-primitives`, `admin-surface-patterns`, `loading-system`) |
| `audit_ui_code` | Run static WCAG 2.2 AA, iOS zoom, reduced-motion, and token checks on source files |
| `audit_live_ui` | Run optional Playwright runtime layout, overflow, contrast, and touch-target checks on a live URL |

---

## Observable Definition of Done

- `DESIGN.md` and token CSS files are generated or aligned with Obsidian Dark / Crisp Light polarity.
- Every interactive control meets 44x44px coarse-pointer touch targets, and all inputs use `text-base md:text-sm` (>= 16px on mobile).
- Motion, pointer spotlights, 3D tilt, and rAF loops are gated behind `(hover: hover)` and `(prefers-reduced-motion: no-preference)`.
- `audit-ui.mjs <targetDir> --strict` exits `0` with zero errors/warnings on the authored UI.
- Zero UI emojis, zero engine jargon in user copy, and zero personal brand leaks in shared templates.
