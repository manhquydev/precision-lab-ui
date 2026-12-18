# Changelog

All notable changes to `precision-lab-ui` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- **Tailwind v4 `@layer` Cascade & Token Alias Unification:**
  - Wrapped `precision-modern-ui.css` and `precision-tokens.css` primitives in `@layer base` / `@layer components` with opaque `<dialog>` defaults (`background-color: var(--surface-elevated)` / `var(--surface-canvas)`, `color: var(--text-primary)`) and desktop-gated mobile drawer `::backdrop` blur.
  - Unified full CSS color aliases (`--background`, `--card`, `--popover`, `--muted`, `--border`, etc.) in `@theme inline` and `dtcg-compiler.mjs` instead of bare v3 HSL channel triplets.
- **Static, Live & Scaffold Auditor Guards:**
  - Extended `tailwind-mixed-v3-v4` to detect unlayered `background: transparent` resets overriding Tailwind v4 `@layer utilities`, and extended `tailwind-v4-color-wrap` to catch bare v3 HSL channel triplets used directly as CSS colors (`audit-ui.mjs` and `website/src/lib/audit-engine.ts`).
  - Added mobile drawer probing and `::backdrop`-composited `dialog[open]` `theme-polarity` & `accent-contrast-aa` checks in `audit-live.mjs`, plus opaque `<dialog>` and `Escape`/close-button fixes in `scaffold_mobile_qa` (`mcp/tools.mjs`).
- **Website Surface & Style Parity:**
  - Aligned opaque `<dialog>` surfaces, styles, and edge parity across `LayoutShell.tsx`, `CommandPalette.tsx`, `docs.$slug.tsx`, `website/src/styles/*`, and synced `website/src/generated/content.ts`.

## [6.7.0] - 2026-12-17

### Added

- **Semantic Token Migration Codemod & Critic Expansion (`29 -> 32` UX Heuristics):**
  - Added `migrateToSemanticTokens` (`--migrate-tokens` CLI flag on `audit-ui.mjs`, `migrateTokens` on `audit_ux_surface`, and AuditSandbox codemod preview) plus Tailwind v4 color-wrap unwrapping in `applySafeUiFixes`.
  - Added 3 UX heuristics (`touch-hover-only-disclosure`, `destructive-action-unguarded`, `accessible-chart-and-svg`) in `skills/precision-lab-ui/scripts/ux-heuristics.mjs`, `audit-ui.mjs`, and `website/src/lib/audit-engine.ts` with 6-locale remediation hints.
- **`@precision-lab` `components.json` Bootstrap, `/r/base.json` & Live Browser Repair Prompt:**
  - Added `buildShadcnBaseRegistryItem` in `shadcn-registry.mjs` and `website/src/lib/shadcn-registry-vars.ts`, served via `/r/base.json` in `website/src/routes/r.$slug.ts`, and wired `@precision-lab` into `components.json` during `scan-project.mjs --bootstrap`.
  - Added `LIVE_REMEDIATION`, `buildLiveAiRepairPrompt`, and `--repair-prompt` / `--format markdown` in `audit-live.mjs`.
- **Accessible Chart & Kanban Recipes (`33 -> 35` Recipes, `7 -> 8` Page Blocks, `71 -> 74` Terms):**
  - Added Recipe #34 `accessible-chart-and-telemetry` (`AccessibleChartAndTelemetryDemo`) and Recipe #35 `accessible-kanban-and-board` (`AccessibleKanbanAndBoardDemo`) with 4-framework adapters (`react`, `vue`, `svelte`, `web-components`).
  - Added Page Block #8 `block-product-analytics-and-kanban` (`Product Analytics & Kanban Operations Workbench`) and 3 EN/VI terms (`accessible-data-chart`, `kanban-board`, `token-codemod`).

### Changed

- **MCP Local + Edge 1-to-1 Parity (`< 11.5KB` Schema Diet) & Registry Origin:** Wired `migrateTokens` on `audit_ux_surface` in `mcp/tools.mjs` and `website/src/server/edge-mcp.ts`, and aligned `buildShadcnRegistryIndex()` `homepage` to `REGISTRY_ORIGIN`.

## [6.6.0] - 2026-12-17

### Added

- **Runtime Hydration, Polarity Pairing & Form Submit Critic (`26 -> 29` UX Heuristics):**
  - Added `unpaired-polarity-surface`, `ssr-hydration-hazard`, and `form-submit-hazard` in `skills/precision-lab-ui/scripts/ux-heuristics.mjs`, `audit-ui.mjs`, and `website/src/lib/audit-engine.ts` with 6-locale remediation hints in `website/src/components/audit/audit-copy.ts`.
- **Component Signature & Canonical Route Extraction:**
  - Added `extractComponentSignature` (CVA multi-axis + TypeScript `*Props` up to 8 props, capped at 25 components) and `routeShell.canonicalRouteExample` in `skills/precision-lab-ui/scripts/scan-project.mjs` and `website/src/lib/project-scanner.ts`.
