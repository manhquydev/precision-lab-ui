---
name: precision-lab-ui
description: Help users decide, build, and audit website interfaces. For new design or redesign, interview for missing choices before selecting visual direction, layout, tokens, or recipes. Supports web apps, dashboards, landing pages, and focused UI audits with accessibility, mobile, and Vietnamese typography guidance. Not for native mobile SDKs or backend-only work.
when_to_use: Use when scaffolding a Precision Lab design system, building public editorial, Zero-WebGL 3D canvas, or admin ops interfaces, adding tactile CSS/motion/theme-transition primitives, or auditing UI code for mobile touch targets, iOS zoom, IME-safe Enter, reduced motion, and multi-device layout regressions.
license: MIT
metadata:
  author: manhquydev
  version: "6.7.0"
---

# Precision Lab UI

**Outcome:** Web interfaces shaped by the user’s design decisions, with accessible, responsive implementation and evidence from UI checks. Precision Lab styles and components are optional starting points.

**Authority:** Use the project's approved tokens and design brief rather than hardcoding personal names or fixed hex accents. Keep `SKILL.md` as the router; load only the reference files and recipes required by the active surface.

---

## Activation Boundary

- **Use for:** Web design systems, Tailwind v4 `@theme` token setup, public editorial pages, Zero-WebGL 3D Canvas & 2.5D parallax, interactive motion & theme-transition primitives, Admin Ops dashboards/forms/modals, bilingual (`vi`/`en`) typography, and static + multi-device live UI audits.
- **Do not use for:** Native iOS/Android UI toolkits (SwiftUI, Jetpack Compose), raw Three.js/GLSL shader pipelines, or backend-only services with no UI surface.

---

## Quality Rules and Optional Style Defaults

1. **Dual Polarity (optional):** If the user picks Precision Lab polarity, use Obsidian Dark (`#09090B` canvas, `#111115` elevated surface, `#FAFAFA` text, `border-white/10`) and Crisp Light (`#FFFFFF` canvas, `#FAFAFA` elevated surface, `#09090B` text, `#E4E4E7` border). Sync `<meta name="color-scheme">` and `documentElement.style.colorScheme` on every theme change.
2. **Brand Parameterization:** Honor the approved brand, including any gradient direction and stops. The optional Precision Lab gradient uses two stops at 135deg (`--brand-primary` -> `--brand-secondary`) plus `--spot-rgb`, `--beam-c1`, and `--beam-c2`. Never hardcode personal names into shared templates or recipes.
3. **Typography Discipline:** Preserve the approved fonts and verify locale support. For the Precision Lab style, optionally pair a geometric display face (`Space Grotesk`, `Be Vietnam Pro` fallback), clean sans body (`Inter`), and `JetBrains Mono` (`tabular-nums`) strictly for identifiers, metrics, timestamps, keycaps, and terminal/code blocks. Apply `text-wrap: balance` on headings and `text-wrap: pretty` on prose.
4. **Iconography:** Follow the approved design language. The Precision Lab style favors crisp stroke icons (`strokeWidth` 1.6-2) or monospaced keycaps.
5. **No Engine Jargon:** Never expose internal terms (`workflow`, `trigger`, `webhook`, `agent`, `prompt`, `cron`, raw template placeholders, raw JSON) in user-facing copy.
6. **Touch, IME & Top-Layer Safety:** Enforce 44x44px coarse-pointer targets, `touch-action: manipulation`, `text-base md:text-sm` inputs, `isComposing || keyCode === 229` Enter guards, and native `<dialog>` with `closedby="any"`, backdrop pointerdown fallback, and `overscroll-behavior: contain`.

---

## Conditional Routing (14 References, 35 Recipes, 8 Page Blocks)

Load only the reference or asset that matches the current task:

