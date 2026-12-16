#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  SUPPORTED_FRAMEWORKS,
  adaptPatternForFramework,
} from '../../skills/precision-lab-ui/scripts/framework-adapters.mjs';
import {
  PAGE_BLOCKS as RAW_PAGE_BLOCKS,
  adaptPageBlockForFramework,
} from '../../skills/precision-lab-ui/scripts/page-blocks.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const websiteRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(websiteRoot, '..');
const outFile = path.join(websiteRoot, 'src', 'generated', 'content.ts');
const metaOutFile = path.join(websiteRoot, 'src', 'generated', 'meta.ts');

const EMOJI_RE = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/gu;

function stripEmojis(text) {
  return String(text ?? '').replace(EMOJI_RE, '');
}

function readFilesInDir(dirPath, filterFn) {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && (!filterFn || filterFn(entry.name)))
    .map((entry) => entry.name)
    .sort()
    .map((filename) => {
      const fullPath = path.join(dirPath, filename);
      const raw = fs.readFileSync(fullPath, 'utf8');
      return { filename, content: raw };
    });
}

function extractMarkdownTitle(md, fallbackSlug) {
  const match = md.match(/^#\s+(.+)$/m);
  if (match) {
    return stripEmojis(match[1].trim());
  }
  return fallbackSlug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function extractMarkdownSummary(md) {
  const lines = md.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('---') || trimmed.startsWith('```')) {
      continue;
    }
    return stripEmojis(trimmed).slice(0, 180);
  }
  return '';
}

