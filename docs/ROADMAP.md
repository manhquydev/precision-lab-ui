# Precision Lab UI — Roadmap

## Next

- **User-led design pilot:** Help people already using an AI coding assistant move from a rough website brief to a mobile and desktop preview that reflects their decisions. Ask only about unresolved choices; do not pick a preset or write project files before approval. Complete approved briefs skip the interview. Start with the [design interview guide](../skills/precision-lab-ui/references/creative-aesthetic-grammar.md#design-interview) and run cohorts using the [pilot playbook](PILOT.md).
- **Pilot target:** At least four of five opt-in participants reach an approved preview without one-on-one coaching. Track unapproved edits separately (target: none). Synthetic and prompt tests do not count as participants. Start with the skill in existing tools; MCP remains optional.

## Later

- **Interactive Registry Preview:** `/recipes` now includes an active multi-framework (`React`, `Vue`, `Svelte`, `Web Components`) and stage-width workbench preview; revisit expanded registry previews after the pilot identifies what users need most. A standalone website builder remains out of scope for the pilot.

---

## `v6.7.0` — Semantic Token Codemod, `@precision-lab` Base Registry, Accessible Charts & Kanban (Current)

- **Wave 14 (`v6.7.0`):** Added 3 UX heuristics (`29 -> 32`: `touch-hover-only-disclosure`, `destructive-action-unguarded`, `accessible-chart-and-svg`) + `migrateToSemanticTokens` (`--migrate-tokens` / `migrateTokens`), `@precision-lab` `components.json` namespace & `/r/base.json`, `audit-live.mjs --repair-prompt`, Recipes #34–#35 (`accessible-chart-and-telemetry`, `accessible-kanban-and-board`) + Page Block #8 `block-product-analytics-and-kanban` (`71 -> 74` EN/VI terms), and 1-to-1 local/Edge MCP parity (`<11.5KB`).

## `v6.6.0` — Runtime Hydration & Form Critic, Component Signatures & Dual-Viewport Preview

- **Wave 13 (`v6.6.0`):** Added 3 UX heuristics (`26 -> 29`: `unpaired-polarity-surface`, `ssr-hydration-hazard`, `form-submit-hazard`), `extractComponentSignature` (CVA + TS `*Props`) & `routeShell.canonicalRouteExample` in `scan-project.mjs`, `--emit-preview` dual-viewport HTML stage in `creative-engine.mjs` + `/tokens` & `/` QuickStart, Recipe #33 `progressive-booking-and-form-flow` + Page Block #7 `block-booking-and-onboarding-flow` (`69 -> 71` EN/VI terms), and 1-to-1 local/Edge MCP parity (`<11.5KB`).

## `v6.5.0` — Cross-Route Drift Critic, 1-Command `--bootstrap`, `--intent` & Async Lifecycle Workbench

- **Wave 12 (`v6.5.0`):** Added 3 UX heuristics (`23 -> 26`: `rigid-desktop-grid`, `unhandled-async-triad`, `multi-route-layout-drift` + `collectCrossRouteDrift`), 1-command `scan-project.mjs --bootstrap` + `routeShell` discovery + `brand-extractor.mjs --from-url` CLI, bilingual `--intent` synthesis (`recommendDesignIntent` + `/tokens` intent chips), Recipe #32 `async-lifecycle-data-view` + Page Block #6 `block-async-analytics-workbench` (`67 -> 69` EN/VI terms), and 1-to-1 local/Edge MCP parity (`<11.5KB`).

## `v6.4.0` — Context-Aware Anti-Slop Critic, `--hook-stdin`, `--doctor` & Split-Pane Triage Workbench

- **Wave 11 (`v6.4.0`):** Added 4 context-aware anti-slop & `DESIGN.md` drift heuristics (`19 -> 23` UX heuristics) with `precision-lab-ignore` directives and `slopStack` scoring, sub-50ms `--hook-stdin` PostToolUse gate, `scan-project.mjs --doctor` brownfield readiness diagnosis, `primaryArtifact` (`da`) brief grounding, Recipe #31 `split-pane-triage-inspector` + Page Block #5 `block-ops-triage-workbench` (`65 -> 67` EN/VI terms), and `<11.5KB` 1-to-1 local/Edge MCP parity.

## `v6.3.0` — Rules-of-Hooks Guard, `<10.8KB` MCP Diet & Interactive `PageBlocksWorkbench`

- **Wave 10 (`v6.3.0`):** Fixed `website/src/routes/recipes.tsx` Rules-of-Hooks crash (`<RecipeCard>` extraction), added UX Heuristic #19 `react-hook-in-callback` + `--format markdown` in `audit-ui.mjs` (`19` UX heuristics), compressed MCP tool definitions to `<10.8KB` headroom (`10,489` bytes with 1-to-1 Edge parity), shipped interactive `PageBlocksWorkbench` on `/recipes`, and added `validate-skill.mjs --pilot-report` evidence generation.

## `v6.2.0` — Brownfield Brand Extraction, 20-Rule Audit & Full-Page `registry:block` Blueprints

- **Wave 9 (`v6.2.0`):** Web-source brand extractor (`brand-extractor.mjs` / `brand-extractor.ts` + `compile_dtcg_tokens` `web-source` + `/tokens?tab=brief`), MCP Tool #13 `scan_project_ui` (`scanProjectPayloads` + local/Edge parity), 20 static rules + 18 UX heuristics (Tailwind v4 color-wrap/mixed-v3-v4 & WCAG 2.2 `positive-tabindex`/`link-purpose-clarity`), 30 recipes / 65 canonical EN/VI terms (`ai-prompt-composer`, `billing-and-quota-plans`), and 4 full-page `registry:block` blueprints (`block-ai-chat-studio`, `block-saas-landing`, `block-admin-ops-console`, `block-settings-and-billing`) served via `/r/registry.json`, `/r/block-*.json`, and `/recipes`.

## `v6.1.0` — Brownfield Adoption, 1-Command Registry & Deterministic Auto-Fix

- **Wave 8 (`v6.1.0`):** Brownfield project UI scanner (`precision-lab-scan` / `scan-project.mjs`) + `/tokens?tab=brief` `components.json` importer, 1-command shadcn registry `cssVars` & `/r/theme.json`, 16 UX heuristics + deterministic `--fix` / `--emit-hook`, and 28 recipes / 61 canonical EN/VI terms (`ai-approval-and-diff-review`, `faceted-filter-and-wizard`).

## `v6.0.0` — User-led design and reliable audits

- Ask about unresolved choices before applying a visual direction. Respect approved briefs and single-theme requests.
- Reject empty audit targets, check JavaScript modules, and validate MCP HTTP headers. See the [upgrade notes](../CHANGELOG.md#breaking-changes-and-migration) for CI and MCP clients.
- Verify the installed package in a clean consumer, including CLI entry points and MCP resources.
- **Wave 7 Real-World Adoption:** Multi-path `auditPaths`, `--changed`/`--since` incremental git scanning, `--write-baseline`/`--baseline` suppression, 12 UX heuristics (adding `implicit-button-type`, `dead-interactive-link`, `z-index-arms-race`, `unsized-img-cls`), zero-eval `tailwind.config` color extraction + `/tokens?tab=brief` brownfield importer, and 26 recipes / 57 canonical EN/VI terms (`responsive-app-shell`, `kpi-and-sparkline-telemetry`).

---

## `v5.0.0` — Token-Pure Primitives, W3C DTCG 2025.10 Resolver & 18-Rule Audit

- **5 Token-Pure Core Interactive Primitives (`15 -> 20` Recipes, `13 -> 14` References):** Added `accessible-combobox.tsx`, `admin-data-table.tsx`, `tabs-and-accordion.tsx`, `bottom-sheet.tsx`, and `form-validation-kit.tsx` alongside `core-interactive-primitives.md` (`19` MCP resources) with `data-slot`/`data-state` hooks and zero hardcoded polarity hexes.
- **W3C DTCG 2025.10 Resolver & Contrast Diff (`dtcg-compiler.mjs`):** Added `resolveDtcgResolver` (sets, modifiers, `resolutionOrder`, external `$ref`), `resolveDtcgAliases` cycle detection, Tailwind v4 `@theme inline` + `light-dark()` default emission, and `diffDtcgContrast`.
- **18-Rule Static Audit & Hardened Live Playwright Critic:** Added `theme-inline-var`, `img-alt-required`, and `focus-visible-ring` in `audit-ui.mjs`; hardened `audit-live.mjs` with `oklch()`/`color(srgb)` luminance parsing, `--mask-selectors`, `document.fonts.ready` waiting, `reducedMotion` reset, and `position: sticky` overlap detection.
- **Terminology, i18n Cleanup & 6-Locale Parity:** Expanded `terminology.json` to `43` canonical terms (`data-table`, `alert-dialog`), removed the 6 dead `footer_probe*` / `footer_colHealthTitle` keys from `website/messages/{en,vi,es,ja,ko,zh}.json` and `website/src/lib/i18n.ts`, fixed `DocsOverview.tsx` dynamic `SYSTEM_COUNTS.recipes`, and aligned all 6-locale docs and test suites.

---

## `v4.1.0` — 5-Archetype Footer System, Foundational Chrome & Reverse-Lookup UI Glossary

- **5-Archetype Footer System & Website Upgrade:** Replaced the raw `"Kiểm tra Edge Health"` column in `EditorialFooter.tsx` with an Ecosystem/Resources column and moved `/api/health` to a compact `StatusPill` with click-to-inspect Popover in the bottom Legal bar; added `footer-architectures.tsx` (`saas-multi-column`, `dev-platform-docs`, `editorial-monolith`, `minimal-app-utility`, `commerce-trust`) and expanded `editorial-footer-architecture.md` + `get_interaction_blueprint` (`10` blueprints).
- **Foundational Navigation & Feedback Chrome (`12 -> 15` Recipes):** Added `navigation-chrome.tsx` (`SkipToContent`, `BackToTop`, `Breadcrumbs`, `ScrollSpyToc`, `Pagination`) and `feedback-primitives.tsx` (`ToastProvider`, `ToastRegion`, `useToast`, `Tooltip`, `Popover`, `EmptyState`, `CopyCodeButton`) plus `navigation-and-feedback-chrome.md` (`13` references), dogfooded across `LayoutShell.tsx`, `docs.$slug.tsx`, `recipes.tsx`, and `glossary.tsx`.
- **Reverse-Lookup UI Terminology & 13 Design Disciplines:** Added `terminology.json` SSOT (`41` canonical terms, `12` disambiguation matrices, `13` discipline profiles across UI, UX, IA, IxD, A11y, AX, Design Tokens, Visual Hierarchy, Laws of UX, Motion, Content Design, Performance UX, DX), MCP tool #12 `lookup_ui_terminology` (local stdio + edge `/mcp` parity), `precision-lab://terminology` resource (`18` total), and the interactive `/glossary` route across all 6 locales.

---

## `v4.0.0` — Autonomous Design-to-Verified-UI Pipeline

- **W3C DTCG 2025.10 Bidirectional Compiler (`compile_dtcg_tokens`):** Zero-dependency bidirectional compiler between W3C DTCG 2025.10 JSON (`$schema: "https://tr.designtokens.org/format/"`), Tailwind v4 `@theme` CSS, and `DESIGN.md` with WCAG AA & APCA Lc verification.
- **Multi-Framework Pattern Adapters (`search_pattern_registry` & `/r/{slug}.json?framework=`):** Framework-tailored prompts and idiomatic starter code for `react`, `vue` (`<script setup lang="ts">`), `svelte` (Svelte 5 `$props()`), and `web-components` (native `HTMLElement`), synced 1-to-1 between stdio MCP and Edge MCP (`11` tools).
- **OKLCH/APCA Palette Contrast & Live Visual Regression:** Static Rule #15 (`oklch-apca-palette-contrast`) in `audit-ui.mjs`, plus Live Checks #12 (`cls-threshold`) & #13 (`visual-regression` with pure-Node `zlib` PNG decoding) in `audit-live.mjs`.
- **Closed-Loop Auto-Remediation (`audit_ux_surface`):** Structured `suggestedPatches` (`file`, `line`, `rule`, `severity`, `replacementHint`, `patchExample`) returned alongside `remediation`.
- **6-Locale Paraglide JS i18n (`en`, `vi`, `zh`, `ja`, `ko`, `es`):** Extended compile-time i18n with Korean and Spanish catalogs at 100% key and placeholder parity.

---

## `v3.3.0` — Remote MCP, Public shadcn Registry & 4-Locale Paraglide i18n

- **Remote Streamable HTTP MCP:** Expose the full 10-tool, 15-resource, 6-prompt MCP server over Streamable HTTP at `https://precision-lab-ui.manhquydev.workers.dev/mcp` alongside local stdio `mcp/server.mjs`.
- **Public shadcn-compatible Registry:** Serve `/r/registry.json` and `/r/{slug}.json` endpoints generated from the single-source-of-truth `registry.json` and `INTERACTION_BLUEPRINTS` export in `mcp/tools.mjs`.
- **Paraglide JS 4-Locale i18n (`en`, `vi`, `zh`, `ja`):** Compile-time message catalogs with 100% JSON key parity, CJK font fallbacks (`Noto Sans SC` / `Noto Sans JP`), `line-height: 1.8+`, IME-safe Enter guards (`isComposing || keyCode === 229`), and zero UI emojis.

---

## `v3.2.0` — Philosophy, Single Source of Truth Registry & Pattern Discovery

- **Product Philosophy & Anti-Scope:** Publish `docs/PHILOSOPHY.md` and `docs/ROADMAP.md` locking the 3-pillar AI Design Operating System for Web direction.
- **Single Source of Truth (`registry.json`):** Introduce `skills/precision-lab-ui/assets/registry.json` unifying live counts, categories (`ai-agent`, `controls`, `motion-3d`, `editorial-ops`), tags, aesthetic compatibility, and stack-agnostic `agentPrompt` blocks across all 12 recipes.
- **3 New Production Recipes (9 -> 12):**
  - `ai-agent-surface.tsx`: Streaming AI message card, reduced-motion-safe thinking indicator, tool-call trace pills, and inline citations.
  - `tactile-controls.tsx`: Compositor-sliding segmented control, animated `tabular-nums` budget/confidence meter, accessible `role="switch"` toggle, and feedback pill.
  - `adaptive-bento-grid.tsx`: Asymmetric `2x2` / `2x1` / `1x1` Bento Feature Matrix driven purely by semantic CSS variables.
- **Dynamic `DESIGN.md` + Registry MCP Surface:**
  - Extend `synthesizeDesignDirection()` to emit a bespoke `designMd` string for every archetype, layout grammar, and motion tier.
  - Add MCP Tool #10 `search_pattern_registry` with agent-targeted prompt formatting (`generic`, `claude`, `codex`, `cursor`, `antigravity`).
  - Expose `precision-lab://registry/json` as an MCP resource.
- **Anti-Drift Test Suite:** Enforce 1-to-1 parity between `registry.json`, `.tsx` recipe files, `package.json`, `SKILL.md`, and live MCP/audit counts.
