# Vietnamese Typography & Bilingual UX Conventions

Rules for natural Vietnamese rendering, bilingual locale isolation, payment/support conventions, and zero-emoji discipline.

---

## 1. Typography & Diacritic Rendering

- **Font Stack:** Include `'Be Vietnam Pro'` in `--font-vietnamese` and `--font-display` (`'Space Grotesk', 'Be Vietnam Pro', 'Inter', system-ui, sans-serif`). Geometric Latin fonts without Vietnamese coverage fall back to system sans for stacked diacritics (`ệ`, `ở`, `ữ`), causing jarring baseline and stroke-weight mismatches.
- **Prose Rhythm (`.prose`):**
  - `line-height: 1.85` (accommodates stacked Vietnamese diacritics without vertical collision)
  - `margin-block: 1.1em`
  - `text-align: justify` with `text-wrap: pretty` (override to `text-align: start` inside `ul` / `ol` lists so bullet items never stretch awkwardly)

---

## 2. Native Copy & Locale Isolation

- **Write Native Vietnamese:** Author Vietnamese labels, headings, and empty states natively in Vietnamese — never literal word-for-word machine translations of English idioms.
- **English Surface Diacritic Guard:** When rendering shared user-facing metadata (display names, project titles, footer signatures) on `/en` routes, guard against leaked Vietnamese diacritics (e.g., `VIETNAMESE_DIACRITIC_RE = /[\u00C0-\u024F\u1E00-\u1EFF]/` fallback to ASCII slug or English variant).
- **Command Palette & Search:** Support accent-insensitive matching or dual-locale keywords when indexing bilingual routes.

---

## 3. Vietnamese Product & Commerce Conventions

| Domain | Convention | Example / Rule |
| :--- | :--- | :--- |
| **Currency** | Leading `₫` symbol with comma-separated thousands | `₫750,000` (consistent tabular alignment with `font-mono tabular-nums`) |
| **Payments** | VietQR as primary payment presentation | Render scannable QR + bank transfer reference clearly with copy button |
| **Support Channel** | Zalo as a first-class contact/support option | Include Zalo alongside Email/Phone in contact and CTA surfaces |
| **Dates & Metrics** | ISO or `DD/MM/YYYY` in `font-mono tabular-nums` | Never let proportional digits jitter in live counters |

---

## 4. Zero-Emoji Rule (Global)

- **No Emojis Anywhere:** Never use emojis in UI badges, buttons, status pills, empty states, toast notifications, or documentation (`README.vi.md`, `CHANGELOG.md`).
- **Replacement:** Use Lucide stroke icons (`strokeWidth={1.6}`–`2`) for visual anchors and `font-mono` badges (`[PASS]`, `LIVE`, `⌘K`) for status indicators.