- **Dual-Viewport HTML Preview (`--emit-preview`) & Progressive Booking Flow:**
  - Added `renderDualViewportPreviewHtml` (`--emit-preview` CLI flag on `creative-engine.mjs` and `emitPreviewHtml` on `synthesize_design_direction`) plus `/tokens` preview and `/` QuickStart CLI updates.
  - Added Recipe #33 `progressive-booking-and-form-flow` (`ProgressiveBookingAndFormFlowDemo`), Page Block #7 `block-booking-and-onboarding-flow`, and 2 EN/VI terms (`dual-viewport-preview`, `progressive-form-stepper`; `69 -> 71` terms).

### Changed

- **MCP Local + Edge 1-to-1 Parity (`< 11.5KB` Schema Diet):** Wired `emitPreviewHtml` on `synthesize_design_direction`, `componentSignatures` + `routeShell.canonicalRouteExample` on `scan_project_ui`, and all 29 UX heuristics on `audit_ux_surface` in `mcp/tools.mjs` and `website/src/server/edge-mcp.ts`.

## [6.5.0] - 2026-12-17

### Added

- **Cross-Route Drift, Mobile Grid & Async Triad Critic (`23 -> 26` UX Heuristics):**
  - Added `rigid-desktop-grid`, `unhandled-async-triad`, and `multi-route-layout-drift` (including `collectCrossRouteDrift` and `parseDesignContract` `pageMaxWidth`/`pageShell` extraction) in `skills/precision-lab-ui/scripts/ux-heuristics.mjs`, `audit-ui.mjs`, and `website/src/lib/audit-engine.ts`.
  - Updated `website/src/components/audit/AuditSandbox.tsx` 3-file batch sample and `audit-copy.ts` 6-locale remediation hints (zero emojis).
- **1-Command Governance Bootstrap (`--bootstrap`), Route-Shell Discovery & Live Brand Extraction (`--from-url`):**
  - Added `planProjectUiBootstrap` / `bootstrapProjectUiGovernance` (`--bootstrap`, `--dry-run`, `--force`) and `routeShell` discovery (`Page Composition & Async State Contract`) in `skills/precision-lab-ui/scripts/scan-project.mjs` and `website/src/lib/project-scanner.ts`.
  - Added SSRF-safe `--from-url` / `--file` live HTML/CSS/DevTools token extraction CLI in `skills/precision-lab-ui/scripts/brand-extractor.mjs`.
- **Natural-Language Intent Synthesis (`--intent`) & Async Lifecycle Data View:**
  - Added `recommendDesignIntent` (`--intent` CLI flag, `intent` parameter on `synthesize_design_direction`, and `/tokens` intent chips in `TokensWorkbench.tsx` & `brief-builder.ts`).
  - Added Recipe #32 `async-lifecycle-data-view` (`AsyncLifecycleDataViewDemo`), Page Block #6 `block-async-analytics-workbench`, and 2 EN/VI terms (`async-state-triad`, `route-layout-shell`; `67 -> 69` terms).

### Changed

- **MCP Local + Edge 1-to-1 Parity (`< 11.5KB` Schema Diet):** Wired `intent` on `synthesize_design_direction`, `bootstrapPlan` on `scan_project_ui`, and all 26 UX heuristics on `audit_ux_surface` in `mcp/tools.mjs` and `website/src/server/edge-mcp.ts`.

## [6.4.0] - 2026-12-17

### Added

- **Context-Aware Anti-Slop Critic & `DESIGN.md` Drift (`19 -> 23` UX Heuristics):**
  - Added `ai-placeholder-copy-leak`, `decorative-blur-orb-spam`, `gradient-heading-clip`, and `design-contract-drift` in `skills/precision-lab-ui/scripts/ux-heuristics.mjs` and `website/src/lib/audit-engine.ts`.
  - Added `parseIgnoreDirectives` (`precision-lab-ignore-file` / `precision-lab-ignore`), `parseDesignContract`, and `computeSlopStack` (`slopStack`, `templateSlopRisk`), plus `designDoc` support on `audit_ux_surface`.
- **Sub-50ms PostToolUse `--hook-stdin` Mode:**
  - Added `--hook-stdin` to `skills/precision-lab-ui/scripts/audit-ui.mjs` to read Claude/Cursor PostToolUse JSON from `stdin` and exit `2` on strict slop/drift violations.
- **Brownfield UI Readiness Doctor (`--doctor`):**
  - Added `diagnoseProjectUiReadiness` (`--doctor` CLI flag and `doctor` boolean on `scan_project_ui`) scoring `DESIGN.md`, agent guardrails, realtime hooks, token architecture, and primitive inventory.
- **Domain-Artifact Grounding & Split-Pane Triage Pattern:**
  - Added `primaryArtifact` (`da` URL param) in `website/src/components/tokens/brief-builder.ts` and `TokensWorkbench.tsx`.
  - Added Recipe #31 `split-pane-triage-inspector` (`SplitPaneTriageInspectorDemo`), Page Block #5 `block-ops-triage-workbench`, and 2 EN/VI terms (`split-pane-inspector`, `triage-queue`; `65 -> 67` terms).

## [6.3.0] - 2026-12-16

### Added