function extractRecipeDescription(code, fallbackName) {
  const match = code.match(/\/\*\*([\s\S]*?)\*\//);
  if (match) {
    const firstLine = match[1]
      .split(/\r?\n/)
      .map((l) => l.replace(/^\s*\*\s?/, '').trim())
      .find((l) => l.length > 0);
    if (firstLine) {
      return stripEmojis(firstLine);
    }
  }
  return fallbackName;
}

async function safeDynamicImport(relPath) {
  const fullPath = path.join(repoRoot, relPath);
  if (!fs.existsSync(fullPath)) return null;
  try {
    return await import(pathToFileURL(fullPath).href);
  } catch (err) {
    console.warn(`[sync-content] Warning: failed to import ${relPath}: ${err.message}`);
    return null;
  }
}

function readOptionalDoc(relPath, fallbackSlug) {
  const fullPath = path.join(repoRoot, relPath);
  if (!fs.existsSync(fullPath)) return null;
  const raw = stripEmojis(fs.readFileSync(fullPath, 'utf8'));
  return {
    title: extractMarkdownTitle(raw, fallbackSlug),
    summary: extractMarkdownSummary(raw),
    content: raw,
  };
}

const FALLBACK_RECIPE_META = {
  'admin-surface-patterns': {
    category: 'Editorial & Ops',
    tags: ['admin', 'ops', 'table', 'drawer', 'sticky-save-bar'],
    aesthetics: ['Obsidian Dark', 'Crisp Light', 'Swiss Editorial'],
    dependencies: ['react', 'lucide-react'],
  },
  'ai-agent-surface': {
    category: 'AI & Agent',
    tags: ['ai', 'streaming', 'thinking-trace', 'tool-calls', 'citations'],
    aesthetics: ['Obsidian Dark', 'Crisp Light'],
    dependencies: ['react', 'lucide-react'],
  },
  'adaptive-bento-grid': {
    category: 'Editorial & Ops',
    tags: ['bento', 'grid', 'asymmetric', 'responsive'],
    aesthetics: ['Swiss Editorial', 'Brutalist Grid'],
    dependencies: ['react'],
  },
  'cinematic-wordmark': {
    category: 'Motion & 3D',
    tags: ['wordmark', 'typography', 'reveal', 'compositor'],
    aesthetics: ['Swiss Editorial', 'Monochrome Ink'],
    dependencies: ['react'],
  },
  'command-palette': {
    category: 'Controls',
    tags: ['command-k', 'search', 'ime-safe', 'keyboard'],
    aesthetics: ['Obsidian Dark', 'Crisp Light'],
    dependencies: ['react', 'lucide-react'],
  },
  'editorial-overlays': {
    category: 'Editorial & Ops',
    tags: ['dialog', 'popover', 'overlay', 'backdrop'],
    aesthetics: ['Swiss Editorial', 'Brutalist Grid'],
    dependencies: ['react'],
  },
  'loading-system': {
    category: 'Controls',
    tags: ['loading', 'progress', 'skeleton', 'shimmer'],
    aesthetics: ['Obsidian Dark', 'Crisp Light'],
    dependencies: ['react'],
  },
  'motion-primitives': {
    category: 'Motion & 3D',
    tags: ['motion', 'spring', 'reveal', 'reduced-motion'],
    aesthetics: ['Kinetic Tactile', 'Swiss Editorial'],
    dependencies: ['react'],
  },
  'parallax-depth-stage': {
    category: 'Motion & 3D',
    tags: ['parallax', '2.5d', 'scroll', 'depth'],
    aesthetics: ['Spatial Depth', 'Obsidian Dark'],
    dependencies: ['react'],
  },
  'tactile-controls': {
    category: 'Controls',
    tags: ['segmented-control', 'switch', 'confidence', 'tabular-nums'],
    aesthetics: ['Kinetic Tactile', 'Swiss Editorial'],
    dependencies: ['react', 'lucide-react'],
  },
  'tactical-3d-canvas': {
    category: 'Motion & 3D',
    tags: ['3d', 'canvas', 'fibonacci', 'gpu-budget'],
    aesthetics: ['Tactical HUD', 'Obsidian Dark'],
    dependencies: ['react'],
  },
  'theme-view-transition': {
    category: 'Controls',
    tags: ['theme', 'view-transition', 'polarity', 'oklch'],
    aesthetics: ['Obsidian Dark', 'Crisp Light'],
    dependencies: ['react', 'lucide-react'],
  },
  'footer-architectures': {
    category: 'Editorial & Ops',
    tags: ['footer', 'status-pill', 'health-probe', 'sitemap', 'archetypes'],
    aesthetics: ['Swiss Editorial', 'Monochrome Ink', 'Spatial Bento'],
    dependencies: ['react', 'lucide-react'],
  },
  'navigation-chrome': {
    category: 'Controls',
    tags: ['skip-to-content', 'back-to-top', 'breadcrumbs', 'scroll-spy', 'pagination'],
    aesthetics: ['Swiss Editorial', 'Monochrome Ink', 'Spatial Bento'],
    dependencies: ['react', 'lucide-react'],
  },
  'feedback-primitives': {
    category: 'Controls',
    tags: ['toast', 'tooltip', 'popover', 'empty-state', 'copy-code'],
    aesthetics: ['Monochrome Ink', 'Swiss Editorial', 'Spatial Bento'],
    dependencies: ['react', 'lucide-react'],
  },
  'accessible-combobox': {
    category: 'Controls',
    tags: ['combobox', 'select', 'autocomplete', 'ime', 'a11y'],
    aesthetics: ['high-craft-monochrome', 'swiss-editorial', 'spatial-bento'],
    dependencies: ['react', 'lucide-react'],
  },
  'admin-data-table': {
    category: 'Editorial & Ops',
    tags: ['data-table', 'sorting', 'selection', 'responsive', 'admin'],
    aesthetics: ['high-craft-monochrome', 'swiss-editorial', 'spatial-bento'],
    dependencies: ['react', 'lucide-react'],
  },
  'tabs-and-accordion': {
    category: 'Controls',
    tags: ['tabs', 'accordion', 'roving-tabindex', 'disclosure', 'a11y'],
    aesthetics: ['swiss-editorial', 'high-craft-monochrome', 'spatial-bento'],
    dependencies: ['react', 'lucide-react'],
  },
  'bottom-sheet': {
    category: 'Controls',
    tags: ['bottom-sheet', 'dialog', 'mobile', 'visual-viewport', 'overscroll'],
    aesthetics: ['swiss-editorial', 'warm-organic', 'high-craft-monochrome', 'spatial-bento'],
    dependencies: ['react', 'lucide-react'],
  },
  'form-validation-kit': {
    category: 'Controls',
    tags: ['form', 'validation', 'checkbox', 'radio-group', 'alert-dialog', 'banner'],
    aesthetics: ['high-craft-monochrome', 'swiss-editorial', 'spatial-bento'],
    dependencies: ['react', 'lucide-react'],
  },
  'responsive-app-shell': {
    category: 'Editorial & Ops',
    tags: ['app-shell', 'sidebar', 'sticky', 'drawer', 'workspace'],
    aesthetics: ['high-craft-monochrome', 'swiss-editorial'],
    dependencies: ['react', 'lucide-react'],
  },
  'kpi-and-sparkline-telemetry': {
    category: 'Editorial & Ops',
    tags: ['kpi', 'sparkline', 'svg', 'telemetry', 'a11y'],
    aesthetics: ['high-craft-monochrome', 'swiss-editorial'],
    dependencies: ['react', 'lucide-react'],
  },
};

function loadRegistryMap() {
  const registryPath = path.join(repoRoot, 'skills', 'precision-lab-ui', 'assets', 'registry.json');
  if (!fs.existsSync(registryPath)) return {};
  try {
    const parsed = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
    const entries = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.items)
        ? parsed.items
        : Array.isArray(parsed.recipes)
          ? parsed.recipes
          : parsed.recipes && typeof parsed.recipes === 'object'
            ? Object.entries(parsed.recipes).map(([slug, val]) => ({ slug, ...val }))
            : [];
    const map = {};
    for (const item of entries) {
      if (item && item.slug) {
        map[item.slug] = item;
      }
    }
    return map;
  } catch (err) {
    console.warn(`[sync-content] Warning: failed to parse registry.json: ${err.message}`);
    return {};
  }
}

function readAssetRaw(relPath) {
  const fullPath = path.join(repoRoot, relPath);
  if (!fs.existsSync(fullPath)) return '';
  return fs.readFileSync(fullPath, 'utf8');
}

