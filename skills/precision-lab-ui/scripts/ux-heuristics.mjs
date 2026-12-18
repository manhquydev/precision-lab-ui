import path from 'node:path';
import { extractOpeningTags, parseIgnoreDirectives, filterIgnoredFindings } from './audit-ui.mjs';

export { parseIgnoreDirectives };

export const UX_REMEDIATION = {
  'no-ui-emoji': 'Replace UI emojis with crisp 1.6-2px stroke SVG/Lucide icons.',
  'ios-input-zoom': 'Use `text-base md:text-sm` (>=16px on mobile) on form inputs/textareas/selects.',
  'touch-target-44': 'Add `min-h-[44px] min-w-[44px]` to interactive buttons/links/tabs.',
  'dvh-viewport': 'Replace static `vh` units with `dvh` (e.g. `min-h-[100dvh]`, `max-h-[90dvh]`).',
  'reduced-motion-guard': 'Guard CSS animations and `requestAnimationFrame` loops with `prefers-reduced-motion: reduce`.',
  'forbidden-surface-gradient': 'Remove gradients from tables, inputs, and sidebars; reserve gradients for hero/action surfaces.',
  'shadow-stacking': 'Use 1px hairline borders instead of stacked or `shadow-2xl` shadows.',
  'no-raw-template-leak': 'Replace leftover `{{...}}` template placeholders with real content.',
  'ime-safe-enter-submit': 'Guard Enter submission with `!e.nativeEvent.isComposing && e.keyCode !== 229`.',
  'color-scheme-meta-sync': 'Sync `document.documentElement.style.colorScheme` and `meta[name="color-scheme"]` on theme toggle.',
  'overflow-risk-layout': 'Wrap negative horizontal offsets in `overflow-hidden`/`overflow-x-clip` and add `overflow-x-auto` or `whitespace-pre-wrap` to `<pre>`.',
  'content-visibility-trap': 'Remove `content-visibility: auto` on dynamic sections to avoid scroll-jump glitches.',
  'missing-touch-action': 'Add `touch-action: manipulation` on base `button, a` rules to prevent 300ms double-tap zoom delay.',
  'hardcoded-accent-foreground': 'Use `text-[var(--on-brand-gradient)]` or `text-[var(--brand-foreground)]` instead of hardcoded `text-white`/`text-black` on accent surfaces.',
  'oklch-apca-palette-contrast': 'Adjust foreground or background lightness so `--brand-foreground`/`--brand-primary` and `--text-primary`/`--surface-canvas` meet >= 4.5:1 WCAG AA.',
  'raf-lifecycle-guard': 'Pause `requestAnimationFrame` loops when off-screen (`IntersectionObserver`), hidden (`visibilitychange`), or `prefers-reduced-motion` is enabled.',
  'dialog-dismiss-guard': 'Add `closedby="any"` or backdrop dismiss plus `overscroll-behavior: contain` on `<dialog>` overlays.',
  'icon-button-aria-label': 'Provide `aria-label` (or `sr-only` text) on icon-only `<button>` elements.',
  'flex-overflow-risk': 'Add `min-w-0` on flex children containing `<code>`/`<pre>` or long unbroken text.',
  'sticky-ancestor-overflow': 'Replace `overflow-hidden` / `overflow-x-hidden` on `html`, `body`, and layout/shell wrappers with `overflow-x-clip` so `position: sticky` rails stay pinned.',
  'non-semantic-click-handler': 'Replace clickable `<div>`/`<span>` with native `<button>` or add `role="button"`, `tabIndex={0}`, and `onKeyDown`.',
  'unlabeled-form-control': 'Associate `<input>`, `<select>`, or `<textarea>` with a `<label htmlFor>`, `aria-label`, `aria-labelledby`, or `title`.',
  'unguarded-mobile-backdrop-blur': 'Gate heavy `backdrop-blur-md`/`lg`/`xl`/`2xl`/`3xl` behind `md:` or use a solid/translucent surface.',
  'implicit-button-type': 'Add explicit `type="button"` (or `type="submit"`/`type="reset"`) on `<button>` elements to prevent accidental form submission.',
  'dead-interactive-link': 'Replace dead `href="#"` or `javascript:` links with a `<button type="button">` for actions or a real route/fragment `#section-id`.',
  'z-index-arms-race': 'Replace arbitrary `z-[999]` / `zIndex: 9999` values with semantic layering tokens or `z-10`–`z-50`.',
  'unsized-img-cls': 'Add explicit `width` and `height` attributes (or `aspect-*`/`w-* h-*`/`size-*`/`fill`) on `<img>` elements to prevent Cumulative Layout Shift (CLS).',
  'arbitrary-color-drift': 'Replace hardcoded arbitrary hex Tailwind utilities (`bg-[#...]`, `text-[#...]`) with semantic CSS variables (`var(--...)`).',
  'unwrapped-wide-table': 'Wrap `<table>` in a container with `overflow-x-auto` (or `overflow-auto` / `overflow-x-scroll`) so wide tables scroll horizontally on mobile.',
  'form-autocomplete-wiring': 'Add explicit `autoComplete` (`email`, `current-password`, `new-password`, `tel`) on email/password/tel `<input>` elements.',
  'fixed-bottom-safe-area': 'Add `pb-[env(safe-area-inset-bottom)]` or `pb-safe` on `fixed bottom-0` bars so content clears mobile home indicators.',
  'tailwind-v4-color-wrap': 'Reference full-color CSS variables directly as `var(--token)` instead of wrapping them in `hsl(var(--token))` or `rgb(var(--token))`.',
  'tailwind-mixed-v3-v4': 'Remove legacy Tailwind v3 `@tailwind base/components/utilities` directives when using Tailwind v4 `@import "tailwindcss"` or `@theme`.',
  'positive-tabindex': 'Replace positive `tabIndex` values (`tabIndex > 0`) with `tabIndex={0}` or native DOM order.',
  'ambiguous-link-text': 'Replace generic link text ("click here", "read more", "learn more") with descriptive destination text or add `aria-label`.',
  'react-hook-in-callback': 'Extract the callback body into a child React component and call hooks at its top level instead of inside `.map()`/`.filter()`/`.forEach()`.',
  'ai-placeholder-copy-leak': 'Replace unreplaced AI placeholder copy/data ("Lorem ipsum", "m@example.com", "Acme Inc", "Elevate your workflow", "+20.1% from last month", "John Doe", "Oops! Something went wrong") with domain-authentic copy.',
  'decorative-blur-orb-spam': 'Remove stacked decorative `blur-3xl` / `blur-[80px+]` `rounded-full` glow orbs and replace with 1px hairlines or subtle coordinate grids.',
  'gradient-heading-clip': 'Use crisp solid typography on `<h1>`–`<h3>` headings instead of `bg-clip-text text-transparent` gradients.',
  'design-contract-drift': 'Align polarity (`dark:` vs `bg-white`), palette tokens (avoid unmapped `indigo`/`violet`/`purple` utilities), and reuse existing `components/ui/` primitives instead of raw `<table>`/`<dialog>`.',
  'rigid-desktop-grid': 'Use mobile-first grid columns (`grid-cols-1 md:grid-cols-4`), responsive tracks (`grid-cols-1 md:grid-cols-[240px_1fr]`), or `max-w-full`/`overflow-x-auto` guards on wide fixed-pixel elements.',
  'unhandled-async-triad': 'Handle all three async lifecycle states (loading skeleton/indicator, error alert/boundary, and empty state) for dynamic collection queries.',
  'multi-route-layout-drift': 'Align route page containers (`mx-auto max-w-*`) and `<PageShell>` wrappers with DESIGN.md and sibling routes.',
  'unpaired-polarity-surface': 'Pair hardcoded light-only utilities (`bg-white`, `bg-gray-50`, `text-slate-900`, `border-zinc-200`) with `dark:` variants or semantic CSS variables.',
  'ssr-hydration-hazard': 'Defer browser-only (`localStorage`, `window`, `navigator`) and non-deterministic (`Date.now()`, `Math.random()`) reads to `useEffect` or client-only state.',
  'form-submit-hazard': 'Wire `<form>` with `onSubmit` (or `action`/`method="dialog"`) and guard async submit buttons with `disabled` or `aria-disabled`.',
  'touch-hover-only-disclosure': 'Pair `group-hover:` disclosure controls with `focus-visible:`, `group-focus-within:`, or mobile `max-md:` visibility so touch and keyboard users can reach them.',
  'destructive-action-unguarded': 'Guard irreversible destructive buttons (delete account/project, revoke token/access, drop table) behind an `AlertDialog`/`ConfirmDialog` or explicit two-step confirmation state.',
  'accessible-chart-and-svg': 'Add `aria-label`, `aria-labelledby`, or a `<title>` element to chart-scale `<svg>` elements, or mark decorative SVGs with `aria-hidden="true"`.',
};