| Condition / Surface | Read or Use |
| :--- | :--- |
| Token CSS and brand presets for the selected Precision Lab dual theme | [references/design-tokens-and-polarity.md](references/design-tokens-and-polarity.md) |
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
| Generating `DESIGN.md` for the selected Precision Lab dual theme | [assets/DESIGN.template.md](assets/DESIGN.template.md) |
| Modern CSS primitives (`@starting-style`, 3D tilt, border-beam, touch guards) | [assets/precision-modern-ui.css](assets/precision-modern-ui.css) |
| UI Terminology, 74 Terms, 13 Disciplines & 15 Disambiguations SSOT | [assets/terminology.json](assets/terminology.json) |
| Pattern Registry JSON (35 recipes, 8 page blocks, agent prompts) | [assets/registry.json](assets/registry.json) |
| Copy-ready React + Tailwind v4 recipes (35 total) | [ai-agent-surface.tsx](assets/recipes/ai-agent-surface.tsx), [tactile-controls.tsx](assets/recipes/tactile-controls.tsx), [adaptive-bento-grid.tsx](assets/recipes/adaptive-bento-grid.tsx), [command-palette.tsx](assets/recipes/command-palette.tsx), [cinematic-wordmark.tsx](assets/recipes/cinematic-wordmark.tsx), [motion-primitives.tsx](assets/recipes/motion-primitives.tsx), [admin-surface-patterns.tsx](assets/recipes/admin-surface-patterns.tsx), [loading-system.tsx](assets/recipes/loading-system.tsx), [tactical-3d-canvas.tsx](assets/recipes/tactical-3d-canvas.tsx), [parallax-depth-stage.tsx](assets/recipes/parallax-depth-stage.tsx), [theme-view-transition.tsx](assets/recipes/theme-view-transition.tsx), [editorial-overlays.tsx](assets/recipes/editorial-overlays.tsx), [footer-architectures.tsx](assets/recipes/footer-architectures.tsx), [navigation-chrome.tsx](assets/recipes/navigation-chrome.tsx), [feedback-primitives.tsx](assets/recipes/feedback-primitives.tsx), [accessible-combobox.tsx](assets/recipes/accessible-combobox.tsx), [admin-data-table.tsx](assets/recipes/admin-data-table.tsx), [tabs-and-accordion.tsx](assets/recipes/tabs-and-accordion.tsx), [bottom-sheet.tsx](assets/recipes/bottom-sheet.tsx), [form-validation-kit.tsx](assets/recipes/form-validation-kit.tsx), [auth-and-settings-flow.tsx](assets/recipes/auth-and-settings-flow.tsx), [pricing-and-booking-trust.tsx](assets/recipes/pricing-and-booking-trust.tsx), [onboarding-and-async-states.tsx](assets/recipes/onboarding-and-async-states.tsx), [upload-and-media-dropzone.tsx](assets/recipes/upload-and-media-dropzone.tsx), [responsive-app-shell.tsx](assets/recipes/responsive-app-shell.tsx), [kpi-and-sparkline-telemetry.tsx](assets/recipes/kpi-and-sparkline-telemetry.tsx), [ai-approval-and-diff-review.tsx](assets/recipes/ai-approval-and-diff-review.tsx), [faceted-filter-and-wizard.tsx](assets/recipes/faceted-filter-and-wizard.tsx), [ai-prompt-composer.tsx](assets/recipes/ai-prompt-composer.tsx), [billing-and-quota-plans.tsx](assets/recipes/billing-and-quota-plans.tsx), [split-pane-triage-inspector.tsx](assets/recipes/split-pane-triage-inspector.tsx), [async-lifecycle-data-view.tsx](assets/recipes/async-lifecycle-data-view.tsx), [progressive-booking-and-form-flow.tsx](assets/recipes/progressive-booking-and-form-flow.tsx), [accessible-chart-and-telemetry.tsx](assets/recipes/accessible-chart-and-telemetry.tsx), [accessible-kanban-and-board.tsx](assets/recipes/accessible-kanban-and-board.tsx) |

---

## Authoring Workflow

> **Script path note:** `npx skills add` installs this skill to `.agents/skills/precision-lab-ui/scripts/...`, whereas a full repo checkout uses `skills/precision-lab-ui/scripts/...`. Replace `<skill-dir>` below with your installed skill directory.