const FALLBACK_INTERACTION_BLUEPRINTS = {
  'hero-3d': {
    title: 'Tactical 3D / Canvas Hero',
    summary: 'GPU-budgeted interactive WebGL/Canvas hero with crisp Swiss typography and instant reduced-motion fallback.',
    architecture: [
      'Render static SVG/CSS fallback immediately for SSR/LCP; hydrate Canvas/WebGL layer asynchronously.',
      'Cap DPR at `Math.min(window.devicePixelRatio, 2)` and pause `requestAnimationFrame` when off-screen or hidden.',
      'Use `--spot-rgb`, `--beam-c1`, and `--beam-c2` tokens so dark/light polarity stays coherent.',
    ],
    cssPrimitives: [
      'min-h-[100dvh] or min-h-[82dvh] (never static 100vh)',
      'overflow-x-clip on hero wrapper for decorative radial/beam layers',
      'pointer-events-none on background canvas layer',
    ],
    a11yAndMotion: [
      'Check `window.matchMedia("(prefers-reduced-motion: reduce)")` before starting rAF loop.',
      'Pause animation on `IntersectionObserver` exit and `document.visibilitychange`.',
      'Keep hero CTA buttons >= 44x44px with high-contrast text.',
    ],
    antiPatterns: [
      'Unbounded `devicePixelRatio` or continuous 60fps rAF when tab is backgrounded.',
      'Blocking LCP on heavy 3D bundle before text renders.',
    ],
    verificationChecklist: [
      'audit_ux_surface passes with 0 `raf-lifecycle-guard` warnings.',
      'audit_live_ui passes `reduced-motion-guard` and `horizontal-overflow` at 375px.',
    ],
  },
  'parallax-story': {
    title: 'Scroll-Driven Parallax Story',
    summary: 'Progressive-enhancement CSS `animation-timeline: view()` storytelling with compositor-only transforms.',
    architecture: [
      'Use CSS scroll-driven animations (`animation-timeline: view()`) with `@supports (animation-timeline: view())`.',
      'Animate only `transform` and `opacity` (compositor-only, zero layout thrash).',
    ],
    cssPrimitives: [
      'animation-timeline: view()',
      'animation-range: entry 0% cover 35%',
      'overflow-x: clip on story sections',
    ],
    a11yAndMotion: [
      'Collapse all scroll-driven motion under `@media (prefers-reduced-motion: reduce)`.',
      'Avoid `content-visibility: auto` on sections with scroll-linked measurements.',
    ],
    antiPatterns: [
      'Scroll event listeners mutating `top`/`height`/`margin` on every frame.',
      'Negative `-left-*`/`-right-*` offsets without `overflow-x-clip`.',
    ],
    verificationChecklist: [
      'Zero `content-visibility-trap` or `overflow-risk-layout` findings.',
      'Readable static layout when `prefers-reduced-motion: reduce` is active.',
    ],
  },
  'admin-object-ops': {
    title: 'Object-First Admin Ops Surface',
    summary: 'High-density 1px hairline data table, detail lens drawer, and StickySaveBar 4-rung edit ladder.',
    architecture: [
      'Keep primary list in a 1px hairline table (`--border-hairline`), never gradient cards.',
      'Open record inspection in a slide-over detail lens or `<dialog closedby="any">`.',
      'Surface unsaved form edits via a bottom `StickySaveBar` with explicit Save/Discard.',
    ],
    cssPrimitives: [
      'tabular-nums on numeric columns and timestamps',
      'overscroll-contain on drawer/dialog scroll containers',
      'text-base md:text-sm on all filter/edit inputs',
    ],
    a11yAndMotion: [
      'Enforce >= 44px touch targets on row actions and pagination buttons.',
      'Use `!e.nativeEvent.isComposing && e.keyCode !== 229` on inline search/edit Enter handlers.',
    ],
    antiPatterns: [
      'Applying `linear-gradient` or `shadow-2xl` to tables, inputs, or sidebars.',
      'Fixed bottom save bars overlapping form inputs on 375px mobile.',
    ],
    verificationChecklist: [
      'audit_live_ui reports 0 `fixed-overlap` and 0 `ios-input-zoom` findings.',
      'audit_ui_code passes with 0 `forbidden-surface-gradient` errors.',
    ],
  },
  'mobile-drawer-nav': {
    title: 'Mobile Drawer Navigation',
    summary: 'Accessible `<dialog>` or ARIA drawer with focus management, scroll containment, and >=44px targets.',
    architecture: [
      'Use native `<dialog>` with `closedby="any"` (or Escape + backdrop click) and `aria-expanded` on trigger.',
      'Place close button inside the drawer header with explicit `aria-label`.',
    ],
    cssPrimitives: [
      'max-h-[100dvh] overscroll-y-contain',
      'touch-action: manipulation on nav buttons and links',
      'min-h-[44px] min-w-[44px] on menu toggle and close button',
    ],
    a11yAndMotion: [
      'Trap or restore focus to the header toggle button on close.',
      'Use `@starting-style` for entry transition with `prefers-reduced-motion: reduce` collapse.',
    ],
    antiPatterns: [
      'Using `100vh` (clips behind iOS Safari bottom bar).',
      'Icon-only hamburger/close button without `aria-label`.',
    ],
    verificationChecklist: [
      'Interactive drawer open/close test passes on iPhone SE (375x667) and Pixel 7 (412x915).',
      'Zero `icon-button-aria-label` or `dvh-viewport` findings.',
    ],
  },
  'theme-transition': {
    title: 'Dual-Polarity Theme Transition',
    summary: 'Flicker-free Obsidian Dark / Crisp Light switching synced with `color-scheme` and `localStorage`.',
    architecture: [
      'Apply `.dark`/`.light` class, `data-theme`, `document.documentElement.style.colorScheme`, and `<meta name="color-scheme">` together.',
      'Persist choice in `localStorage` and hydrate in an inline `<head>` script before first paint.',
    ],
    cssPrimitives: [
      'color-scheme: dark / color-scheme: light on :root, .dark, .light',
      '::view-transition-old(root) / ::view-transition-new(root) when supported',
    ],
    a11yAndMotion: [
      'Skip View Transitions API circular reveal when `prefers-reduced-motion: reduce` is active.',
      'Maintain WCAG 2.2 AA contrast in both Obsidian Dark (#09090B) and Crisp Light (#FFFFFF).',
    ],
    antiPatterns: [
      'Toggling `classList.toggle("dark")` without updating `colorScheme` (breaks native scrollbars/inputs).',
      'Hardcoding dark-only hex colors without light-mode token parity.',
    ],
    verificationChecklist: [
      'audit_ui_code reports 0 `color-scheme-meta-sync` warnings.',
      'audit_live_ui passes `theme-polarity` in both `dark` and `light` modes.',
    ],
  },
  'bilingual-form': {
    title: 'Bilingual (EN/VI) IME-Safe Form',
    summary: 'Vietnamese-diacritic-friendly form with >=16px mobile inputs, IME Enter safety, and clear validation.',
    architecture: [
      'Guard Enter-to-submit with `!e.nativeEvent.isComposing && e.keyCode !== 229` for Telex/VNI IME users.',
      'Use `Be Vietnam Pro` / `Inter` with `line-height: 1.7+` for stacked Vietnamese diacritics.',
    ],
    cssPrimitives: [
      'text-base md:text-sm on all <input>, <textarea>, <select>',
      'min-h-[44px] on submit buttons and tab switches',
    ],
    a11yAndMotion: [
      'Associate every control with visible `<label>` and `aria-describedby` for inline errors.',
      'Never rely on placeholder text alone for field labels.',
    ],
    antiPatterns: [
      'Submitting form on `e.key === "Enter"` during IME composition.',
      'Using `text-sm` or `text-xs` on mobile inputs (triggers iOS Safari auto-zoom).',
    ],
    verificationChecklist: [
      'audit_ui_code passes with 0 `ime-safe-enter-submit` and 0 `ios-input-zoom` errors.',
      'audit_live_ui verifies >=16px computed font-size across all mobile viewports.',
    ],
  },
  'editorial-footer': {
    title: 'Editorial Monolith Footer',
    summary: '4-column utility grid, optional CTA band, collapsible IME-safe `$ tree` route sitemap, `/api/health` probe pill, and bottom wordmark/legal bar.',
    architecture: [
      'Optional top CTA band using `brand-gradient-surface text-[var(--on-brand-gradient)]` for guaranteed AA contrast across all presets.',
      '4-column utility grid (`grid-cols-2 sm:grid-cols-4`) with 1px hairline dividers (`--border-hairline`).',
      'Collapsible `$ tree ./routes` sitemap with live filter input (`text-base md:text-sm`, IME-safe Enter guard) and `aria-expanded`.',
      'Lightweight `/api/health` probe pill (`tabular-nums`, single fetch on mount + manual refresh button).',
    ],
    cssPrimitives: [
      'min-h-[44px] on every footer link, refresh button, and tree toggle',
      'tabular-nums on health latency pill',
      'brand-gradient-surface + text-[var(--on-brand-gradient)] on CTA button',
    ],
    a11yAndMotion: [
      'Never auto-poll `/api/health` in a background timer; fetch once on mount and provide explicit manual refresh.',
      'Use `aria-expanded` on `$ tree` toggle and `aria-label` on icon-only refresh button.',
    ],
    antiPatterns: [
      'Hardcoding personal brand leaks or UI emojis in footer status badges.',
      'Using `text-xs` or `text-sm` without `text-base md:text-sm` on the route filter input.',
    ],
    verificationChecklist: [
      'audit_ui_code reports 0 `hardcoded-accent-foreground`, 0 `ios-input-zoom`, and 0 `touch-target-44` findings.',
      'audit_live_ui passes `accent-contrast-aa` across all presets including `monochrome-ink`.',
    ],
  },
  'sticky-docs-shell': {
    title: 'Sticky Docs Shell & Overflow-Clip Layout',
    summary: 'Two-column documentation shell with a pinned desktop left navigation rail, collapsible mobile disclosure, and overflow-x-clip ancestor containment.',
    architecture: [
      'Desktop sticky left rail (`md:sticky md:top-20 md:self-start md:max-h-[calc(100dvh-6rem)] md:overflow-y-auto md:overscroll-contain`) that stays pinned while reading long guides.',
      'Ancestor `overflow-x-clip` law: never apply `overflow-hidden` or `overflow-x-hidden` on `html`, `body`, or layout/shell wrappers because they create a scroll container that silently breaks `position: sticky`.',
      'Mobile collapsible disclosure (`<md`): render a `min-h-11` trigger button with `aria-expanded` and `aria-controls` above the reading column.',
      'Reading column uses `min-w-0` so code blocks and tables never blow out the grid/flex track, plus `scroll-mt-24` on anchored headings.',
    ],
    cssPrimitives: [
      'overflow-x-clip on html, body, and outer page shells (never overflow-x-hidden or overflow-hidden)',
      'md:sticky md:top-20 md:self-start md:max-h-[calc(100dvh-6rem)] md:overflow-y-auto md:overscroll-contain',
      'min-w-0 on the main reading column and scroll-mt-24 on section headings',
      'min-h-11 on mobile disclosure trigger and all sidebar navigation links',
    ],
    a11yAndMotion: [
      'Mark the active route/section link with `aria-current="page"` for screen readers and visual active styling.',
      'Bind `aria-expanded` on the mobile `<md` disclosure trigger and close on route change.',
    ],
    antiPatterns: [
      'Using `overflow-hidden` or `overflow-x-hidden` on `html`, `body`, or `<main>` wrappers around a sticky sidebar.',
      'Omitting `md:self-start` or `md:max-h-[calc(100dvh-6rem)]` on the sticky rail, which prevents sticky pinning or clips long nav lists.',
    ],
    verificationChecklist: [
      'audit_ux_surface reports 0 `sticky-ancestor-overflow` and 0 `flex-overflow-risk` warnings.',
      'Scroll down a long docs page at >=1024px and verify the left rail remains pinned while `scroll-mt-24` clears the fixed header on anchor jumps.',
    ],
  },
};

