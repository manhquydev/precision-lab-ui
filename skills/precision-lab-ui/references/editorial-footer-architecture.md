# Editorial Monolith Footer Architecture

`EditorialMonolithFooter` (in `assets/recipes/editorial-overlays.tsx` and the `editorial-footer` MCP blueprint) provides a structured, accessible, dual-polarity footer without personal brand leaks or UI emojis.

## 1. Structural Anatomy

1. **Optional CTA Band:** Top action strip with heading, concise description, and primary CTA using `brand-gradient-surface text-[var(--on-brand-gradient)]` and `min-h-[44px]`.
2. **Brand & Health Probe Row:** Brand identity, tagline, and a lightweight `/api/health` status pill using `tabular-nums`.
3. **4-Column Utility Grid:** Responsive `grid-cols-2 sm:grid-cols-4` navigation columns where every link enforces `min-h-[44px]`.
4. **Collapsible `$ tree ./routes` Sitemap:** Toggleable route index with `aria-expanded`, live search filter (`min-h-[44px]`, `text-base md:text-sm`), and IME-safe Enter handling (`!e.nativeEvent.isComposing && e.keyCode !== 229`).
5. **Bottom Wordmark & Legal Bar:** Architectural wordmark slot, copyright line, and legal links (`min-h-[44px]`).

## 2. Health Probe Discipline

- Fetch `healthEndpoint` **once on mount** (`cache: 'no-store'`) and expose an explicit manual refresh button (`aria-label="Refresh health status"`, `min-h-[44px] min-w-[44px]`).
- Never run a background `setInterval` polling loop from a static footer component.
- Display latency with `tabular-nums` so status width remains stable across refreshes.

## 3. Contrast & Verification Checklist

- Run `audit_ui_code` to confirm 0 `hardcoded-accent-foreground`, 0 `ios-input-zoom`, 0 `ime-safe-enter-submit`, and 0 `touch-target-44` findings.
- Run `audit_live_ui` with `presets: ["a4-duo", "monochrome-ink"]` to verify `accent-contrast-aa` across both polarities.