- **Heuristic #19 `react-hook-in-callback` & Markdown Audit Report (`--format markdown`):**
  - Added `react-hook-in-callback` (severity `error`) in `skills/precision-lab-ui/scripts/ux-heuristics.mjs` and `website/src/lib/audit-engine.ts` (`18 -> 19` UX heuristics) with 6-locale remediation hints in `website/src/components/audit/audit-copy.ts`.
  - Added `--format markdown` (`formatMarkdownReport`) in `skills/precision-lab-ui/scripts/audit-ui.mjs` for PR comments and CI summaries.
- **Interactive `PageBlocksWorkbench` & `--pilot-report`:**
  - Added `website/src/components/recipes/PageBlocksWorkbench.tsx` with interactive block tabs, Full/Tablet/Mobile viewport stage, 4 live block previews, multi-framework code/prompt inspector, and clickable `registryDependencies`.
  - Added `validate-skill.mjs --pilot-report` to emit structured pilot readiness evidence in `docs/PILOT.md`.

### Changed

- **MCP Context Diet (`< 10.8KB`):** Compressed `TOOL_DEFINITIONS` (`mcp/tools.mjs`) and `EDGE_TOOL_DEFINITIONS` (`website/src/server/edge-mcp.ts`) to `10,489` bytes while preserving 1-to-1 schema parity.

### Fixed

- **React Rules-of-Hooks Crash in `website/src/routes/recipes.tsx`:** Extracted `<RecipeCard>` so `useState` is never called inside `.map()` callbacks.

## [6.2.0] - 2026-12-16

### Added

- **MCP Tool #13 `scan_project_ui` & Web-Source Brand Extractor (`brand-extractor`):**
  - Added `skills/precision-lab-ui/scripts/brand-extractor.mjs` and `website/src/lib/brand-extractor.ts` (`extractBrandTokensFromWebSource`) to extract brand hexes, fonts, polarity, and WCAG contrast repairs from raw HTML, legacy CSS, and computed-styles JSON, wired into `compile_dtcg_tokens` (`inputFormat: "web-source"` + auto-detect) and `/tokens?tab=brief`.
  - Added `scanProjectPayloads` (`scan-project.mjs` + `website/src/lib/project-scanner.ts`) and MCP Tool #13 `scan_project_ui` across local stdio (`mcp/tools.mjs`) and Edge MCP (`/mcp`).
- **20 Static Rules & 18 UX Heuristics:**
  - Added Tailwind v4 color-wrap / mixed-v3-v4 and WCAG 2.2 `positive-tabindex` / `link-purpose-clarity` guards in `audit-ui.mjs`, `ux-heuristics.mjs`, and `website/src/lib/audit-engine.ts` (`18 -> 20` static rules, `16 -> 18` UX heuristics).
- **30 Recipes, 4 Full-Page `registry:block` Page Blocks & 65 Canonical EN/VI Terms:**
  - Added `ai-prompt-composer.tsx` and `billing-and-quota-plans.tsx` (`28 -> 30` recipes) with 4-framework parity and live `/recipes` demos.
  - Added `skills/precision-lab-ui/scripts/page-blocks.mjs` (`4` `registry:block` blueprints: `block-ai-chat-studio`, `block-saas-landing`, `block-admin-ops-console`, `block-settings-and-billing`) served via `search_pattern_registry`, `get_component_recipe`, `/r/registry.json`, `/r/block-*.json`, and `/recipes`.
  - Expanded `terminology.json` (`61 -> 65` canonical EN/VI terms: `prompt-composer`, `context-budget-meter`, `usage-quota-meter`, `billing-plan-switcher`).

## [6.1.0] - 2026-12-16

### Added

- **Brownfield Project UI Scanner (`precision-lab-scan`) & `components.json` Importer:**
  - Added `skills/precision-lab-ui/scripts/scan-project.mjs` (`scanProjectUi`, `formatAntiReinventionRules`) to inspect `package.json`, `components.json`, existing UI primitives, and CSS/Tailwind tokens without `eval`, emitting anti-reinvention guardrails for `DESIGN.md`, `CLAUDE.md`, `.cursor/rules`, and `AGENTS.md`.
  - Added `website/src/lib/components-json-importer.ts` and wired `components.json` inventory parsing into `/tokens?tab=brief` and `scaffold_design_system` (`scanProjectDir` / `componentsJson`).
- **1-Command shadcn Registry `cssVars` & `/r/theme.json`:**
  - Added `skills/precision-lab-ui/scripts/shadcn-registry.mjs` and `website/src/lib/shadcn-registry-vars.ts` (`buildShadcnCssVars`, `buildShadcnThemeRegistryItem`) with clean `--`-free keys and WCAG AA contrast across all 4 presets and polarity modes, wired into `/r/$slug` and `buildShadcnRegistryItem`.
- **16 UX Heuristics, Deterministic `--fix` & Agent Hooks (`--emit-hook`):**
  - Added 4 UX heuristics (`arbitrary-color-drift`, `unwrapped-wide-table`, `form-autocomplete-wiring`, `fixed-bottom-safe-area`) in `ux-heuristics.mjs` and `website/src/lib/audit-engine.ts` (`12 -> 16` UX heuristics).
  - Added `applySafeUiFixes` (`--fix`, `--fix-dry-run`) and `generateAgentHookConfig` (`--emit-hook claude|cursor|git-pre-commit`) across CLI, `/audit` sandbox, and `audit_ux_surface` MCP tool (`fixDryRun`, `emitHook`).