const [toolsMod, resourcesMod, auditUiMod, auditLiveMod] = await Promise.all([
  safeDynamicImport('mcp/tools.mjs'),
  safeDynamicImport('mcp/resources.mjs'),
  safeDynamicImport('skills/precision-lab-ui/scripts/audit-ui.mjs'),
  safeDynamicImport('skills/precision-lab-ui/scripts/audit-live.mjs'),
]);

const mcpToolsMeta = (toolsMod?.TOOL_DEFINITIONS ?? []).map((t) => ({
  name: t.name,
  description: stripEmojis(t.description ?? ''),
  inputSchemaKeys: Object.keys(t.inputSchema?.properties ?? {}),
}));

const mcpResourcesMeta = (resourcesMod?.listResources ? resourcesMod.listResources() : []).map((r) => ({
  uri: r.uri,
  name: r.name,
  title: stripEmojis(r.title ?? r.name),
  description: stripEmojis(r.description ?? ''),
  mimeType: r.mimeType ?? 'text/plain',
}));

const mcpPromptsMeta = (resourcesMod?.listPrompts ? resourcesMod.listPrompts() : []).map((p) => ({
  name: p.name,
  title: stripEmojis(p.title ?? p.name),
  description: stripEmojis(p.description ?? ''),
  arguments: (p.arguments ?? []).map((a) => ({
    name: a.name,
    description: stripEmojis(a.description ?? ''),
    required: Boolean(a.required),
  })),
}));

