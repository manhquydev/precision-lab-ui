# Design Tokens & Theme Polarity

Canonical token contract for Obsidian Dark (default) and Crisp Light modes, brand gradient parameterization, and typography stacks.

---

## 1. Surface & Polarity Palette

| Role | Obsidian Dark (Default) | Crisp Light | CSS Variable / Tailwind Mapping |
| :--- | :--- | :--- | :--- |
| **Canvas** | `#09090B` | `#FFFFFF` | `--surface-canvas` (aliases: `--bg-canvas`, `--background`) |
| **Elevated Surface / Card / Popover** | `#111115` | `#FAFAFA` | `--surface-elevated` (aliases: `--bg-surface`, `--card`, `--popover`) |
| **Muted Surface** | `hsl(240 5.9% 12%)` | `#F4F4F5` | `--surface-muted` (aliases: `--bg-muted`, `--muted`) |
| **Primary Text** | `#FAFAFA` | `#09090B` | `--text-primary` (aliases: `--foreground`, `--card-foreground`, `--popover-foreground`) |
| **Muted Text** | `hsl(240 5% 64.9%)` | `#52525B` / `#71717A` | `--text-muted` (alias: `--muted-foreground`) |
| **Hairline Border** | `rgba(255, 255, 255, 0.10)` | `#E4E4E7` | `--border-hairline` (aliases: `--border`, `--input`) |

### Polarity Rules

- **Canvas-to-surface contrast:** Keep elevated cards 1 luminance step above canvas (`#09090B` -> `#111115` in dark; `#FFFFFF` -> `#FAFAFA` in light).
- **Hairline borders over heavy shadows:** Separate cards and containers with 1px borders (`border-neutral-200` / `dark:border-white/10`) rather than stacked drop shadows.
- **No pure `#000000` canvas:** `#09090B` preserves depth without OLED smear or harsh halation against `#FAFAFA` text.

---

## 2. Brand Accent Parameterization

Brand identity is expressed as a 135-degree dual-stop gradient (`--brand-primary` -> `--brand-secondary`) with automatic dark-mode luminance lift (`--brand-primary-dark`, `--brand-secondary-dark`).

| Preset ID | Light Primary -> Secondary | Dark Primary -> Secondary | Character |
| :--- | :--- | :--- | :--- |
| `a4-duo` | `#0069FF` -> `#10B981` | `#3387FF` -> `#34D399` | Precision AI Lab default |
| `indigo-cyan` | `#4F46E5` -> `#06B6D4` | `#818CF8` -> `#22D3EE` | Technical / Developer tooling |
| `amber-rose` | `#D97706` -> `#E11D48` | `#FBBF24` -> `#FB7185` | Editorial / Media studio |
| `monochrome-ink` | `#18181B` -> `#52525B` | `#FAFAFA` -> `#A1A1AA` | Strict Swiss monograph |

### Semantic Status & Focus Tokens

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--color-verdict-pass` | `#10B981` | Passing checks, healthy probes, positive deltas |
| `--color-verdict-fail` | `#EF4444` | Validation errors, failed checks, negative deltas |
| `--color-verdict-kill` | `#D63A2F` | Destructive confirm actions, irreversible deletes |
| `--focus-ring-color` (alias: `--color-focus-ring`) | `#0069FF` (light) / `#3387FF` (dark) | `outline: 2px solid var(--focus-ring-color); outline-offset: 2px` |

---

## 3. Typography Stack

| Role | Font Stack | Rules |
| :--- | :--- | :--- |
| **Display & Headings** (`--font-display`) | `'Space Grotesk', 'Be Vietnam Pro', 'Inter', system-ui, sans-serif` | Tight tracking (`-0.025em` to `-0.03em`) on H1/H2; bold geometric presence. |
| **Body & UI** (`--font-sans`) | `var(--font-inter), system-ui, -apple-system, sans-serif` | Clean 1.5–1.65 line-height for UI; 1.85 for long-form prose. |
| **Monospace** (`--font-mono`) | `var(--font-jetbrains-mono), 'Consolas', 'Monaco', monospace` | Strictly for IDs, `tabular-nums` metrics, timestamps, `⌘K` keycaps, status pills, and terminal blocks. |
| **Vietnamese Fallback** (`--font-vietnamese`) | `'Be Vietnam Pro', var(--font-inter), sans-serif` | Prevents diacritic glyph fallback jarring on stacked accents. |

---

## 4. Architectural Background Primitives

- **`.bg-precision-grid`**: 32px x 32px 1px coordinate grid (`rgba(9, 9, 11, 0.04)` light; `rgba(255, 255, 255, 0.035)` dark). Use subtly on hero backdrops or CTA bands, never behind dense body text or data tables.
- **`.lab-grain`**: Static inline SVG `feTurbulence` noise tile (`180px x 180px`, `opacity: 0.03` light / `0.04` dark). Rasterized once at 0ms/frame.
- **Email Brand Chip**: For transactional HTML emails, embed a 2x raster logo (e.g., `96x96` displayed at `48x48`) inside an explicit `#FFFFFF` chip with `#E5E1DA` border so aggressive email-client dark-mode inversion does not corrupt brand marks.

---

## 5. Token Generation CLI

Generate `precision-tokens.css`, `precision-modern-ui.css`, and a customized `DESIGN.md` using:

```bash
node skills/precision-lab-ui/scripts/init-tokens.mjs \
  --brand "Your Brand" \
  --preset a4-duo \
  --out ./src/styles \
  --design-doc ./DESIGN.md
```

Override any preset with `--primary "#HEX" --secondary "#HEX"`. The generator validates 6-digit hex inputs and computes dark-mode luminance lifts automatically.