- **28 Recipes & 61 Canonical EN/VI Terms:**
  - Added `ai-approval-and-diff-review.tsx` and `faceted-filter-and-wizard.tsx` (`26 -> 28` recipes) with 4-framework adapter parity and live interactive demos in `/recipes`.
  - Expanded `terminology.json` (`57 -> 61` canonical EN/VI terms) with full 28/28 recipe coverage.

## [6.0.0] - 2026-12-15

### Breaking changes and migration

- **Static audits:** Scanning zero supported files now exits `1` with `passed: false`, even without `--strict`. In CI, skip optional workspaces explicitly, check ignore patterns, or target a generated directory directly. Do not suppress all exit codes: errors and strict warnings still fail the job. Both CLI and web audits now inspect `.mjs` and `.cjs` modules.
- **Local MCP (stdio):** When a `targetPath` yields no supported files, `audit_ui_code` and `audit_ux_surface` return `isError: true` without `structuredContent`. Check `isError` before reading findings or scores. An empty scan is not a successful audit.
- **HTTP clients upgrading to this server:** POST one JSON-RPC request or notification at a time. For `2026-07-28`, match `MCP-Protocol-Version` to `params._meta["io.modelcontextprotocol/protocolVersion"]` and `Mcp-Method` to the method. For `tools/call`, `prompts/get` and `resources/read`, mirror the name or resource URI in `Mcp-Name` using the [transport encoding rules](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http). Legacy `2025-06-18` and `2025-11-25` clients can still negotiate via `initialize` without a header; send the negotiated version header thereafter.

### Changed

- The skill and design prompts ask about unresolved design choices rather than silently choosing a preset. For unattended workflows provide the approved brief, or an explicit preset or aesthetic and domain.
- The package includes the runtime, skill, provider manifests and documentation, not the website, CI or test tree. Use the repository for development.

### Fixed

- Installed CLI and MCP entry points run through symlinks. The local MCP server drains queued replies on end of input instead of truncating stdout.

## [5.0.0] - 2026-12-13

### Added
- **5 Token-Pure Core Interactive Primitive Recipes (`15 -> 20`) & Reference #14 (`13 -> 14`):**
  - Added `accessible-combobox.tsx` (WAI-ARIA 1.2 listbox, IME-safe Enter, order-preserving clear), `admin-data-table.tsx` (`aria-sort`, `tabular-nums`, indeterminate select-all, responsive card-stack), `tabs-and-accordion.tsx` (roving `tabIndex`, CSS grid collapse), `bottom-sheet.tsx` (`<dialog closedby="any">`, `max-h-[85dvh]`, `visualViewport` keyboard clearance), and `form-validation-kit.tsx` (`FormField`, `Checkbox`, `RadioGroup`, `AlertBanner`, `ConfirmAlertDialog`), all wired with `data-slot` / `data-state` hooks and semantic CSS surface tokens.
  - Added `skills/precision-lab-ui/references/core-interactive-primitives.md` (14th canonical reference, 19th MCP resource `precision-lab://references/core-interactive-primitives`) with 6-locale localization in `website/src/components/docs/docs-data.ts`.
- **W3C DTCG 2025.10 Resolver & Contrast Diff (`dtcg-compiler.mjs`):**
  - Added `resolveDtcgResolver` (sets, modifiers, `resolutionOrder`, external `$ref`), `resolveDtcgAliases` with deterministic cycle detection, Tailwind v4 `@theme inline` + `light-dark()` default emission (with `legacyThemeSyntax: true` fallback), and `diffDtcgContrast`.
- **3 New Static UI Audit Rules (`15 -> 18`) & Live Audit Hardening:**
  - Added Rule #16 `theme-inline-var` (`warn`), Rule #17 `img-alt-required` (`error`), and Rule #18 `focus-visible-ring` (`warn`) in `audit-ui.mjs`, plus `.vue` template interpolation exclusion for `no-raw-template-leak`.
  - Hardened `audit-live.mjs` with CSS Color 4 `oklch()` / `color(srgb)` luminance parsing, `--mask-selectors` for visual regression diffs, `document.fonts.ready` waiting, `reducedMotion` reset between preset sweeps, and `position: sticky` + `button[type=button]`/`a` fixed-overlap detection.
- **Terminology Expansion (`41 -> 43` Terms):**
  - Added `data-table` and `alert-dialog` to `skills/precision-lab-ui/assets/terminology.json` (`43` canonical terms, `12` disambiguations, `13` disciplines).

### Changed
- **Token-Pure Recipe Refactor:** Refactored existing `.tsx` recipes to remove hardcoded polarity hexes (`#09090B`, `#111115`, `#E4E4E7`) in favor of semantic CSS custom properties (`--surface-canvas`, `--surface-elevated`, `--surface-muted`, `--border-hairline`, `--text-primary`, `--text-muted`).
- **i18n Cleanup & 6-Locale v5.0.0 Parity:**
  - Removed the 6 dead `footer_colHealthTitle` / `footer_probe*` keys from `website/messages/{en,vi,es,ja,ko,zh}.json` and `website/src/lib/i18n.ts`.
  - Replaced hardcoded `"all 12 recipes"` in `website/src/components/docs/DocsOverview.tsx` with dynamic `SYSTEM_COUNTS.recipes`, and synced `18` rules, `12` tools, `14` references, and `20` recipes across all 6 locales, `README.md`, `README.vi.md`, `docs/PHILOSOPHY.md`, `docs/ROADMAP.md`, and `website/tests/*.test.ts`.