const staticRulesCount = Object.keys(auditUiMod?.RULE_SEVERITY ?? {}).length;
const liveChecksCount = Object.keys(auditLiveMod?.LIVE_RULE_SEVERITY ?? {}).length;

const referencesRaw = readFilesInDir(
  path.join(repoRoot, 'skills', 'precision-lab-ui', 'references'),
  (name) => name.endsWith('.md')
);

const references = referencesRaw.map(({ filename, content }) => {
  const slug = filename.replace(/\.md$/i, '');
  const cleanContent = stripEmojis(content);
  return {
    slug,
    filename,
    title: extractMarkdownTitle(cleanContent, slug),
    summary: extractMarkdownSummary(cleanContent),
    lineCount: cleanContent.split(/\r?\n/).length,
    content: cleanContent,
  };
});

const registryMap = loadRegistryMap();

const recipesRaw = readFilesInDir(
  path.join(repoRoot, 'skills', 'precision-lab-ui', 'assets', 'recipes'),
  (name) => name.endsWith('.tsx')
);

const recipes = recipesRaw.map(({ filename, content }) => {
  const slug = filename.replace(/\.tsx$/i, '');
  const name = slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  const cleanCode = stripEmojis(content);
  const description = extractRecipeDescription(cleanCode, name);
  const reg = registryMap[slug] ?? {};
  const fb = FALLBACK_RECIPE_META[slug] ?? {};

  const category = reg.category ?? fb.category ?? 'Editorial & Ops';
  const tags = Array.isArray(reg.tags) ? reg.tags : fb.tags ?? [slug];
  const aesthetics = Array.isArray(reg.aesthetics) ? reg.aesthetics : fb.aesthetics ?? ['Obsidian Dark', 'Crisp Light'];
  const dependencies = Array.isArray(reg.dependencies) ? reg.dependencies : fb.dependencies ?? ['react'];
  const motionLevel = reg.motionLevel ?? fb.motionLevel ?? 'calm-zero-motion';
  const agentPrompt =
    reg.agentPrompt ??
    `Implement the "${name}" (${filename}) Precision Lab UI recipe with OKLCH polarity tokens, compositor-only motion, >=44px touch targets, and EN/VI copy parity.\n\nSource: skills/precision-lab-ui/assets/recipes/${filename}`;

  return {
    slug,
    name,
    filename,
    description,
    category,
    tags,
    aesthetics,
    motionLevel,
    agentPrompt,
    dependencies,
    code: cleanCode,
  };
});