export const UX_PATCH_EXAMPLES = {
  'no-ui-emoji': {
    replacementHint: 'Replace emoji character with a crisp stroke SVG or Lucide icon component.',
    patchExample: '<Sparkles className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />',
  },
  'ios-input-zoom': {
    replacementHint: 'Use `text-base md:text-sm` on form controls so mobile computed font-size is >= 16px.',
    patchExample: 'className="min-h-11 text-base md:text-sm"',
  },
  'touch-target-44': {
    replacementHint: 'Ensure interactive controls meet >= 44x44px hit area with `touch-manipulation`.',
    patchExample: 'className="inline-flex min-h-11 min-w-11 items-center justify-center touch-manipulation"',
  },
  'dvh-viewport': {
    replacementHint: 'Replace `100vh`/`90vh` with `100dvh`/`90dvh`.',
    patchExample: 'className="min-h-[100dvh]"',
  },
  'reduced-motion-guard': {
    replacementHint: 'Wrap animations/rAF loops in a `prefers-reduced-motion: reduce` guard.',
    patchExample: '@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }',
  },
  'forbidden-surface-gradient': {
    replacementHint: 'Replace surface gradient on tables/inputs/sidebars with solid `bg-[var(--surface-elevated)]`.',
    patchExample: 'className="bg-[var(--surface-elevated)] border border-[var(--border-hairline)]"',
  },
  'shadow-stacking': {
    replacementHint: 'Replace `shadow-2xl` or stacked shadows with a crisp 1px hairline border.',
    patchExample: 'className="border border-[var(--border-hairline)] shadow-sm"',
  },
  'no-raw-template-leak': {
    replacementHint: 'Replace unresolved `{{...}}` template tokens with actual values.',
    patchExample: 'const label = brandName;',
  },
  'ime-safe-enter-submit': {
    replacementHint: 'Guard `Enter` key handlers against IME composition (`isComposing` / `keyCode === 229`).',
    patchExample: 'if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) { onSubmit(); }',
  },
  'color-scheme-meta-sync': {
    replacementHint: 'Sync `document.documentElement.style.colorScheme` and `meta[name="color-scheme"]` on theme change.',
    patchExample: 'document.documentElement.style.colorScheme = nextTheme;',
  },
  'overflow-risk-layout': {
    replacementHint: 'Add `overflow-x-auto` or `whitespace-pre-wrap` on `<pre>` and `overflow-x-clip` on negative-offset wrappers.',
    patchExample: '<pre className="overflow-x-auto max-w-full">',
  },
  'content-visibility-trap': {
    replacementHint: 'Remove `content-visibility: auto` from dynamic height sections.',
    patchExample: '/* Remove content-visibility: auto; */',
  },
  'missing-touch-action': {
    replacementHint: 'Add `touch-action: manipulation;` to base `button, a` CSS rules.',
    patchExample: 'button, a { touch-action: manipulation; }',
  },
  'hardcoded-accent-foreground': {
    replacementHint: 'Bind accent foreground text to `text-[var(--brand-foreground)]` or `text-[var(--on-brand-gradient)]`.',
    patchExample: 'className="bg-[var(--brand-primary)] text-[var(--brand-foreground)]"',
  },
  'oklch-apca-palette-contrast': {
    replacementHint: 'Use `pickReadableForeground` or adjust lightness so foreground/background contrast is >= 4.5:1.',
    patchExample: '--brand-foreground: #09090b;',
  },
  'raf-lifecycle-guard': {
    replacementHint: 'Gate `requestAnimationFrame` with `IntersectionObserver`, `visibilitychange`, and `prefers-reduced-motion`.',
    patchExample: 'if (document.hidden || reducedMotion) return;',
  },
  'dialog-dismiss-guard': {
    replacementHint: 'Add `closedby="any"` and `overscroll-contain` to `<dialog>`.',
    patchExample: '<dialog closedby="any" className="overscroll-contain">',
  },
  'icon-button-aria-label': {
    replacementHint: 'Add a descriptive `aria-label` to icon-only `<button>` elements.',
    patchExample: '<button type="button" aria-label="Close panel" className="min-h-11 min-w-11">',
  },
  'flex-overflow-risk': {
    replacementHint: 'Add `min-w-0` on flex/grid children containing code or long text.',
    patchExample: '<div className="min-w-0 flex-1">',
  },
  'sticky-ancestor-overflow': {
    replacementHint: 'Replace `overflow-hidden` / `overflow-x-hidden` on sticky ancestors with `overflow-x-clip`.',
    patchExample: '<div className="overflow-x-clip">',
  },
  'non-semantic-click-handler': {
    replacementHint: 'Use a native `<button type="button">` or add `role="button" tabIndex={0}` and `onKeyDown` handler.',
    patchExample: '<button type="button" onClick={handleSelect} className="min-h-11 text-left">Select</button>',
  },
  'unlabeled-form-control': {
    replacementHint: 'Add `id` paired with `<label htmlFor>`, or `aria-label` / `aria-labelledby` / `title`.',
    patchExample: '<input id="work-email" type="email" aria-label="Work email" className="min-h-11 text-base md:text-sm" />',
  },
  'unguarded-mobile-backdrop-blur': {
    replacementHint: 'Prefix heavy `backdrop-blur-*` with `md:` and provide a crisp opaque/translucent mobile surface.',
    patchExample: 'className="bg-[var(--surface-elevated)]/95 md:backdrop-blur-md"',
  },
  'implicit-button-type': {
    replacementHint: 'Add explicit `type="button"` (or `type="submit"`/`type="reset"`) to `<button>`.',
    patchExample: '<button type="button" onClick={onAction}>Action</button>',
  },
  'dead-interactive-link': {
    replacementHint: 'Use `<button type="button">` for JS actions or a real route/fragment `#section-id` instead of `href="#"` / `javascript:`.',
    patchExample: '<button type="button" onClick={handleAction} className="min-h-11">Open details</button>',
  },
  'z-index-arms-race': {
    replacementHint: 'Use standard scale `z-10`–`z-50` or a CSS variable token instead of `z-[999]` / `zIndex: 9999`.',
    patchExample: 'className="z-50"',
  },
  'unsized-img-cls': {
    replacementHint: 'Provide explicit `width` & `height` attributes or `aspect-*` / `w-* h-*` sizing on `<img>` to prevent CLS.',
    patchExample: '<img src="/hero.webp" alt="Hero" width={800} height={450} className="w-full h-auto" />',
  },
  'arbitrary-color-drift': {
    replacementHint: 'Consolidate arbitrary hex Tailwind color utilities into semantic CSS custom properties (`var(--surface-*)`, `var(--text-*)`).',
    patchExample: 'className="bg-[var(--surface-elevated)] text-[var(--text-primary)] border-[var(--border-hairline)]"',
  },
  'unwrapped-wide-table': {
    replacementHint: 'Wrap `<table>` in an `overflow-x-auto` container so wide tables do not cause horizontal page overflow.',
    patchExample: '<div className="overflow-x-auto"><table className="w-full">...</table></div>',
  },
  'form-autocomplete-wiring': {
    replacementHint: 'Wire `autoComplete` on email, password, and tel inputs for password managers and mobile autofill.',
    patchExample: '<input id="email" type="email" autoComplete="email" className="min-h-11 text-base md:text-sm" />',
  },
  'fixed-bottom-safe-area': {
    replacementHint: 'Add `pb-[env(safe-area-inset-bottom)]` or `pb-safe` to `fixed bottom-0` bars for iOS/Android home-indicator clearance.',
    patchExample: 'className="fixed bottom-0 inset-x-0 pb-[env(safe-area-inset-bottom)]"',
  },
  'tailwind-v4-color-wrap': {
    replacementHint: 'Use `var(--token)` directly in `@theme` and CSS declarations when `--token` holds `#...`, `oklch(...)`, `hsl(...)`, or `rgb(...)`.',
    patchExample: '@theme inline { --color-primary: var(--primary); }',
  },
  'tailwind-mixed-v3-v4': {
    replacementHint: 'Use `@import "tailwindcss";` alone in Tailwind v4 and remove legacy `@tailwind base/components/utilities` directives.',
    patchExample: '@import "tailwindcss";',
  },
  'positive-tabindex': {
    replacementHint: 'Replace `tabIndex={1}` / `tabindex="1"` with `tabIndex={0}` or rely on natural DOM focus order.',
    patchExample: '<button type="button" tabIndex={0}>Continue</button>',
  },
  'ambiguous-link-text': {
    replacementHint: 'Use descriptive link text that names the destination or add a specific `aria-label`.',
    patchExample: '<a href="/docs/tokens">Read the token architecture guide</a>',
  },
  'react-hook-in-callback': {
    replacementHint: 'Extract the callback body into a dedicated child component so React Hooks are called at the top level.',
    patchExample: 'function ItemRow({ item }) { const [open, setOpen] = useState(false); return <li>{item.name}</li>; }',
  },
  'ai-placeholder-copy-leak': {
    replacementHint: 'Replace generic AI template copy and placeholder emails/names with real product domain strings.',
    patchExample: 'const supportEmail = "ops@northstar-lab.io";',
  },
  'decorative-blur-orb-spam': {
    replacementHint: 'Replace multiple blurred glow orbs with a clean 1px hairline border or subtle grid.',
    patchExample: '<div className="border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)]" />',
  },
  'gradient-heading-clip': {
    replacementHint: 'Render `<h1>`–`<h3>` with solid `text-[var(--text-primary)]` for crisp contrast and legibility.',
    patchExample: '<h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">',
  },
  'design-contract-drift': {
    replacementHint: 'Follow the project DESIGN.md polarity, palette tokens, and existing `components/ui/` primitives.',
    patchExample: 'className="bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)]"',
  },
  'rigid-desktop-grid': {
    replacementHint: 'Collapse multi-column grids to `grid-cols-1`/`grid-cols-2` on mobile and guard fixed-pixel widths with `max-w-full` or `overflow-x-auto`.',
    patchExample: 'className="grid grid-cols-1 gap-4 md:grid-cols-4"',
  },
  'unhandled-async-triad': {
    replacementHint: 'Render explicit loading, error (`role="alert"`), and empty (`items.length === 0`) branches alongside `.map()`.',
    patchExample: 'if (isLoading) return <Skeleton />; if (isError) return <div role="alert">Failed to load</div>; if (items.length === 0) return <EmptyState />;',
  },
  'multi-route-layout-drift': {
    replacementHint: 'Use the shared route container `max-w-*` width or `<PageShell>` defined in DESIGN.md and sibling routes.',
    patchExample: '<main className="mx-auto max-w-7xl px-4 py-8">',
  },
  'unpaired-polarity-surface': {
    replacementHint: 'Add matching `dark:` utilities or use semantic tokens (`bg-[var(--surface-canvas)] text-[var(--text-primary)]`).',
    patchExample: 'className="bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100"',
  },
  'ssr-hydration-hazard': {
    replacementHint: 'Initialize state with a deterministic SSR-safe default and sync browser/time values inside `useEffect`.',
    patchExample: 'const [token, setToken] = useState<string | null>(null); useEffect(() => { setToken(localStorage.getItem("token")); }, []);',
  },
  'form-submit-hazard': {
    replacementHint: 'Attach `onSubmit` to `<form>` and disable `type="submit"` buttons while an async submission is pending.',
    patchExample: '<form onSubmit={handleSubmit}><button type="submit" disabled={isSubmitting}>Save</button></form>',
  },
  'touch-hover-only-disclosure': {
    replacementHint: 'Keep hover-revealed controls reachable via `group-focus-within:`, `focus-visible:`, or `max-md:opacity-100` on touch devices.',
    patchExample: 'className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 max-md:opacity-100"',
  },
  'destructive-action-unguarded': {
    replacementHint: 'Open a confirmation `AlertDialog` or `ConfirmDialog` before executing irreversible destructive mutations.',
    patchExample: '<button type="button" onClick={() => setConfirmOpen(true)}>Delete project</button>',
  },
  'accessible-chart-and-svg': {
    replacementHint: 'Provide `aria-label` (or a `<title>` child) on informative chart `<svg>` elements, or `aria-hidden="true"` if decorative.',
    patchExample: '<svg viewBox="0 0 320 120" role="img" aria-label="Monthly active users trend">...</svg>',
  },
};