## [4.1.0] - 2026-12-12

### Added
- **UI Terminology Atlas & Reverse-Lookup (`terminology.json` + MCP Tool #12 `lookup_ui_terminology`):**
  - Added 40 canonical UI/UX terms with bilingual English/Vietnamese casual aliases, 13 design disciplines (`UI`, `UX`, `IA`, `IxD`, `A11y`, `AX`, `Design Tokens`, `Visual Hierarchy`, `Laws of UX`, `Motion`, `Content Design`, `Performance UX`, `DX`), and 12 disambiguation matrices ("vs.").
- **Interactive `/glossary` Route (`website/src/routes/glossary.tsx`):**
  - Added reverse-lookup search with `normalizeVietnamese` and IME-safe Enter handling, category and discipline filtering, 7 dual-polarity interactive mini-specimens (`StatusPill`, `Toast vs Banner`, `Tooltip vs Popover`, `Breadcrumbs`, `BackToTop`, `Segmented Control vs Tabs`, `Skeleton`), side-by-side disambiguation cards, and 1-click AI prompt copy across all 6 locales (`en`, `vi`, `es`, `ja`, `ko`, `zh`).
- **3 New Production Recipes (`12 -> 15`) & 2 New Canonical References (`11 -> 13`):**
  - Added `navigation-chrome.tsx`, `feedback-overlays.tsx`, and `footer-system.tsx` alongside `navigation-and-feedback-chrome.md` and `ui-terminology-and-disciplines.md` (with localized titles/summaries in `docs-data.ts`).
- **Website Chrome & 6-Locale Paraglide Parity:**
  - Added `nav_glossary`, `commandSection_glossary`, `chrome_*`, and expanded `footer_*` keys across `website/messages/{en,vi,es,ja,ko,zh}.json` and `website/src/lib/i18n.ts`.

### Changed
- **Version 4.1.0 Release Alignment:**
  - Synced exact system counts (`12` MCP tools, `15` recipes, `13` references, `15` static rules, `13` live checks) across `README.md`, `README.vi.md`, `CHANGELOG.md`, Paraglide catalogs, and website test suites.

## [4.0.0] - 2026-12-12

### Added
- **Static Rule #15 (`oklch-apca-palette-contrast`, `'warn'`) in `audit-ui.mjs`:**
  - Inspects CSS selector blocks defining `--brand-primary` + `--brand-foreground` or `--surface-canvas` + `--text-primary` (hex or `oklch(L C H)`) and verifies WCAG AA >= 4.5:1 & APCA Lc contrast.
- **Live Checks #12 & #13 (`cls-threshold`, `visual-regression`, `'warn'`) in `audit-live.mjs`:**
  - Measures CLS via `PerformanceObserver` (`layout-shift`, ignoring `hadRecentInput`) and flags `cls-threshold` when CLS > 0.1.
  - Added `--baseline-dir`, `--update-baselines`, and `--diff-threshold` (default `0.02`) using pure-Node `zlib` PNG decoding (0 npm deps).
- **W3C DTCG 2025.10 Bidirectional Compiler (`dtcg-compiler.mjs` + MCP Tool #11 `compile_dtcg_tokens`):**
  - Compiles bidirectionally across `'dtcg'`, `'css'` (Tailwind v4 `@theme`), and `'design-md'` with WCAG AA & APCA Lc verification.
- **Multi-Framework Adapter (`framework-adapters.mjs` + `search_pattern_registry` upgrade):**
  - Added optional `framework: 'react' | 'vue' | 'svelte' | 'web-components'` parameter emitting tailored prompts and idiomatic starter code.
- **Closed-Loop Auto-Remediation (`audit_ux_surface`):**
  - Added `suggestedPatches` (`file`, `line`, `rule`, `severity`, `replacementHint`, `patchExample`) to `audit_ux_surface` output and `outputSchema`.
- **6-Locale Paraglide JS i18n (`en`, `vi`, `zh`, `ja`, `ko`, `es`):**
  - Added Korean (`ko`) and Spanish (`es`) message catalogs and component copy with 100% key and placeholder parity.
- **Multi-Framework Public Registry & Edge MCP Parity:**
  - Added `?framework=react|vue|svelte|web-components` support to `/r/{slug}.json` and unified `compile_dtcg_tokens` contract parity between stdio MCP (`mcp/tools.mjs`) and Edge MCP (`website/src/server/edge-mcp.ts`).

### Changed
- **Version 4.0.0 Release Alignment:**
  - Bumped version `3.3.0` -> `4.0.0` across `package.json` (0 runtime / 0 devDependencies), `mcp/server.mjs` (11 tools), `SKILL.md` (15 static rules, 13 live checks, 11 MCP tools), `registry.json`, `routing-cases.json`, `creative-engine.mjs`, all 6 provider manifests, `README.md`, `README.vi.md`, `docs/ROADMAP.md`, and test suites.

## [3.3.0] - 2026-12-12

### Added
- **Remote Streamable HTTP MCP (`https://precision-lab-ui.manhquydev.workers.dev/mcp`):**
  - Documented remote Streamable HTTP MCP access alongside local stdio `mcp/server.mjs` in `README.md`, `README.vi.md`, and `docs/ROADMAP.md`.
- **Public shadcn-compatible Registry (`/r/registry.json`, `/r/{slug}.json`):**
  - Exported `INTERACTION_BLUEPRINTS` from `mcp/tools.mjs` as the single source of truth for all 8 blueprints so `website/scripts/sync-content.mjs` and `/r/*` registry endpoints stay in lockstep.
- **Paraglide JS 4-Locale i18n & CJK Contract (`en`, `vi`, `zh`, `ja`):**
  - Added "CJK (zh, ja) & Paraglide Compile-Time i18n Contract" to `skills/precision-lab-ui/references/vietnamese-conventions.md` covering font fallbacks, `line-height: 1.8+`, `isComposing || keyCode === 229` IME guards, compile-time JSON key parity, and zero UI emojis.

### Changed
- **Version 3.3.0 Release Alignment:**
  - Bumped version `3.2.0` -> `3.3.0` across `package.json` (0 dependencies / 0 devDependencies), `mcp/server.mjs`, `SKILL.md`, `registry.json`, `routing-cases.json`, `creative-engine.mjs`, all 6 provider manifests, and version assertions in `tests/registry.test.mjs` and `tests/mcp-server.test.mjs`.

## [3.2.0] - 2026-12-12

### Added
- **Sticky Docs Shell Blueprint & Heuristic (`mcp/tools.mjs`):**
  - Added `sticky-docs-shell` to `BLUEPRINT_SURFACES` (8 total surfaces) and `INTERACTION_BLUEPRINTS['sticky-docs-shell']` covering desktop sticky left rails (`md:sticky md:top-20 md:self-start md:max-h-[calc(100dvh-6rem)] md:overflow-y-auto md:overscroll-contain`), `overflow-x-clip` ancestor containment, `<md` collapsible disclosure (`min-h-11`, `aria-expanded`), `aria-current="page"`, `scroll-mt-24`, and `min-w-0` reading columns.
  - Added `sticky-ancestor-overflow` warning in `audit_ux_surface` when `sticky` is paired with `overflow-hidden` or `overflow-x-hidden` on layout/shell containers without `overflow-x-clip` / `overflow-clip`.
- **Interactive `data-motion` Runtime Overrides (`motion-primitives.tsx`, `parallax-depth-stage.tsx`):**
  - Honored `document.documentElement.dataset.motion === 'full'` / `'reduced'` and reacted to `data-motion` attribute changes via `MutationObserver` alongside `prefers-reduced-motion: reduce`.
- **Docs & References:**
  - Added `sticky-docs-shell` and `overflow-x: clip` guidance to `mobile-a11y-and-modern-css.md` and `anti-patterns-and-scar-tissue.md`.
  - Brought `README.vi.md` to 100% parity with `README.md` v3.2.0 and updated `README.md` for 8 blueprint surfaces.

### Changed
- **MCP Protocol Negotiation & Instructions (`mcp/server.mjs`):**
  - Updated `initialize` to negotiate `2026-07-28` when requested, `2025-06-18`, or default `2025-11-25`.
  - Updated `SERVER_INSTRUCTIONS` to document all 10 v3.2.0 tools and the recommended design-to-audit workflow.

## [3.1.0] - 2026-12-11

### Added
- **Creative Direction Engine (`creative-engine.mjs`, `synthesize_design_direction`):**
  - Added OKLCH dual-polarity palette synthesis, WCAG/APCA contrast verification, CSS token generation, W3C DTCG JSON export, and `DESIGN.md` output across aesthetic, layout, and motion archetypes.
- **Pattern Registry & Search (`registry.json`, `search_pattern_registry`):**
  - Indexed all 12 React + Tailwind v4 recipes (`ai-agent-surface.tsx`, `tactile-controls.tsx`, `adaptive-bento-grid.tsx`, `tactical-3d-canvas.tsx`, `parallax-depth-stage.tsx`, `theme-view-transition.tsx`, `editorial-overlays.tsx`, and core primitives) with agent-targeted prompts.
- **Contrast Guardrails (`hardcoded-accent-foreground`, `accent-contrast-aa`):**
  - Added the 14th static audit rule (`hardcoded-accent-foreground`) and live `accent-contrast-aa` + `--presets` sweep in `audit-live.mjs`, plus `--brand-foreground` / `--on-brand-gradient` token emission in `init-tokens.mjs`.
- **MCP Server v3.1 (`10` tools, `15` resources, `6` prompts):**
  - Expanded `mcp/server.mjs`, `mcp/tools.mjs`, and `mcp/resources.mjs` with `synthesize_design_direction`, `search_pattern_registry`, `precision-lab://registry/json`, and `synthesize-creative-direction`.

## [3.0.0] - 2026-12-11

### Added
- **5 New Static UI Audit Rules (`audit-ui.mjs`, 8 -> 13 rules):**
  - `ime-safe-enter-submit` (`error`): Detects `key === 'Enter'` / `code === 'Enter'` inside `onKeyDown`/`keydown` handlers lacking `isComposing` / `keyCode === 229` IME composition guards.
  - `color-scheme-meta-sync` (`warn`): Detects JS/TS theme toggles persisting to `localStorage` without syncing `colorScheme` or `meta[name="color-scheme"]`.
  - `overflow-risk-layout` (`warn`): Detects negative horizontal Tailwind offsets (`-left-*`/`-right-*`) without `overflow-hidden`/`overflow-x-clip`, and `<pre>` elements missing `overflow-x-auto`/`overflow-auto`/`whitespace-pre-wrap`.
  - `content-visibility-trap` (`warn`): Flags `content-visibility: auto` in CSS.
  - `missing-touch-action` (`warn`): Flags global CSS entry files defining `:root` + `button`/`a` rules without `touch-action: manipulation`.
- **Multi-Device & Multi-Route Live Mobile UX Engine (`audit-live.mjs`):**
  - Added device presets: `iphone-se` (`375x667`, dpr `2`), `iphone-15` (`390x844`, dpr `3`), `iphone-15-pro-max` (`430x932`, dpr `3`), `pixel-7` (`412x915`, dpr `2.625`), `mobile` (`375x812`), and `desktop` (`1440x900`).
  - Added `--devices <csv>`, `--routes <csv>`, and `--playwright-from <dir>` with automatic Playwright resolution (`import('playwright')` then `createRequire` across `[playwrightFrom, cwd, cwd/website]`).
  - Added 4 runtime checks: `page-error`, `hydration-error`, `broken-image`, and `fixed-overlap`.
  - Refined touch-target evaluation: skips inline `<a>` inside `<p>`/`<li>`, flags `<40px` as `touch-target-40` (`error`) on mobile/touch viewports, and `40-43px` as `touch-target-44` (`warn`).
- **MCP Server v3.0 (`mcp/server.mjs`, `mcp/tools.mjs`, `mcp/resources.mjs`):**
  - Bumped server version to `3.0.0` with 8 tools, 12+ resources (added titles for `tactical-3d-and-canvas`, `touch-tap-and-interactions`, `modern-web-baseline`), and 5 prompts (added `build-tactical-3d-hero`, `run-mobile-ux-audit`).
  - Added 3 new tools: `audit_ux_surface`, `scaffold_mobile_qa`, and `get_interaction_blueprint`.
- **Token Emitter (`init-tokens.mjs`):** Emits `--spot-rgb`, `--beam-c1`, and `--beam-c2` RGB triplets in `generateTokensCss()`.

### Changed
- **Provider Manifests (`3.0.0`):** Bumped `package.json` (0 deps/devDeps) and all 6 provider manifests (`.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `.codex-plugin/plugin.json`, `.antigravity-plugin/plugin.json`, `.agents/plugins/marketplace.json`, `gemini-extension.json`) to `3.0.0`.
- **Documentation & Tests:** Updated `README.md`, `README.vi.md`, `tests/fixtures/*`, and `tests/*.test.mjs` for all 13 static rules, multi-device live UX checks, and all 8 MCP tools.

## [2.0.1] - 2026-12-11

### Added
- **512x512 Plugin Icon (`assets/icon.png`):** Crisp Obsidian `#09090B` canvas with 1px architectural grid lines and geometric A4 Duo `#0069FF -> #10B981` mark, wired across `.antigravity-plugin/plugin.json` (`logo`), `.claude-plugin/plugin.json` (`icon`), and `.codex-plugin/plugin.json` (`interface.logo`, `interface.composerIcon`).
- **Root `mcp_config.json`:** Standardized root stdio MCP configuration (`command: "node"`, `args: ["mcp/server.mjs"]`) replacing `.mcp.json`.

### Changed
- **Cross-Provider Manifests (`2.0.1`):**
  - Removed unsupported `"mcpServers"` from `.antigravity-plugin/plugin.json` so `agy plugin validate . --strict` passes with zero warnings.
  - Updated `.codex-plugin/plugin.json` to reference `./mcp_config.json` and bumped `.claude-plugin/marketplace.json`, `.agents/plugins/marketplace.json`, `gemini-extension.json`, `package.json`, and `skills/precision-lab-ui/SKILL.md` to `2.0.1`.
- **Portable Skill Script Paths (`SKILL.md`):** Switched CLI examples to `<skill-dir>/scripts/...` with an explicit note distinguishing `npx skills add` (`.agents/skills/precision-lab-ui/scripts/...`) from repo checkouts (`skills/precision-lab-ui/scripts/...`).
- **Validator & Docs (`validate-skill.mjs`, `README.md`, `README.vi.md`):** Enforced `mcp_config.json`, `assets/icon.png` PNG signature, and provider manifest rules; updated Codex (`codex plugin add precision-lab-ui@precision-lab-codex`), Antigravity, and standalone skill vs. plugin install documentation.

## [2.0.0] - 2026-12-11

### Added
- **Zero-Dependency Stdio MCP Server (`mcp/server.mjs`, `mcp/tools.mjs`, `mcp/resources.mjs`):**
  - Implements MCP `2026-07-28` (`server/discover`) and `2025-11-25` (`initialize`) over JSON-RPC 2.0 stdio with zero external dependencies.
  - Exposes 5 tools with JSON Schema 2020-12 and `structuredContent`: `get_design_tokens`, `scaffold_design_system`, `audit_ui_code`, `get_component_recipe`, and `audit_live_ui`.
  - Exposes 9 MCP resources (`precision-lab://tokens/css`, `precision-lab://modern-ui/css`, `precision-lab://design-template/md`, and 6 `precision-lab://references/<slug>` guides) and 3 prompts (`init-precision-ui`, `audit-ui-surface`, `build-admin-ops-view`).
- **Live Browser Runtime QA (`skills/precision-lab-ui/scripts/audit-live.mjs`):**
  - Zero-dep Node.js `>= 20` CLI with opt-in dynamic `import('playwright')` (exits `2` with install hint if Playwright is unavailable).
  - Checks `375px` mobile and `1440px` desktop horizontal overflow, computed mobile `<input>`/`<textarea>`/`<select>` font-size `< 16px`, interactive touch targets `< 44x44px`, Obsidian Dark / Crisp Light polarity, `prefers-reduced-motion` collapse, and optional screenshots.
- **Root `.mcp.json` & `package.json` `2.0.0` Binaries:** Added `npm run mcp`, `npm run audit:live`, and `bin` entries (`precision-lab-mcp`, `precision-lab-init`, `precision-lab-audit`, `precision-lab-audit-live`).

### Changed
- **Multi-Line JSX Static Auditing (`skills/precision-lab-ui/scripts/audit-ui.mjs`):** Upgraded `ios-input-zoom`, `touch-target-44`, and `forbidden-surface-gradient` to detect multi-line JSX tags accurately and exported `auditContent(content, filePath)` for inline MCP audits.
- **Brand-Neutral CSS Keyframes:** Renamed `mq-breathe`, `mq-q-orbit`, `mq-bar-slide`, and `mq-shimmer` to `pl-breathe`, `pl-orbit`, `pl-bar-slide`, and `pl-shimmer` across `assets/precision-tokens.css` and `references/public-editorial-and-motion.md`.
- **Cross-Provider Manifests (`2.0.0`):** Wired MCP server configuration across `.claude-plugin/plugin.json`, `.codex-plugin/plugin.json`, `gemini-extension.json`, and `.antigravity-plugin/plugin.json`, with updated validation in `validate-skill.mjs`.
- **Product-First Documentation (`README.md`, `README.vi.md`):** Rewrote bilingual READMEs to focus on design identity, automatic static/live guardrails, CLI + MCP usage, presets, and component recipes.

## [1.0.0] - 2026-12-11

### Added
- **Canonical Level-3 Skill (`skills/precision-lab-ui/SKILL.md`):** Portable `agentskills.io`-compatible skill defining Precision AI Systems Lab UI architecture (Obsidian Dark default, Crisp Light, Swiss Editorial, Admin Ops UX, Mobile WCAG 2.2 AA, Vietnamese typography/UX).
- **Six Conditional Reference Guides (`skills/precision-lab-ui/references/`):**
  - `design-tokens-and-polarity.md`
  - `public-editorial-and-motion.md`
  - `admin-ux-law.md`
  - `mobile-a11y-and-modern-css.md`
  - `vietnamese-conventions.md`
  - `anti-patterns-and-scar-tissue.md`
- **Assets & Recipes (`skills/precision-lab-ui/assets/`):**
  - Standalone `precision-tokens.css` and `precision-modern-ui.css` for Tailwind CSS v4.
  - Brand-parameterized `DESIGN.template.md`.
  - Five copy-ready React + Tailwind v4 recipes (`command-palette.tsx`, `cinematic-wordmark.tsx`, `motion-primitives.tsx`, `admin-surface-patterns.tsx`, `loading-system.tsx`).
- **Zero-Dependency Node.js >= 20 ESM Tooling (`skills/precision-lab-ui/scripts/`):**
  - `init-tokens.mjs`: Brand-parameterized token, CSS, and `DESIGN.md` generator with presets (`a4-duo`, `indigo-cyan`, `amber-rose`, `monochrome-ink`).
  - `audit-ui.mjs`: Static UI auditor enforcing 8 Precision Lab & WCAG 2.2 AA rules (`--format text|json`, `--strict`, `--ignore`).
  - `validate-skill.mjs`: Skill frontmatter, line-budget, relative-link, eval, and multi-provider manifest validator.
- **Evals & Unit Tests:** Routing evaluation cases (`evals/routing-cases.json`) and `node:test` suites (`tests/*.test.mjs`).
- **Multi-Provider Distribution & CI:**
  - Anthropic Claude Code (`.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`)
  - OpenAI Codex (`.codex-plugin/plugin.json`, `.agents/plugins/marketplace.json`)
  - Google Gemini CLI (`gemini-extension.json`) & Google Antigravity (`.antigravity-plugin/plugin.json`)
  - GitHub Actions CI (`.github/workflows/ci.yml`) across Node.js `20` and `22`.
  - Bilingual documentation (`README.md` and `README.vi.md`).
