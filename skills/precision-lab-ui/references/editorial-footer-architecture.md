# Editorial & Multi-Archetype Footer Architecture

`FooterSystem` and `StatusPill` (in `assets/recipes/footer-architectures.tsx`) alongside `EditorialMonolithFooter` (in `assets/recipes/editorial-overlays.tsx` and the `editorial-footer` MCP blueprint) provide structured, dual-polarity footers without personal brand leaks or UI emojis.

## 1. Five Footer Archetypes

Choose the archetype that matches the product surface:

1. **`saas-multi-column`**: Optional top CTA band (`brand-gradient-surface text-[var(--on-brand-gradient)]`), brand/tagline row with `StatusPill`, 3-4 link columns plus an IME-safe newsletter input (`text-base md:text-sm`, `min-h-[44px]`), and bottom legal bar.
2. **`dev-platform-docs`**: Brand/telemetry header, 3-4 documentation/SDK columns, and the collapsible `$ tree ./routes` filterable sitemap for rapid route discovery.
3. **`editorial-monolith`**: Full CTA band, brand/telemetry row, 4-column utility grid, collapsible `$ tree ./routes` sitemap, and architectural wordmark + legal bar.
4. **`minimal-app-utility`**: Compact single-row utility footer for authenticated dashboards and workspaces: brand name, copyright, legal links (`min-h-[44px]`), optional locale slot, and `StatusPill`.
5. **`commerce-trust`**: Brand/telemetry row, multi-column catalog/support links, optional newsletter signup, and a trust-badge strip (`ShieldCheck` stroke icons, zero UI emojis).

## 2. Health Probe & `StatusPill` Discipline

- Fetch `healthEndpoint` **once on mount** with `{ method: 'GET', cache: 'no-store' }` — never run a background `setInterval` polling loop from a static footer component.
- Clicking `StatusPill` toggles an accessible telemetry popover (`aria-expanded`, `aria-controls`, `role="dialog"`, Escape and outside `pointerdown` dismissal).
- Display latency in `font-mono tabular-nums`, runtime/region label, and an explicit manual refresh button (`aria-label="Refresh health status"`, `min-h-[44px] min-w-[44px]`, `touch-manipulation`).

## 3. Touch, IME & Contrast Checklist

- Every `<a>`, `<button>`, and `<input>` inside the footer enforces `min-h-[44px]` and `touch-manipulation`.
- Route filter and newsletter inputs use `text-base md:text-sm` to prevent iOS Safari auto-zoom and guard `Enter` with `!e.nativeEvent.isComposing && e.keyCode !== 229`.
- Run `audit_ui_code` (`--strict`) and `audit_live_ui` with `presets: ["a4-duo", "monochrome-ink"]` to verify `accent-contrast-aa` across both polarities.
