# Changelog

All notable changes to `precision-lab-ui` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