export const SLOP_STACK_RULES = Object.freeze([
  'no-ui-emoji',
  'forbidden-surface-gradient',
  'shadow-stacking',
  'arbitrary-color-drift',
  'ai-placeholder-copy-leak',
  'decorative-blur-orb-spam',
  'gradient-heading-clip',
  'design-contract-drift',
]);

const SLOP_STACK_RULE_SET = new Set(SLOP_STACK_RULES);

export function computeSlopStack(findings = []) {
  const triggered = new Set();
  for (const f of findings) {
    if (f && SLOP_STACK_RULE_SET.has(f.rule)) {
      triggered.add(f.rule);
    }
  }
  const slopStack = triggered.size;
  return {
    slopStack,
    templateSlopRisk: slopStack >= 4,
  };
}

export function parseDesignContract(designMdText = '', ownedPrimitives = []) {
  const text = typeof designMdText === 'string' ? designMdText : '';
  const normalizedOwned = new Set(
    (Array.isArray(ownedPrimitives) ? ownedPrimitives : [])
      .map((p) => String(p || '').trim().toLowerCase().replace(/\.[a-z0-9]+$/i, ''))
      .filter(Boolean)
  );

  // Also allow owned primitives declared inside DESIGN.md if any
  const ownedMatch = text.match(/(?:owned\s+primitives|ui\s+primitives)\s*:\s*([^\r\n]+)/i);
  if (ownedMatch) {
    for (const part of ownedMatch[1].split(/[,`|\s]+/)) {
      const cleaned = part.trim().toLowerCase();
      if (cleaned) normalizedOwned.add(cleaned);
    }
  }

  const presetMatch = text.match(/(?:\*\*)?Preset(?:\*\*)?\s*:\s*`?([a-z0-9-]+)`?/i);
  const preset = presetMatch ? presetMatch[1].toLowerCase() : null;

  let polarity = null;
  const explicitLightOnly = /\b(?:polarity\s*:\s*light-only|light-only|light\s+mode\s+only)\b/i.test(text);
  const explicitDarkOnly = /\b(?:polarity\s*:\s*dark-only|dark-only|dark\s+mode\s+only)\b/i.test(text);
  if (explicitLightOnly && !explicitDarkOnly) {
    polarity = 'light-only';
  } else if (explicitDarkOnly && !explicitLightOnly) {
    polarity = 'dark-only';
  } else {
    const hasDarkSection = /(?:###?\s*.*\bdark\b|obsidian\s+dark|polarity\s*:\s*dark)/i.test(text);
    const hasLightSection = /(?:###?\s*.*\blight\b|crisp\s+light|polarity\s*:\s*light)/i.test(text);
    if (hasDarkSection && hasLightSection) {
      polarity = 'dual';
    } else if (hasDarkSection) {
      polarity = 'dark-only';
    } else if (hasLightSection) {
      polarity = 'light-only';
    }
  }

  const hues = [];
  const hueRe = /oklch\(\s*[\d.]+%?\s+[\d.]+\s+([\d.]+)(?:deg)?(?:\s*\/\s*[\d.]+%?)?\s*\)/gi;
  let hm;
  while ((hm = hueRe.exec(text)) !== null) {
    const h = Number(hm[1]);
    if (Number.isFinite(h)) hues.push(h);
  }
  const namedHueRe = /(?:primary|secondary|brand)\s*[-_]?\s*hue\s*:\s*([\d.]+)/gi;
  while ((hm = namedHueRe.exec(text)) !== null) {
    const h = Number(hm[1]);
    if (Number.isFinite(h)) hues.push(h);
  }

  const primaryHue = hues.length > 0 ? hues[0] : null;
  const secondaryHue = hues.length > 1 ? hues[1] : null;
  const hasIndigoHue = hues.some((h) => h >= 245 && h <= 305);
  const allowIndigoPalette =
    preset === 'indigo-cyan' ||
    hasIndigoHue ||
    /\b(?:indigo|violet|purple)\b/i.test(preset || '');

  const allowGradientHeadings = /\ballowGradientHeadings\s*:\s*true\b|\ballow\s+gradient\s+headings\b/i.test(text);
  const pageMaxWidthMatch = text.match(/(?:\*\*)?Page (?:Max-Width|Container)(?:\*\*)?\s*:\s*`?(max-w-[a-z0-9-]+)`?/i);
  const pageMaxWidth = pageMaxWidthMatch ? pageMaxWidthMatch[1].toLowerCase() : null;
  const pageShellMatch = text.match(/(?:\*\*)?[Pp]age\s+[Ss]hell(?:\*\*)?\s*:\s*`?<?([A-Z][A-Za-z0-9]+)>?`?/);
  const pageShell = pageShellMatch ? pageShellMatch[1] : null;

  return {
    hasContract: text.trim().length > 0 || normalizedOwned.size > 0,
    preset,
    polarity,
    primaryHue,
    secondaryHue,
    allowIndigoPalette,
    allowGradientHeadings,
    pageMaxWidth,
    pageShell,
    ownedPrimitives: Array.from(normalizedOwned).sort(),
  };
}

export const REPAIR_AGENT_HEADERS = {
  generic: 'AI Coding Assistant — Surgical UX/A11y Repair',
  claude: 'Claude Code — Surgical UX/A11y Repair',
  cursor: 'Cursor Agent — Surgical UX/A11y Repair',
  codex: 'Codex CLI — Surgical UX/A11y Repair',
  antigravity: 'Antigravity Agent — Surgical UX/A11y Repair',
};

export function computeUxScore(errors, warnings) {
  return Math.max(0, 100 - errors * 15 - warnings * 5);
}

export function buildAiRepairPrompt({ file, uxScore, findings, suggestedPatches = [], targetAgent = 'generic' }) {
  if (!Array.isArray(findings) || findings.length === 0) return '';
  const agentKey = Object.prototype.hasOwnProperty.call(REPAIR_AGENT_HEADERS, targetAgent)
    ? targetAgent
    : 'generic';
  const header = REPAIR_AGENT_HEADERS[agentKey];
  const lines = [
    `[${header}]`,
    `Target: ${file} (UX Score: ${uxScore}/100, ${findings.length} finding(s))`,
    '',
    'Fix ONLY the Precision Lab UI findings listed below. Preserve 100% of existing props, state, event logic, data fetching, and API contracts—do not refactor unrelated code.',
    '',
    'Findings:',
  ];
  findings.forEach((f, idx) => {
    const patch =
      suggestedPatches[idx] ||
      suggestedPatches.find((p) => p.rule === f.rule && p.line === f.line) ||
      UX_PATCH_EXAMPLES[f.rule];
    const hint = patch?.replacementHint || UX_REMEDIATION[f.rule] || f.message;
    const loc = `${f.file || file}:${f.line}`;
    lines.push(`${idx + 1}. [${String(f.severity || 'warn').toUpperCase()}] ${loc} — ${f.rule}`);
    lines.push(`   Issue: ${f.message}`);
    lines.push(`   Fix: ${hint}`);
  });
  lines.push('');
  lines.push('After applying the minimal diffs, re-run the Precision Lab UI audit and verify 0 errors and 0 warnings.');
  return lines.join('\n');
}

export function buildSuggestedPatches(findings) {
  return findings.map((f) => {
    const patch = UX_PATCH_EXAMPLES[f.rule] || {
      replacementHint: UX_REMEDIATION[f.rule] || f.message,
      patchExample: '// Review finding and apply Precision Lab UI token/guard',
    };
    return {
      file: f.file,
      line: f.line,
      rule: f.rule,
      severity: f.severity,
      replacementHint: patch.replacementHint,
      patchExample: patch.patchExample,
    };
  });
}

function stripTagsBraceAware(inner) {
  let out = '';
  let inTag = false;
  let braceDepth = 0;
  let quote = null;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (!inTag) {
      if (ch === '<' && inner[i + 1] && /[A-Za-z/!]/.test(inner[i + 1])) {
        inTag = true;
        braceDepth = 0;
        quote = null;
      } else {
        out += ch;
      }
      continue;
    }
    if (quote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
    } else if (ch === '{') {
      braceDepth += 1;
    } else if (ch === '}') {
      if (braceDepth > 0) braceDepth -= 1;
    } else if (ch === '>' && braceDepth === 0) {
      inTag = false;
    }
  }
  return out;
}

function findElementBlocks(content, tagName) {
  const blocks = [];
  const openRe = new RegExp(`<${tagName}(?=[\\s>/])`, 'gi');
  const closeRe = new RegExp(`</${tagName}\\s*>`, 'i');
  let m;
  while ((m = openRe.exec(content)) !== null) {
    const startIdx = m.index;
    let j = startIdx + m[0].length;
    let braceDepth = 0;
    let quote = null;
    let openEnd = -1;
    let selfClosing = false;
    while (j < content.length) {
      const ch = content[j];
      if (quote) {
        if (ch === '\\') {
          j += 2;
          continue;
        }
        if (ch === quote) quote = null;
        j += 1;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') {
        quote = ch;
      } else if (ch === '{') {
        braceDepth += 1;
      } else if (ch === '}') {
        if (braceDepth > 0) braceDepth -= 1;
      } else if (ch === '>' && braceDepth === 0) {
        openEnd = j;
        selfClosing = content[j - 1] === '/';
        break;
      }
      j += 1;
    }
    if (openEnd === -1 || selfClosing) continue;
    const attrs = content.slice(startIdx + m[0].length, openEnd);
    const rest = content.slice(openEnd + 1);
    const closeMatch = closeRe.exec(rest);
    if (!closeMatch) continue;
    const inner = rest.slice(0, closeMatch.index);
    blocks.push({ index: startIdx, attrs, inner });
    openRe.lastIndex = openEnd + 1 + closeMatch.index + closeMatch[0].length;
  }
  return blocks;
}

export function collectUxHeuristics(filePath, content, options = {}) {
  const findings = [];
  const ext = path.extname(filePath).toLowerCase();
  const lines = content.split(/\r?\n/);
  const designContract = options?.designContract || null;
  const uiMarkupExts = new Set(['.tsx', '.jsx', '.vue', '.svelte', '.html']);
  const isUiMarkup = uiMarkupExts.has(ext);
  const normalizedPath = filePath.split(path.sep).join('/');

  // 20. Design contract drift (polarity, unmapped stock AI indigo/violet/purple, owned primitive reinvention)
  if (designContract && designContract.hasContract) {
    const isCommentLine = (line) => /^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(line);
    if (designContract.polarity === 'light-only') {
      for (let i = 0; i < lines.length; i += 1) {
        if (isCommentLine(lines[i])) continue;
        if (/(?<![\w-])dark:[a-z0-9_-]+/i.test(lines[i])) {
          findings.push({
            file: filePath,
            line: i + 1,
            rule: 'design-contract-drift',
            severity: 'warn',
            message: 'DESIGN.md specifies `light-only` polarity, but `dark:` utility classes are present.',
          });
          break;
        }
      }
    } else if (designContract.polarity === 'dark-only') {
      for (let i = 0; i < lines.length; i += 1) {
        if (isCommentLine(lines[i])) continue;
        if (/(?<![\w-])bg-white(?=\b|\/)/.test(lines[i])) {
          findings.push({
            file: filePath,
            line: i + 1,
            rule: 'design-contract-drift',
            severity: 'warn',
            message: 'DESIGN.md specifies `dark-only` polarity, but raw `bg-white` canvas utility is present.',
          });
          break;
        }
      }
    }

    if (!designContract.allowIndigoPalette) {
      const indigoRe = /(?:bg|text|border|from|to|via)-(?:indigo|violet|purple)-[4567]00\b/;
      for (let i = 0; i < lines.length; i += 1) {
        if (isCommentLine(lines[i])) continue;
        if (indigoRe.test(lines[i])) {
          findings.push({
            file: filePath,
            line: i + 1,
            rule: 'design-contract-drift',
            severity: 'warn',
            message: 'Unmapped stock AI indigo/violet/purple utility conflicts with DESIGN.md palette.',
          });
          break;
        }
      }
    }
  }

  if (ext === '.css') {
    const directives = parseIgnoreDirectives(content);
    return filterIgnoredFindings(findings, directives);
  }

  // 1. rAF lifecycle guard (IntersectionObserver + visibilitychange + reduced-motion)
  if (/\brequestAnimationFrame\s*\(/.test(content)) {
    const hasIo = /\bIntersectionObserver\b/.test(content);
    const hasVis = /\bvisibilitychange\b/.test(content);
    const hasRm = /prefers-reduced-motion|reducedMotion/i.test(content);
    if (!hasIo || !hasVis || !hasRm) {
      const missing = [
        !hasIo && 'IntersectionObserver',
        !hasVis && 'visibilitychange',
        !hasRm && 'prefers-reduced-motion',
      ].filter(Boolean);
      const rafLine = lines.findIndex((l) => /\brequestAnimationFrame\s*\(/.test(l)) + 1 || 1;
      findings.push({
        file: filePath,
        line: rafLine,
        rule: 'raf-lifecycle-guard',
        severity: 'warn',
        message: `\`requestAnimationFrame\` loop missing lifecycle guard(s): ${missing.join(', ')}.`,
      });
    }
  }

  // 2. <dialog> closedby / backdrop dismiss + overscroll-behavior
  const dialogExts = new Set(['.tsx', '.jsx', '.html', '.vue', '.svelte']);
  if (dialogExts.has(ext) && /<dialog\b/i.test(content)) {
    const hasDismiss = /\bclosedby\b|\bonClick\b|\bonCancel\b|\bonClose\b/i.test(content);
    const hasOverscroll = /\boverscroll-(?:contain|y-contain|none)\b|overscroll-behavior/i.test(content);
    if (!hasDismiss || !hasOverscroll) {
      const dlgLine = lines.findIndex((l) => /<dialog\b/i.test(l)) + 1 || 1;
      findings.push({
        file: filePath,
        line: dlgLine,
        rule: 'dialog-dismiss-guard',
        severity: 'warn',
        message: '`<dialog>` element should include `closedby="any"`/backdrop dismiss and `overscroll-behavior: contain` (`overscroll-contain`).',
      });
    }
  }

  // 3. Icon-only <button> missing aria-label / sr-only
  for (const btn of findElementBlocks(content, 'button')) {
    const hasAccessibleName =
      /\b(aria-label|aria-labelledby|title)\s*=/.test(btn.attrs) || /\bsr-only\b/.test(btn.inner);
    if (hasAccessibleName) continue;
    const strippedText = stripTagsBraceAware(btn.inner).trim();
    const hasIconChild = /<(?:svg|[A-Z][A-Za-z0-9_.]*)\b/.test(btn.inner);
    if (hasIconChild && strippedText.length === 0) {
      const line = content.slice(0, btn.index).split(/\r?\n/).length;
      findings.push({
        file: filePath,
        line,
        rule: 'icon-button-aria-label',
        severity: 'error',
        message: 'Icon-only `<button>` is missing `aria-label`, `aria-labelledby`, or `.sr-only` text.',
      });
    }
  }

  // 18. Ambiguous link text (<a ...>click here / read more / ...</a> without aria-label/title/sr-only)
  const ambiguousLinkRe = /^(?:click here|here|read more|learn more|more|details|link|this link|bam vao day|bấm vào đây|xem them|xem thêm|tai day|tại đây|chi tiet|chi tiết)$/i;
  for (const anchor of findElementBlocks(content, 'a')) {
    const hasAccessibleName =
      /\b(?:aria-label|aria-labelledby|title)\s*=/.test(anchor.attrs) || /\bsr-only\b/.test(anchor.inner);
    if (hasAccessibleName) continue;
    const visibleText = stripTagsBraceAware(anchor.inner)
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/(?:\s*(?:→|›|»|>|\.|!|:|…|&rarr;|&gt;))+\s*$/gi, '')
      .trim();
    if (ambiguousLinkRe.test(visibleText)) {
      const line = content.slice(0, anchor.index).split(/\r?\n/).length;
      findings.push({
        file: filePath,
        line,
        rule: 'ambiguous-link-text',
        severity: 'warn',
        message: `Link text "${visibleText}" is ambiguous out of context (WCAG 2.4.4); use descriptive text or add \`aria-label\`.`,
      });
    }
  }

  // 4. Flex container with code/pre missing min-w-0
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/\bflex\b/.test(line) && !/\bflex-(?:col|wrap)\b/.test(line)) {
      const windowSlice = lines.slice(i, Math.min(lines.length, i + 6)).join('\n');
      if (/<(?:code|pre)\b/.test(windowSlice) && !/\bmin-w-0\b/.test(windowSlice)) {
        findings.push({
          file: filePath,
          line: i + 1,
          rule: 'flex-overflow-risk',
          severity: 'warn',
          message: 'Flex row containing `<code>`/`<pre>` lacks `min-w-0`, risking horizontal overflow on narrow screens.',
        });
      }
    }
  }

  // 5. Sticky ancestor overflow trap (sticky + overflow-hidden / overflow-x-hidden on layout/shell containers without overflow-x-clip / overflow-clip)
  const hasSticky = /\bsticky\b|position\s*:\s*sticky/.test(content);
  const hasOverflowClip = /\boverflow-(?:x-)?clip\b/.test(content);
  if (hasSticky && !hasOverflowClip) {
    const layoutHintRe = /\b(?:html|body|main|app|shell|layout|wrapper|container|min-h-|max-w-|flex|grid)\b/i;
    const stickyOverflowLine = lines.findIndex((l) => {
      if (/\boverflow-x-hidden\b/.test(l)) return true;
      if (/\boverflow-hidden\b/.test(l) && layoutHintRe.test(l) && !/\brounded-/.test(l)) {
        return true;
      }
      return false;
    });
    if (stickyOverflowLine !== -1) {
      findings.push({
        file: filePath,
        line: stickyOverflowLine + 1,
        rule: 'sticky-ancestor-overflow',
        severity: 'warn',
        message: 'File uses `sticky` alongside `overflow-hidden` or `overflow-x-hidden` on a layout/shell container without `overflow-x-clip` / `overflow-clip`, which breaks `position: sticky`.',
      });
    }
  }

  // 6, 7, 9, 10, 12. Opening-tag heuristics: non-semantic-click-handler, unlabeled-form-control, implicit-button-type, dead-interactive-link, unsized-img-cls
  const tags = extractOpeningTags(content);
  for (const tag of tags) {
    const lowerTag = tag.tagName.toLowerCase();
    if (lowerTag === 'div' || lowerTag === 'span') {
      if (/(?:^|[\s\n])(?:onClick|@click|on:click)\s*=/.test(tag.text)) {
        const isBackdropOrStop = /stopPropagation|inset-0|backdrop(?!-blur)/i.test(tag.text);
        const isAriaHidden = /\baria-hidden\s*=\s*(?:"true"|'true'|\{\s*true\s*\})/i.test(tag.text);
        const hasRole = /\brole\s*=/.test(tag.text);
        const hasTabIndex = /\btabIndex\s*=|\btabindex\s*=/.test(tag.text);
        const hasKeyHandler = /(?:^|[\s\n])(?:onKeyDown|@keydown|on:keydown)\s*=/i.test(tag.text);
        if (!isBackdropOrStop && !isAriaHidden && (!hasRole || !hasTabIndex || !hasKeyHandler)) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'non-semantic-click-handler',
            severity: 'warn',
            message: `Clickable \`<${lowerTag}>\` should be a native \`<button>\` or include \`role\`, \`tabIndex\`, and keyboard handler (\`onKeyDown\`).`,
          });
        }
      }
    } else if (lowerTag === 'input' || lowerTag === 'select' || lowerTag === 'textarea') {
      if (tag.text === `<${tag.tagName}>`) continue;
      const lineText = lines[tag.startLine - 1] || '';
      if (/^\s*(?:\*|\/\/|\/\*)/.test(lineText) || new RegExp('`<' + lowerTag + '\\b').test(lineText)) {
        continue;
      }
      if (
        lowerTag === 'input' &&
        /\btype\s*=\s*["']?(?:hidden|submit|button|reset|image)\b/i.test(tag.text)
      ) {
        continue;
      }
      const hasSpreadProps = /\{\s*\.\.\.[A-Za-z0-9_$.]+\s*\}/.test(tag.text);
      const hasLabelAttr = /\b(?:id|aria-label|aria-labelledby|title)\s*=/.test(tag.text);
      if (!hasSpreadProps && !hasLabelAttr) {
        const windowStart = Math.max(0, tag.startLine - 1 - 15);
        const precedingLines = lines.slice(windowStart, tag.startLine).join('\n');
        const lastOpenLabel = precedingLines.lastIndexOf('<label');
        const lastCloseLabel = precedingLines.lastIndexOf('</label>');
        const insideLabel = lastOpenLabel !== -1 && lastOpenLabel > lastCloseLabel;
        if (!insideLabel) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'unlabeled-form-control',
            severity: 'warn',
            message: `\`<${lowerTag}>\` is missing \`id\` (for \`<label htmlFor>\`), \`aria-label\`, \`aria-labelledby\`, \`title\`, or an enclosing \`<label>\`.`,
          });
        }
      }
      if (
        lowerTag === 'input' &&
        /<form\b/i.test(content) &&
        !hasSpreadProps &&
        !/\b(?:readOnly|readonly|disabled)\b/i.test(tag.text) &&
        /\btype\s*=\s*(?:["'](?:email|password|tel)["']|\{\s*["'](?:email|password|tel)["']\s*\})/i.test(tag.text) &&
        !/\bauto[cC]omplete\s*=/.test(tag.text)
      ) {
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'form-autocomplete-wiring',
          severity: 'warn',
          message: '`<input>` with `type="email"`, `type="password"`, or `type="tel"` is missing `autoComplete` for autofill and password managers.',
        });
      }
    } else if (isUiMarkup && (lowerTag === 'button' || lowerTag === 'a' || lowerTag === 'img' || lowerTag === 'table')) {
      const lineText = lines[tag.startLine - 1] || '';
      if (
        /^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText) ||
        /['"`]<(?:button|a|img|table)\b/i.test(lineText)
      ) {
        continue;
      }
      const hasSpreadProps = /\{\s*\.\.\.[A-Za-z0-9_$.]+\s*\}/.test(tag.text);
      if (lowerTag === 'button') {
        if (
          tag.text !== `<${tag.tagName}>` &&
          !hasSpreadProps &&
          !/\btype\s*=\s*(?:["'](?:button|submit|reset)["']|\{)/.test(tag.text)
        ) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'implicit-button-type',
            severity: 'warn',
            message: '`<button>` is missing an explicit `type="button"`, `type="submit"`, or `type="reset"` attribute.',
          });
        }
      } else if (lowerTag === 'a') {
        const hasDeadHref =
          /\bhref\s*=\s*(?:["']#["']|\{\s*["']#["']\s*\})/i.test(tag.text) ||
          /\bhref\s*=\s*(?:["']\s*javascript:|\{\s*["']\s*javascript:)/i.test(tag.text);
        if (hasDeadHref) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'dead-interactive-link',
            severity: 'warn',
            message: '`<a>` uses a dead `href="#"` or `javascript:` URL; use `<button type="button">` for actions or a real route/fragment `#section-id`.',
          });
        }
      } else if (lowerTag === 'img') {
        if (tag.text !== `<${tag.tagName}>` && !hasSpreadProps) {
          const hasWidthAndHeight = /\bwidth\s*=/i.test(tag.text) && /\bheight\s*=/i.test(tag.text);
          const hasLayoutSizing = /\b(?:aspect-|h-(?:\d|full|screen|dvh|\[)|w-(?:\d|full|screen|\[)|size-(?:\d|full|\[)|inset-0|fill)\b/.test(tag.text);
          const hasInlineStyle = /\bstyle\s*=/i.test(tag.text);
          if (!hasWidthAndHeight && !hasLayoutSizing && !hasInlineStyle) {
            findings.push({
              file: filePath,
              line: tag.startLine,
              rule: 'unsized-img-cls',
              severity: 'warn',
              message: '`<img>` lacks explicit `width`/`height` or aspect/layout sizing classes, risking Cumulative Layout Shift (CLS).',
            });
          }
        }
      } else if (lowerTag === 'table') {
        if (/\bsr-only\b/.test(tag.text)) continue;
        const hasSelfOverflow = /\boverflow-(?:x-auto|auto|x-scroll)\b/.test(tag.text);
        const prevStart = Math.max(0, tag.startLine - 1 - 6);
        const prevWindow = lines.slice(prevStart, tag.startLine - 1).join('\n');
        const hasWrapperOverflow = /\boverflow-(?:x-auto|auto|x-scroll)\b/.test(prevWindow);
        if (!hasSelfOverflow && !hasWrapperOverflow) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'unwrapped-wide-table',
            severity: 'warn',
            message: '`<table>` lacks an `overflow-x-auto` (`overflow-auto` / `overflow-x-scroll`) wrapper within its preceding 6 lines, risking horizontal overflow on mobile.',
          });
        }
      }
    }
    if (
      isUiMarkup &&
      /\bclass(?:Name)?\s*=/.test(tag.text) &&
      /\bfixed\b/.test(tag.text) &&
      /\bbottom-0\b/.test(tag.text) &&
      !/\b(?:inset-0|top-0)\b/.test(tag.text) &&
      !/safe-area-inset-bottom|\bpb-safe\b/.test(tag.text)
    ) {
      const lineText = lines[tag.startLine - 1] || '';
      if (!/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) {
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'fixed-bottom-safe-area',
          severity: 'warn',
          message: 'Fixed bottom element (`fixed bottom-0`) lacks `safe-area-inset-bottom` or `pb-safe` padding for mobile home indicators.',
        });
      }
    }
    if (
      isUiMarkup &&
      /\btab[Ii]ndex\s*=\s*(?:\{\s*0*[1-9]\d*\s*\}|["']0*[1-9]\d*["']|0*[1-9]\d*(?=[\s/>]))/.test(tag.text)
    ) {
      const lineText = lines[tag.startLine - 1] || '';
      if (!/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) {
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'positive-tabindex',
          severity: 'warn',
          message: 'Positive `tabIndex` (> 0) disrupts natural keyboard focus order; use `tabIndex={0}` or native DOM order.',
        });
      }
    }
  }

  // 8. Unguarded mobile backdrop-blur
  for (let i = 0; i < lines.length; i += 1) {
    if (/(?<![:\w-])backdrop-blur-(?:md|lg|xl|2xl|3xl)\b/.test(lines[i])) {
      findings.push({
        file: filePath,
        line: i + 1,
        rule: 'unguarded-mobile-backdrop-blur',
        severity: 'warn',
        message: 'Unprefixed heavy `backdrop-blur-*` (`md`/`lg`/`xl`/`2xl`/`3xl`) hurts mobile GPU frame pacing; gate with `md:backdrop-blur-md` or use a solid/translucent surface.',
      });
    }
  }

  // 11. z-index arms race (arbitrary 3+-digit z-[...] or inline zIndex >= 100 in UI markup)
  if (isUiMarkup) {
    for (let i = 0; i < lines.length; i += 1) {
      const lineText = lines[i];
      if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) continue;
      if (
        /\bz-\[-?\d{3,}\]/.test(lineText) ||
        /\b(?:zIndex|z-index)\s*:\s*['"]?[1-9]\d{2,}\b/.test(lineText)
      ) {
        findings.push({
          file: filePath,
          line: i + 1,
          rule: 'z-index-arms-race',
          severity: 'warn',
          message: 'Arbitrary 3+-digit `z-[...]` or `zIndex >= 100` creates a z-index arms race; use semantic layering tokens or `z-10`–`z-50`.',
        });
      }
    }
  }

  // 16. Arbitrary color drift (component files hardcoding >= 4 distinct arbitrary hex Tailwind utilities)
  const componentExts = new Set(['.tsx', '.jsx', '.vue', '.svelte']);
  if (
    componentExts.has(ext) &&
    !/(?:tokens|theme|palette|preview|Demo|copy)/i.test(filePath)
  ) {
    const arbHexRe = /\b(?:bg|text|border|ring|from|to)-\[#[0-9a-fA-F]{3,8}\]/g;
    const matches = content.match(arbHexRe) || [];
    const distinctHex = new Set(matches.map((m) => m.toLowerCase()));
    if (distinctHex.size >= 4) {
      const firstLine = lines.findIndex((l) => /\b(?:bg|text|border|ring|from|to)-\[#[0-9a-fA-F]{3,8}\]/.test(l)) + 1 || 1;
      findings.push({
        file: filePath,
        line: firstLine,
        rule: 'arbitrary-color-drift',
        severity: 'info',
        message: `Component hardcodes ${distinctHex.size} distinct arbitrary hex Tailwind utilities instead of semantic CSS variables.`,
      });
    }
  }

  // 19. React Hook called inside an array iteration callback (.map/.filter/.forEach/...)
  if (ext === '.tsx' || ext === '.jsx') {
    const iterRe = /\.(?:map|filter|forEach|reduce|some|every|flatMap)\s*\(/g;
    const hookRe = /\buse(?:State|Effect|Memo|Callback|Ref|Context|Reducer|Id|LayoutEffect|Transition|DeferredValue|SyncExternalStore|ImperativeHandle|Optimistic|ActionState)\s*(?:<[^>]+>)?\s*\(/g;
    const seenHookLines = new Set();
    let iterMatch;
    while ((iterMatch = iterRe.exec(content)) !== null) {
      const openIdx = iterMatch.index + iterMatch[0].length - 1;
      let depth = 1;
      let pos = openIdx + 1;
      while (pos < content.length && depth > 0) {
        const ch = content[pos];
        const next = content[pos + 1];
        if (ch === '"' || ch === "'" || ch === '`') {
          const quote = ch;
          pos += 1;
          while (pos < content.length) {
            if (content[pos] === '\\') {
              pos += 2;
              continue;
            }
            if (content[pos] === quote) {
              pos += 1;
              break;
            }
            pos += 1;
          }
          continue;
        }
        if (ch === '/' && next === '/') {
          pos += 2;
          while (pos < content.length && content[pos] !== '\n') pos += 1;
          continue;
        }
        if (ch === '/' && next === '*') {
          pos += 2;
          while (pos < content.length && !(content[pos] === '*' && content[pos + 1] === '/')) {
            pos += 1;
          }
          pos += 2;
          continue;
        }
        if (ch === '(') depth += 1;
        else if (ch === ')') depth -= 1;
        pos += 1;
      }

      const sliceEnd = depth === 0 ? pos - 1 : content.length;
      const slice = content.slice(openIdx + 1, sliceEnd);
      hookRe.lastIndex = 0;
      let hookMatch;
      while ((hookMatch = hookRe.exec(slice)) !== null) {
        const absIdx = openIdx + 1 + hookMatch.index;
        const lineNum = content.slice(0, absIdx).split(/\r?\n/).length;
        const lineText = lines[lineNum - 1] || '';
        if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) continue;
        if (seenHookLines.has(lineNum)) continue;
        seenHookLines.add(lineNum);
        findings.push({
          file: filePath,
          line: lineNum,
          rule: 'react-hook-in-callback',
          severity: 'error',
          message: 'React Hook called inside an array iteration callback (.map/.filter/.forEach), violating Rules of Hooks and crashing when list length changes.',
        });
      }
    }
  }

  // 21. AI placeholder copy leak (.tsx/.jsx/.html/.vue/.svelte markup/strings, skip tests and comments)
  const isTestFile = /\.(?:test|spec)\.[^.]+$/i.test(filePath);
  if (isUiMarkup && !isTestFile) {
    const aiCopyRe = /\blorem\s+ipsum\b|\b(?:m|user)@example\.com\b|\bacme\s+(?:inc|corp)\b\.?|\b(?:elevate|supercharge)\s+your\s+workflow\b|\+20\.1%\s+from\s+last\s+month\b|\b(?:sarah\s+k\.|john\s+doe\b|jane\s+doe\b)|oops!\s+something\s+went\s+wrong/i;
    for (let i = 0; i < lines.length; i += 1) {
      const lineText = lines[i];
      if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) continue;
      const m = lineText.match(aiCopyRe);
      if (m) {
        findings.push({
          file: filePath,
          line: i + 1,
          rule: 'ai-placeholder-copy-leak',
          severity: 'warn',
          message: `Unreplaced AI placeholder copy/data ("${m[0]}") detected; replace with domain-authentic copy.`,
        });
      }
    }
  }

  // 22. Decorative blur orb spam (>= 2 decorative blur-3xl / blur-[80px+] + rounded-full + pointer-events-none|absolute|fixed)
  if (isUiMarkup) {
    const orbTags = [];
    for (const tag of tags) {
      const lineText = lines[tag.startLine - 1] || '';
      if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) continue;
      const hasHeavyBlur =
        /\bblur-3xl\b/.test(tag.text) ||
        (() => {
          const m = tag.text.match(/\bblur-\[(\d+)px\]/);
          return Boolean(m && Number(m[1]) >= 80);
        })();
      const hasRoundedFull = /\brounded-full\b/.test(tag.text);
      const hasDecorativePos = /(?:^|[\s"'`])(?:pointer-events-none|absolute|fixed)(?=[\s"'`]|$)/.test(tag.text);
      if (hasHeavyBlur && hasRoundedFull && hasDecorativePos) {
        orbTags.push(tag);
      }
    }
    if (orbTags.length >= 2) {
      findings.push({
        file: filePath,
        line: orbTags[0].startLine,
        rule: 'decorative-blur-orb-spam',
        severity: 'warn',
        message: `File renders ${orbTags.length} decorative blurred glow orbs (\`blur-3xl\` / \`blur-[80px+]\` + \`rounded-full\`); replace with 1px hairlines or subtle grids.`,
      });
    }
  }

  // 23. Gradient heading clip (<h1>-<h3> combining bg-clip-text + text-transparent unless allowed)
  if (isUiMarkup && !designContract?.allowGradientHeadings) {
    for (const tag of tags) {
      if (/^h[123]$/i.test(tag.tagName)) {
        const lineText = lines[tag.startLine - 1] || '';
        if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) continue;
        if (/\bbg-clip-text\b/.test(tag.text) && /\btext-transparent\b/.test(tag.text)) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'gradient-heading-clip',
            severity: 'warn',
            message: `\`<${tag.tagName.toLowerCase()}>\` combines \`bg-clip-text\` and \`text-transparent\`; use crisp solid typography unless DESIGN.md allows gradient headings.`,
          });
        }
      }
    }
  }

  // 20b. Owned primitive reinvention (<table / <dialog outside components/ui/ and assets/recipes/)
  if (
    isUiMarkup &&
    designContract &&
    designContract.ownedPrimitives.length > 0 &&
    !/(?:^|\/)(?:components\/ui|assets\/recipes)\//i.test(normalizedPath)
  ) {
    const ownedSet = new Set(designContract.ownedPrimitives);
    const hasTablePrimitive = ownedSet.has('data-table') || ownedSet.has('table');
    const hasDialogPrimitive = ownedSet.has('dialog') || ownedSet.has('modal');
    const tablePrimitiveName = ownedSet.has('data-table') ? 'data-table' : 'table';
    const dialogPrimitiveName = ownedSet.has('dialog') ? 'dialog' : 'modal';
    for (const tag of tags) {
      const lowerTag = tag.tagName.toLowerCase();
      const lineText = lines[tag.startLine - 1] || '';
      if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) continue;
      if (lowerTag === 'table' && hasTablePrimitive) {
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'design-contract-drift',
          severity: 'warn',
          message: `Raw \`<table>\` reinvents existing \`${tablePrimitiveName}\` primitive in \`components/ui/\`; reuse the owned primitive instead.`,
        });
      } else if (lowerTag === 'dialog' && hasDialogPrimitive) {
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'design-contract-drift',
          severity: 'warn',
          message: `Raw \`<dialog>\` reinvents existing \`${dialogPrimitiveName}\` primitive in \`components/ui/\`; reuse the owned primitive instead.`,
        });
      }
    }
  }

  // 24. Rigid desktop grid / fixed-width overflow risk
  if (isUiMarkup) {
    const exemptWidthTags = new Set(['table', 'thead', 'tbody', 'tr', 'th', 'td', 'svg', 'canvas']);
    for (const tag of tags) {
      const lineText = lines[tag.startLine - 1] || '';
      if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) continue;
      if (!/\bclass(?:Name)?\s*=/.test(tag.text)) continue;

      const rigidColsMatch = tag.text.match(/(?<![:\w-])grid-cols-(?:[4-9]|1[0-2])\b/);
      if (rigidColsMatch) {
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'rigid-desktop-grid',
          severity: 'warn',
          message: `Unprefixed \`${rigidColsMatch[0]}\` forces multi-column layout on mobile; pair \`grid-cols-1\`/\`grid-cols-2\` with responsive \`md:${rigidColsMatch[0]}\`.`,
        });
        continue;
      }

      const customGridMatch = tag.text.match(/(?<![:\w-])grid-cols-\[([^\]]+)\]/);
      if (customGridMatch) {
        const pxMatches = [...customGridMatch[1].matchAll(/(\d+(?:\.\d+)?)px/gi)];
        const hasLargeFixedTrack =
          !/\bauto-(?:fit|fill)\b/i.test(customGridMatch[1]) &&
          pxMatches.some((m) => Number(m[1]) >= 200);
        const hasMobileCollapse =
          /(?<![:\w-])grid-cols-[12]\b/.test(tag.text) &&
          /(?:sm|md|lg|xl|2xl|@sm|@md|@lg):grid-cols-/.test(tag.text);
        if (hasLargeFixedTrack && !hasMobileCollapse) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'rigid-desktop-grid',
            severity: 'warn',
            message: `Unprefixed \`grid-cols-[${customGridMatch[1]}]\` with fixed track >= 200px lacks mobile-first \`grid-cols-1\`/\`grid-cols-2\` collapse.`,
          });
          continue;
        }
      }

      const lowerTag = tag.tagName.toLowerCase();
      if (!exemptWidthTags.has(lowerTag)) {
        const fixedWidthMatches = [...tag.text.matchAll(/(?<![:\w-])(?:min-)?w-\[(\d+(?:\.\d+)?)px\]/gi)];
        const largeWidthMatch = fixedWidthMatches.find((m) => Number(m[1]) >= 380);
        if (largeWidthMatch) {
          const hasFullGuard = /(?<![:\w-])(?:max-w-full|w-full)\b/.test(tag.text);
          const hasSelfOverflow = /\boverflow-(?:x-auto|auto|x-scroll)\b/.test(tag.text);
          const prevStart = Math.max(0, tag.startLine - 1 - 6);
          const firstTagLine = tag.text.split(/\r?\n/, 1)[0];
          const tagOffsetOnLine = lineText.indexOf(firstTagLine);
          const linePrefix = tagOffsetOnLine > 0 ? lineText.slice(0, tagOffsetOnLine) : '';
          const prevWindow = `${lines.slice(prevStart, tag.startLine - 1).join('\n')}\n${linePrefix}`;
          const hasWrapperOverflow = /\boverflow-(?:x-auto|auto|x-scroll)\b/.test(prevWindow);
          if (!hasFullGuard && !hasSelfOverflow && !hasWrapperOverflow) {
            findings.push({
              file: filePath,
              line: tag.startLine,
              rule: 'rigid-desktop-grid',
              severity: 'warn',
              message: `Fixed width \`${largeWidthMatch[0]}\` on \`<${lowerTag}>\` lacks \`max-w-full\`/\`w-full\` or an \`overflow-x-auto\` container, risking mobile overflow.`,
            });
          }
        }
      }
    }
  }

  // 25. Unhandled async triad (loading / error / empty) on dynamic collection views
  const asyncUiExts = new Set(['.tsx', '.jsx', '.vue', '.svelte']);
  const isAsyncTestFile =
    /\.(?:test|spec)\.[a-z0-9]+$/i.test(normalizedPath) ||
    /(?:^|\/)(?:__tests__|tests)\//i.test(normalizedPath);
  if (asyncUiExts.has(ext) && !isAsyncTestFile) {
    const hasQueryHook = /\b(?:useQuery|useInfiniteQuery|useSWR|useFetch|useAsyncData)\s*\(/.test(content);
    const hasArrayStateFetch =
      /useState(?:<[^>]*\[\]>)?\(\s*\[\s*\]\s*\)/.test(content) &&
      /(?:\bfetch\s*\(|\baxios\.)/.test(content);
    const hasDynamicMap = /\{[^{}]*\b[a-z][a-zA-Z0-9_]*\??\.map\s*\(/.test(content);
    if ((hasQueryHook || hasArrayStateFetch) && hasDynamicMap) {
      const hasLoading = /isLoading|isPending|loading|Skeleton|Spinner|aria-busy|Suspense/.test(content);
      const hasError = /isError|error|ErrorBoundary|role=["']alert["']/.test(content);
      const hasEmpty = /\.length\s*(?:===|<=|<)\s*[01]|!\s*[\w?.]+\.length|isEmpty|EmptyState|empty/.test(content);
      const missingStates = [
        !hasLoading && 'loading',
        !hasError && 'error',
        !hasEmpty && 'empty',
      ].filter(Boolean);
      if (missingStates.length > 0) {
        const triggerLine =
          lines.findIndex((l) =>
            /\b(?:useQuery|useInfiniteQuery|useSWR|useFetch|useAsyncData)\s*\(|useState(?:<[^>]*\[\]>)?\(\s*\[\s*\]\s*\)/.test(l)
          ) + 1 || 1;
        findings.push({
          file: filePath,
          line: triggerLine,
          rule: 'unhandled-async-triad',
          severity: 'warn',
          message: `Async collection view is missing explicit lifecycle state(s): ${missingStates.join(', ')}.`,
        });
      }
    }
  }

  // 26. Multi-route layout drift (single-file DESIGN.md pageMaxWidth / pageShell check)
  const isRouteFile =
    /(?:^|\/)(?:routes|pages)\/(?!__root|_app|_layout|_document|api\.)[^/]+\.(?:tsx|jsx|vue|svelte)$|(?:^|\/)app\/(?:.+\/)?page\.(?:tsx|jsx|vue|svelte)$/i.test(
      normalizedPath
    );
  if (isRouteFile && designContract && designContract.hasContract) {
    let emittedRouteDrift = false;
    if (designContract.pageMaxWidth) {
      for (const tag of tags) {
        const lowerTag = tag.tagName.toLowerCase();
        if (lowerTag !== 'main' && lowerTag !== 'div' && lowerTag !== 'section') continue;
        if (!/\bmx-auto\b/.test(tag.text)) continue;
        const maxWidthMatch = tag.text.match(/\b(max-w-[a-z0-9-]+)\b/);
        if (!maxWidthMatch) continue;
        if (maxWidthMatch[1].toLowerCase() !== designContract.pageMaxWidth) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'multi-route-layout-drift',
            severity: 'warn',
            message: `Route container \`${maxWidthMatch[1]}\` drifts from DESIGN.md \`Page Max-Width: ${designContract.pageMaxWidth}\`.`,
          });
          emittedRouteDrift = true;
        }
        break;
      }
    }
    if (!emittedRouteDrift && designContract.pageShell) {
      const shellRe = new RegExp(`<${designContract.pageShell}\\b`);
      if (!shellRe.test(content)) {
        findings.push({
          file: filePath,
          line: 1,
          rule: 'multi-route-layout-drift',
          severity: 'warn',
          message: `Route file omits required \`<${designContract.pageShell}>\` shell specified in DESIGN.md.`,
        });
      }
    }
  }

  const isCommentLine = (line) => /^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(line);
  const componentUiExts = new Set(['.tsx', '.jsx', '.vue', '.svelte']);
  const isTestFilePath =
    /\.(?:test|spec)\.[a-z0-9]+$/i.test(normalizedPath) ||
    /(?:^|\/)(?:__tests__|tests)\//i.test(normalizedPath);
  const isNonTestComponent = componentUiExts.has(ext) && !isTestFilePath;

  // 27. Unpaired polarity surface (hardcoded light-only Tailwind utilities without dark: pair)
  if (isUiMarkup && designContract?.polarity !== 'light-only') {
    const lightSurfaceRe =
      /(?:^|[\s"'`])(?:bg-white|bg-(?:gray|slate|zinc|neutral)-(?:50|100)|text-(?:gray|slate|zinc|neutral)-900|border-(?:gray|slate|zinc|neutral)-(?:200|300))(?=[\s"'`]|$)/;
    for (const tag of tags) {
      const lineText = lines[tag.startLine - 1] || '';
      if (isCommentLine(lineText)) continue;
      if (!lightSurfaceRe.test(tag.text)) continue;
      if (/\bdark:[a-z0-9-[\]]+/i.test(tag.text)) continue;
      if (/\b(?:isDark|isDarkPreview|theme|polarity)\b/i.test(tag.text)) continue;
      findings.push({
        file: filePath,
        line: tag.startLine,
        rule: 'unpaired-polarity-surface',
        severity: 'warn',
        message: `\`<${tag.tagName}>\` uses a hardcoded light-only surface utility without a \`dark:\` pair or semantic CSS variable.`,
      });
    }
  }

  // 28. SSR hydration hazard (browser-only / non-deterministic useState initializers or JSX text)
  if (isNonTestComponent) {
    const ssrStateRe =
      /\buseState\s*(?:<[^>]+>)?\s*\(\s*(?:\(\s*\)\s*=>\s*\{?[^)};]*?)?\b(?:localStorage|sessionStorage|window\.(?:innerWidth|innerHeight|matchMedia|location)|document\.cookie|navigator\.|Math\.random\s*\(|Date\.now\s*\(|new\s+Date\s*\([^)]*\)\.toLocale)/g;
    let ssrMatch;
    while ((ssrMatch = ssrStateRe.exec(content)) !== null) {
      const lineNum = content.slice(0, ssrMatch.index).split(/\r?\n/).length;
      if (isCommentLine(lines[lineNum - 1] || '')) continue;
      findings.push({
        file: filePath,
        line: lineNum,
        rule: 'ssr-hydration-hazard',
        severity: 'warn',
        message: '`useState` initializer reads browser-only or non-deterministic state on initial render, risking SSR hydration mismatch.',
      });
    }

    const ssrJsxRe =
      />\s*\{\s*(?:Math\.random\s*\(\s*\)|Date\.now\s*\(\s*\)|new\s+Date\s*\(\s*\)\.toLocale\w*\s*\([^)]*\)|window\.(?:innerWidth|innerHeight|location(?:\.\w+)?)\b|localStorage\.getItem\s*\([^)]*\))\s*\}\s*</g;
    let jsxMatch;
    while ((jsxMatch = ssrJsxRe.exec(content)) !== null) {
      const lineNum = content.slice(0, jsxMatch.index).split(/\r?\n/).length;
      if (isCommentLine(lines[lineNum - 1] || '')) continue;
      findings.push({
        file: filePath,
        line: lineNum,
        rule: 'ssr-hydration-hazard',
        severity: 'warn',
        message: 'JSX renders non-deterministic or browser-only expression directly during SSR, risking hydration mismatch.',
      });
    }
  }

  // 29. Form submit hazard (<form> without submit handler/action/dialog, or async submit without disabled submit button)
  if (isUiMarkup) {
    for (const tag of tags) {
      if (tag.tagName.toLowerCase() !== 'form') continue;
      if (isCommentLine(lines[tag.startLine - 1] || '')) continue;
      if (!/(?:\bonSubmit\b|@submit\b|\bon:submit\b|\baction\s*=|\bmethod\s*=\s*["'{]?\s*dialog\b)/i.test(tag.text)) {
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'form-submit-hazard',
          severity: 'warn',
          message: '`<form>` lacks `onSubmit` (or `action` / `method="dialog"`), risking full-page reload on Enter.',
        });
      }
    }

    if (
      isNonTestComponent &&
      /\bonSubmit\s*=\s*\{\s*async\b|\basync\s+function\s+handle\w*Submit\b|\bconst\s+handle\w*Submit\s*=\s*async\b/.test(
        content
      )
    ) {
      const submitButtons = tags.filter(
        (tag) =>
          tag.tagName.toLowerCase() === 'button' &&
          !isCommentLine(lines[tag.startLine - 1] || '') &&
          /\btype\s*=\s*(?:["']submit["']|\{\s*["']submit["']\s*\})/i.test(tag.text)
      );
      if (
        submitButtons.length > 0 &&
        submitButtons.every((tag) => !/\b(?:disabled|aria-disabled)\b/i.test(tag.text))
      ) {
        findings.push({
          file: filePath,
          line: submitButtons[0].startLine,
          rule: 'form-submit-hazard',
          severity: 'warn',
          message: 'Async form submit handler has `type="submit"` button(s) without `disabled` or `aria-disabled` pending guard.',
        });
      }
    }
  }

  // 30. Touch/keyboard hover-only disclosure (<button> or <a> hidden until group-hover without focus/mobile fallback)
  if (isUiMarkup) {
    const hiddenControlRe = /(?:^|[\s"'`])(?:opacity-0|invisible|hidden)(?=[\s"'`]|$)/;
    const groupHoverRevealRe = /\bgroup-hover:(?:opacity-100|visible|flex|inline-flex|block|inline-block)\b/;
    const fallbackRevealRe = /(?:\bfocus-visible:|\bfocus:|\bgroup-focus-within:|\bmax-md:|\bmax-sm:)/;
    for (const tag of tags) {
      const tagName = tag.tagName.toLowerCase();
      if (tagName !== 'button' && tagName !== 'a') continue;
      if (isCommentLine(lines[tag.startLine - 1] || '')) continue;
      if (!hiddenControlRe.test(tag.text) || !groupHoverRevealRe.test(tag.text)) continue;
      if (fallbackRevealRe.test(tag.text)) continue;
      findings.push({
        file: filePath,
        line: tag.startLine,
        rule: 'touch-hover-only-disclosure',
        severity: 'warn',
        message: `\`<${tagName}>\` is hidden until \`group-hover:\` without a \`focus-visible:\`, \`group-focus-within:\`, or mobile (\`max-md:\`) fallback.`,
      });
    }
  }

  // 31. Unguarded destructive action (<button onClick> with destructive label and no confirmation dialog/state guard)
  if (isUiMarkup && isNonTestComponent) {
    const hasConfirmGuard =
      /\b(?:dialog|alertdialog|AlertDialog|ConfirmDialog|ConfirmAlertDialog|window\.confirm|confirm\w*|isConfirming|pendingDelete|deleteTarget|aria-haspopup)\b/i.test(
        content
      );
    if (!hasConfirmGuard) {
      const destructiveActionRe =
        /\b(?:Delete\s+(?:account|project|workspace|repository|database|organization|user|data)|Permanently\s+delete|Revoke\s+(?:all|token|api\s+key|access)|Destroy\s+(?:workspace|project|cluster)|Drop\s+table)\b/i;
      for (const tag of tags) {
        if (tag.tagName.toLowerCase() !== 'button') continue;
        if (isCommentLine(lines[tag.startLine - 1] || '')) continue;
        if (!/(?:\bonClick\b|@click\b|\bon:click\b)/i.test(tag.text)) continue;
        const contextText = [
          tag.text,
          lines[tag.startLine - 1] || '',
          lines[tag.startLine] || '',
          lines[tag.endLine - 1] || '',
          lines[tag.endLine] || '',
        ].join(' ');
        if (!destructiveActionRe.test(contextText)) continue;
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'destructive-action-unguarded',
          severity: 'warn',
          message: 'Destructive `<button>` triggers `onClick` without a confirmation dialog or two-step confirmation state.',
        });
      }
    }
  }

  // 32. Accessible chart and SVG (chart-scale <svg> without aria-label, aria-labelledby, or <title>)
  if (isUiMarkup) {
    for (const tag of tags) {
      if (tag.tagName.toLowerCase() !== 'svg') continue;
      if (isCommentLine(lines[tag.startLine - 1] || '')) continue;
      if (/\baria-hidden\s*=\s*(?:["']true["']|\{\s*true\s*\})/i.test(tag.text)) continue;
      if (/\brole\s*=\s*["'](?:presentation|none)["']/i.test(tag.text)) continue;

      const viewBoxMatch = tag.text.match(
        /\bviewBox\s*=\s*["']\s*-?\d+(?:\.\d+)?[\s,]+-?\d+(?:\.\d+)?[\s,]+(\d+(?:\.\d+)?)/i
      );
      const widthMatch = tag.text.match(
        /\bwidth\s*=\s*(?:["'](\d+(?:\.\d+)?)(?:px)?["']|\{\s*(\d+(?:\.\d+)?)\s*\})/i
      );
      const hasChartScaleWidth =
        (viewBoxMatch && Number(viewBoxMatch[1]) >= 120) ||
        (widthMatch && Number(widthMatch[1] || widthMatch[2]) >= 120) ||
        /\bdata-chart\b/i.test(tag.text);
      if (!hasChartScaleWidth) continue;

      if (/\b(?:aria-label|aria-labelledby)\s*=/i.test(tag.text)) continue;

      const isSelfClosing = /\/\s*>$/.test(tag.text);
      if (!isSelfClosing) {
        const fromSvgLine = lines.slice(tag.startLine - 1).join('\n');
        const closeSvgIdx = fromSvgLine.search(/<\/svg\s*>/i);
        const svgSlice = closeSvgIdx >= 0 ? fromSvgLine.slice(0, closeSvgIdx) : fromSvgLine.slice(0, 1200);
        if (/<title(?:\s|>)/i.test(svgSlice)) continue;
      }

      findings.push({
        file: filePath,
        line: tag.startLine,
        rule: 'accessible-chart-and-svg',
        severity: 'warn',
        message: 'Chart-scale `<svg>` lacks `aria-label`, `aria-labelledby`, or a `<title>` element (or `aria-hidden="true"` if decorative).',
      });
    }
  }

  const directives = parseIgnoreDirectives(content);
  return filterIgnoredFindings(findings, directives);
}

export function collectCrossRouteDrift(fileEntries = []) {
  const routeFileRe =
    /(?:^|\/)(?:routes|pages)\/(?!__root|_app|_layout|_document|api\.)[^/]+\.(?:tsx|jsx|vue|svelte)$|(?:^|\/)app\/(?:.+\/)?page\.(?:tsx|jsx|vue|svelte)$/i;
  const containerMaxWidthRe =
    /\b(max-w-(?:3xl|4xl|5xl|6xl|7xl|full|screen-(?:md|lg|xl|2xl)))\b/;
  const routeContainers = [];

  for (const entry of Array.isArray(fileEntries) ? fileEntries : []) {
    const file = entry?.file || '';
    const content = entry?.content || '';
    const normalizedPath = String(file).replace(/\\/g, '/');
    if (!routeFileRe.test(normalizedPath)) continue;

    const tags = extractOpeningTags(content);
    for (const tag of tags) {
      const lowerTag = tag.tagName.toLowerCase();
      if (lowerTag !== 'main' && lowerTag !== 'div' && lowerTag !== 'section') continue;
      if (!/\bmx-auto\b/.test(tag.text)) continue;
      const match = tag.text.match(containerMaxWidthRe);
      if (!match) continue;
      routeContainers.push({
        file,
        content,
        line: tag.startLine,
        maxWidth: match[1],
      });
      break;
    }
  }

  if (routeContainers.length < 2) return [];

  const counts = new Map();
  for (const item of routeContainers) {
    counts.set(item.maxWidth, (counts.get(item.maxWidth) || 0) + 1);
  }

  let dominantMaxWidth = routeContainers[0].maxWidth;
  let dominantCount = 0;
  for (const [token, count] of counts.entries()) {
    if (count > dominantCount) {
      dominantCount = count;
      dominantMaxWidth = token;
    }
  }

  const findings = [];
  for (const item of routeContainers) {
    if (item.maxWidth === dominantMaxWidth) continue;
    const raw = [
      {
        file: item.file,
        line: item.line,
        rule: 'multi-route-layout-drift',
        severity: 'warn',
        message: `Route layout container uses \`${item.maxWidth}\`, drifting from sibling route consensus \`${dominantMaxWidth}\`.`,
      },
    ];
    const directives = parseIgnoreDirectives(item.content);
    findings.push(...filterIgnoredFindings(raw, directives));
  }

  return findings;
}
