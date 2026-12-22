# Creative Aesthetic Grammar & Anti-Cookie-Cutter Engine

Precision Lab UI separates **Layer 1 Invariant Laws** (WCAG 2.2 AA / APCA contrast, 44px touch targets, IME safety, reduced-motion, zero UI emojis) from **Layer 2 Creative Design Axes** so products look bespoke without sacrificing engineering rigor.

## Design Interview

Read the brief and existing project first. Skip the interview for a complete approved brief. For an audit-only request, report findings without editing or redesigning. Keep focused fixes within their original scope.

Use the host's question UI if available; otherwise ask in chat. Do not require AgentKit, MCP, or a particular harness. Ask only unanswered questions that change what you build, one at a time. Start with who will use the page and what they should do first. Then clarify visual character or references to follow/avoid, and practical constraints (existing brand, mobile, density, dark/light, motion, and available assets) only as needed. Let the user answer freely, say “keep what we have,” or delegate a named decision.

When there is a real choice, offer two distinct directions with specific examples of layout, color/type, and motion plus the tradeoff. Include “my own direction”; options are not tied to recipes or presets. Show a small visual preview or text wireframe when useful. Recap the page goal, chosen direction, what stays unchanged, and how the user will know it is done. Ask to confirm or edit the recap. A delegated choice is not approval to edit. If approval is missing, return the proposed brief and stop before selecting a preset or editing files. Save only the approved decisions into the project's existing design brief or `DESIGN.md`; mark delegated choices separately. Ask again only if a new visual decision materially changes the approved direction.

Choose tokens and components **after** the decision. The archetypes below illustrate possibilities; invent or mix directions when the brief calls for it. Keep accessibility, contrast, keyboard navigation, visible focus, mobile and reduced-motion checks for every style.

## Polish existing UI

Use this route for “make the current UI more refined,” not for audit-only requests or a new theme. Read the actual surface, its existing `DESIGN.md`, and current components before offering a style. Audit-only remains read-only.

1. Capture one target workflow with synthetic data. Identify its primary action, the three clearest friction points and what must stay unchanged. On existing screens, propose two concrete treatments only if the choice matters; an approved brief skips the second interview. Keep agreed decisions in the existing brief. Do not add a new design system or framework merely to refine one surface.
2. Establish a clear hierarchy using the project's semantic tokens and type/spacing roles. Keep the frequent action visible; group repeated metadata and move optional details behind a keyboard-operable disclosure. Never hide actionable warnings, active filtering, required identity, or critical status. Keep the native window chrome and OS behavior unless the request requires changing them.
3. Verify before/after with the same fixture, window size, theme and state. Use real interaction (including keyboard focus, search, and disclosure), not just an attractive empty screen. Check long strings, loading, empty and error states where they apply. Do not use real account identifiers in fixtures or screenshots.

For a browser-backed desktop surface, audit fine-pointer window sizes separately from touch. Example from this checkout (choose the themes the app supports):

```bash
node skills/precision-lab-ui/scripts/audit-live.mjs http://127.0.0.1:3000 --theme both --devices desktop-compact,desktop-narrow --strict
```

`desktop-compact` is 1153×773 and `desktop-narrow` is 440×720 (CSS pixels). Neither simulates native OS chrome, actual window management, touch, nor 150% Windows DPI. Verify those independently when part of the product. The existing 44 px control-size advisory still applies and is promoted by `--strict`; distinguish an approved desktop density trade-off from a touch-target failure. For web, keep mobile audit as well. An audit result is a regression check, not a taste score: record what got easier to read or use and track how many review rounds it took.

### Native desktop: carry the design into the real renderer

- Treat an HTML or image concept as a taste check, not implementation evidence. Record which concrete choices the user liked or rejected before adding a palette or recipe. A contrast pass is a floor, not proof that a panel feels polished.
- Translate the approved hierarchy into the app's toolkit: one calm work surface, a legible mode selector, and one obvious frequent action. Reuse the existing platform text pipeline and preserve accents/diacritics, window controls, and keyboard behavior. Favor fewer visual containers over more decorative effects.
- Compare the approved preview and the **same renderer used by the app** with the same synthetic content and state. At minimum record narrow and normal logical window sizes, the focused control, a long draft that scrolls without hiding the primary action, and loading/error or stale-result states. For copied or exported results, check that pending, failed, and outdated output is not mistaken for a completed response.
- Label evidence separately: **concept**, **toolkit render**, **native window** (OS, real display scaling, resizing/focus/window controls), and **user approval**. A headless render or an OS-labelled CI runner cannot substitute for native-window acceptance. Report what differs from the approved concept and what remains untested; never count it as fewer review rounds without measuring.

## 1. Six Aesthetic Archetypes

| Archetype | Default Layout | Default Motion | Visual Signature |
| :--- | :--- | :--- | :--- |
| `swiss-editorial` | `editorial-monograph` | `calm-zero-motion` | 1px hairlines, tight display tracking (`-0.03em`), asymmetric whitespace |
| `neo-brutalist` | `asymmetric-split` | `tactical-canvas-2d` | 2px hard ink borders, `0-4px` corners, hard `4px 4px 0px` offset shadows |
| `warm-organic` | `narrative-scroll` | `parallax-depth-2_5d` | Warm stone neutrals (`#FAF8F5` / `#0E0C0A`), serif display + humanist sans |
| `spatial-bento` | `bento-modular` | `css-3d-micro-tilt` | Varied `2x2` / `2x1` / `1x1` grid cells, subtle specular rims |
| `high-craft-monochrome` | `dashboard-workbench` | `calm-zero-motion` | Luminance-stepped ink hierarchy, semantic-only color |
| `kinetic-typographic` | `narrative-scroll` | `kinetic-type-choreography` | Oversized display type (`-0.04em`), compositor-only kinetic motion |