- **Audit-only:** Stay read-only. Go directly to the requested checks and report findings, not a redesign. Do not scaffold, edit, or start a design interview.
- **New design or redesign:** Reuse existing decisions. A complete, explicitly approved brief needs no repeat interview. Otherwise follow the [Design Interview](references/creative-aesthetic-grammar.md#design-interview). Ask one material question at a time. Before approval, do not select a preset or edit files.
- **Focused fix or requested preset:** Stay within scope. Ask only if a new visual decision is needed.
- **Polish an existing web or desktop UI:** Use the [existing UI polish workflow](references/creative-aesthetic-grammar.md#polish-existing-ui) to retain behavior and style decisions, compare a single real workflow, and verify narrow desktop separately from touch.

1. **Scan Brownfield UI & Bootstrap Governance.** For existing repos, run `precision-lab-scan` (`node <skill-dir>/scripts/scan-project.mjs . --doctor` or `--bootstrap --dry-run`) to inventory primitives, component signatures, route shells, `@precision-lab` `components.json` (`/r/base.json`), and readiness. For Precision Lab tokens, live URL extraction, or dual-viewport HTML preview, pass `--polarity <dual|dark-only|light-only>`, `--from-url <url>`, or `creative-engine.mjs --intent "<vibe>" --emit-preview`:
   ```bash
   node <skill-dir>/scripts/init-tokens.mjs --brand "Acme Lab" --preset a4-duo --polarity dual --out ./src/styles --design-doc ./DESIGN.md
   ```
   The command above is only an example for a user-approved preset. Supported presets: `a4-duo`, `indigo-cyan`, `amber-rose`, `monochrome-ink` (or `--primary` / `--secondary`). Use `--dry-run` to preview.
2. **Load Surface Reference + Recipe:**
   Use references and recipes only where they fit the approved design. Adapt any chosen recipe to the project's theme and framework.
3. **Static & Multi-Device Live UI Audit:**
   Run the static UI auditor against your target directory (supports `--format markdown`, `--fix` / `--fix-dry-run`, `--migrate-tokens`, and `--emit-hook claude|cursor|git-pre-commit`):
   ```bash
   node <skill-dir>/scripts/audit-ui.mjs ./src --ux --strict
   ```
   For optional Playwright QA, match `--theme` to the supported modes (`light`, `dark`, or `both`). Example for a light-only site:
   ```bash
   node <skill-dir>/scripts/audit-live.mjs http://localhost:3000 --theme light --devices iphone-se,iphone-15,pixel-7,desktop --routes /,/about
   ```
4. **Validate Skill Integrity & Pilot Evidence:**
   ```bash
   node <skill-dir>/scripts/validate-skill.mjs
   node <skill-dir>/scripts/scan-project.mjs . --pilot-report --pilot-stage pre-approval --pilot-session <id> --format json --out /tmp/plui-pre.json
   node <skill-dir>/scripts/scan-project.mjs . --pilot-report --pilot-stage post-session --pilot-session <id> --pre-approval-snapshot /tmp/plui-pre.json
   ```

---

## MCP Tool Routing (13 Tools)

When the `precision-lab-ui` MCP server (`node mcp/server.mjs`) is connected, use only tools that fit the approved scope. Skip dual-theme scaffolding for a custom or single theme:

| Tool | Purpose |
| :--- | :--- |
| `get_design_tokens` | Return Obsidian Dark / Crisp Light tokens, auto-contrast foregrounds, and `--spot-rgb`/`--beam-c1`/`--beam-c2` |
| `synthesize_design_direction` | Generate bespoke aesthetic/layout/motion direction, OKLCH palette, WCAG/APCA report, CSS, W3C DTCG JSON, and `designMd` |
| `compile_dtcg_tokens` | Bidirectionally compile W3C DTCG 2025.10 JSON, Tailwind v4 `@theme` CSS, `DESIGN.md`, and `web-source` HTML/CSS with WCAG AA & APCA verification |
| `search_pattern_registry` | Search 35 recipes & 8 `registry:block` page blocks in `registry.json` with agent & framework-adapted starter code (`react`, `vue`, `svelte`, `web-components`) |
| `lookup_ui_terminology` | Reverse-lookup casual English/Vietnamese UI descriptions to 74 canonical terms, 13 disciplines, 15 disambiguations, 35 recipes, and blueprints |
| `scaffold_design_system` | Generate token CSS and `DESIGN.md` for a brand name and preset or custom hex pair |
| `get_component_recipe` | Fetch any of the 35 TSX recipes, 8 `registry:block` page blocks, or 14 reference guides |
| `audit_ui_code` | Run 20 static WCAG 2.2 AA, OKLCH/APCA contrast, Tailwind v4, accent-foreground, iOS zoom, IME, reduced-motion, and token checks |
| `audit_live_ui` | Run 13 multi-device/preset Playwright layout, CLS, visual regression, overflow, `accent-contrast-aa`, `fixedOverlaps`, and tap-target checks |
| `audit_ux_surface` | Run 20 static + 32 UX heuristics with UX score, `slopStack`, `suggestedPatches`, `fixDryRun`, `migrateTokens`, and `emitHook` |
| `scaffold_mobile_qa` | Generate parameterized Playwright mobile UX config and multi-device spec |
| `get_interaction_blueprint` | Return structured UX/3D/Baseline/Footer blueprints for key interactive surfaces |
| `scan_project_ui` | Inventory brownfield project primitives, tokens, Tailwind config, and emit `DESIGN.md`/CLAUDE/Cursor/AGENTS rules |

---

## Observable Definition of Done

For an audit-only request, report the checks run, findings and gaps without changing the UI. For authored UI:

- The UI, tokens and any design brief or `DESIGN.md` match the approved theme and only its selected modes.
- Verify contrast, keyboard navigation, visible focus and mobile layout in each supported mode.
- Every interactive control meets 44x44px coarse-pointer targets, `touch-action: manipulation`, and `text-base md:text-sm` inputs, with IME-safe Enter guards.
- Motion, pointer spotlights, 3D tilt, and `rAF` loops are gated behind `(hover: hover)` and `(prefers-reduced-motion: no-preference)`.
- `audit-ui.mjs <targetDir> --strict` exits `0` with zero errors/warnings on the authored UI.
- Zero UI emojis, zero engine jargon in user copy, and zero personal brand leaks in shared templates.