function adaptDependenciesForFramework(deps, framework) {
  if (framework === 'react') return deps;
  if (framework === 'vue') {
    return deps.map((d) => (d === 'lucide-react' ? 'lucide-vue-next' : d));
  }
  if (framework === 'svelte') {
    return deps.map((d) => (d === 'lucide-react' ? 'lucide-svelte' : d));
  }
  return deps.filter((d) => d !== 'lucide-react');
}

function adaptFilenameForFramework(filename, framework) {
  const base = filename.replace(/\.(tsx|ts|jsx|js)$/i, '');
  if (framework === 'react') return filename;
  if (framework === 'vue') return `${base}.vue`;
  if (framework === 'svelte') return `${base}.svelte`;
  return `${base}.element.ts`;
}

const adaptedRecipesData = {};
for (const recipe of recipes) {
  const byFramework = {};
  for (const fw of SUPPORTED_FRAMEWORKS) {
    const adapted = adaptPatternForFramework(recipe, fw);
    byFramework[fw] = {
      code: stripEmojis(adapted.starterCode),
      filename: adaptFilenameForFramework(recipe.filename, fw),
      dependencies: adaptDependenciesForFramework(recipe.dependencies, fw),
      promptAddendum: stripEmojis(adapted.promptAddendum),
    };
  }
  adaptedRecipesData[recipe.slug] = byFramework;
}

const precisionTokensCss = readAssetRaw('skills/precision-lab-ui/assets/precision-tokens.css');
const precisionModernUiCss = readAssetRaw('skills/precision-lab-ui/assets/precision-modern-ui.css');
const designTemplateMd = readAssetRaw('skills/precision-lab-ui/assets/DESIGN.template.md');
const registryJsonRaw = readAssetRaw('skills/precision-lab-ui/assets/registry.json');
const pkgPath = path.join(repoRoot, 'package.json');
const pkgVersion = fs.existsSync(pkgPath)
  ? JSON.parse(fs.readFileSync(pkgPath, 'utf8')).version || '6.0.0'
  : '6.0.0';

const terminologyJsonRaw = readAssetRaw('skills/precision-lab-ui/assets/terminology.json');
let terminologyData = { version: pkgVersion, disciplines: [], disambiguations: [], terms: [] };
if (terminologyJsonRaw) {
  try {
    const parsed = JSON.parse(terminologyJsonRaw);
    terminologyData = {
      version: parsed.version || pkgVersion,
      disciplines: Array.isArray(parsed.disciplines) ? parsed.disciplines : [],
      disambiguations: Array.isArray(parsed.disambiguations) ? parsed.disambiguations : [],
      terms: Array.isArray(parsed.terms) ? parsed.terms : [],
    };
  } catch (err) {
    console.warn(`[sync-content] Warning: failed to parse terminology.json: ${err.message}`);
  }
}
const interactionBlueprintsData = toolsMod?.INTERACTION_BLUEPRINTS ?? FALLBACK_INTERACTION_BLUEPRINTS;

const cleanFixtures = readFilesInDir(path.join(repoRoot, 'tests', 'fixtures', 'clean')).map(
  ({ filename, content }) => ({
    id: `clean/${filename}`,
    category: 'clean',
    filename,
    ext: path.extname(filename).toLowerCase(),
    code: content,
  })
);

const flawedFixtures = readFilesInDir(path.join(repoRoot, 'tests', 'fixtures', 'flawed')).map(
  ({ filename, content }) => ({
    id: `flawed/${filename}`,
    category: 'flawed',
    filename,
    ext: path.extname(filename).toLowerCase(),
    code: content,
  })
);

const fixtures = [...cleanFixtures, ...flawedFixtures];

const readmePath = path.join(repoRoot, 'README.md');
const readmeContent = fs.existsSync(readmePath)
  ? stripEmojis(fs.readFileSync(readmePath, 'utf8'))
  : '';

const philosophyDoc = readOptionalDoc('docs/PHILOSOPHY.md', 'philosophy');
const roadmapDoc = readOptionalDoc('docs/ROADMAP.md', 'roadmap');
const pilotDoc = readOptionalDoc('docs/PILOT.md', 'pilot');

