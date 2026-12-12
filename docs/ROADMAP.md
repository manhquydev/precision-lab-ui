# Precision Lab UI — Roadmap

## `v3.3.0` — Remote MCP, Public shadcn Registry & 4-Locale Paraglide i18n (Current)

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

---

## `v3.4.0` — Interactive Workbench, Visual Diffing & Multi-Framework Adapters

- **Framework Prompt Adapters:** Expand `search_pattern_registry` and `registry.json` metadata with targeted adaptation hints for Vue 3, Svelte 5, and vanilla Web Components alongside React 19 + Tailwind v4.
- **APCA + OKLCH Palette Auditor:** Extend `audit-ui.mjs` to cross-check custom CSS variable definitions against WCAG 2.2 AA and APCA Lc thresholds directly in CSS/TSX files.
- **Playwright Visual Regression Baselines:** Add optional deterministic screenshot diffing and layout-shift (CLS) reporting to `audit-live.mjs` across mobile (`375px`) and desktop (`1440px`) viewports.
- **Interactive Registry Preview:** Connect `website/` live previews directly to `registry.json` so every recipe can be inspected across all 6 aesthetic archetypes and both polarities.

---

## `v4.0.0` — Autonomous Design-to-Verified-UI Pipeline

- **End-to-End Closed-Loop Synthesis:** Single MCP workflow combining `synthesize_design_direction` -> `search_pattern_registry` -> `audit_ui_code` -> `audit_live_ui` with structured auto-remediation hints.
- **W3C DTCG Token Compiler:** Bidirectional import/export between `DESIGN.md`, W3C DTCG JSON, and Tailwind v4 `@theme` blocks.
- **Composable Layout Grammars:** Machine-verifiable grid/spacing contracts for all 5 layout grammars (`editorial-monograph`, `bento-modular`, `asymmetric-split`, `dashboard-workbench`, `narrative-scroll`) checked during live Playwright QA.
