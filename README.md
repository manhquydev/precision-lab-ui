# Precision Lab UI

**Obsidian Dark & Crisp Light Swiss editorial design system, object-first Admin Ops UX, automated static/live UI auditing, and a zero-dependency MCP server.**

[![CI](https://github.com/manhquydev/precision-lab-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/manhquydev/precision-lab-ui/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-0069FF.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-09090B.svg)](package.json)
[![MCP](https://img.shields.io/badge/MCP-2026--07--28-10B981.svg)](mcp_config.json)

> Read in Vietnamese: **[README.vi.md](README.vi.md)** | Architecture & North Star: **[docs/PHILOSOPHY.md](docs/PHILOSOPHY.md)** | Roadmap: **[docs/ROADMAP.md](docs/ROADMAP.md)**

`precision-lab-ui` gives frontend teams and AI coding agents a complete, production-hardened UI system built for Next.js, React 19, and Tailwind CSS v4. It pairs strict Swiss editorial minimalism and WCAG 2.2 AA mobile ergonomics with zero-dependency CLI guardrails and an embedded Model Context Protocol (MCP) server.

---

## Design Identity & Palette

Built on crisp `1px` hairlines, `tabular-nums` metrics, zero UI emojis, and `linear()` tactile spring physics.

| Token Role | Obsidian Dark (Default) | Crisp Light | Notes |
| :--- | :--- | :--- | :--- |
| **Canvas (`--surface-canvas` / `--background`)** | `#09090B` | `#FFFFFF` | Deep obsidian or pure white |
| **Surface (`--surface-elevated` / `--card`)** | `#111115` | `#FAFAFA` | Elevated cards, dialogs, popovers, admin panels |
| **Primary Text (`--text-primary` / `--foreground`)** | `#FAFAFA` | `#09090B` | High-contrast body and display copy |
| **Muted Text** | `hsl(240 5% 64.9%)` | `#52525B` / `#71717A` | Secondary metadata and captions |
| **Hairline Border (`--border-hairline` / `--border`)** | `rgba(255, 255, 255, 0.10)` | `#E4E4E7` | Structural `1px` dividers |
| **Brand Accent (`a4-duo`)** | `#3387FF` -> `#34D399` (`135deg`) | `#0069FF` -> `#10B981` (`135deg`) | Parameterizable via `init-tokens` |
| **Semantic Verdict** | `#10B981` Pass / `#EF4444` Fail / `#D63A2F` Kill | Same | Status pills and audit outputs |

**Typography Trio:**
- **Display:** `Space Grotesk`, `Be Vietnam Pro`, `Inter`, `system-ui`, `sans-serif` (prevents Vietnamese diacritic fallback mismatches)
- **Body:** `Inter`, `system-ui`, `-apple-system`, `sans-serif`
- **Mono:** `JetBrains Mono`, `Consolas`, `monospace` (metrics, timestamps, `⌘K` keycaps, status pills, code)

**Key Surfaces:**
- **Public Swiss Editorial:** Numbered monograph sections (`01`, `02`, `03`), `1px` hairline dividers, 12-column hero split, and native `<dialog>` mobile drawer.
- **`⌘K` Command Palette:** Keyboard-first navigation (`⌘K` / `Ctrl+K`) with accent-insensitive bilingual keyword matching.
- **`CinematicWordmark`:** 4-layer optical spotlight gated by `IntersectionObserver` (`0%` CPU offscreen) with static reduced-motion fallback.
- **Tactile Motion:** Progressive `linear()` spring curves (`--ease-spring-smooth`, `--ease-spring-bounce`) and compositor-only 3-tier loading states (`pl-breathe`, `pl-orbit`, `pl-bar-slide`, `pl-shimmer`).
- **Object-First Admin Ops:** Domain-object workspaces with a 4-rung edit ladder (inline text -> inline native control -> popover composite -> modal), `<= 6` visible fields per form, and `StickySaveBar` on dirty state.
- **Multilingual Typography & Paraglide i18n:** 6-locale compile-time i18n (`en`, `vi`, `zh`, `ja`, `ko`, `es`) via Paraglide JS with `.prose` `line-height: 1.85` for Vietnamese diacritics and CJK (`Noto Sans SC` / `Noto Sans JP`, `line-height: 1.8+`, IME-safe Enter guards), `₫` tabular currency, VietQR, and Zalo support.

---

## Guardrails That Run Automatically

Static checks (`audit-ui.mjs`, including multi-line JSX tag detection) and opt-in runtime browser checks (`audit-live.mjs` via Playwright) catch real regressions before merge:

| Check | Mode | What It Catches |
| :--- | :--- | :--- |
| `no-ui-emoji` | Static (`error`) | Pictographic emojis in UI components, badges, or docs instead of stroke icons |
| `ios-input-zoom` | Static (`error`) | Mobile `<input>`, `<textarea>`, or `<select>` (single- or multi-line JSX) below `16px` |
| `forbidden-surface-gradient` | Static (`error`) | Brand gradients applied to tables, form inputs, sidebars, or body rows |
| `touch-target-44` | Static (`warn`) | Interactive controls under `44x44px` on coarse pointers |
| `dvh-viewport` | Static (`warn`) | Raw `100vh` / `h-screen` instead of `100dvh` (`h-dvh`) |
| `reduced-motion-guard` | Static (`warn`) | Keyframes/animations missing `@media (prefers-reduced-motion: reduce)` |
| `shadow-stacking` | Static (`warn`) | Stacked heavy box-shadows competing with `1px` Swiss hairlines |
| `no-raw-template-leak` | Static (`warn`) | Unreplaced `{{TOKEN}}` placeholders or internal jargon leaking into UI copy |
| `ime-safe-enter-submit` | Static (`error`) | Enter-key submit handlers missing `isComposing` / `keyCode !== 229` IME guard |
| `color-scheme-meta-sync` | Static (`warn`) | `localStorage` theme toggles missing `colorScheme` / `meta[name="color-scheme"]` sync |
| `overflow-risk-layout` | Static (`warn`) | Unclipped negative horizontal offsets or `<pre>` blocks missing `overflow-x-auto` |
| `content-visibility-trap` | Static (`warn`) | `content-visibility: auto` causing scroll-jump and measurement glitches |
| `missing-touch-action` | Static (`warn`) | Global CSS `:root` + `button`/`a` rules missing `touch-action: manipulation` |
| `hardcoded-accent-foreground` | Static (`error`) | Accent/gradient surfaces pairing with hardcoded `text-white`/`text-black`/`text-[#fff|#000]` |
| `oklch-apca-palette-contrast` | Static (`warn`) | CSS selector blocks failing WCAG AA (`4.5:1`) or APCA Lc contrast in hex or `oklch()` |
| `theme-inline-var` | Static (`warn`) | Tailwind v4 `@theme` blocks referencing `var(--...)` without `@theme inline` |
| `tailwind-v4-color-wrap` | Static (`error`) | Tailwind v4 `@theme` color variables wrapped in `hsl()`/`rgb()`, or bare v3 HSL channel triplets used directly as CSS colors without `hsl(...)` |
| `tailwind-mixed-v3-v4` | Static (`warn`) | Mixed Tailwind v3 (`@tailwind` / `tailwind.config.*`) and v4 (`@import "tailwindcss"` / `@theme`), or unlayered CSS `background: transparent` resets overriding v4 `@layer utilities` on `<dialog>`/overlays |
| `img-alt-required` | Static (`error`) | `<img>` elements missing `alt` attributes |
| `focus-visible-ring` | Static (`warn`) | `outline-none` / `outline: none` without a `focus-visible` ring replacement |
| `accent-contrast-aa` | Live (`audit-live`) | Text contrast on solid/gradient/OKLCH/`color(srgb)` surfaces or open `<dialog>` overlays (composited over `::backdrop`) below WCAG AA (`4.5:1` / `3.0:1` large) |
| Multi-device mobile QA | Live (`audit-live`) | `iphone-se`, `iphone-15`, `iphone-15-pro-max`, `pixel-7`, overflow, `<16px` inputs, `<40/<44px` tap targets, CLS, `--mask-selectors` visual diff |
| Runtime stability & overlap | Live (`audit-live`) | `pageerror`, React hydration mismatches, broken visible images, `position: fixed`/`sticky` control overlaps |
| Polarity & reduced motion | Live (`audit-live`) | Obsidian Dark / Crisp Light canvas or open `<dialog>`/mobile drawer polarity mismatch, or animations failing to collapse |

---

## Quick Start

Install into any supported AI coding environment in one command:

| Tool | Install Command |
| :--- | :--- |
| **Universal (`skills.sh`)** | `npx skills add manhquydev/precision-lab-ui` |
| **Claude Code** | `/plugin marketplace add manhquydev/precision-lab-ui` then `/plugin install precision-lab-ui@precision-lab-marketplace` |
| **OpenAI Codex** | `codex plugin marketplace add manhquydev/precision-lab-ui && codex plugin add precision-lab-ui@precision-lab-codex` |
| **Gemini CLI** | `gemini extensions install https://github.com/manhquydev/precision-lab-ui` |
| **Google Antigravity** | `git clone https://github.com/manhquydev/precision-lab-ui.git && agy plugin install ./precision-lab-ui` |
| **Cursor / OpenCode** | `npx skills add manhquydev/precision-lab-ui -a cursor` (or `-a opencode`) |

> **Skill vs. Plugin Install:** `npx skills add manhquydev/precision-lab-ui` installs the standalone skill + CLI scripts into `.agents/skills/precision-lab-ui/`. Full plugin installs (`agy` / `claude` / `codex` / `gemini`) also wire the built-in MCP server automatically.

**Start with your own design direction:**
1. *"Help me design a site for a local independent cinema. Reuse what I’ve already decided and ask one question at a time about choices that would change the design. Suggest two directions and let me choose or propose my own. Recap the brief and wait for my approval before choosing a preset or editing files."*
2. *"I’ve chosen the `indigo-cyan` preset for Vector Ops. Initialize those tokens in `./src/styles` and generate `DESIGN.md`."*
3. *"Build an object-first Admin Ops detail view for Orders using `AdminPageHeader`, `AdminStatCard`, `StickySaveBar`, and a `44px`-safe mobile layout."*
4. *"Audit `./src/components` with `audit_ui_code` in strict mode. Report findings without changing files."*

A complete, approved brief does not need another interview. See the [design interview guide](skills/precision-lab-ui/references/creative-aesthetic-grammar.md#design-interview).

---

## CLI & Built-in MCP Server

All CLI scripts and the MCP server run on **Node.js >= 20** with zero runtime dependencies.

> **Upgrading from v5?** A scan with no supported files now fails. Check the [migration notes](CHANGELOG.md#breaking-changes-and-migration) before updating CI or MCP clients.

### CLI Commands

The commands below use paths relative to the Precision Lab UI checkout. To audit a separate application, run from that application and give Node the absolute path to the script in your checkout or installed skill folder. For a standalone skill installed inside your project, for example:

```bash
node "$PWD/.agents/skills/precision-lab-ui/scripts/audit-ui.mjs" ./src --format text --strict
```

For a local npm consumer, run `npm pack` in the checkout, install that local tarball in your application, and run `./node_modules/.bin/precision-lab-audit ./src --format text --strict`. This does not require a package published to npm.

```bash
# 1. Scaffold brand tokens, modern-ui.css, and DESIGN.md
node skills/precision-lab-ui/scripts/init-tokens.mjs \
  --brand "Acme Lab" \
  --preset a4-duo \
  --out ./src/styles \
  --design-doc ./DESIGN.md

# 2. Static UI audit (single- and multi-line JSX, CSS, HTML, Vue, Svelte)
node skills/precision-lab-ui/scripts/audit-ui.mjs ./src --format text --strict

# 3. Live browser audit (opt-in Playwright; exits 2 with install hint if absent)
node skills/precision-lab-ui/scripts/audit-live.mjs http://localhost:3000 \
  --theme both \
  --viewports both \
  --screenshot-dir ./artifacts/qa \
  --strict
```

- `init-tokens.mjs` flags: `--brand <name>`, `--preset <a4-duo|indigo-cyan|amber-rose|monochrome-ink>`, `--polarity <dual|dark-only|light-only>`, `--primary <#hex>`, `--secondary <#hex>`, `--out <dir>`, `--design-doc <path>`, `--dry-run`, `--help`.
- `audit-ui.mjs` flags: `[targets...]` (multi-path), `--changed`, `--since <ref>`, `--baseline <file>`, `--write-baseline <file>`, `--ux`, `--repair-prompt`, `--fix`, `--fix-dry-run`, `--emit-hook <claude|cursor|git-pre-commit>`, `--format <text|json|github|markdown>`, `--strict`, `--fail-under <score>`, `--ignore <glob/dir>` (repeatable), `--help`. The auditor scans `.mjs` and `.cjs` modules. A path with no supported files fails even without `--strict` (whereas `--changed` / `--since` with 0 changed files exits `0`); to audit a generated site, point directly to its `dist` directory.
- `scan-project.mjs` flags: `[dir]`, `--format <text|json|markdown>`, `--emit-rules <design-md|claude|cursor|agents>`, `--doctor`, `--bootstrap`, `--dry-run`, `--force`, `--pilot-report`, `--pilot-stage <pre-approval|post-session>`, `--pilot-session <id>`, `--pre-approval-snapshot <path>`, `--out <path>`, `--help`.
- `brand-extractor.mjs` flags: `--from-url <url>`, `--file <path>`, `--brand <name>`, `--out <dir>`, `--design-doc <path>`, `--format <text|json>`, `--help`.
- `dtcg-compiler.mjs` flags: `--input <path>`, `--input-format <auto|dtcg|css|design-md|resolver|tailwind-config|web-source>`, `--output-format <css|dtcg|design-md|all>`, `--diff <before> <after>`, `--format <text|json>`, `--out <path>`, `--shadcn-compat` (CLI flag for shadcn/ui & Radix variable bridge), `--legacy-theme`, `--brand <name>`, `--help`.
- `audit-live.mjs` flags: `<url>`, `--theme <dark|light|both>`, `--viewports <mobile|desktop|both>`, `--devices <csv>`, `--routes <csv>`, `--presets <csv>`, `--baseline-dir <dir>`, `--update-baselines`, `--diff-threshold <n>`, `--mask-selectors <csv>`, `--playwright-from <dir>`, `--screenshot-dir <dir>`, `--timeout <ms>`, `--format <text|json>`, `--strict`, `--help` (exit codes: `0` pass, `1` fail, `2` Playwright unavailable).
- `creative-engine.mjs` flags: `--brand <name>`, `--domain <domain>`, `--aesthetic <id>`, `--intent <text>`, `--hue <0-360>`, `--secondary-hue <0-360>`, `--primary-hex <#RRGGBB>`, `--secondary-hex <#RRGGBB>`, `--polarity <dark-first|light-first|dual-polarity|dark-only|light-only>`, `--layout <id>`, `--motion <id>`, `--emit-preview`, `--out <path>`, `--help`.

### Built-in & Remote MCP Server

From the Precision Lab UI checkout, start local stdio via `npm run mcp` (`node mcp/server.mjs`, stdio JSON-RPC 2.0 supporting MCP `2026-07-28` `server/discover` and `2025-11-25` `initialize`), or connect directly to the **Remote Streamable HTTP MCP** endpoint (`https://precision-lab-ui.manhquydev.workers.dev/mcp`):

```json
{
  "mcpServers": {
    "precision-lab-ui": {
      "command": "node",
      "args": ["mcp/server.mjs"]
    },
    "precision-lab-ui-remote": {
      "type": "streamable-http",
      "url": "https://precision-lab-ui.manhquydev.workers.dev/mcp"
    }
  }
}
```

| MCP Tool | Purpose & Key Arguments |
| :--- | :--- |
| `get_design_tokens` | Return CSS tokens & theme variables including `--brand-foreground`, `--on-brand-gradient`, `--spot-rgb`, `--beam-c1`, `--beam-c2` (`preset`, `primary`, `secondary`, `brand`) |
| `synthesize_design_direction` | Synthesize bespoke aesthetic/layout/motion direction, OKLCH dual-polarity palette, WCAG/APCA report, CSS, W3C DTCG JSON, and `designMd` (`brand`, `domain`, `aesthetic`, `hue`, `polarity`) |
| `compile_dtcg_tokens` | Bidirectionally compile dual- or single-polarity W3C DTCG 2025.10 JSON (with resolver sets/modifiers & alias cycle detection), Tailwind v4 `@theme inline` + `light-dark()` CSS, `tailwind.config.js/ts` color extraction, `web-source` HTML/CSS/computed-style brand extraction, and `DESIGN.md` with WCAG AA, APCA Lc, and optional `diffBefore` contrast diff verification (`inputFormat`, `content`, `brand`, `outputFormats`, `diffBefore`) |
| `search_pattern_registry` | Search all 35 recipes & 8 `registry:block` page blocks in `registry.json` by `query`, `kind`, `category`, or `aesthetic` with formatted `agentPrompt` and framework starter code (`targetAgent`, `framework`: `react \| vue \| svelte \| web-components`, `includeCode`) |
| `scaffold_design_system` | Generate `precision-tokens.css`, `precision-modern-ui.css`, and `DESIGN.md` (`brand`, `preset`, `primary`, `secondary`, `outDir`, `designDocPath`, `dryRun`) |
| `audit_ui_code` | Run all 20 static rules on a directory (`targetPath`), multiple paths (`paths`), or inline code (`content` + `filename`, `strict`) |
| `get_component_recipe` | Fetch any of the 35 React recipes, 8 `registry:block` page blocks, or 14 design references (`kind`: `"recipe" \| "block" \| "reference"`, `name`) |
| `audit_live_ui` | Run opt-in multi-device/route/preset Playwright DOM, CLS, and visual regression audit (`audit-live.mjs --repair-prompt --format markdown` or MCP `url`, `theme`, `viewports`, `devices`, `routes`, `presets`, `baselineDir`, `updateBaselines`, `diffThreshold`, `maskSelectors`, `playwrightFrom`, `screenshotDir`, `timeout`) |
| `audit_ux_surface` | Run 20 static rules + 32 deep UX/3D/interaction heuristics (`targetPath`, `paths`, or `content` + `filename`, `designDoc`, `strict`, `fixDryRun`, `migrateTokens`, `emitHook`; CLI `--migrate-tokens`) returning UX score, `slopStack`, `tokenMigration`, `remediation`, and `suggestedPatches` |
| `scaffold_mobile_qa` | Generate parameterized `playwright.mobile.config.ts` and `e2e/mobile-ux-audit.spec.ts` (`baseUrl`, `routes`, `outDir`, `dryRun`) |
| `get_interaction_blueprint` | Return structured UX/3D/Baseline/Footer architectural blueprint across 10 surfaces including `sticky-docs-shell`, `navigation-chrome`, and `feedback-primitives` (`surface`) |
| `lookup_ui_terminology` | Reverse-lookup 74 canonical UI terms, 15 disambiguation matrices, and 13 design disciplines from plain English or Vietnamese (`query`, `category`, `discipline`, `comparePair`, `slug`, `limit`) |
| `scan_project_ui` | Inventory brownfield UI primitives, tokens, `components.json` (`@precision-lab` registry namespace), and Tailwind config from `targetDir` or inline payloads, and emit `DESIGN.md`/CLAUDE/Cursor/AGENTS rules (`doctor`, `emitRules`) |

Also exposes 19 MCP resources (`precision-lab://tokens/css`, `precision-lab://modern-ui/css`, `precision-lab://design-template/md`, `precision-lab://registry/json`, `precision-lab://terminology`, and 14 `precision-lab://references/<slug>` guides) and 6 prompts (`init-precision-ui`, `audit-ui-surface`, `build-admin-ops-view`, `build-tactical-3d-hero`, `run-mobile-ux-audit`, `synthesize-creative-direction`).

---

## Presets & Component Recipes

### Brand Duo Presets

| Preset | Light Accent (`135deg`) | Dark Accent (`135deg`) | Best For |
| :--- | :--- | :--- | :--- |
| `a4-duo` (default) | `#0069FF` -> `#10B981` | `#3387FF` -> `#34D399` | Precision engineering & developer tools |
| `indigo-cyan` | `#4F46E5` -> `#06B6D4` | `#6366F1` -> `#22D3EE` | Data platforms & analytics consoles |
| `amber-rose` | `#D97706` -> `#E11D48` | `#F59E0B` -> `#FB7185` | Creative studios & high-contrast editorial |
| `monochrome-ink` | `#18181B` -> `#52525B` | `#FAFAFA` -> `#A1A1AA` | Pure Swiss typography & minimal docs |

### Ready-to-Adapt React + Tailwind v4 Recipes (35 Total) & 8 Full-Page Blocks

Located in [`skills/precision-lab-ui/assets/recipes/`](skills/precision-lab-ui/assets/recipes/), indexed in [`registry.json`](skills/precision-lab-ui/assets/registry.json), and served via the **Public shadcn-compatible Registry** (`/r/registry.json`, `/r/base.json`, and `/r/{slug}.json?framework=react|vue|svelte|web-components`, wired as `@precision-lab` in `components.json`):
- `accessible-combobox.tsx`, `admin-data-table.tsx`, `tabs-and-accordion.tsx`, `bottom-sheet.tsx`, `form-validation-kit.tsx` — Token-pure core interactive primitives with `data-slot`/`data-state` hooks, WAI-ARIA 1.2 wiring, `visualViewport` keyboard clearance, and WCAG 2.2 AA touch/IME safety.
- `navigation-chrome.tsx`, `feedback-primitives.tsx`, `footer-architectures.tsx` — `SkipToContent`, `Breadcrumbs`, `ScrollSpyToc`, `BackToTop`, `Toast`/`Banner`/`EmptyState`/`StatusPill`, and the 5-archetype `FooterSystem`.
- `ai-agent-surface.tsx` — Streaming AI message card, reduced-motion thinking indicator, tool-call trace pills, and inline citations.
- `tactile-controls.tsx` — Compositor-sliding `SegmentedControl`, `tabular-nums` `BudgetMeter`, `TactileSwitch`, and `FeedbackActionPill`.
- `adaptive-bento-grid.tsx` — Asymmetric `2x2` / `2x1` / `1x1` Bento feature matrix driven purely by semantic CSS variables.
- `command-palette.tsx` — `⌘K` modal palette with keyboard navigation and zero-emoji icons.
- `cinematic-wordmark.tsx` — 4-layer optical spotlight wordmark with `IntersectionObserver` gating.
- `motion-primitives.tsx` — `SpotlightGrid`, `Tilt3DCard`, `MagneticButton`, and `CopyMorphButton`.
- `admin-surface-patterns.tsx` — `AdminCard`, `AdminPageHeader`, `AdminStatCard`, `AdminModal`, `ConfirmDialog`, `StickySaveBar`, `AdminEmptyState`.
- `loading-system.tsx` — `BrandLogoSplash`, `BrandTopProgress`, `BrandSpinner`, `AiThinkingLoader`, `ContextualSkeletons`.
- `tactical-3d-canvas.tsx`, `parallax-depth-stage.tsx`, `theme-view-transition.tsx`, `editorial-overlays.tsx` — Zero-WebGL 3D Canvas, 2.5D depth, View Transitions, and native `<dialog>` overlays.
- `auth-and-settings-flow.tsx`, `pricing-and-booking-trust.tsx`, `onboarding-and-async-states.tsx`, `upload-and-media-dropzone.tsx` — Auth/OTP/API-key flows, pricing & VietQR booking trust, onboarding checklists & async non-happy-path states, and accessible file upload dropzones.

---

## Development & License

```bash
npm test          # Run node:test suites (tokens, static audit, live audit, MCP server, manifests)
npm run validate  # Validate skill frontmatter, line budgets, links, and provider manifests
```

Released under the [MIT License](LICENSE) (c) 2026 `manhquydev`.
