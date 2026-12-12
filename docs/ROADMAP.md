# Precision Lab UI — Roadmap

## Next (`v4.2.0 / v5.0.0` — Strategic Research In Progress)

- **Interactive Registry Preview:** Connect `website/` live previews directly to `registry.json` so every recipe can be inspected across all 6 aesthetic archetypes and both polarities.
- **Production Polish & DX:** Resolve `#preset-switcher` dual-caret styling, `BackToTop`/`StatusPill` bottom clearance, unused `footer_probe*` i18n keys cleanup, and strategic upgrades identified in the v5.0 independent research cycle.

---

## `v4.1.0` — 5-Archetype Footer System, Foundational Chrome & Reverse-Lookup UI Glossary (Current)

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
