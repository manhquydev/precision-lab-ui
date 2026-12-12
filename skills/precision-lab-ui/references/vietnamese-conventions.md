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

---

## 5. CJK (zh, ja) & Paraglide Compile-Time i18n Contract

- **Font Fallbacks:** Pair `--font-sans` with `'Noto Sans SC'` / `'PingFang SC'` / `'Microsoft YaHei'` for `zh` and `'Noto Sans JP'` / `'Hiragino Sans'` / `'Yu Gothic'` for `ja` so mixed Latin/CJK glyphs share consistent baseline weight.
- **Line Height & Wrapping:** Set `line-height: 1.8`+ (`1.8`–`1.9`) on CJK prose (`:lang(zh)`, `:lang(ja)`) and avoid `word-break: break-all` on mixed technical identifiers; prefer `overflow-wrap: anywhere`.
- **IME-Safe Enter Guards:** All search inputs, `⌘K` command palettes, and form submit handlers MUST guard `Enter` with `if (e.nativeEvent.isComposing || e.keyCode === 229) return;` so Chinese/Japanese/Vietnamese IME candidate confirmation never triggers premature submission.
- **Paraglide Compile-Time JSON Key Parity:** Author all 4 locales (`en`, `vi`, `zh`, `ja`) as flat/structured JSON message catalogs compiled via Paraglide JS (`m.*()`), enforcing 100% key parity across `en.json`, `vi.json`, `zh.json`, and `ja.json` at build time with zero runtime translation overhead.
- **Zero UI Emojis Across All Locales:** Flag emojis and pictographs are forbidden in locale switchers and localized copy; use crisp ISO codes (`EN`, `VI`, `ZH`, `JA`) in `font-mono` pills.
