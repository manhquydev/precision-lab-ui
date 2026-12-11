# Precision Lab UI

**Level-3 Multi-Provider Agent Skill for Obsidian Dark & Crisp Light Swiss Editorial and Admin Ops Interfaces.**

[![CI](https://github.com/manhquydev/precision-lab-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/manhquydev/precision-lab-ui/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-0069FF.svg)](LICENSE)
[![AgentSkills.io](https://img.shields.io/badge/AgentSkills.io-Compatible-10B981.svg)](https://agentskills.io/specification)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-09090B.svg)](package.json)

> Read in Vietnamese: **[README.vi.md](README.vi.md)**

`precision-lab-ui` packages a production-hardened design system—extracted from real Next.js 16 + React 19 + Tailwind CSS v4 architecture—into a single canonical **Agent Skill** (`skills/precision-lab-ui/`). It ships with zero-dependency Node.js CLI tooling to initialize brand-parameterized CSS tokens, statically audit UI code against WCAG 2.2 AA and anti-pattern rules, and validate cross-provider manifests.

---

## Architecture

One canonical skill definition drives all provider manifests, progressive-disclosure references, copy-ready component recipes, and deterministic scripts:

```mermaid
flowchart LR
  Core["skills/precision-lab-ui/SKILL.md (Canonical Core)"]
  Core --> Refs["references/ (6 Conditional Guides)"]
  Core --> Assets["assets/ (CSS Primitives, DESIGN.template.md, Recipes)"]
  Core --> Scripts["scripts/ (init-tokens, audit-ui, validate-skill)"]
  Core --> Evals["evals/routing-cases.json (Trigger Evals)"]

  Claude[".claude-plugin/ (Claude Code)"] --> Core
  Codex[".codex-plugin/ + .agents/ (OpenAI Codex)"] --> Core
  Gemini["gemini-extension.json (Gemini CLI)"] --> Core
  Antigravity[".antigravity-plugin/ (Google Antigravity)"] --> Core
  SkillsSh["skills.sh / agentskills.io"] --> Core
```

---

## Skill Maturity Levels (L1–L4)

`precision-lab-ui` is engineered to **Level-3** deterministic quality with **Level-4** cross-marketplace packaging:

| Level | Scope | Capabilities in `precision-lab-ui` |
| :--- | :--- | :--- |
| **L1: Markdown Core** | `SKILL.md` | Compact `< 300`-line operational contract with activation boundaries, design laws, and observable Definition of Done. |
| **L2: Progressive Disclosure + Assets** | `references/` + `assets/` | Six 1-level-deep conditional reference guides (`< 300` lines each), standalone Tailwind v4 CSS tokens, `DESIGN.template.md`, and 5 zero-emoji React recipes. |
| **L3: Deterministic Scripts + Tests + Evals** | `scripts/` + `tests/` + `evals/` | **Zero-dependency Node.js >= 20 ESM CLIs** (`init-tokens.mjs`, `audit-ui.mjs`, `validate-skill.mjs`), `node:test` unit suites with clean/flawed fixtures, and 18+ routing evals. |
| **L4: Cross-Marketplace Distribution** | Provider Manifests | Single-source-of-truth manifests for Claude Code, OpenAI Codex, Gemini CLI, Google Antigravity, and `skills.sh` validated in CI. |

---

## Design System Overview & Token Polarity

Built on **Precision AI Systems Lab** (Stage 2 Amendment to Editorial Minimal): crisp 1px hairlines, `tabular-nums` metrics, zero UI emojis, tactile `linear()` spring physics, and strict mobile WCAG 2.2 AA ergonomics.

| Token Role | Obsidian Dark (Default) | Crisp Light | Notes |
| :--- | :--- | :--- | :--- |
| **Canvas (`--background`)** | `#09090B` | `#FFFFFF` | Deep obsidian or pure crisp white |
| **Elevated Surface (`--card`)** | `#111115` | `#FAFAFA` | Cards, popovers, admin panels |
| **Primary Text (`--foreground`)** | `#FAFAFA` | `#09090B` | High-contrast ink polarity |
| **Muted Text** | `hsl(240 5% 64.9%)` | `#52525B` / `#71717A` | Secondary metadata and captions |
| **Hairline Border (`--border`)** | `rgba(255, 255, 255, 0.10)` | `#E4E4E7` | 1px structural dividers |
| **Brand Accent (`a4-duo` default)** | `#3387FF` -> `#34D399` (`135deg`) | `#0069FF` -> `#10B981` (`135deg`) | Parameterizable via `init-tokens.mjs` |
| **Semantic Verdict** | `#10B981` Pass / `#EF4444` Fail / `#D63A2F` Kill | Same | Status pills and audit outputs |

**Typography Stack:**
- **Display:** `Space Grotesk`, `Be Vietnam Pro`, `Inter`, `system-ui`, `sans-serif`
- **Body:** `Inter`, `system-ui`, `-apple-system`, `sans-serif`
- **Mono:** `JetBrains Mono`, `Consolas`, `monospace` (strictly for metrics, timestamps, `⌘K` keycaps, status pills, and code)

---

## Installation

### `skills.sh` / `agentskills.io` (Universal)

```bash
npx skills add manhquydev/precision-lab-ui
```

### Anthropic Claude Code

```text
/plugin marketplace add manhquydev/precision-lab-ui
/plugin install precision-lab-ui@precision-lab-marketplace
```

### OpenAI Codex

```bash
codex plugin marketplace add manhquydev/precision-lab-ui
codex plugin install precision-lab-ui
```

### Google Gemini CLI

```bash
gemini extensions install https://github.com/manhquydev/precision-lab-ui
```

### Google Antigravity

```bash
git clone https://github.com/manhquydev/precision-lab-ui.git && agy plugin install ./precision-lab-ui
```

### Cursor & OpenCode

```bash
npx skills add manhquydev/precision-lab-ui -a cursor
npx skills add manhquydev/precision-lab-ui -a opencode
```

---

## CLI Tooling Usage

All scripts run on Node.js `>= 20` with zero external npm dependencies.

### 1. Initialize Brand Tokens & `DESIGN.md` (`init-tokens.mjs`)

Generates `precision-tokens.css`, `precision-modern-ui.css`, and a customized `DESIGN.md` from `assets/DESIGN.template.md`.

```bash
# Use the default a4-duo preset (#0069FF -> #10B981)
node skills/precision-lab-ui/scripts/init-tokens.mjs \
  --brand "Acme Lab" \
  --preset a4-duo \
  --out ./src/styles \
  --design-doc ./DESIGN.md

# Custom primary/secondary hex colors with dry-run preview
node skills/precision-lab-ui/scripts/init-tokens.mjs \
  --brand "Nova Systems" \
  --primary "#2563EB" \
  --secondary "#14B8A6" \
  --out ./src/styles \
  --dry-run
```

**Supported flags:** `--brand <name>`, `--preset <a4-duo|indigo-cyan|amber-rose|monochrome-ink>`, `--primary <#hex>`, `--secondary <#hex>`, `--out <dir>`, `--design-doc <path>`, `--dry-run`, `--help`.

### 2. Audit UI Surfaces (`audit-ui.mjs`)

Scans `.css`, `.html`, `.jsx`, `.tsx`, `.vue`, and `.svelte` files against 8 Precision Lab rules (`no-ui-emoji`, `ios-input-zoom`, `touch-target-44`, `dvh-viewport`, `reduced-motion-guard`, `forbidden-surface-gradient`, `shadow-stacking`, `no-raw-template-leak`).

```bash
# Human-readable report; exits 1 on errors or warnings (--strict)
node skills/precision-lab-ui/scripts/audit-ui.mjs ./src --format text --strict

# Machine-readable JSON output ignoring generated directories
node skills/precision-lab-ui/scripts/audit-ui.mjs ./src --format json --ignore dist --ignore .next
```

**Supported flags:** `[targetDir]`, `--format <text|json>`, `--strict`, `--ignore <glob/dir>` (repeatable), `--help`.

### 3. Validate Skill & Provider Manifests (`validate-skill.mjs`)

Verifies `SKILL.md` frontmatter constraints, line-count budgets (`<= 300`), relative link resolution, recipe hygiene, `evals/routing-cases.json`, and all provider manifests.

```bash
node skills/precision-lab-ui/scripts/validate-skill.mjs --root .
```

**Supported flags:** `[--root <repoDir>]`, `--help`.

---

## Directory Anatomy

```text
precision-lab-ui/
├── .agents/plugins/marketplace.json      # OpenAI Codex repo marketplace
├── .antigravity-plugin/plugin.json       # Google Antigravity plugin manifest
├── .claude-plugin/
│   ├── marketplace.json                  # Claude Code marketplace manifest
│   └── plugin.json                       # Claude Code plugin manifest
├── .codex-plugin/plugin.json             # OpenAI Codex plugin manifest
├── .github/workflows/ci.yml              # Node 20/22 CI (npm test + validate)
├── gemini-extension.json                 # Google Gemini CLI extension manifest
├── skills/precision-lab-ui/
│   ├── SKILL.md                          # Canonical Level-3 skill entry point
│   ├── assets/
│   │   ├── DESIGN.template.md            # Brand-parameterized DESIGN.md template
│   │   ├── precision-tokens.css          # Obsidian/Crisp Light + Tailwind v4 @theme
│   │   ├── precision-modern-ui.css       # @starting-style dialogs, grids, reduced motion
│   │   └── recipes/                      # 5 copy-ready React + Tailwind v4 recipes
│   ├── evals/routing-cases.json          # Trigger & negative-boundary eval suite
│   ├── references/                       # 6 conditional guides (<= 300 lines each)
│   └── scripts/                          # init-tokens.mjs, audit-ui.mjs, validate-skill.mjs
├── tests/                                # node:test suites & clean/flawed fixtures
├── CHANGELOG.md
├── LICENSE
├── package.json
├── README.md
└── README.vi.md
```

---

## Contributing & License

1. Fork the repository and create a feature branch from `main`.
2. Ensure `npm test` and `npm run validate` pass with zero errors.
3. Keep `SKILL.md` and every file in `references/` under 300 lines with zero UI emojis.

Released under the [MIT License](LICENSE) (c) 2026 `manhquydev`.
