# DESIGN.md — {{BRAND_NAME}}

**Design Identity:** Precision AI Systems Lab (Swiss Editorial + Object-First Admin Ops)  
**Preset:** `{{PRESET_NAME}}`  
> For bespoke multi-aesthetic `DESIGN.md` generation (OKLCH accents, WCAG/APCA contrast checks, layout & motion grammar), run `synthesize_design_direction`.

---

## 1. Theme Polarity & Surface Palette

### Obsidian Dark (Default)
- **Canvas:** `#09090B` (`--surface-canvas`)
- **Elevated Surface / Cards / Popovers:** `#111115` (`--surface-elevated`)
- **Muted Surface:** `hsl(240 5.9% 12%)` (`--surface-muted`)
- **Primary Text:** `#FAFAFA` (`--text-primary`)
- **Muted Text:** `hsl(240 5% 64.9%)` (`--text-muted`)
- **Hairline Border:** `rgba(255, 255, 255, 0.10)` (`--border-hairline`)

### Crisp Light
- **Canvas:** `#FFFFFF` (`--surface-canvas`)
- **Elevated Surface / Cards:** `#FAFAFA` (`--surface-elevated`)
- **Muted Surface:** `#F4F4F5` (`--surface-muted`)
- **Primary Text:** `#09090B` (`--text-primary`)
- **Muted Text:** `#52525B` (`--text-muted`)
- **Hairline Border:** `#E4E4E7` (`--border-hairline`)

---

## 2. Brand Accent, Auto-Contrast & Semantic Tokens

- **Light Mode Gradient (`135deg`):** `{{PRIMARY_HEX}}` -> `{{SECONDARY_HEX}}`
- **Dark Mode Gradient (`135deg`):** `{{PRIMARY_DARK_HEX}}` -> `{{SECONDARY_DARK_HEX}}`
- **Auto-Contrast Foregrounds (WCAG AA):** Always pair solid/gradient accent surfaces with `--brand-foreground`, `--brand-secondary-foreground`, or `--on-brand-gradient` instead of hardcoded `text-white`/`text-black`.
- **Focus Ring:** `2px solid {{PRIMARY_HEX}}` (light) / `{{PRIMARY_DARK_HEX}}` (dark), `outline-offset: 2px`
- **Semantic Verdicts:**
  - Pass / Healthy: `#10B981`
  - Fail / Warning: `#EF4444`
  - Destructive Kill: `#D63A2F`

---

## 3. Typography Stack

- **Display & Headings:** `'Space Grotesk', 'Be Vietnam Pro', 'Inter', system-ui, sans-serif`
- **Body & UI:** `'Inter', system-ui, -apple-system, sans-serif`
- **Monospace:** `'JetBrains Mono', 'Consolas', 'Monaco', monospace` (`tabular-nums` for IDs, metrics, timestamps, keycaps)

---

## 4. Non-Negotiable Contracts

1. **Zero UI Emojis:** Use Lucide stroke icons (`strokeWidth={1.6–2}`) or mono badges only.
2. **Mobile WCAG 2.2 AA:** Minimum `44x44px` coarse-pointer touch targets, `text-base md:text-sm` on all form inputs (prevents iOS zoom), `100dvh` instead of `100vh`.
3. **Motion Gating:** Gate pointer spotlights, 3D tilt, and `rAF` loops behind `(hover: hover)` and `(prefers-reduced-motion: no-preference)`.
4. **Admin Ops Law:** Object-first tabs, <= 6 visible form fields, plain domain language (no engine jargon), and zero gradients on tables/inputs/sidebars.
5. **Top-Layer & Input Safety:** Native `<dialog>` uses `closedby="any"` + backdrop pointerdown fallback and `overscroll-behavior: contain`; custom Enter handlers guard `isComposing || keyCode === 229`.