### Optional examples after approval
- **Developer Tools, Docs & Engineering Consoles:** Start with `swiss-editorial` or `high-craft-monochrome` (`calm-zero-motion`).
- **AI Workspaces & Feature Matrices:** Pair `spatial-bento` with `bento-modular` and `adaptive-bento-grid.tsx`.
- **Editorial Launches & Storytelling:** Pair `warm-organic` or `kinetic-typographic` with `narrative-scroll` and `parallax-depth-stage.tsx`.
- **Bold Technical Campaigns:** Pair `neo-brutalist` with `asymmetric-split` and `tactile-3d-canvas.tsx`.

---

## 2. Five Layout Grammars & Five Motion Archetypes

### Layout Grammars
- `editorial-monograph`: Single-column narrative spine with asymmetric 12-col pull-quotes and sticky index rail (`68ch` max measure).
- `bento-modular`: Mixed-span CSS Grid (`2x2` hero, `2x1` telemetry, `1x1` metric tiles) with uniform `16px-20px` gutters (`60ch` max measure).
- `asymmetric-split`: `42/58` sticky thesis column paired with scrolling visual proof or interactive workbench (`58ch` max measure).
- `dashboard-workbench`: Compact top command bar, collapsible left rail, high-density tabular/inspector main canvas (`72ch` max measure).
- `narrative-scroll`: Full-bleed chapter bands alternating typographic statements with interactive focal stages (`64ch` max measure).

### Motion Archetypes & Reduced-Motion Contracts
| Motion Archetype | Tier | Allowed Properties | Duration | Reduced-Motion Fallback |
| :--- | :--- | :--- | :--- | :--- |
| `calm-zero-motion` | `static-first` | `opacity`, `color`, `border-color` | `140ms` | Immediate state switch (`0ms`), zero displacement |
| `tactical-canvas-2d` | `2d-canvas` | `transform`, `opacity` | `180ms` | Single static rendered lattice frame, no `rAF` loop |
| `css-3d-micro-tilt` | `css-3d` | `transform`, `opacity` | `220ms` | Flat 2D card with crisp border highlight |
| `parallax-depth-2_5d` | `scroll-depth` | `transform`, `opacity` | `320ms` | Stacked static sections, zero scroll translation |
| `kinetic-type-choreography` | `typographic-motion` | `transform`, `opacity` | `260ms` | Full-opacity static display headline |

Every motion archetype MUST animate compositor-only properties (`transform`, `opacity`) and gate hover/pointer effects behind `(hover: hover) and (pointer: fine)` + `(prefers-reduced-motion: no-preference)`.

---

## 3. Theme scope and optional OKLCH generation

- For a custom or single theme, skip dual-polarity generators. Preserve the approved palette, typography and modes in the project's tokens and brief. Do not add a second mode or theme switcher to a single-theme design.
- Only if the user selected Precision Lab polarity (including `--polarity dark-only` or `--polarity light-only`): use `creative-engine.mjs` (`synthesizeDesignDirection`) or the MCP tool `synthesize_design_direction` for gamut-clamped OKLCH accents.
- `synthesizeDesignDirection()` outputs:
  1. `palette` (Crisp Light & Obsidian Dark surfaces + accents),
  2. `contrastReport` (WCAG 2.2 AA ratio + APCA-W3 Lc),
  3. `cssTokens` (drop-in CSS custom properties),
  4. `dtcgTokens` (W3C Design Tokens Community Group JSON),
  5. `designMd` (a complete, portable `DESIGN.md` tailored to your brand, domain, archetype, layout, and motion tier).
- Use a contrasting foreground token on each accent surface. The Precision Lab equivalents are `--brand-foreground`, `--brand-secondary-foreground`, and `--on-brand-gradient`.
- Never pair `brand-gradient-surface` or `bg-[var(--brand-primary)]` with hardcoded `text-white` or `text-black`—especially for `monochrome-ink` dark mode where primary is `#FAFAFA`.

---

## 4. Anti-Cookie-Cutter Guardrails

Apply these Precision Lab examples only where they fit the approved direction. Do not substitute the example colors, layout or exports for the user's choices.

1. **Reject Uniform 3-Column SaaS Card Grids:** Vary composition rhythm using `2x2` / `2x1` / `1x1` Bento spans (`adaptive-bento-grid.tsx`) or `42/58` asymmetric splits.
2. **Domain-Artifact Grounding:** Anchor the hero and primary canvas around one concrete interactive **Primary Domain Artifact** (e.g., live tier comparator, split-pane triage inspector, slot picker, or prompt composer) rather than generic 3-card feature filler.
2. **Surface Contrast Over Drop Shadows:** Express elevation through luminance steps (`#09090B` -> `#111115` -> `#1C1C22`) and `1px` hairline borders before reaching for blurred drop shadows.
3. **Zero Mobile `backdrop-blur`:** Protect `iOS WKWebView` VRAM budgets by keeping frosted-glass blur off mobile sheets and stacked cards.
4. **Single Source of Truth (`registry.json`):** Query `search_pattern_registry` or `precision-lab://registry/json` to pull stack-agnostic behavior prompts and verified TSX recipes aligned with your chosen archetype.
5. **Exports:** Keep the requested outputs in sync; do not create extra formats.