const pageBlocks = RAW_PAGE_BLOCKS.map((block) => {
  const variants = {};
  for (const fw of SUPPORTED_FRAMEWORKS) {
    const adapted = adaptPageBlockForFramework(block.slug, fw);
    variants[fw] = {
      code: stripEmojis(adapted.starterCode),
      filename: adaptFilenameForFramework(`${block.slug}.tsx`, fw),
      dependencies: adaptDependenciesForFramework(block.dependencies, fw),
      promptAddendum: stripEmojis(adapted.promptAddendum),
    };
  }
  return {
    ...block,
    variants,
  };
});

const adaptedBlocksData = Object.fromEntries(
  pageBlocks.map((block) => [block.slug, block.variants])
);

const systemCounts = {
  recipes: recipes.length,
  blocks: pageBlocks.length,
  references: references.length,
  mcpTools: mcpToolsMeta.length,
  mcpResources: mcpResourcesMeta.length,
  mcpPrompts: mcpPromptsMeta.length,
  staticRules: staticRulesCount,
  liveChecks: liveChecksCount,
  terminologyTerms: terminologyData.terms.length,
  disambiguations: terminologyData.disambiguations.length,
  disciplines: terminologyData.disciplines.length,
};

const output = `// AUTO-GENERATED by website/scripts/sync-content.mjs — DO NOT EDIT MANUALLY.
// Pure static exports for Cloudflare Worker runtime (zero node:fs usage).

export interface ReferenceDoc {
  slug: string;
  filename: string;
  title: string;
  summary: string;
  lineCount: number;
  content: string;
}

export interface ComponentRecipe {
  slug: string;
  name: string;
  filename: string;
  description: string;
  category: string;
  tags: string[];
  aesthetics: string[];
  motionLevel?: string;
  agentPrompt: string;
  dependencies: string[];
  code: string;
}

export interface AdaptedRecipeVariant {
  code: string;
  filename: string;
  dependencies: string[];
  promptAddendum: string;
}

export interface PageBlock {
  slug: string;
  name: string;
  type: 'registry:block';
  category: string;
  tags: string[];
  aesthetics: string[];
  motionLevel: string;
  description: string;
  dependencies: string[];
  registryDependencies: string[];
  agentPrompt: string;
  variants: Record<string, AdaptedRecipeVariant>;
}

export interface InteractionBlueprint {
  title: string;
  summary: string;
  architecture: string[];
  cssPrimitives: string[];
  a11yAndMotion: string[];
  antiPatterns: string[];
  verificationChecklist: string[];
}

export interface AuditFixture {
  id: string;
  category: 'clean' | 'flawed';
  filename: string;
  ext: string;
  code: string;
}

export interface SystemCounts {
  recipes: number;
  blocks: number;
  references: number;
  mcpTools: number;
  mcpResources: number;
  mcpPrompts: number;
  staticRules: number;
  liveChecks: number;
  terminologyTerms: number;
  disambiguations: number;
  disciplines: number;
}

export interface TerminologyDiscipline {
  id: string;
  name: string;
  shortName: string;
  summary: string;
  summaryVi: string;
  keyPrinciples: string[];
  precisionLabTouchpoints: string[];
}

export interface TerminologyDisambiguationDiff {
  term: string;
  persistence?: string;
  interaction?: string;
  whenToUse?: string;
  [key: string]: string | undefined;
}

export interface TerminologyDisambiguation {
  id: string;
  title: string;
  terms: string[];
  summary: string;
  summaryVi: string;
  differences: TerminologyDisambiguationDiff[];
}

export interface TerminologyTerm {
  slug: string;
  canonicalName: string;
  category: string;
  disciplines: string[];
  casualPhrases: string[];
  casualPhrasesVi: string[];
  summary: string;
  summaryVi: string;
  confusedWith: string[];
  whenToUse: string;
  avoidWhen: string;
  a11yNotes: string;
  aiPrompt: string;
  recipeSlug?: string;
  blueprintSurface?: string;
}

export interface TerminologyData {
  version: string;
  disciplines: TerminologyDiscipline[];
  disambiguations: TerminologyDisambiguation[];
  terms: TerminologyTerm[];
}

export interface McpToolMeta {
  name: string;
  description: string;
  inputSchemaKeys: string[];
}

export interface McpResourceMeta {
  uri: string;
  name: string;
  title: string;
  description: string;
  mimeType: string;
}

export interface McpPromptMeta {
  name: string;
  title: string;
  description: string;
  arguments: {
    name: string;
    description: string;
    required: boolean;
  }[];
}

export interface OptionalDoc {
  title: string;
  summary: string;
  content: string;
}

export const SKILL_VERSION = ${JSON.stringify(pkgVersion)};

export const SYSTEM_COUNTS: SystemCounts = ${JSON.stringify(systemCounts, null, 2)};

export const MCP_TOOLS_META: McpToolMeta[] = ${JSON.stringify(mcpToolsMeta, null, 2)};

export const MCP_RESOURCES_META: McpResourceMeta[] = ${JSON.stringify(mcpResourcesMeta, null, 2)};

export const MCP_PROMPTS_META: McpPromptMeta[] = ${JSON.stringify(mcpPromptsMeta, null, 2)};

export const REFERENCES: ReferenceDoc[] = ${JSON.stringify(references, null, 2)};

export const RECIPES: ComponentRecipe[] = ${JSON.stringify(recipes, null, 2)};

export const PAGE_BLOCKS: PageBlock[] = ${JSON.stringify(pageBlocks, null, 2)};

export const ADAPTED_RECIPES_DATA: Record<string, Record<string, AdaptedRecipeVariant>> = ${JSON.stringify(adaptedRecipesData, null, 2)};

export const ADAPTED_BLOCKS_DATA: Record<string, Record<string, AdaptedRecipeVariant>> = ${JSON.stringify(adaptedBlocksData, null, 2)};

export const FIXTURES: AuditFixture[] = ${JSON.stringify(fixtures, null, 2)};

export const README_CONTENT: string = ${JSON.stringify(readmeContent)};

export const PHILOSOPHY_DOC: OptionalDoc | null = ${JSON.stringify(philosophyDoc, null, 2)};

export const ROADMAP_DOC: OptionalDoc | null = ${JSON.stringify(roadmapDoc, null, 2)};

export const PILOT_DOC: OptionalDoc | null = ${JSON.stringify(pilotDoc, null, 2)};

export const PRECISION_TOKENS_CSS: string = ${JSON.stringify(precisionTokensCss)};

export const PRECISION_MODERN_UI_CSS: string = ${JSON.stringify(precisionModernUiCss)};

export const DESIGN_TEMPLATE_MD: string = ${JSON.stringify(designTemplateMd)};

export const REGISTRY_JSON_RAW: string = ${JSON.stringify(registryJsonRaw)};

export const TERMINOLOGY_DATA: TerminologyData = ${JSON.stringify(terminologyData, null, 2)};

export const INTERACTION_BLUEPRINTS_DATA: Record<string, InteractionBlueprint> = ${JSON.stringify(interactionBlueprintsData, null, 2)};
`;

const referenceMeta = references.map(({ slug, title, summary }) => ({
  slug,
  title,
  summary,
}));

const recipeMeta = recipes.map(({ slug, name, filename, description, category, tags }) => ({
  slug,
  name,
  filename,
  description,
  category,
  tags,
}));

const metaOutput = `// AUTO-GENERATED by website/scripts/sync-content.mjs — DO NOT EDIT MANUALLY.
// Lightweight metadata for root layout and CommandPalette (keeps client entry bundle small).

export interface ReferenceMeta {
  slug: string;
  title: string;
  summary: string;
}

export interface RecipeMeta {
  slug: string;
  name: string;
  filename: string;
  description: string;
  category: string;
  tags: string[];
}

export interface SystemCounts {
  recipes: number;
  blocks: number;
  references: number;
  mcpTools: number;
  mcpResources: number;
  mcpPrompts: number;
  staticRules: number;
  liveChecks: number;
  terminologyTerms: number;
  disambiguations: number;
  disciplines: number;
}

export interface TerminologyDiscipline {
  id: string;
  name: string;
  shortName: string;
  summary: string;
  summaryVi: string;
  keyPrinciples: string[];
  precisionLabTouchpoints: string[];
}

export interface TerminologyDisambiguationDiff {
  term: string;
  persistence?: string;
  interaction?: string;
  whenToUse?: string;
  [key: string]: string | undefined;
}

export interface TerminologyDisambiguation {
  id: string;
  title: string;
  terms: string[];
  summary: string;
  summaryVi: string;
  differences: TerminologyDisambiguationDiff[];
}

export interface TerminologyTerm {
  slug: string;
  canonicalName: string;
  category: string;
  disciplines: string[];
  casualPhrases: string[];
  casualPhrasesVi: string[];
  summary: string;
  summaryVi: string;
  confusedWith: string[];
  whenToUse: string;
  avoidWhen: string;
  a11yNotes: string;
  aiPrompt: string;
  recipeSlug?: string;
  blueprintSurface?: string;
}

export interface TerminologyData {
  version: string;
  disciplines: TerminologyDiscipline[];
  disambiguations: TerminologyDisambiguation[];
  terms: TerminologyTerm[];
}

export const SKILL_VERSION = ${JSON.stringify(pkgVersion)};

export const SYSTEM_COUNTS: SystemCounts = ${JSON.stringify(systemCounts, null, 2)};

export const REFERENCE_META: ReferenceMeta[] = ${JSON.stringify(referenceMeta, null, 2)};

export const RECIPE_META: RecipeMeta[] = ${JSON.stringify(recipeMeta, null, 2)};
`;

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, output, 'utf8');
fs.writeFileSync(metaOutFile, metaOutput, 'utf8');
process.stdout.write(
  `Synced ${references.length} references, ${recipes.length} recipes, ${mcpToolsMeta.length} MCP tools, ${mcpResourcesMeta.length} resources, ${mcpPromptsMeta.length} prompts, ${staticRulesCount} static rules, ${liveChecksCount} live checks, ${fixtures.length} fixtures -> src/generated/{content,meta}.ts\n`
);
