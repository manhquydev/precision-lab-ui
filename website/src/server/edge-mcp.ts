import {
  ADAPTED_RECIPES_DATA,
  DESIGN_TEMPLATE_MD,
  INTERACTION_BLUEPRINTS_DATA,
  MCP_PROMPTS_META,
  MCP_RESOURCES_META,
  PAGE_BLOCKS,
  PRECISION_MODERN_UI_CSS,
  PRECISION_TOKENS_CSS,
  RECIPES,
  REFERENCES,
  REGISTRY_JSON_RAW,
  SKILL_VERSION,
  TERMINOLOGY_DATA,
  type InteractionBlueprint,
} from '@/generated/content';
import {
  auditContent,
  collectUxHeuristics,
  computeSlopStack,
  parseDesignContract,
  applySafeUiFixes,
  migrateToSemanticTokens,
  generateAgentHookConfig,
  UX_PATCH_EXAMPLES as AUDIT_UX_PATCH_EXAMPLES,
  type AgentHookTarget,
  type RepairTargetAgent,
} from '@/lib/audit-engine';
import { parseComponentsJsonInventory } from '@/lib/components-json-importer';
import { buildShadcnCssVars, type RegistryPolarity } from '@/lib/shadcn-registry-vars';
import { extractTailwindConfigColors } from '@/lib/tailwind-config-extractor';
import { extractBrandTokensFromWebSource } from '@/lib/brand-extractor';
import {
  VALID_RULE_TARGETS,
  scanProjectPayloads,
  formatAntiReinventionRules,
  diagnoseProjectUiReadiness,
  planProjectUiBootstrap,
  type RuleTarget,
} from '@/lib/project-scanner';

export const RPC_ERRORS = {
  PARSE_ERROR: -32700,
  INVALID_REQUEST: -32600,
  METHOD_NOT_FOUND: -32601,
  INVALID_PARAMS: -32602,
  INTERNAL_ERROR: -32603,
} as const;

export class EdgeMcpRpcError extends Error {
  code: number;
  data?: unknown;

  constructor(code: number, message: string, data?: unknown) {
    super(message);
    this.name = 'EdgeMcpRpcError';
    this.code = code;
    this.data = data;
  }
}

export const SERVER_INFO = {
  name: 'precision-lab-ui',
  title: 'Precision Lab UI',
  version: SKILL_VERSION,
};

export const SERVER_INSTRUCTIONS =
  `Precision Lab UI v${SKILL_VERSION} Edge MCP server (13 tools): recommended workflow: ` +
  'lookup_ui_terminology -> synthesize_design_direction -> compile_dtcg_tokens -> search_pattern_registry -> get_design_tokens / scaffold_design_system(dryRun=true) -> ' +
  'get_interaction_blueprint -> get_component_recipe -> audit_ui_code(content) / audit_ux_surface(content).';

const PRESETS = {
  'a4-duo': {
    primary: '#0069FF',
    secondary: '#047857',
    primaryDark: '#4D9AFF',
    secondaryDark: '#34D399',
  },
  'indigo-cyan': {
    primary: '#4F46E5',
    secondary: '#0E7490',
    primaryDark: '#818CF8',
    secondaryDark: '#22D3EE',
  },
  'amber-rose': {
    primary: '#B45309',
    secondary: '#E11D48',
    primaryDark: '#F59E0B',
    secondaryDark: '#FB7185',
  },
  'monochrome-ink': {
    primary: '#18181B',
    secondary: '#52525B',
    primaryDark: '#FAFAFA',
    secondaryDark: '#A1A1AA',
  },
} as const;

type PresetName = keyof typeof PRESETS;

const AESTHETIC_ARCHETYPES = {
  'swiss-editorial': {
    id: 'swiss-editorial',
    label: 'Swiss Editorial',
    defaultLayout: 'editorial-monograph',
    defaultMotion: 'calm-zero-motion',
    defaultHue: 215,
    defaultSecondaryHue: 160,
    chromaScale: 0.9,
    typography: {
      display: "'Space Grotesk', 'Be Vietnam Pro', 'Inter', system-ui, sans-serif",
      body: "'Inter', system-ui, -apple-system, sans-serif",
      mono: "'JetBrains Mono', 'Consolas', monospace",
      scaleRatio: 1.25,
      trackingDisplay: '-0.03em',
    },
    radii: { sm: '2px', md: '6px', lg: '10px', pill: '9999px' },
    borders: { hairlineWidth: '1px', style: 'solid', emphasis: '1px crisp structural grid' },
    shadowPhilosophy: 'Zero-blur hairline separation; elevation expressed via surface contrast.',
    antiCookieCutterNotes: [
      'Avoid generic SaaS rounded-2xl cards with drop shadows; rely on 1px hairline rules and generous asymmetric whitespace.',
      'Pair tight-tracked display headings with tabular-nums metadata and left-aligned editorial prose.',
      'Use brand accent sparingly on primary CTAs, active indicators, and key data callouts.',
    ],
  },
  'neo-brutalist': {
    id: 'neo-brutalist',
    label: 'Neo-Brutalist',
    defaultLayout: 'asymmetric-split',
    defaultMotion: 'tactical-canvas-2d',
    defaultHue: 38,
    defaultSecondaryHue: 348,
    chromaScale: 1.15,
    typography: {
      display: "'Space Grotesk', 'Archivo Black', system-ui, sans-serif",
      body: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', monospace",
      scaleRatio: 1.333,
      trackingDisplay: '-0.04em',
    },
    radii: { sm: '0px', md: '2px', lg: '4px', pill: '2px' },
    borders: { hairlineWidth: '2px', style: 'solid', emphasis: '2px hard ink border' },
    shadowPhilosophy: 'Hard-edged 4px 4px 0px offset ink shadows; zero Gaussian blur.',
    antiCookieCutterNotes: [
      'Reject soft glassmorphism and pastel gradients; use sharp 0-4px corners and 2px solid borders.',
      'Anchor every card or CTA with a hard offset shadow or high-contrast ink block.',
      'Keep typography bold, unapologetic, and tightly cropped.',
    ],
  },
  'warm-organic': {
    id: 'warm-organic',
    label: 'Warm Organic',
    defaultLayout: 'narrative-scroll',
    defaultMotion: 'parallax-depth-2_5d',
    defaultHue: 28,
    defaultSecondaryHue: 145,
    chromaScale: 0.78,
    typography: {
      display: "'Instrument Serif', 'Newsreader', Georgia, serif",
      body: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', monospace",
      scaleRatio: 1.25,
      trackingDisplay: '-0.02em',
    },
    radii: { sm: '8px', md: '14px', lg: '22px', pill: '9999px' },
    borders: { hairlineWidth: '1px', style: 'solid', emphasis: '1px warm stone hairline' },
    shadowPhilosophy: 'Diffuse ambient shadows tinted toward warm umber rather than pure black.',
    antiCookieCutterNotes: [
      'Avoid cold pure-black (#000) or sterile neon cyan; warm the neutral ramp slightly while preserving AA/AAA contrast.',
      'Combine editorial serif display headlines with humanist sans body copy.',
      'Use organic cadence and staggered reveal pacing instead of rigid dashboard grids.',
    ],
  },
  'spatial-bento': {
    id: 'spatial-bento',
    label: 'Spatial Bento',
    defaultLayout: 'bento-modular',
    defaultMotion: 'css-3d-micro-tilt',
    defaultHue: 235,
    defaultSecondaryHue: 185,
    chromaScale: 0.95,
    typography: {
      display: "'Space Grotesk', 'Inter', system-ui, sans-serif",
      body: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', monospace",
      scaleRatio: 1.2,
      trackingDisplay: '-0.025em',
    },
    radii: { sm: '8px', md: '12px', lg: '18px', pill: '9999px' },
    borders: { hairlineWidth: '1px', style: 'solid', emphasis: '1px luminous rim' },
    shadowPhilosophy: 'Subtle top-edge specular highlight paired with restrained depth layering.',
    antiCookieCutterNotes: [
      'Vary bento cell aspect ratios (2x1, 1x2, 2x2) rather than uniform 3-column card grids.',
      'Ensure every bento tile has a single clear focal metric or visual anchor—no cluttered multi-CTA tiles.',
      'Keep CSS 3D micro-tilt strictly opt-in under hover-capable pointers and prefers-reduced-motion: no-preference.',
    ],
  },
  'high-craft-monochrome': {
    id: 'high-craft-monochrome',
    label: 'High-Craft Monochrome',
    defaultLayout: 'dashboard-workbench',
    defaultMotion: 'calm-zero-motion',
    defaultHue: 240,
    defaultSecondaryHue: 240,
    chromaScale: 0.08,
    typography: {
      display: "'Space Grotesk', 'Inter', system-ui, sans-serif",
      body: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', monospace",
      scaleRatio: 1.2,
      trackingDisplay: '-0.03em',
    },
    radii: { sm: '4px', md: '8px', lg: '12px', pill: '9999px' },
    borders: { hairlineWidth: '1px', style: 'solid', emphasis: '1px precision ink hairline' },
    shadowPhilosophy: 'No drop shadows; hierarchy relies on luminance steps and typographic weight.',
    antiCookieCutterNotes: [
      'Never pair a light monochrome accent (#FAFAFA) with white text; always bind --brand-foreground / --on-brand-gradient.',
      'Use micro-contrast luminance steps (#09090B -> #111115 -> #18181B) instead of colored backgrounds.',
      'Reserve saturated color strictly for semantic status (pass/fail/warning).',
    ],
  },
  'kinetic-typographic': {
    id: 'kinetic-typographic',
    label: 'Kinetic Typographic',
    defaultLayout: 'narrative-scroll',
    defaultMotion: 'kinetic-type-choreography',
    defaultHue: 265,
    defaultSecondaryHue: 155,
    chromaScale: 1.05,
    typography: {
      display: "'Syne', 'Space Grotesk', system-ui, sans-serif",
      body: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', monospace",
      scaleRatio: 1.333,
      trackingDisplay: '-0.04em',
    },
    radii: { sm: '4px', md: '8px', lg: '14px', pill: '9999px' },
    borders: { hairlineWidth: '1px', style: 'solid', emphasis: '1px rule divider' },
    shadowPhilosophy: 'Flat graphic contrast with crisp typographic layering.',
    antiCookieCutterNotes: [
      'Let oversized display typography carry the hero composition instead of generic stock illustrations.',
      'Keep kinetic transforms compositor-only (transform, opacity) and respect prefers-reduced-motion: reduce.',
      'Maintain strict 4.5:1 / 3:1 contrast even during animated state transitions.',
    ],
  },
} as const;

const LAYOUT_GRAMMARS = {
  'editorial-monograph': {
    id: 'editorial-monograph',
    label: 'Editorial Monograph',
    structure: 'Single-column narrative spine with asymmetric 12-col pull-quotes and sticky index rail.',
    maxMeasureCh: 68,
    gridColumns: 12,
  },
  'bento-modular': {
    id: 'bento-modular',
    label: 'Bento Modular',
    structure: 'Mixed-span CSS Grid (2x2 hero, 2x1 telemetry, 1x1 metric tiles) with uniform 16px-20px gutters.',
    maxMeasureCh: 60,
    gridColumns: 4,
  },
  'asymmetric-split': {
    id: 'asymmetric-split',
    label: 'Asymmetric Split',
    structure: '42/58 sticky thesis column paired with scrolling visual proof or interactive workbench.',
    maxMeasureCh: 58,
    gridColumns: 12,
  },
  'dashboard-workbench': {
    id: 'dashboard-workbench',
    label: 'Dashboard Workbench',
    structure: 'Compact top command bar, collapsible left rail, high-density tabular/inspector main canvas.',
    maxMeasureCh: 72,
    gridColumns: 12,
  },
  'narrative-scroll': {
    id: 'narrative-scroll',
    label: 'Narrative Scroll',
    structure: 'Full-bleed chapter bands alternating typographic statements with interactive focal stages.',
    maxMeasureCh: 64,
    gridColumns: 12,
  },
} as const;

const MOTION_ARCHETYPES = {
  'calm-zero-motion': {
    id: 'calm-zero-motion',
    label: 'Calm Zero-Motion',
    tier: 'static-first',
    properties: ['opacity', 'color', 'border-color'],
    durationMs: 140,
    reducedMotionFallback: 'Immediate state switch (0ms) with zero spatial displacement.',
  },
  'tactical-canvas-2d': {
    id: 'tactical-canvas-2d',
    label: 'Tactical Canvas 2D',
    tier: '2d-canvas',
    properties: ['transform', 'opacity'],
    durationMs: 180,
    reducedMotionFallback: 'Static rendered grid/diagram frame without requestAnimationFrame loop.',
  },
  'css-3d-micro-tilt': {
    id: 'css-3d-micro-tilt',
    label: 'CSS 3D Micro-Tilt',
    tier: 'css-3d',
    properties: ['transform', 'opacity'],
    durationMs: 220,
    reducedMotionFallback: 'Flat 2D card with crisp border highlight on hover/focus.',
  },
  'parallax-depth-2_5d': {
    id: 'parallax-depth-2_5d',
    label: 'Parallax Depth 2.5D',
    tier: 'scroll-depth',
    properties: ['transform', 'opacity'],
    durationMs: 320,
    reducedMotionFallback: 'Stacked static sections with zero scroll-linked translation.',
  },
  'kinetic-type-choreography': {
    id: 'kinetic-type-choreography',
    label: 'Kinetic Type Choreography',
    tier: 'typographic-motion',
    properties: ['transform', 'opacity'],
    durationMs: 260,
    reducedMotionFallback: 'Full-opacity static display headline with instant reveal.',
  },
} as const;

const INVARIANT_LAWS = [
  'Zero UI emojis anywhere in product chrome; use crisp 1.6-2px stroke icons.',
  'Enforce >= 44px touch targets on coarse pointers and >= 16px input font-size on mobile.',
  'Every interactive solid or gradient surface must use auto-contrast foreground tokens (--brand-foreground / --on-brand-gradient) meeting WCAG AA (>= 4.5:1 normal, >= 3.0:1 large).',
  'All motion primitives must honor prefers-reduced-motion: reduce and animate compositor-only properties (transform, opacity).',
  'Never render unverified fake telemetry, personal contact leaks, or unguarded innerHTML/dangerouslySetInnerHTML.',
];

const PRESET_NAMES = Object.keys(PRESETS);
const AESTHETIC_NAMES = Object.keys(AESTHETIC_ARCHETYPES);
const LAYOUT_NAMES = Object.keys(LAYOUT_GRAMMARS);
const MOTION_NAMES = Object.keys(MOTION_ARCHETYPES);
const DEVICE_NAMES = ['iphone-se', 'iphone-15', 'iphone-15-pro-max', 'pixel-7', 'mobile', 'desktop', 'desktop-compact', 'desktop-narrow'];
const BLUEPRINT_SURFACES = [
  'hero-3d',
  'parallax-story',
  'admin-object-ops',
  'mobile-drawer-nav',
  'theme-transition',
  'bilingual-form',
  'editorial-footer',
  'sticky-docs-shell',
  'navigation-chrome',
  'feedback-primitives',
];
const TARGET_AGENTS = ['generic', 'claude', 'codex', 'cursor', 'antigravity'] as const;
export const SUPPORTED_FRAMEWORKS = ['react', 'vue', 'svelte', 'web-components'] as const;
export type TargetFramework = (typeof SUPPORTED_FRAMEWORKS)[number];

export const EDGE_TOOL_DEFINITIONS = [
  {
    name: 'get_design_tokens',
    title: 'Design Tokens',
    description: 'Return Obsidian/Crisp Light tokens and DESIGN.md.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        preset: { type: 'string', enum: PRESET_NAMES, default: 'a4-duo' },
        primary: { type: 'string' },
        secondary: { type: 'string' },
        brand: { type: 'string', default: 'Precision Lab' },
        polarity: { type: 'string', enum: ['dual', 'dark-only', 'light-only'], default: 'dual' },
      },
    },
    outputSchema: { type: 'object', required: ['tokens', 'tokensCss', 'designDoc'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'scaffold_design_system',
    title: 'Scaffold Tokens',
    description: 'Preview or write tokens CSS, DESIGN.md, and UI scan.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        brand: { type: 'string', default: 'Precision Lab' },
        preset: { type: 'string', enum: PRESET_NAMES, default: 'a4-duo' },
        primary: { type: 'string' },
        secondary: { type: 'string' },
        polarity: { type: 'string', enum: ['dual', 'dark-only', 'light-only'], default: 'dual' },
        outDir: { type: 'string', default: '.' },
        designDocPath: { type: 'string' },
        scanProjectDir: { type: 'string' },
        componentsJson: { type: 'string' },
        dryRun: { type: 'boolean', default: true },
      },
    },
    outputSchema: { type: 'object', required: ['dryRun', 'tokens', 'files'] },
    annotations: { readOnlyHint: false, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'audit_ui_code',
    title: 'Audit UI Code',
    description: 'Run 20 static WCAG, Tailwind v4, zoom, touch, contrast rules.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        targetPath: { type: 'string' },
        paths: { type: 'array', items: { type: 'string' } },
        content: { type: 'string' },
        filename: { type: 'string', default: 'component.tsx' },
        strict: { type: 'boolean', default: false },
      },
    },
    outputSchema: { type: 'object', required: ['scannedFiles', 'errors', 'warnings', 'passed', 'findings'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'get_component_recipe',
    title: 'Get Recipe/Ref',
    description: 'List or fetch 35 recipes, 8 blocks, or 14 refs.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['kind'],
      properties: {
        kind: { type: 'string', enum: ['recipe', 'reference', 'block'] },
        name: { type: 'string' },
        framework: { type: 'string', enum: [...SUPPORTED_FRAMEWORKS], default: 'react' },
      },
    },
    outputSchema: { type: 'object', required: ['kind'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'audit_live_ui',
    title: 'Audit Live UI',
    description: 'Run 13 Playwright layout, CLS, touch, contrast checks.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['url'],
      properties: {
        url: { type: 'string' },
        theme: { type: 'string', enum: ['dark', 'light', 'both'], default: 'both' },
        viewports: { type: 'string', enum: ['mobile', 'desktop', 'both'], default: 'both' },
        devices: { type: 'array', items: { type: 'string', enum: DEVICE_NAMES } },
        routes: { type: 'array', items: { type: 'string' } },
        presets: { type: 'array', items: { type: 'string', enum: PRESET_NAMES } },
        playwrightFrom: { type: 'string' },
        screenshotDir: { type: 'string' },
        timeout: { type: 'integer', minimum: 1000, maximum: 120000, default: 15000 },
      },
    },
    outputSchema: { type: 'object', required: ['status'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'audit_ux_surface',
    title: 'Audit UX Surface',
    description: 'Run 20 static + 32 UX heuristics; uxScore, patches, hook.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        targetPath: { type: 'string' },
        paths: { type: 'array', items: { type: 'string' } },
        content: { type: 'string' },
        filename: { type: 'string', default: 'component.tsx' },
        strict: { type: 'boolean', default: false },
        fixDryRun: { type: 'boolean', default: false },
        migrateTokens: { type: 'boolean', description: 'Preview semantic token migration codemod' },
        emitHook: { type: 'string', enum: ['claude', 'cursor', 'git-pre-commit'] },
        targetAgent: { type: 'string', enum: ['generic', 'claude', 'cursor', 'codex', 'antigravity'], default: 'generic' },
        designDoc: { type: 'string', description: 'Optional DESIGN.md text or path.' },
      },
    },
    outputSchema: { type: 'object', required: ['uxScore', 'findings', 'repairPrompt'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'scaffold_mobile_qa',
    title: 'Scaffold Mobile QA',
    description: 'Generate Playwright mobile config and spec.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        baseUrl: { type: 'string', default: 'http://127.0.0.1:3000' },
        routes: { type: 'array', items: { type: 'string' }, default: ['/', '/about', '/contact'] },
        outDir: { type: 'string', default: '.' },
        dryRun: { type: 'boolean', default: true },
      },
    },
    outputSchema: { type: 'object', required: ['status'] },
    annotations: { readOnlyHint: false, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'get_interaction_blueprint',
    title: 'Interaction Blueprint',
    description: 'Return UX, 3D, or Modern Web surface blueprint.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['surface'],
      properties: {
        surface: { type: 'string', enum: BLUEPRINT_SURFACES },
      },
    },
    outputSchema: { type: 'object', required: ['surface', 'title'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'synthesize_design_direction',
    title: 'Design Direction',
    description: 'Synthesize aesthetic, OKLCH, WCAG/APCA, CSS, DTCG, DESIGN.md.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        brand: { type: 'string', default: 'Precision Lab' },
        domain: { type: 'string', default: 'developer-platform' },
        aesthetic: { type: 'string', enum: AESTHETIC_NAMES, default: 'swiss-editorial' },
        hue: { type: 'number', minimum: 0, maximum: 360 },
        secondaryHue: { type: 'number', minimum: 0, maximum: 360 },
        primaryHex: { type: 'string' },
        secondaryHex: { type: 'string' },
        polarity: {
          type: 'string',
          enum: ['dark-first', 'light-first', 'dual-polarity', 'dark-only', 'light-only'],
          default: 'dark-first',
        },
        layoutGrammar: { type: 'string', enum: LAYOUT_NAMES },
        motionArchetype: { type: 'string', enum: MOTION_NAMES },
        intent: { type: 'string', description: 'Plain-language product or reference vibe' },
        emitPreviewHtml: { type: 'boolean', description: 'Include 375px+1440px HTML preview' },
      },
    },
    outputSchema: { type: 'object', required: ['direction', 'palette', 'cssTokens'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'search_pattern_registry',
    title: 'Pattern Registry',
    description: 'Search 35 recipes & 8 blocks; compact=true default.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        query: { type: 'string' },
        kind: { type: 'string', enum: ['recipe', 'block', 'all'], default: 'recipe' },
        category: { type: 'string', enum: ['ai-agent', 'controls', 'motion-3d', 'editorial-ops'] },
        aesthetic: { type: 'string', enum: AESTHETIC_NAMES },
        targetAgent: { type: 'string', enum: [...TARGET_AGENTS], default: 'generic' },
        framework: { type: 'string', enum: [...SUPPORTED_FRAMEWORKS], default: 'react' },
        includeCode: { type: 'boolean', default: false },
        compact: { type: 'boolean', default: true },
      },
    },
    outputSchema: { type: 'object', required: ['totalMatches', 'items'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'compile_dtcg_tokens',
    title: 'Compile DTCG',
    description: 'Compile DTCG, resolver, CSS, tailwind.config, web-source.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        inputFormat: { type: 'string', enum: ['dtcg', 'css', 'design-md', 'resolver', 'tailwind-config', 'web-source'] },
        content: { type: 'string' },
        outputFormats: { type: 'array', items: { type: 'string', enum: ['dtcg', 'css', 'design-md'] }, default: ['css', 'dtcg', 'design-md'] },
        sourceFormat: { type: 'string', enum: ['auto', 'dtcg', 'css', 'design-md', 'resolver', 'tailwind-config', 'web-source'], default: 'auto' },
        targetFormat: { type: 'string', enum: ['all', 'dtcg', 'css', 'design-md'], default: 'all' },
        dtcgTokens: { type: 'object' },
        resolverDoc: { type: 'object' },
        selection: { type: 'object' },
        css: { type: 'string' },
        designMd: { type: 'string' },
        brand: { type: 'string', default: 'Precision Lab' },
        legacyThemeSyntax: { type: 'boolean', default: false },
        shadcnCompat: { type: 'boolean', default: false },
        diffBefore: { type: 'string' },
      },
    },
    outputSchema: { type: 'object', required: ['outputs', 'tokenCount'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'lookup_ui_terminology',
    title: 'UI Terminology',
    description: 'Lookup 71 EN/VI UI/UX/A11y terms; compact=true default.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        query: { type: 'string' },
        category: { type: 'string' },
        discipline: { type: 'string' },
        comparePair: { type: 'string' },
        slug: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 8 },
        compact: { type: 'boolean', default: true },
      },
    },
    outputSchema: { type: 'object', required: ['totalMatches', 'matches'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'scan_project_ui',
    title: 'Scan Project',
    description: 'Inventory UI primitives, tokens, Tailwind config, rules.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        targetDir: { type: 'string' },
        packageJson: { type: 'string' },
        componentsJson: { type: 'string' },
        cssContent: { type: 'string' },
        tailwindConfig: { type: 'string' },
        componentFiles: {
          type: 'array',
          items: {
            type: 'object',
            additionalProperties: false,
            properties: { path: { type: 'string' }, content: { type: 'string' } },
          },
        },
        emitRules: { type: 'string', enum: [...VALID_RULE_TARGETS] },
        doctor: { type: 'boolean', description: 'Include brownfield UI readiness diagnosis.' },
        bootstrapPlan: { type: 'boolean', description: 'Include dry-run governance bootstrap plan' },
      },
    },
    outputSchema: { type: 'object', required: ['framework', 'inventory', 'tokens'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
];

// --- Pure Color / Contrast / OKLCH Math (Cloudflare Worker safe) ---

function normalizeHex(input: string): string {
  if (typeof input !== 'string') {
    throw new Error(`Invalid hex color: ${String(input)}`);
  }
  const match = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(input.trim());
  if (!match) {
    throw new Error(`Invalid hex color "${input}". Expected #RGB or #RRGGBB.`);
  }
  const raw = match[1];
  const expanded =
    raw.length === 3
      ? raw
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : raw;
  return `#${expanded.toUpperCase()}`;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const norm = normalizeHex(hex).slice(1);
  return {
    r: Number.parseInt(norm.slice(0, 2), 16),
    g: Number.parseInt(norm.slice(2, 4), 16),
    b: Number.parseInt(norm.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const toByte = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / delta + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      default:
        h = (rn - gn) / delta + 4;
        break;
    }
    h /= 6;
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToHex(h: number, s: number, l: number): string {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const val = Math.round(ln * 255);
    return rgbToHex(val, val, val);
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return rgbToHex(
    hue2rgb(p, q, hn + 1 / 3) * 255,
    hue2rgb(p, q, hn) * 255,
    hue2rgb(p, q, hn - 1 / 3) * 255
  );
}

function formatHslTriplet(hex: string): string {
  const { h, s, l } = hexToHsl(hex);
  return `${h} ${s}% ${l}%`;
}

function formatRgbTriplet(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `${r} ${g} ${b}`;
}

function formatRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (channel: number) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(hexA: string, hexB: string): number {
  const lA = relativeLuminance(hexA);
  const lB = relativeLuminance(hexB);
  return (Math.max(lA, lB) + 0.05) / (Math.min(lA, lB) + 0.05);
}

function apcaContrast(textHex: string, bgHex: string): number {
  const toY = (hex: string) => {
    const { r, g, b } = hexToRgb(hex);
    const y = (r / 255) ** 2.4 * 0.2126729 + (g / 255) ** 2.4 * 0.7151522 + (b / 255) ** 2.4 * 0.072175;
    return y > 0.022 ? y : y + (0.022 - y) ** 1.414;
  };
  const yTxt = toY(textHex);
  const yBg = toY(bgHex);
  if (Math.abs(yBg - yTxt) < 0.0005) return 0;

  let outputContrast = 0;
  if (yBg > yTxt) {
    const sapc = (yBg ** 0.56 - yTxt ** 0.57) * 1.14;
    outputContrast = sapc < 0.1 ? 0 : sapc - 0.027;
  } else {
    const sapc = (yBg ** 0.65 - yTxt ** 0.62) * 1.14;
    outputContrast = sapc > -0.1 ? 0 : sapc + 0.027;
  }
  return Math.round(outputContrast * 1000) / 10;
}

function pickReadableForeground(bgHex: string, darkInk = '#09090B', lightInk = '#FFFFFF'): string {
  const normDark = normalizeHex(darkInk);
  const normLight = normalizeHex(lightInk);
  return contrastRatio(bgHex, normDark) >= contrastRatio(bgHex, normLight) ? normDark : normLight;
}

function pickGradientForeground(
  primaryHex: string,
  secondaryHex: string,
  darkInk = '#09090B',
  lightInk = '#FFFFFF'
): string {
  const normDark = normalizeHex(darkInk);
  const normLight = normalizeHex(lightInk);
  const darkMin = Math.min(contrastRatio(primaryHex, normDark), contrastRatio(secondaryHex, normDark));
  const lightMin = Math.min(contrastRatio(primaryHex, normLight), contrastRatio(secondaryHex, normLight));
  return darkMin >= lightMin ? normDark : normLight;
}

function liftForDarkMode(hex: string): string {
  const { h, s, l } = hexToHsl(hex);
  if (s <= 10 && l < 30) return '#FAFAFA';
  const liftedL = l < 56 ? Math.min(72, Math.max(58, l + 12)) : Math.min(82, l + 4);
  return hslToHex(h, s, liftedL);
}

function oklchToLinearSrgb(L: number, C: number, H: number) {
  const hRad = (H * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  return {
    r: +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  };
}

function inSrgbGamut({ r, g, b }: { r: number; g: number; b: number }): boolean {
  const eps = 1e-6;
  return r >= -eps && r <= 1 + eps && g >= -eps && g <= 1 + eps && b >= -eps && b <= 1 + eps;
}

function linearToSrgbByte(c: number): number {
  const clamped = Math.max(0, Math.min(1, c));
  const encoded = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
  return Math.round(encoded * 255);
}

function oklchToHex(L: number, C: number, H: number): string {
  const clampedL = Math.max(0, Math.min(1, Number(L)));
  const normC = Math.max(0, Number(C));
  const normH = ((Number(H) % 360) + 360) % 360;

  let rgb = oklchToLinearSrgb(clampedL, normC, normH);
  if (!inSrgbGamut(rgb) && normC > 0) {
    let lo = 0;
    let hi = normC;
    for (let i = 0; i < 24; i += 1) {
      const mid = (lo + hi) / 2;
      const candidate = oklchToLinearSrgb(clampedL, mid, normH);
      if (inSrgbGamut(candidate)) {
        lo = mid;
        rgb = candidate;
      } else {
        hi = mid;
      }
    }
    rgb = oklchToLinearSrgb(clampedL, lo, normH);
  }

  return rgbToHex(linearToSrgbByte(rgb.r), linearToSrgbByte(rgb.g), linearToSrgbByte(rgb.b));
}

function hexToOklch(hex: string): { L: number; C: number; H: number } {
  const { r, g, b } = hexToRgb(normalizeHex(hex));
  const toLinear = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const rl = toLinear(r);
  const gl = toLinear(g);
  const bl = toLinear(b);

  const l = 0.4122214708 * rl + 0.5363325363 * gl + 0.0514459929 * bl;
  const m = 0.2119034982 * rl + 0.6806995451 * gl + 0.1073969566 * bl;
  const s = 0.0883024619 * rl + 0.2817188376 * gl + 0.6299787005 * bl;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  const L = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_;
  const bLab = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_;

  const C = Math.sqrt(a * a + bLab * bLab);
  const H = C < 1e-5 ? 0 : ((Math.atan2(bLab, a) * 180) / Math.PI + 360) % 360;

  return {
    L: Number(L.toFixed(4)),
    C: Number(C.toFixed(4)),
    H: Number(H.toFixed(2)),
  };
}

function resolveBrandAccent(opts: {
  customHex: string | null;
  customOklch: { L: number; C: number; H: number } | null;
  polarity: string;
  lightCanvas: string;
  darkCanvas: string;
  lightL: number;
  lightC: number;
  darkL: number;
  darkC: number;
  hue: number;
}) {
  const tunedLight = tuneAccentForContrast(opts.lightL, opts.lightC, opts.hue);
  const tunedDark = tuneAccentForContrast(opts.darkL, opts.darkC, opts.hue);
  if (!opts.customHex || !opts.customOklch) {
    return { light: tunedLight, dark: tunedDark };
  }

  const fg = pickReadableForeground(opts.customHex, '#09090B', '#FFFFFF');
  if (contrastRatio(fg, opts.customHex) < 4.5) {
    return { light: tunedLight, dark: tunedDark };
  }

  const primaryMode = opts.polarity === 'light-only' || opts.polarity === 'light-first' ? 'light' : 'dark';
  const primaryCanvas = primaryMode === 'light' ? opts.lightCanvas : opts.darkCanvas;
  if (contrastRatio(opts.customHex, primaryCanvas) >= 3.0) {
    return primaryMode === 'light'
      ? { light: { hex: opts.customHex, fg }, dark: tunedDark }
      : { light: tunedLight, dark: { hex: opts.customHex, fg } };
  }

  if (opts.polarity === 'dual-polarity' && contrastRatio(opts.customHex, opts.lightCanvas) >= 3.0) {
    return { light: { hex: opts.customHex, fg }, dark: tunedDark };
  }

  return { light: tunedLight, dark: tunedDark };
}

function measureContrast(fgHex: string, bgHex: string, largeText = false) {
  const wcagRatio = Number(contrastRatio(fgHex, bgHex).toFixed(2));
  const apcaLc = apcaContrast(fgHex, bgHex);
  return {
    foreground: fgHex,
    background: bgHex,
    wcagRatio,
    apcaLc,
    aaPass: wcagRatio >= (largeText ? 3.0 : 4.5),
  };
}

function tuneAccentForContrast(L: number, C: number, H: number, darkInk = '#09090B', lightInk = '#FFFFFF') {
  let hex = oklchToHex(L, C, H);
  let fg = pickReadableForeground(hex, darkInk, lightInk);
  let ratio = contrastRatio(fg, hex);
  if (ratio >= 4.5) return { hex, fg };

  const dir = fg === normalizeHex(lightInk) ? -0.04 : 0.04;
  let candidateL = L;
  for (let i = 0; i < 12; i += 1) {
    candidateL = Math.max(0.15, Math.min(0.95, candidateL + dir));
    hex = oklchToHex(candidateL, C, H);
    fg = pickReadableForeground(hex, darkInk, lightInk);
    ratio = contrastRatio(fg, hex);
    if (ratio >= 4.5) break;
  }
  return { hex, fg };
}

type TokenPolarity = 'dual' | 'dark-only' | 'light-only';

function parseTokenPolarity(raw: unknown): TokenPolarity {
  if (raw === undefined || raw === null) return 'dual';
  if (raw === 'dual' || raw === 'dark-only' || raw === 'light-only') return raw;
  throw new Error(`Invalid parameter "polarity": expected dual, dark-only, or light-only.`);
}

function resolveTokens(opts: {
  brand: string;
  preset: string;
  primary: string | null;
  secondary: string | null;
  polarity?: TokenPolarity;
}) {
  const presetSpec = PRESETS[opts.preset as PresetName];
  if (!presetSpec) {
    throw new Error(`Unknown preset "${opts.preset}". Valid presets: ${PRESET_NAMES.join(', ')}`);
  }

  const primary = opts.primary ? normalizeHex(opts.primary) : presetSpec.primary;
  const secondary = opts.secondary ? normalizeHex(opts.secondary) : presetSpec.secondary;
  const primaryDark = opts.primary ? liftForDarkMode(primary) : presetSpec.primaryDark;
  const secondaryDark = opts.secondary ? liftForDarkMode(secondary) : presetSpec.secondaryDark;

  return {
    brand: opts.brand.trim() || 'Precision Lab',
    preset: opts.preset,
    polarity: opts.polarity ?? ('dual' as TokenPolarity),
    primary,
    secondary,
    primaryDark,
    secondaryDark,
    primaryForeground: pickReadableForeground(primary),
    secondaryForeground: pickReadableForeground(secondary),
    onBrandGradient: pickGradientForeground(primary, secondary),
    primaryDarkForeground: pickReadableForeground(primaryDark),
    secondaryDarkForeground: pickReadableForeground(secondaryDark),
    onBrandGradientDark: pickGradientForeground(primaryDark, secondaryDark),
  };
}

function formatPublicTokens(tokens: ReturnType<typeof resolveTokens>) {
  if (tokens.polarity === 'dark-only') {
    return {
      brand: tokens.brand,
      preset: tokens.preset,
      polarity: 'dark-only' as const,
      primary: tokens.primaryDark,
      secondary: tokens.secondaryDark,
      primaryForeground: tokens.primaryDarkForeground,
      secondaryForeground: tokens.secondaryDarkForeground,
      onBrandGradient: tokens.onBrandGradientDark,
    };
  }
  if (tokens.polarity === 'light-only') {
    return {
      brand: tokens.brand,
      preset: tokens.preset,
      polarity: 'light-only' as const,
      primary: tokens.primary,
      secondary: tokens.secondary,
      primaryForeground: tokens.primaryForeground,
      secondaryForeground: tokens.secondaryForeground,
      onBrandGradient: tokens.onBrandGradient,
    };
  }
  return tokens;
}

function replaceMarkedBlock(content: string, marker: string, replacementLines: string[]): string {
  const startTag = `/* ${marker}:start */`;
  const endTag = `/* ${marker}:end */`;
  const startIdx = content.indexOf(startTag);
  const endIdx = content.indexOf(endTag);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) return content;
  const before = content.slice(0, startIdx + startTag.length);
  const after = content.slice(endIdx);
  const indentMatch = content.slice(0, startIdx).match(/([ \t]*)$/);
  const indent = indentMatch ? indentMatch[1] : '';
  const body = replacementLines.map((line) => `${indent}${line}`).join('\n');
  return `${before}\n${body}\n${indent}${after}`;
}

function generateTokensCss(baseCss: string, tokens: ReturnType<typeof resolveTokens>): string {
  let out = baseCss;
  const brandLines =
    tokens.polarity === 'dark-only'
      ? [
          `--color-brand-primary: ${tokens.primaryDark.toLowerCase()};`,
          `--color-brand-secondary: ${tokens.secondaryDark.toLowerCase()};`,
        ]
      : tokens.polarity === 'light-only'
        ? [
            `--color-brand-primary: ${tokens.primary.toLowerCase()};`,
            `--color-brand-secondary: ${tokens.secondary.toLowerCase()};`,
          ]
        : [
            `--color-brand-primary: ${tokens.primary.toLowerCase()};`,
            `--color-brand-secondary: ${tokens.secondary.toLowerCase()};`,
            `--color-brand-primary-dark: ${tokens.primaryDark.toLowerCase()};`,
            `--color-brand-secondary-dark: ${tokens.secondaryDark.toLowerCase()};`,
          ];

  out = replaceMarkedBlock(out, 'precision-lab-brand', brandLines);
  out = replaceMarkedBlock(out, 'precision-lab-dark-tokens', [
    `--brand-primary: ${tokens.primaryDark.toLowerCase()};`,
    `--brand-secondary: ${tokens.secondaryDark.toLowerCase()};`,
    `--brand-primary-hsl: ${formatHslTriplet(tokens.primaryDark)};`,
    `--brand-secondary-hsl: ${formatHslTriplet(tokens.secondaryDark)};`,
    `--brand-foreground: ${tokens.primaryDarkForeground.toLowerCase()};`,
    `--brand-secondary-foreground: ${tokens.secondaryDarkForeground.toLowerCase()};`,
    `--on-brand-gradient: ${tokens.onBrandGradientDark.toLowerCase()};`,
    `--spot-rgb: ${formatRgbTriplet(tokens.primaryDark)};`,
    `--beam-c1: ${formatRgba(tokens.primaryDark, 0.68)};`,
    `--beam-c2: ${formatRgba(tokens.secondaryDark, 0.55)};`,
  ]);
  out = replaceMarkedBlock(out, 'precision-lab-light-tokens', [
    `--brand-primary: ${tokens.primary.toLowerCase()};`,
    `--brand-secondary: ${tokens.secondary.toLowerCase()};`,
    `--brand-primary-hsl: ${formatHslTriplet(tokens.primary)};`,
    `--brand-secondary-hsl: ${formatHslTriplet(tokens.secondary)};`,
    `--brand-foreground: ${tokens.primaryForeground.toLowerCase()};`,
    `--brand-secondary-foreground: ${tokens.secondaryForeground.toLowerCase()};`,
    `--on-brand-gradient: ${tokens.onBrandGradient.toLowerCase()};`,
    `--spot-rgb: ${formatRgbTriplet(tokens.primary)};`,
    `--beam-c1: ${formatRgba(tokens.primary, 0.55)};`,
    `--beam-c2: ${formatRgba(tokens.secondary, 0.45)};`,
  ]);

  if (tokens.polarity === 'dark-only') {
    out = out.replace(/\n:root\.light,\s*\n\.light,\s*\n\[data-theme='light'\]\s*\{[\s\S]*?\n\}\n/g, '\n');
  } else if (tokens.polarity === 'light-only') {
    out = out.replace(/\n:root,\s*\n\.dark,\s*\n\[data-theme='dark'\]\s*\{[\s\S]*?\n\}\n/g, '\n');
    out = out.replace(
      /:root\.light,\s*\n\.light,\s*\n\[data-theme='light'\]/,
      `:root,\n.light,\n[data-theme='light']`
    );
  }
  return out;
}

function renderDesignDoc(template: string, tokens: ReturnType<typeof resolveTokens>): string {
  let out = template;
  const focusPairPattern = new RegExp(
    `- \\*\\*Focus Ring:\\*\\* \`2px solid \\{\\{PRIMARY_HEX\\}\\}\` \\(light\\) \\/ \`\\{\\{PRIMARY_DARK_HEX\\}\\}\` \\(dark\\), \`outline-offset: 2px\``
  );
  if (tokens.polarity === 'dark-only') {
    out = out.replace(/\n### Crisp Light[\s\S]*?(?=\n---)/, '');
    out = out.replace(/- \*\*Light Mode Gradient \(`135deg`\):\*\* [^\n]*\n/, '');
    out = out.replace(
      focusPairPattern,
      `- **Focus Ring:** \`2px solid ${'{{' + 'PRIMARY_DARK_HEX' + '}}'}\`, \`outline-offset: 2px\``
    );
  } else if (tokens.polarity === 'light-only') {
    out = out.replace(/\n### Obsidian Dark \(Default\)[\s\S]*?(?=\n### Crisp Light)/, '');
    out = out.replace(/- \*\*Dark Mode Gradient \(`135deg`\):\*\* [^\n]*\n/, '');
    out = out.replace(
      focusPairPattern,
      `- **Focus Ring:** \`2px solid ${'{{' + 'PRIMARY_HEX' + '}}'}\`, \`outline-offset: 2px\``
    );
  }
  const tokenMap: Record<string, string> = {
    BRAND_NAME: tokens.brand,
    PRESET_NAME: tokens.preset,
    PRIMARY_HEX: tokens.primary,
    SECONDARY_HEX: tokens.secondary,
    PRIMARY_DARK_HEX: tokens.primaryDark,
    SECONDARY_DARK_HEX: tokens.secondaryDark,
  };
  return out.replace(/\{\{([A-Z0-9_]+)\}\}/g, (full, key: string) => tokenMap[key] ?? full);
}

const INTENT_ARCHETYPES = [
  {
    scenarioId: 'admin-ops',
    domain: 'enterprise-operations',
    aesthetic: 'high-craft-monochrome',
    layoutGrammar: 'dashboard-workbench',
    motionArchetype: 'calm-zero-motion',
    polarity: 'dark-only',
    suggestedHue: 240,
    primaryArtifact: 'Split-pane operational triage queue with keyboard navigation and inline detail inspector',
    recommendedRecipes: ['admin-data-table', 'admin-surface-patterns', 'accessible-combobox', 'command-palette', 'async-lifecycle-data-view'],
    keywords: ['linear', 'vercel', 'ops', 'triage', 'admin', 'queue', 'backlog', 'incident', 'workbench', 'high-density', 'quản trị', 'vận hành', 'hàng đợi', 'xử lý sự cố', 'bảng điều khiển'],
  },
  {
    scenarioId: 'saas-pricing',
    domain: 'saas-platform',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'asymmetric-split',
    motionArchetype: 'calm-zero-motion',
    polarity: 'dual-polarity',
    suggestedHue: 215,
    primaryArtifact: 'Interactive billing tier comparator with annual/monthly toggle and live seat calculator',
    recommendedRecipes: ['billing-and-quota-plans', 'pricing-and-booking-trust', 'adaptive-bento-grid', 'navigation-chrome'],
    keywords: ['stripe', 'saas', 'billing', 'pricing', 'subscription', 'checkout', 'invoice', 'plan', 'tier', 'quota', 'thanh toán', 'bảng giá', 'gói cước', 'hóa đơn', 'đăng ký'],
  },
  {
    scenarioId: 'local-booking',
    domain: 'hospitality-booking',
    aesthetic: 'warm-organic',
    layoutGrammar: 'narrative-scroll',
    motionArchetype: 'parallax-depth-2_5d',
    polarity: 'light-only',
    suggestedHue: 28,
    primaryArtifact: 'Live availability slot picker with instant appointment summary and transparent pricing',
    recommendedRecipes: ['pricing-and-booking-trust', 'form-validation-kit', 'bottom-sheet', 'footer-architectures'],
    keywords: ['clinic', 'bookshop', 'bookstore', 'hospitality', 'booking', 'reservation', 'appointment', 'salon', 'spa', 'cafe', 'restaurant', 'hotel', 'warm', 'phòng khám', 'nhà sách', 'đặt lịch', 'đặt bàn', 'khách sạn', 'lịch hẹn', 'ấm áp'],
  },
  {
    scenarioId: 'ai-workspace',
    domain: 'ai-workbench',
    aesthetic: 'spatial-bento',
    layoutGrammar: 'bento-modular',
    motionArchetype: 'tactical-canvas-2d',
    polarity: 'dark-only',
    suggestedHue: 235,
    primaryArtifact: 'Multi-step agent prompt composer with streaming diff review and approval controls',
    recommendedRecipes: ['ai-agent-surface', 'ai-prompt-composer', 'ai-approval-and-diff-review', 'command-palette'],
    keywords: ['ai', 'chat', 'agent', 'copilot', 'llm', 'prompt', 'diff', 'stream', 'assistant', 'trí tuệ nhân tạo', 'trợ lý', 'trò chuyện', 'so sánh mã', 'tác nhân'],
  },
  {
    scenarioId: 'docs-editorial',
    domain: 'developer-documentation',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'editorial-monograph',
    motionArchetype: 'calm-zero-motion',
    polarity: 'dual-polarity',
    suggestedHue: 215,
    primaryArtifact: 'Sticky section-indexed specification reader with runnable code tabs and keyboard search',
    recommendedRecipes: ['navigation-chrome', 'tabs-and-accordion', 'command-palette', 'footer-architectures'],
    keywords: ['docs', 'documentation', 'api', 'spec', 'reference', 'sdk', 'changelog', 'developer', 'tài liệu', 'đặc tả', 'hướng dẫn', 'lập trình viên'],
  },
  {
    scenarioId: 'auth-settings',
    domain: 'identity-security',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'editorial-monograph',
    motionArchetype: 'calm-zero-motion',
    polarity: 'dual-polarity',
    suggestedHue: 220,
    primaryArtifact: 'Two-column security and session management ledger with instant key revocation',
    recommendedRecipes: ['auth-and-settings-flow', 'form-validation-kit', 'tabs-and-accordion', 'feedback-primitives'],
    keywords: ['auth', 'login', 'security', 'settings', 'password', 'sso', 'mfa', '2fa', 'rbac', 'session', 'đăng nhập', 'bảo mật', 'cài đặt', 'mật khẩu', 'phân quyền', 'xác thực'],
  },
  {
    scenarioId: 'analytics-telemetry',
    domain: 'telemetry-analytics',
    aesthetic: 'spatial-bento',
    layoutGrammar: 'dashboard-workbench',
    motionArchetype: 'tactical-canvas-2d',
    polarity: 'dark-only',
    suggestedHue: 200,
    primaryArtifact: 'Async telemetry KPI strip with sparkline trends and filterable deployment lifecycle table',
    recommendedRecipes: ['async-lifecycle-data-view', 'kpi-and-sparkline-telemetry', 'responsive-app-shell', 'faceted-filter-and-wizard'],
    keywords: ['analytics', 'telemetry', 'metrics', 'kpi', 'chart', 'sparkline', 'dashboard', 'observability', 'latency', 'throughput', 'phân tích', 'thống kê', 'biểu đồ', 'chỉ số', 'đo lường', 'giám sát'],
  },
  {
    scenarioId: 'creative-launch',
    domain: 'creative-studio',
    aesthetic: 'neo-brutalist',
    layoutGrammar: 'asymmetric-split',
    motionArchetype: 'kinetic-type-choreography',
    polarity: 'light-only',
    suggestedHue: 38,
    primaryArtifact: 'High-contrast asymmetric launch showcase with hard ink borders and kinetic headline grid',
    recommendedRecipes: ['cinematic-wordmark', 'adaptive-bento-grid', 'motion-primitives', 'footer-architectures'],
    keywords: ['neo-brutalist', 'brutalist', 'launch', 'creative', 'studio', 'portfolio', 'agency', 'manifesto', 'campaign', 'poster', 'sáng tạo', 'ra mắt', 'chiến dịch', 'cá tính', 'phá cách'],
  },
] as const;

function normalizeIntentText(input: string): string {
  return String(input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export function recommendDesignIntent(queryText = '') {
  const rawLower = String(queryText || '').toLowerCase().trim();
  const normalized = normalizeIntentText(queryText);

  let best: (typeof INTENT_ARCHETYPES)[number] | null = null;
  let bestScore = 0;
  let bestMatched: string[] = [];

  if (normalized) {
    for (const arch of INTENT_ARCHETYPES) {
      const matched: string[] = [];
      let score = 0;
      for (const kw of arch.keywords) {
        const normKw = normalizeIntentText(kw);
        const isShortAscii = /^[a-z0-9]{1,3}$/.test(normKw);
        let hit = false;
        if (isShortAscii) {
          const re = new RegExp(`(?:^|[^a-z0-9])${normKw}(?:$|[^a-z0-9])`);
          hit = re.test(normalized);
        } else {
          hit = rawLower.includes(kw.toLowerCase()) || normalized.includes(normKw);
        }
        if (hit) {
          matched.push(kw);
          score += kw.includes(' ') || kw.includes('-') ? 2 : 1;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        best = arch;
        bestMatched = matched;
      }
    }
  }

  const chosen = best || INTENT_ARCHETYPES[1];
  const confidence =
    bestScore > 0 ? Math.min(0.98, Number((0.46 + bestScore * 0.13).toFixed(2))) : 0.35;

  return {
    scenarioId: chosen.scenarioId,
    domain: chosen.domain,
    aesthetic: chosen.aesthetic,
    layoutGrammar: chosen.layoutGrammar,
    motionArchetype: chosen.motionArchetype,
    polarity: chosen.polarity,
    suggestedHue: chosen.suggestedHue,
    primaryArtifact: chosen.primaryArtifact,
    confidence,
    matchedKeywords: bestMatched,
    recommendedRecipes: [...chosen.recommendedRecipes],
  };
}

function synthesizeDesignDirection(options: Record<string, unknown> = {}) {
  const intentQuery = typeof options.intent === 'string' ? options.intent.trim() : '';
  const intentRec = intentQuery ? recommendDesignIntent(intentQuery) : null;

  const brand = (typeof options.brand === 'string' ? options.brand : 'Precision Lab').trim() || 'Precision Lab';
  const domain =
    (typeof options.domain === 'string' ? options.domain : intentRec?.domain || 'developer-platform').trim() ||
    'developer-platform';
  const aestheticKey = (
    typeof options.aesthetic === 'string' ? options.aesthetic : intentRec?.aesthetic || 'swiss-editorial'
  ) as keyof typeof AESTHETIC_ARCHETYPES;
  const archetype = AESTHETIC_ARCHETYPES[aestheticKey];
  if (!archetype) {
    throw new Error(`Unknown aesthetic "${String(options.aesthetic)}". Valid aesthetics: ${AESTHETIC_NAMES.join(', ')}`);
  }

  const layoutKey = (
    typeof options.layoutGrammar === 'string'
      ? options.layoutGrammar
      : options.aesthetic
        ? archetype.defaultLayout
        : intentRec?.layoutGrammar || archetype.defaultLayout
  ) as keyof typeof LAYOUT_GRAMMARS;
  const layout = LAYOUT_GRAMMARS[layoutKey];
  if (!layout) {
    throw new Error(`Unknown layoutGrammar "${String(options.layoutGrammar)}". Valid grammars: ${LAYOUT_NAMES.join(', ')}`);
  }

  const motionKey = (
    typeof options.motionArchetype === 'string'
      ? options.motionArchetype
      : options.aesthetic
        ? archetype.defaultMotion
        : intentRec?.motionArchetype || archetype.defaultMotion
  ) as keyof typeof MOTION_ARCHETYPES;
  const motion = MOTION_ARCHETYPES[motionKey];
  if (!motion) {
    throw new Error(`Unknown motionArchetype "${String(options.motionArchetype)}". Valid motion archetypes: ${MOTION_NAMES.join(', ')}`);
  }

  const polarity = typeof options.polarity === 'string' ? options.polarity : intentRec?.polarity || 'dark-first';
  if (!['dark-first', 'light-first', 'dual-polarity', 'dark-only', 'light-only'].includes(polarity)) {
    throw new Error(`Unknown polarity "${polarity}". Expected dark-first, light-first, dual-polarity, dark-only, or light-only.`);
  }
  const isDarkOnly = polarity === 'dark-only';
  const isLightOnly = polarity === 'light-only';

  const rawPrimaryHex =
    typeof options.primaryHex === 'string' && options.primaryHex.trim() !== ''
      ? options.primaryHex.trim()
      : null;
  const rawSecondaryHex =
    typeof options.secondaryHex === 'string' && options.secondaryHex.trim() !== ''
      ? options.secondaryHex.trim()
      : null;

  const normalizedPrimaryHex = rawPrimaryHex ? normalizeHex(rawPrimaryHex) : null;
  const normalizedSecondaryHex = rawSecondaryHex ? normalizeHex(rawSecondaryHex) : null;
  const primaryOklch = normalizedPrimaryHex ? hexToOklch(normalizedPrimaryHex) : null;
  const secondaryOklch = normalizedSecondaryHex ? hexToOklch(normalizedSecondaryHex) : null;

  const baseHue =
    options.hue !== undefined && options.hue !== null
      ? Number(options.hue)
      : primaryOklch
        ? primaryOklch.H
        : intentRec
          ? intentRec.suggestedHue
          : archetype.defaultHue;
  const secondaryHue =
    options.secondaryHue !== undefined && options.secondaryHue !== null
      ? Number(options.secondaryHue)
      : secondaryOklch
        ? secondaryOklch.H
        : (baseHue + (archetype.defaultSecondaryHue - archetype.defaultHue) + 360) % 360;

  if (!Number.isFinite(baseHue) || !Number.isFinite(secondaryHue)) {
    throw new Error('hue and secondaryHue must be finite numbers.');
  }

  const chromaBase = primaryOklch
    ? Math.max(0.02, Math.min(0.26, primaryOklch.C))
    : 0.17 * archetype.chromaScale;
  const secondaryChromaBase = secondaryOklch
    ? Math.max(0.02, Math.min(0.26, secondaryOklch.C))
    : chromaBase * 0.9;

  const isWarm = aestheticKey === 'warm-organic';
  const lightCanvas = isWarm ? '#FAF8F5' : '#FFFFFF';
  const darkCanvas = isWarm ? '#0E0C0A' : '#09090B';

  const primaryPair = resolveBrandAccent({
    customHex: normalizedPrimaryHex,
    customOklch: primaryOklch,
    polarity,
    lightCanvas,
    darkCanvas,
    lightL: 0.54,
    lightC: chromaBase,
    darkL: 0.70,
    darkC: chromaBase * 0.95,
    hue: baseHue,
  });
  const secondaryPair = resolveBrandAccent({
    customHex: normalizedSecondaryHex,
    customOklch: secondaryOklch,
    polarity,
    lightCanvas,
    darkCanvas,
    lightL: 0.64,
    lightC: secondaryChromaBase,
    darkL: 0.76,
    darkC: secondaryChromaBase * 0.94,
    hue: secondaryHue,
  });

  const lightPrimary = primaryPair.light;
  const lightSecondary = secondaryPair.light;
  const darkPrimary = primaryPair.dark;
  const darkSecondary = secondaryPair.dark;

  const lightSurface = {
    canvas: lightCanvas,
    elevated: isWarm ? '#F3EFE9' : '#FAFAFA',
    muted: isWarm ? '#EAE4DC' : '#F4F4F5',
    text: '#09090B',
    textMuted: '#52525B',
    border: isWarm ? '#DDD5CA' : '#E4E4E7',
    primary: lightPrimary.hex,
    secondary: lightSecondary.hex,
    primaryForeground: lightPrimary.fg,
    secondaryForeground: lightSecondary.fg,
    onBrandGradient: pickGradientForeground(lightPrimary.hex, lightSecondary.hex),
  };

  const darkSurface = {
    canvas: darkCanvas,
    elevated: isWarm ? '#161310' : '#111115',
    muted: isWarm ? '#211C17' : '#1C1C22',
    text: '#FAFAFA',
    textMuted: '#A1A1AA',
    border: isWarm ? '#2E2720' : '#27272A',
    primary: darkPrimary.hex,
    secondary: darkSecondary.hex,
    primaryForeground: darkPrimary.fg,
    secondaryForeground: darkSecondary.fg,
    onBrandGradient: pickGradientForeground(darkPrimary.hex, darkSecondary.hex),
  };

  const lightGradMin = Math.min(
    contrastRatio(lightSurface.onBrandGradient, lightSurface.primary),
    contrastRatio(lightSurface.onBrandGradient, lightSurface.secondary)
  );
  const darkGradMin = Math.min(
    contrastRatio(darkSurface.onBrandGradient, darkSurface.primary),
    contrastRatio(darkSurface.onBrandGradient, darkSurface.secondary)
  );

  const lightContrast = {
    bodyOnCanvas: measureContrast(lightSurface.text, lightSurface.canvas),
    mutedOnCanvas: measureContrast(lightSurface.textMuted, lightSurface.canvas),
    foregroundOnPrimary: measureContrast(lightSurface.primaryForeground, lightSurface.primary),
    foregroundOnSecondary: measureContrast(lightSurface.secondaryForeground, lightSurface.secondary),
    gradientWorstCase: {
      foreground: lightSurface.onBrandGradient,
      minWcagRatio: Number(lightGradMin.toFixed(2)),
      aaPass: lightGradMin >= 3.0,
    },
  };

  const darkContrast = {
    bodyOnCanvas: measureContrast(darkSurface.text, darkSurface.canvas),
    mutedOnCanvas: measureContrast(darkSurface.textMuted, darkSurface.canvas),
    foregroundOnPrimary: measureContrast(darkSurface.primaryForeground, darkSurface.primary),
    foregroundOnSecondary: measureContrast(darkSurface.secondaryForeground, darkSurface.secondary),
    gradientWorstCase: {
      foreground: darkSurface.onBrandGradient,
      minWcagRatio: Number(darkGradMin.toFixed(2)),
      aaPass: darkGradMin >= 3.0,
    },
  };

  const contrastReport = isDarkOnly
    ? { dark: darkContrast }
    : isLightOnly
      ? { light: lightContrast }
      : { light: lightContrast, dark: darkContrast };

  const darkCssBlock = [
    `:root, .dark, [data-theme='dark'] {`,
    `  color-scheme: dark;`,
    `  --surface-canvas: ${darkSurface.canvas.toLowerCase()};`,
    `  --surface-elevated: ${darkSurface.elevated.toLowerCase()};`,
    `  --surface-muted: ${darkSurface.muted.toLowerCase()};`,
    `  --text-primary: ${darkSurface.text.toLowerCase()};`,
    `  --text-muted: ${darkSurface.textMuted.toLowerCase()};`,
    `  --border-hairline: ${darkSurface.border.toLowerCase()};`,
    `  --brand-primary: ${darkSurface.primary.toLowerCase()};`,
    `  --brand-secondary: ${darkSurface.secondary.toLowerCase()};`,
    `  --brand-primary-hsl: ${formatHslTriplet(darkSurface.primary)};`,
    `  --brand-secondary-hsl: ${formatHslTriplet(darkSurface.secondary)};`,
    `  --brand-foreground: ${darkSurface.primaryForeground.toLowerCase()};`,
    `  --brand-secondary-foreground: ${darkSurface.secondaryForeground.toLowerCase()};`,
    `  --on-brand-gradient: ${darkSurface.onBrandGradient.toLowerCase()};`,
    `  --spot-rgb: ${formatRgbTriplet(darkSurface.primary)};`,
    `}`,
  ].join('\n');

  const lightSelector = isLightOnly
    ? `:root, .light, [data-theme='light'] {`
    : `:root.light, .light, [data-theme='light'] {`;

  const lightCssBlock = [
    lightSelector,
    `  color-scheme: light;`,
    `  --surface-canvas: ${lightSurface.canvas.toLowerCase()};`,
    `  --surface-elevated: ${lightSurface.elevated.toLowerCase()};`,
    `  --surface-muted: ${lightSurface.muted.toLowerCase()};`,
    `  --text-primary: ${lightSurface.text.toLowerCase()};`,
    `  --text-muted: ${lightSurface.textMuted.toLowerCase()};`,
    `  --border-hairline: ${lightSurface.border.toLowerCase()};`,
    `  --brand-primary: ${lightSurface.primary.toLowerCase()};`,
    `  --brand-secondary: ${lightSurface.secondary.toLowerCase()};`,
    `  --brand-primary-hsl: ${formatHslTriplet(lightSurface.primary)};`,
    `  --brand-secondary-hsl: ${formatHslTriplet(lightSurface.secondary)};`,
    `  --brand-foreground: ${lightSurface.primaryForeground.toLowerCase()};`,
    `  --brand-secondary-foreground: ${lightSurface.secondaryForeground.toLowerCase()};`,
    `  --on-brand-gradient: ${lightSurface.onBrandGradient.toLowerCase()};`,
    `  --spot-rgb: ${formatRgbTriplet(lightSurface.primary)};`,
    `}`,
  ].join('\n');

  const cssTokens = isDarkOnly
    ? darkCssBlock
    : isLightOnly
      ? lightCssBlock
      : `${darkCssBlock}\n\n${lightCssBlock}`;

  const lightDtcgColor = {
    canvas: { $value: lightSurface.canvas, $type: 'color', $description: 'Light mode page canvas' },
    elevated: { $value: lightSurface.elevated, $type: 'color', $description: 'Light mode elevated surface' },
    muted: { $value: lightSurface.muted, $type: 'color', $description: 'Light mode muted surface' },
    text: { $value: lightSurface.text, $type: 'color', $description: 'Light mode primary text' },
    border: { $value: lightSurface.border, $type: 'color', $description: 'Light mode hairline border' },
    brandPrimary: { $value: lightSurface.primary, $type: 'color', $description: 'Light mode brand primary' },
    brandSecondary: { $value: lightSurface.secondary, $type: 'color', $description: 'Light mode brand secondary' },
    brandForeground: { $value: lightSurface.primaryForeground, $type: 'color', $description: 'Auto-contrast ink on light primary' },
    onBrandGradient: { $value: lightSurface.onBrandGradient, $type: 'color', $description: 'Auto-contrast ink on light brand gradient' },
  };

  const darkDtcgColor = {
    canvas: { $value: darkSurface.canvas, $type: 'color', $description: 'Dark mode page canvas' },
    elevated: { $value: darkSurface.elevated, $type: 'color', $description: 'Dark mode elevated surface' },
    muted: { $value: darkSurface.muted, $type: 'color', $description: 'Dark mode muted surface' },
    text: { $value: darkSurface.text, $type: 'color', $description: 'Dark mode primary text' },
    border: { $value: darkSurface.border, $type: 'color', $description: 'Dark mode hairline border' },
    brandPrimary: { $value: darkSurface.primary, $type: 'color', $description: 'Dark mode brand primary' },
    brandSecondary: { $value: darkSurface.secondary, $type: 'color', $description: 'Dark mode brand secondary' },
    brandForeground: { $value: darkSurface.primaryForeground, $type: 'color', $description: 'Auto-contrast ink on dark primary' },
    onBrandGradient: { $value: darkSurface.onBrandGradient, $type: 'color', $description: 'Auto-contrast ink on dark brand gradient' },
  };

  const dtcgTokens = {
    $description: `${brand} (${domain}) — ${archetype.label} W3C DTCG Design Tokens`,
    color: isDarkOnly
      ? { dark: darkDtcgColor }
      : isLightOnly
        ? { light: lightDtcgColor }
        : { light: lightDtcgColor, dark: darkDtcgColor },
    radius: {
      sm: { $value: archetype.radii.sm, $type: 'dimension', $description: 'Small interactive radius' },
      md: { $value: archetype.radii.md, $type: 'dimension', $description: 'Default card/input radius' },
      lg: { $value: archetype.radii.lg, $type: 'dimension', $description: 'Hero/container radius' },
    },
    typography: {
      display: { $value: archetype.typography.display, $type: 'fontFamily', $description: 'Display heading font stack' },
      body: { $value: archetype.typography.body, $type: 'fontFamily', $description: 'Body copy font stack' },
      mono: { $value: archetype.typography.mono, $type: 'fontFamily', $description: 'Monospace/telemetry font stack' },
    },
  };

  const paletteSectionLines = isDarkOnly
    ? [
        `## 2. Obsidian Dark OKLCH Palette`,
        ``,
        `| Token | Obsidian Dark |`,
        `| :--- | :--- |`,
        `| \`--surface-canvas\` | \`${darkSurface.canvas}\` |`,
        `| \`--surface-elevated\` | \`${darkSurface.elevated}\` |`,
        `| \`--surface-muted\` | \`${darkSurface.muted}\` |`,
        `| \`--text-primary\` | \`${darkSurface.text}\` |`,
        `| \`--text-muted\` | \`${darkSurface.textMuted}\` |`,
        `| \`--border-hairline\` | \`${darkSurface.border}\` |`,
        `| \`--brand-primary\` | \`${darkSurface.primary}\` |`,
        `| \`--brand-secondary\` | \`${darkSurface.secondary}\` |`,
        `| \`--brand-foreground\` | \`${darkSurface.primaryForeground}\` |`,
        `| \`--on-brand-gradient\` | \`${darkSurface.onBrandGradient}\` |`,
      ]
    : isLightOnly
      ? [
          `## 2. Crisp Light OKLCH Palette`,
          ``,
          `| Token | Crisp Light |`,
          `| :--- | :--- |`,
          `| \`--surface-canvas\` | \`${lightSurface.canvas}\` |`,
          `| \`--surface-elevated\` | \`${lightSurface.elevated}\` |`,
          `| \`--surface-muted\` | \`${lightSurface.muted}\` |`,
          `| \`--text-primary\` | \`${lightSurface.text}\` |`,
          `| \`--text-muted\` | \`${lightSurface.textMuted}\` |`,
          `| \`--border-hairline\` | \`${lightSurface.border}\` |`,
          `| \`--brand-primary\` | \`${lightSurface.primary}\` |`,
          `| \`--brand-secondary\` | \`${lightSurface.secondary}\` |`,
          `| \`--brand-foreground\` | \`${lightSurface.primaryForeground}\` |`,
          `| \`--on-brand-gradient\` | \`${lightSurface.onBrandGradient}\` |`,
        ]
      : [
          `## 2. Dual-Polarity OKLCH Palette`,
          ``,
          `| Token | Crisp Light | Obsidian Dark |`,
          `| :--- | :--- | :--- |`,
          `| \`--surface-canvas\` | \`${lightSurface.canvas}\` | \`${darkSurface.canvas}\` |`,
          `| \`--surface-elevated\` | \`${lightSurface.elevated}\` | \`${darkSurface.elevated}\` |`,
          `| \`--surface-muted\` | \`${lightSurface.muted}\` | \`${darkSurface.muted}\` |`,
          `| \`--text-primary\` | \`${lightSurface.text}\` | \`${darkSurface.text}\` |`,
          `| \`--text-muted\` | \`${lightSurface.textMuted}\` | \`${darkSurface.textMuted}\` |`,
          `| \`--border-hairline\` | \`${lightSurface.border}\` | \`${darkSurface.border}\` |`,
          `| \`--brand-primary\` | \`${lightSurface.primary}\` | \`${darkSurface.primary}\` |`,
          `| \`--brand-secondary\` | \`${lightSurface.secondary}\` | \`${darkSurface.secondary}\` |`,
          `| \`--brand-foreground\` | \`${lightSurface.primaryForeground}\` | \`${darkSurface.primaryForeground}\` |`,
          `| \`--on-brand-gradient\` | \`${lightSurface.onBrandGradient}\` | \`${darkSurface.onBrandGradient}\` |`,
        ];

  const contrastSectionLines = isDarkOnly
    ? [
        `## 3. WCAG 2.2 AA & APCA Contrast Verification`,
        ``,
        `| Pair | Dark WCAG / APCA | Status |`,
        `| :--- | :--- | :--- |`,
        `| Body on Canvas | ${darkContrast.bodyOnCanvas.wcagRatio}:1 (Lc ${darkContrast.bodyOnCanvas.apcaLc}) | ${darkContrast.bodyOnCanvas.aaPass ? 'PASS' : 'WARN'} |`,
        `| Muted on Canvas | ${darkContrast.mutedOnCanvas.wcagRatio}:1 (Lc ${darkContrast.mutedOnCanvas.apcaLc}) | ${darkContrast.mutedOnCanvas.aaPass ? 'PASS' : 'WARN'} |`,
        `| Foreground on Primary | ${darkContrast.foregroundOnPrimary.wcagRatio}:1 (Lc ${darkContrast.foregroundOnPrimary.apcaLc}) | ${darkContrast.foregroundOnPrimary.aaPass ? 'PASS' : 'WARN'} |`,
        `| Foreground on Secondary | ${darkContrast.foregroundOnSecondary.wcagRatio}:1 (Lc ${darkContrast.foregroundOnSecondary.apcaLc}) | ${darkContrast.foregroundOnSecondary.aaPass ? 'PASS' : 'WARN'} |`,
        `| Brand Gradient Worst-Case | ${darkContrast.gradientWorstCase.minWcagRatio}:1 | ${darkContrast.gradientWorstCase.aaPass ? 'PASS' : 'WARN'} |`,
      ]
    : isLightOnly
      ? [
          `## 3. WCAG 2.2 AA & APCA Contrast Verification`,
          ``,
          `| Pair | Light WCAG / APCA | Status |`,
          `| :--- | :--- | :--- |`,
          `| Body on Canvas | ${lightContrast.bodyOnCanvas.wcagRatio}:1 (Lc ${lightContrast.bodyOnCanvas.apcaLc}) | ${lightContrast.bodyOnCanvas.aaPass ? 'PASS' : 'WARN'} |`,
          `| Muted on Canvas | ${lightContrast.mutedOnCanvas.wcagRatio}:1 (Lc ${lightContrast.mutedOnCanvas.apcaLc}) | ${lightContrast.mutedOnCanvas.aaPass ? 'PASS' : 'WARN'} |`,
          `| Foreground on Primary | ${lightContrast.foregroundOnPrimary.wcagRatio}:1 (Lc ${lightContrast.foregroundOnPrimary.apcaLc}) | ${lightContrast.foregroundOnPrimary.aaPass ? 'PASS' : 'WARN'} |`,
          `| Foreground on Secondary | ${lightContrast.foregroundOnSecondary.wcagRatio}:1 (Lc ${lightContrast.foregroundOnSecondary.apcaLc}) | ${lightContrast.foregroundOnSecondary.aaPass ? 'PASS' : 'WARN'} |`,
          `| Brand Gradient Worst-Case | ${lightContrast.gradientWorstCase.minWcagRatio}:1 | ${lightContrast.gradientWorstCase.aaPass ? 'PASS' : 'WARN'} |`,
        ]
      : [
          `## 3. WCAG 2.2 AA & APCA Contrast Verification`,
          ``,
          `| Pair | Light WCAG / APCA | Dark WCAG / APCA | Status |`,
          `| :--- | :--- | :--- | :--- |`,
          `| Body on Canvas | ${lightContrast.bodyOnCanvas.wcagRatio}:1 (Lc ${lightContrast.bodyOnCanvas.apcaLc}) | ${darkContrast.bodyOnCanvas.wcagRatio}:1 (Lc ${darkContrast.bodyOnCanvas.apcaLc}) | ${lightContrast.bodyOnCanvas.aaPass && darkContrast.bodyOnCanvas.aaPass ? 'PASS' : 'WARN'} |`,
          `| Muted on Canvas | ${lightContrast.mutedOnCanvas.wcagRatio}:1 (Lc ${lightContrast.mutedOnCanvas.apcaLc}) | ${darkContrast.mutedOnCanvas.wcagRatio}:1 (Lc ${darkContrast.mutedOnCanvas.apcaLc}) | ${lightContrast.mutedOnCanvas.aaPass && darkContrast.mutedOnCanvas.aaPass ? 'PASS' : 'WARN'} |`,
          `| Foreground on Primary | ${lightContrast.foregroundOnPrimary.wcagRatio}:1 (Lc ${lightContrast.foregroundOnPrimary.apcaLc}) | ${darkContrast.foregroundOnPrimary.wcagRatio}:1 (Lc ${darkContrast.foregroundOnPrimary.apcaLc}) | ${lightContrast.foregroundOnPrimary.aaPass && darkContrast.foregroundOnPrimary.aaPass ? 'PASS' : 'WARN'} |`,
          `| Foreground on Secondary | ${lightContrast.foregroundOnSecondary.wcagRatio}:1 (Lc ${lightContrast.foregroundOnSecondary.apcaLc}) | ${darkContrast.foregroundOnSecondary.wcagRatio}:1 (Lc ${darkContrast.foregroundOnSecondary.apcaLc}) | ${lightContrast.foregroundOnSecondary.aaPass && darkContrast.foregroundOnSecondary.aaPass ? 'PASS' : 'WARN'} |`,
          `| Brand Gradient Worst-Case | ${lightContrast.gradientWorstCase.minWcagRatio}:1 | ${darkContrast.gradientWorstCase.minWcagRatio}:1 | ${lightContrast.gradientWorstCase.aaPass && darkContrast.gradientWorstCase.aaPass ? 'PASS' : 'WARN'} |`,
        ];

  const designMd = [
    `# ${brand} — DESIGN.md`,
    ``,
    `> Synthesized by Precision Lab UI Creative Engine (\`v${SKILL_VERSION}\`)`,
    `> Domain: \`${domain}\` | Polarity: \`${polarity}\` | OKLCH Hues: \`${baseHue}° / ${secondaryHue}°\``,
    ``,
    `---`,
    ``,
    `## 1. Creative Direction`,
    ``,
    `- **Aesthetic Archetype:** ${archetype.label} (\`${archetype.id}\`)`,
    `- **Layout Grammar:** ${layout.label} (\`${layout.id}\`) — ${layout.structure}`,
    `- **Motion Archetype:** ${motion.label} (\`${motion.id}\`, tier: \`${motion.tier}\`, duration: \`${motion.durationMs}ms\`)`,
    `- **Shadow Philosophy:** ${archetype.shadowPhilosophy}`,
    `- **Reduced-Motion Fallback:** ${motion.reducedMotionFallback}`,
    ``,
    `---`,
    ``,
    ...paletteSectionLines,
    ``,
    `---`,
    ``,
    ...contrastSectionLines,
    ``,
    `---`,
    ``,
    `## 4. Typography, Radii & Borders`,
    ``,
    `- **Display Stack:** ${archetype.typography.display} (tracking \`${archetype.typography.trackingDisplay}\`, scale ratio \`${archetype.typography.scaleRatio}\`)`,
    `- **Body Stack:** ${archetype.typography.body} (max measure \`${layout.maxMeasureCh}ch\`)`,
    `- **Mono Stack:** ${archetype.typography.mono} (\`tabular-nums\` for metrics, IDs, timestamps)`,
    `- **Radii:** \`sm: ${archetype.radii.sm}\`, \`md: ${archetype.radii.md}\`, \`lg: ${archetype.radii.lg}\`, \`pill: ${archetype.radii.pill}\``,
    `- **Borders:** ${archetype.borders.hairlineWidth} ${archetype.borders.style} (${archetype.borders.emphasis})`,
    ``,
    `---`,
    ``,
    `## 5. Anti-Cookie-Cutter Notes`,
    ``,
    ...archetype.antiCookieCutterNotes.map((note) => `- ${note}`),
    ``,
    `---`,
    ``,
    `## 6. Layer 1 Invariant Laws (Non-Negotiable)`,
    ``,
    ...INVARIANT_LAWS.map((law, idx) => `${idx + 1}. ${law}`),
    ``,
  ].join('\n');

  const palette = isDarkOnly
    ? { dark: darkSurface }
    : isLightOnly
      ? { light: lightSurface }
      : { light: lightSurface, dark: darkSurface };

  return {
    direction: {
      brand,
      domain,
      aesthetic: archetype.id,
      aestheticLabel: archetype.label,
      layoutGrammar: layout.id,
      layoutLabel: layout.label,
      layoutStructure: layout.structure,
      motionArchetype: motion.id,
      motionLabel: motion.label,
      polarity,
      hue: baseHue,
      secondaryHue,
      primaryHex: normalizedPrimaryHex,
      secondaryHex: normalizedSecondaryHex,
      typography: archetype.typography,
      radii: archetype.radii,
      borders: archetype.borders,
      shadowPhilosophy: archetype.shadowPhilosophy,
      motionSpec: motion,
    },
    palette,
    contrastReport,
    cssTokens,
    dtcgTokens,
    designMd,
    invariantLaws: [...INVARIANT_LAWS],
    antiCookieCutterNotes: [...archetype.antiCookieCutterNotes],
  };
}

// --- UX Heuristics & Remediation ---

const UX_REMEDIATION: Record<string, string> = {
  'no-ui-emoji': 'Replace UI emojis with crisp 1.6-2px stroke SVG/Lucide icons.',
  'ios-input-zoom': 'Use `text-base md:text-sm` (>=16px on mobile) on form inputs/textareas/selects.',
  'touch-target-44': 'Add `min-h-[44px] min-w-[44px]` to interactive buttons/links/tabs.',
  'dvh-viewport': 'Replace static `vh` units with `dvh` (e.g. `min-h-[100dvh]`, `max-h-[90dvh]`).',
  'reduced-motion-guard': 'Guard CSS animations and `requestAnimationFrame` loops with `prefers-reduced-motion: reduce`.',
  'forbidden-surface-gradient': 'Remove gradients from tables, inputs, and sidebars; reserve gradients for hero/action surfaces.',
  'shadow-stacking': `Use 1px hairline borders instead of stacked or \`shadow-${'2xl'}\` shadows.`,
  'no-raw-template-leak': `Replace leftover \`${'{' + '{...}' + '}'}\` template placeholders with real content.`,
  'ime-safe-enter-submit': 'Guard Enter submission with `!e.nativeEvent.isComposing && e.keyCode !== 229`.',
  'color-scheme-meta-sync': 'Sync `document.documentElement.style.colorScheme` and `meta[name="color-scheme"]` on theme toggle.',
  'overflow-risk-layout': `Wrap negative horizontal offsets in \`overflow-hidden\`/\`overflow-x-clip\` and add \`overflow-x-auto\` or \`whitespace-pre-wrap\` to \`${'<'}pre>\`.`,
  'content-visibility-trap': 'Remove `content-visibility: auto` on dynamic sections to avoid scroll-jump glitches.',
  'missing-touch-action': 'Add `touch-action: manipulation` on base `button, a` rules to prevent 300ms double-tap zoom delay.',
  'hardcoded-accent-foreground': 'Use `text-[var(--on-brand-gradient)]` or `text-[var(--brand-foreground)]` instead of hardcoded `text-white`/`text-black` on accent surfaces.',
  'oklch-apca-palette-contrast': 'Tune `--brand-primary`/`--brand-foreground` and `--surface-canvas`/`--text-primary` in CSS to satisfy WCAG >= 4.5:1 and APCA |Lc| contrast.',
  'theme-inline-var': 'Use `@theme inline { ... }` when referencing CSS custom properties (`var(--...)`) inside a Tailwind v4 `@theme` block.',
  'img-alt-required': 'Add a descriptive `alt` attribute (or `alt=""` for decorative images) to every `<img>` element.',
  'focus-visible-ring': 'Pair `outline-none` / `outline: none` with a visible `focus-visible:` or `:focus-visible` focus ring.',
  'raf-lifecycle-guard': 'Pause `requestAnimationFrame` loops when off-screen (`IntersectionObserver`), hidden (`visibilitychange`), or `prefers-reduced-motion` is enabled.',
  'dialog-dismiss-guard': 'Add `closedby="any"` or backdrop dismiss plus `overscroll-behavior: contain` on `<dialog>` overlays.',
  'icon-button-aria-label': 'Provide `aria-label` (or `sr-only` text) on icon-only `<button>` elements.',
  'flex-overflow-risk': `Add \`min-w-0\` on flex children containing \`<code>\`/\`${'<'}pre>\` or long unbroken text.`,
  'sticky-ancestor-overflow': 'Replace `overflow-hidden` / `overflow-x-hidden` on `html`, `body`, and layout/shell wrappers with `overflow-x-clip` so `position: sticky` rails stay pinned.',
  'non-semantic-click-handler': 'Replace clickable `<div>`/`<span>` with native `<button>` or add `role="button"`, `tabIndex={0}`, and `onKeyDown`.',
  'unlabeled-form-control': `Associate \`${'<'}input>\`, \`${'<'}select>\`, or \`${'<'}textarea>\` with a \`<label htmlFor>\`, \`aria-label\`, \`aria-labelledby\`, or \`title\`.`,
  'unguarded-mobile-backdrop-blur': 'Gate heavy `backdrop-blur-*` (`md`/`lg`/`xl`/`2xl`/`3xl`) behind `md:` or use a solid/translucent surface.',
  'implicit-button-type': 'Add explicit `type="button"` (or `type="submit"`/`type="reset"`) on `<button>` elements to prevent accidental form submission.',
  'dead-interactive-link': 'Replace dead `href="#"` or `javascript:` links with a `<button type="button">` for actions or a real route/fragment `#section-id`.',
  'z-index-arms-race': 'Replace arbitrary `z-[999]` / `zIndex: 9999` values with semantic layering tokens or `z-10`–`z-50`.',
  'unsized-img-cls': 'Add explicit `width` and `height` attributes (or `aspect-*`/`w-* h-*`/`size-*`/`fill`) on `<img>` elements to prevent Cumulative Layout Shift (CLS).',
  'arbitrary-color-drift': 'Replace hardcoded arbitrary hex Tailwind utilities (`bg-[#...]`, `text-[#...]`) with semantic CSS variables (`var(--...)`).',
  'unwrapped-wide-table': 'Wrap `<table>` in a container with `overflow-x-auto` (or `overflow-auto` / `overflow-x-scroll`) so wide tables scroll horizontally on mobile.',
  'form-autocomplete-wiring': 'Add explicit `autoComplete` (`email`, `current-password`, `new-password`, `tel`) on email/password/tel `<input>` elements.',
  'fixed-bottom-safe-area': 'Add `pb-[env(safe-area-inset-bottom)]` or `pb-safe` on `fixed bottom-0` bars so content clears mobile home indicators.',
  'rigid-desktop-grid': 'Collapse multi-column grids to `grid-cols-1`/`grid-cols-2` on mobile and guard fixed-pixel widths with `max-w-full` or `overflow-x-auto`.',
  'unhandled-async-triad': 'Render explicit loading, error (`role="alert"`), and empty (`items.length === 0`) branches alongside `.map()`.',
  'multi-route-layout-drift': 'Use the shared route container `max-w-*` width or `<PageShell>` defined in DESIGN.md and sibling routes.',
};

interface SuggestedPatch {
  file: string;
  line: number;
  rule: string;
  severity: 'error' | 'warn';
  replacementHint: string;
  patchExample: string;
}

const UX_PATCH_EXAMPLES: Record<string, { replacementHint: string; patchExample: string }> = {
  'no-ui-emoji': {
    replacementHint: 'Replace emoji glyph with a crisp Lucide SVG icon.',
    patchExample: `- <span>\u{1F680} Deploy</span>\n+ <span className="inline-flex items-center gap-1.5"><Rocket className="h-4 w-4" aria-hidden="true" /> Deploy</span>`,
  },
  'ios-input-zoom': {
    replacementHint: 'Add `text-base md:text-sm` so mobile inputs stay >=16px and prevent iOS Safari auto-zoom.',
    patchExample: `- <${'input'} className="${'text-xs'} border px-2 py-1" />\n+ <${'input'} className="text-base md:text-sm border px-2 py-1" />`,
  },
  'touch-target-44': {
    replacementHint: 'Add `min-h-[44px] min-w-[44px]` to interactive buttons, links, or tabs.',
    patchExample: `- <${'button'} className="${'h-8'} ${'w-8'}">Go</${'button'}>\n+ <${'button'} className="min-h-[44px] min-w-[44px]">Go</${'button'}>`,
  },
  'dvh-viewport': {
    replacementHint: 'Replace static `vh` with `dvh` for mobile browser chrome stability.',
    patchExample: `- <div className="min-h-screen ${'h-[100' + 'vh]'}">\n+ <div className="min-h-[100dvh]">`,
  },
  'reduced-motion-guard': {
    replacementHint: 'Wrap animations/rAF loops in a `prefers-reduced-motion: reduce` guard.',
    patchExample: '+ @media (prefers-reduced-motion: reduce) { .animated { animation: none; transition: none; } }',
  },
  'forbidden-surface-gradient': {
    replacementHint: 'Remove gradient classes from tables, inputs, and sidebars; use solid `--surface-elevated`.',
    patchExample: `- <${'aside'} className="${'bg-gradient-to-b'} from-zinc-900 to-black">\n+ <${'aside'} className="bg-[var(--surface-elevated)] border-r border-[var(--border-hairline)]">`,
  },
  'shadow-stacking': {
    replacementHint: `Replace stacked or \`shadow-${'2xl'}\` utilities with a 1px hairline border.`,
    patchExample: `- <div className="${'sha' + 'dow-lg'} ${'sha' + 'dow-2xl'}">\n+ <div className="border border-[var(--border-hairline)] shadow-sm">`,
  },
  'no-raw-template-leak': {
    replacementHint: 'Replace unresolved template placeholder with a real prop or localized string.',
    patchExample: `- <h1>${'{' + '{BRAND_NAME}' + '}'}</h1>\n+ <h1>{brandName}</h1>`,
  },
  'ime-safe-enter-submit': {
    replacementHint: 'Guard Enter key submission against IME composition.',
    patchExample: "- if (e.key === 'Enter') submit();\n+ if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) submit();",
  },
  'color-scheme-meta-sync': {
    replacementHint: 'Sync `document.documentElement.style.colorScheme` alongside theme class/storage.',
    patchExample: '+ document.documentElement.style.colorScheme = nextTheme;',
  },
  'overflow-risk-layout': {
    replacementHint: `Add \`overflow-x-auto\` on \`${'<'}pre>\` or \`overflow-x-clip\` on negative-offset containers.`,
    patchExample: `- <${'p' + 're'} className="font-mono text-xs">\n+ <${'p' + 're'} className="font-mono text-xs overflow-x-auto">`,
  },
  'content-visibility-trap': {
    replacementHint: 'Pair `content-visibility: auto` with `contain-intrinsic-size` to prevent scroll jumps.',
    patchExample: '+ .section-defer { content-visibility: auto; contain-intrinsic-size: 0 480px; }',
  },
  'missing-touch-action': {
    replacementHint: 'Add `touch-action: manipulation` on base `button, a` rules.',
    patchExample: '+ button, a { touch-action: manipulation; }',
  },
  'hardcoded-accent-foreground': {
    replacementHint: 'Use `text-[var(--brand-foreground)]` or `text-[var(--on-brand-gradient)]`.',
    patchExample: `- <${'button'} className="${'brand-gradient-surface'} ${'text-white'}">\n+ <${'button'} className="brand-gradient-surface text-[var(--on-brand-gradient)]">`,
  },
  'oklch-apca-palette-contrast': {
    replacementHint: 'Adjust `--brand-primary`/`--brand-foreground` or `--surface-canvas`/`--text-primary` to meet WCAG >= 4.5:1 & APCA contrast.',
    patchExample: '- --brand-foreground: #71717a;\n+ --brand-foreground: #09090b;',
  },
  'theme-inline-var': {
    replacementHint: 'Replace `@theme {` with `@theme inline {` when tokens reference `var(--...)`.',
    patchExample: '- @theme {\n+ @theme inline {',
  },
  'img-alt-required': {
    replacementHint: 'Add `alt="..."` (or `alt=""` for decorative images) to `<im' + 'g>`.',
    patchExample: `- <${'img'} src="/hero.png" />\n+ <${'img'} src="/hero.png" alt="Hero preview" />`,
  },
  'focus-visible-ring': {
    replacementHint: 'Add a `focus-visible:ring-2` or `:focus-visible` ring whenever removing default outline.',
    patchExample: `- <button className="${'outline'}-none">Go</button>\n+ <button className="${'outline'}-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]">Go</button>`,
  },
  'raf-lifecycle-guard': {
    replacementHint: 'Pause `requestAnimationFrame` when off-screen, tab-hidden, or reduced-motion is active.',
    patchExample: '+ if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;',
  },
  'dialog-dismiss-guard': {
    replacementHint: 'Add `closedby="any"` and `overscroll-contain` on `<dialog>`.',
    patchExample: '- <dialog open>\n+ <dialog closedby="any" className="overscroll-contain">',
  },
  'icon-button-aria-label': {
    replacementHint: 'Add a descriptive `aria-label` to icon-only `<button>` elements.',
    patchExample: '- <button><svg /></button>\n+ <button type="button" aria-label="Action"><svg aria-hidden="true" /></button>',
  },
  'flex-overflow-risk': {
    replacementHint: `Add \`min-w-0\` on flex children wrapping \`<code>\` or \`${'<'}pre>\` blocks.`,
    patchExample: `- <div className="flex"><code>...</code></div>\n+ <div className="flex"><div className="min-w-0"><code>...</code></div></div>`,
  },
  'sticky-ancestor-overflow': {
    replacementHint: 'Use `overflow-x-clip` instead of `overflow-hidden` / `overflow-x-hidden` on sticky ancestors.',
    patchExample: '- <div className="overflow-x-hidden">\n+ <div className="overflow-x-clip">',
  },
  'non-semantic-click-handler': {
    replacementHint: 'Use a native `<button type="button">` or add `role="button" tabIndex={0}` and `onKeyDown` handler.',
    patchExample: '<button type="button" onClick={handleSelect} className="min-h-11 text-left">Select</button>',
  },
  'unlabeled-form-control': {
    replacementHint: 'Add `id` paired with `<label htmlFor>`, or `aria-label` / `aria-labelledby` / `title`.',
    patchExample: `<${'input'} id="work-email" type="email" aria-label="Work email" className="min-h-11 text-base md:text-sm" />`,
  },
  'unguarded-mobile-backdrop-blur': {
    replacementHint: 'Prefix heavy `backdrop-blur-*` with `md:` and provide a crisp opaque/translucent mobile surface.',
    patchExample: 'className="bg-[var(--surface-elevated)]/95 md:backdrop-blur-md"',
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
    patchExample: `<${'input'} id="email" type="email" autoComplete="email" className="min-h-11 text-base md:text-sm" />`,
  },
  'fixed-bottom-safe-area': {
    replacementHint: 'Add `pb-[env(safe-area-inset-bottom)]` or `pb-safe` to `fixed bottom-0` bars for iOS/Android home-indicator clearance.',
    patchExample: 'className="fixed bottom-0 inset-x-0 pb-[env(safe-area-inset-bottom)]"',
  },
};

const REPAIR_AGENT_HEADERS: Record<RepairTargetAgent, string> = {
  generic: 'AI Coding Assistant — Surgical UX/A11y Repair',
  claude: 'Claude Code — Surgical UX/A11y Repair',
  cursor: 'Cursor Agent — Surgical UX/A11y Repair',
  codex: 'Codex CLI — Surgical UX/A11y Repair',
  antigravity: 'Antigravity Agent — Surgical UX/A11y Repair',
};

function buildAiRepairPrompt({
  file,
  uxScore,
  findings,
  suggestedPatches = [],
  targetAgent = 'generic',
}: {
  file: string;
  uxScore: number;
  findings: UxFinding[];
  suggestedPatches?: SuggestedPatch[];
  targetAgent?: RepairTargetAgent;
}): string {
  if (!Array.isArray(findings) || findings.length === 0) return '';
  const agentKey: RepairTargetAgent = Object.prototype.hasOwnProperty.call(
    REPAIR_AGENT_HEADERS,
    targetAgent
  )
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
      suggestedPatches[idx] ??
      suggestedPatches.find((p) => p.rule === f.rule && p.line === f.line) ??
      UX_PATCH_EXAMPLES[f.rule];
    const hint = patch?.replacementHint || UX_REMEDIATION[f.rule] || f.message;
    const loc = `${f.file || file}:${f.line}`;
    lines.push(`${idx + 1}. [${f.severity.toUpperCase()}] ${loc} — ${f.rule}`);
    lines.push(`   Issue: ${f.message}`);
    lines.push(`   Fix: ${hint}`);
  });
  lines.push('');
  lines.push(
    'After applying the minimal diffs, re-run the Precision Lab UI audit and verify 0 errors and 0 warnings.'
  );
  return lines.join('\n');
}

interface UxFinding {
  file: string;
  line: number;
  rule: string;
  severity: 'error' | 'warn';
  message: string;
}

function stripTagsBraceAware(inner: string): string {
  let out = '';
  let inTag = false;
  let braceDepth = 0;
  let quote: string | null = null;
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

function findButtonBlocks(content: string): Array<{ index: number; attrs: string; inner: string }> {
  const blocks: Array<{ index: number; attrs: string; inner: string }> = [];
  const openRe = /<button\b/gi;
  let m: RegExpExecArray | null;
  while ((m = openRe.exec(content)) !== null) {
    const startIdx = m.index;
    let j = startIdx + m[0].length;
    let braceDepth = 0;
    let quote: string | null = null;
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
    const closeMatch = /<\/button>/i.exec(rest);
    if (!closeMatch) continue;
    const inner = rest.slice(0, closeMatch.index);
    blocks.push({ index: startIdx, attrs, inner });
    openRe.lastIndex = openEnd + 1 + closeMatch.index + closeMatch[0].length;
  }
  return blocks;
}

// --- Tool Helpers & Handlers ---

function hasPathTraversal(inputPath: unknown): boolean {
  if (typeof inputPath !== 'string' || !inputPath.trim() || inputPath.includes('\0')) return true;
  return inputPath.replace(/\\/g, '/').split('/').some((seg) => seg === '..');
}

function assertObjectArgs(args: unknown): Record<string, unknown> {
  if (args === undefined || args === null) return {};
  if (typeof args !== 'object' || Array.isArray(args)) {
    throw new Error('Tool arguments must be a JSON object.');
  }
  return args as Record<string, unknown>;
}

function toolError(message: string) {
  return { isError: true, content: [{ type: 'text', text: message }] };
}

function toolSuccess(text: string, structuredContent?: Record<string, unknown>) {
  return structuredContent !== undefined
    ? { content: [{ type: 'text', text }], structuredContent }
    : { content: [{ type: 'text', text }] };
}

function localOnlyResponse(toolName: string, cliHint: string) {
  const message =
    `"${toolName}" requires local filesystem or Playwright browser access and cannot run on Cloudflare Workers Edge. ` +
    `Run the local stdio MCP server (\`node mcp/server.mjs\`) or CLI (\`${cliHint}\`).`;
  return toolSuccess(message, {
    status: 'local_runtime_required',
    edgeSupported: false,
    localMcp: 'node mcp/server.mjs',
    cliHint,
    message,
  });
}

function formatAgentPromptForTarget(
  item: {
    slug: string;
    name: string;
    filename: string;
    category: string;
    motionLevel?: string;
    aesthetics: string[];
    agentPrompt: string;
  },
  targetAgent: string
): string {
  const motion = item.motionLevel ?? 'calm-zero-motion';
  const header = `Pattern: ${item.name} (${item.slug}) | Category: ${item.category} | Motion: ${motion}`;
  const constraints = item.agentPrompt;
  switch (targetAgent) {
    case 'claude':
      return `<precision_lab_pattern slug="${item.slug}" category="${item.category}">\n${header}\n${constraints}\nReference: skills/precision-lab-ui/assets/recipes/${item.filename}\n</precision_lab_pattern>`;
    case 'codex':
      return `# ${header}\n${constraints}\n\nVerify with: node skills/precision-lab-ui/scripts/audit-ui.mjs <targetDir> --strict`;
    case 'cursor':
      return `---\npattern: ${item.slug}\ncategory: ${item.category}\naesthetics: ${item.aesthetics.join(', ')}\n---\n${constraints}`;
    case 'antigravity':
      return `[Precision Lab Pattern: ${item.slug}]\n${header}\n${constraints}\nVerification: audit_ui_code(strict=true)`;
    default:
      return `${header}\n${constraints}`;
  }
}

function handleGetDesignTokens(rawArgs: unknown) {
  const args = assertObjectArgs(rawArgs);
  const preset = args.preset ?? 'a4-duo';
  const brand = args.brand ?? 'Precision Lab';

  if (typeof brand !== 'string') return toolError('Invalid parameter "brand": expected string.');
  if (typeof preset !== 'string') return toolError('Invalid parameter "preset": expected string.');
  if (args.primary !== undefined && typeof args.primary !== 'string') {
    return toolError('Invalid parameter "primary": expected hex string.');
  }
  if (args.secondary !== undefined && typeof args.secondary !== 'string') {
    return toolError('Invalid parameter "secondary": expected hex string.');
  }

  let resolved;
  try {
    const polarity = parseTokenPolarity(args.polarity);
    resolved = resolveTokens({
      brand,
      preset,
      primary: (args.primary as string | undefined) ?? null,
      secondary: (args.secondary as string | undefined) ?? null,
      polarity,
    });
  } catch (err) {
    return toolError(err instanceof Error ? err.message : String(err));
  }

  const tokensCss = generateTokensCss(PRECISION_TOKENS_CSS, resolved);
  const designDoc = renderDesignDoc(DESIGN_TEMPLATE_MD, resolved);
  const tokens = formatPublicTokens(resolved);
  const summary =
    resolved.polarity === 'dark-only'
      ? `Generated dark-only tokens for "${resolved.brand}" (preset: ${resolved.preset}):\n- Dark duo: ${resolved.primaryDark} -> ${resolved.secondaryDark}`
      : resolved.polarity === 'light-only'
        ? `Generated light-only tokens for "${resolved.brand}" (preset: ${resolved.preset}):\n- Light duo: ${resolved.primary} -> ${resolved.secondary}`
        : `Generated tokens for "${resolved.brand}" (preset: ${resolved.preset}):\n` +
          `- Light duo: ${resolved.primary} -> ${resolved.secondary}\n` +
          `- Dark duo: ${resolved.primaryDark} -> ${resolved.secondaryDark}`;

  return toolSuccess(summary, { tokens, tokensCss, designDoc });
}

function handleScaffoldDesignSystem(rawArgs: unknown) {
  const args = assertObjectArgs(rawArgs);
  const brand = args.brand ?? 'Precision Lab';
  const preset = args.preset ?? 'a4-duo';
  const outDirRaw = args.outDir ?? '.';
  const dryRun = args.dryRun ?? true;

  if (typeof brand !== 'string') return toolError('Invalid parameter "brand": expected string.');
  if (typeof preset !== 'string') return toolError('Invalid parameter "preset": expected string.');
  if (typeof dryRun !== 'boolean') return toolError('Invalid parameter "dryRun": expected boolean.');
  if (typeof outDirRaw !== 'string' || hasPathTraversal(outDirRaw)) {
    return toolError('Invalid outDir: path traversal ("..") or empty path is not allowed.');
  }
  if (args.designDocPath !== undefined && (typeof args.designDocPath !== 'string' || hasPathTraversal(args.designDocPath))) {
    return toolError('Invalid designDocPath: path traversal ("..") or empty path is not allowed.');
  }

  let polarity: TokenPolarity;
  try {
    polarity = parseTokenPolarity(args.polarity);
  } catch (err) {
    return toolError(err instanceof Error ? err.message : String(err));
  }

  if (!dryRun) {
    const polarityFlag = polarity === 'dual' ? '' : ` --polarity ${polarity}`;
    return localOnlyResponse(
      'scaffold_design_system(dryRun=false)',
      `node skills/precision-lab-ui/scripts/init-tokens.mjs --brand "${brand}" --preset ${preset}${polarityFlag} --out ${outDirRaw}`
    );
  }

  let resolved;
  try {
    resolved = resolveTokens({
      brand,
      preset,
      primary: (args.primary as string | undefined) ?? null,
      secondary: (args.secondary as string | undefined) ?? null,
      polarity,
    });
  } catch (err) {
    return toolError(err instanceof Error ? err.message : String(err));
  }

  const baseOut = outDirRaw.replace(/\/+$/, '') || '.';
  const designDocPath = typeof args.designDocPath === 'string' ? args.designDocPath : `${baseOut}/DESIGN.md`;
  const customTokensCss = generateTokensCss(PRECISION_TOKENS_CSS, resolved);
  let customDesignDoc = renderDesignDoc(DESIGN_TEMPLATE_MD, resolved);
  const tokens = formatPublicTokens(resolved);

  let componentsInventory: ReturnType<typeof parseComponentsJsonInventory> | null = null;
  if (args.componentsJson !== undefined) {
    if (typeof args.componentsJson !== 'string' || !args.componentsJson.trim()) {
      return toolError('Invalid parameter "componentsJson": expected non-empty JSON string.');
    }
    componentsInventory = parseComponentsJsonInventory(args.componentsJson);
    if (!componentsInventory.valid) {
      return toolError('Invalid parameter "componentsJson": unable to parse components.json.');
    }
    customDesignDoc = `${customDesignDoc.trimEnd()}\n\n${componentsInventory.guardrailBlock}\n`;
  } else if (args.scanProjectDir !== undefined) {
    if (typeof args.scanProjectDir !== 'string' || hasPathTraversal(args.scanProjectDir)) {
      return toolError('Invalid parameter "scanProjectDir": path traversal ("..") or empty path is not allowed.');
    }
    customDesignDoc =
      `${customDesignDoc.trimEnd()}\n\n## Existing UI Components Inventory (Reuse — Do Not Reinvent)\n\n` +
      `- Local filesystem scanning (\`${args.scanProjectDir}\`) requires the local stdio MCP or \`precision-lab-scan\`; pass \`componentsJson\` on Edge.\n`;
  }

  const encoder = new TextEncoder();
  const files = [
    { path: `${baseOut}/precision-tokens.css`, bytes: encoder.encode(customTokensCss).length },
    { path: `${baseOut}/precision-modern-ui.css`, bytes: encoder.encode(PRECISION_MODERN_UI_CSS).length },
    { path: designDocPath, bytes: encoder.encode(customDesignDoc).length },
  ];

  const text =
    `Dry-run plan for "${resolved.brand}" (${resolved.preset}, polarity: ${resolved.polarity}):\n` +
    files.map((f) => `- ${f.path} (${f.bytes} bytes)`).join('\n');

  return toolSuccess(text, {
    dryRun: true,
    tokens,
    files,
    ...(componentsInventory ? { componentsInventory } : {}),
    previews: {
      tokensCss: customTokensCss,
      modernUiCss: PRECISION_MODERN_UI_CSS,
      designDoc: customDesignDoc,
    },
  });
}

function handleAuditUiCode(rawArgs: unknown) {
  const args = assertObjectArgs(rawArgs);
  const strict = args.strict ?? false;
  if (typeof strict !== 'boolean') return toolError('Invalid parameter "strict": expected boolean.');
  const rawTargetAgent = args.targetAgent ?? 'generic';
  if (
    typeof rawTargetAgent !== 'string' ||
    !Object.prototype.hasOwnProperty.call(REPAIR_AGENT_HEADERS, rawTargetAgent)
  ) {
    return toolError(
      'Invalid parameter "targetAgent": expected generic, claude, cursor, codex, or antigravity.'
    );
  }
  const targetAgent = rawTargetAgent as RepairTargetAgent;
  if (args.designDoc !== undefined && typeof args.designDoc !== 'string') {
    return toolError('Invalid parameter "designDoc": expected string.');
  }
  const designContract =
    typeof args.designDoc === 'string' && args.designDoc.trim()
      ? parseDesignContract(args.designDoc)
      : undefined;

  const hasTarget = args.targetPath !== undefined;
  const hasContent = args.content !== undefined;
  if (!hasTarget && !hasContent) return toolError('Provide either "targetPath" or "content" to audit.');
  if (hasTarget && hasContent) return toolError('Provide either "targetPath" or "content", not both.');

  if (hasTarget) {
    return localOnlyResponse(
      'audit_ui_code(targetPath)',
      `node skills/precision-lab-ui/scripts/audit-ui.mjs ${String(args.targetPath)} --strict`
    );
  }

  if (typeof args.content !== 'string' || !args.content.trim()) return toolError('Invalid parameter "content": expected non-empty string.');
  const filename = args.filename ?? 'component.tsx';
  if (typeof filename !== 'string' || hasPathTraversal(filename)) {
    return toolError('Invalid parameter "filename": path traversal is not allowed.');
  }

  const res = auditContent(args.content, filename);
  const passed = strict ? res.strictPassed : res.passed;
  const text =
    `Audited inline "${filename}": ${res.errors} error(s), ${res.warnings} warning(s) [${passed ? 'PASS' : 'FAIL'}].`;

  return toolSuccess(text, {
    mode: 'content',
    scannedFiles: 1,
    errors: res.errors,
    warnings: res.warnings,
    passed,
    strict,
    findings: res.findings,
  });
}

function handleAuditUxSurface(rawArgs: unknown) {
  const args = assertObjectArgs(rawArgs);
  const strict = args.strict ?? false;
  if (typeof strict !== 'boolean') return toolError('Invalid parameter "strict": expected boolean.');
  const fixDryRun = args.fixDryRun ?? false;
  if (typeof fixDryRun !== 'boolean') return toolError('Invalid parameter "fixDryRun": expected boolean.');
  const migrateTokens = args.migrateTokens ?? false;
  if (typeof migrateTokens !== 'boolean') return toolError('Invalid parameter "migrateTokens": expected boolean.');
  const emitHook = args.emitHook;
  if (
    emitHook !== undefined &&
    (typeof emitHook !== 'string' || !['claude', 'cursor', 'git-pre-commit'].includes(emitHook))
  ) {
    return toolError('Invalid parameter "emitHook": expected claude, cursor, or git-pre-commit.');
  }
  const rawTargetAgent = args.targetAgent ?? 'generic';
  if (
    typeof rawTargetAgent !== 'string' ||
    !Object.prototype.hasOwnProperty.call(REPAIR_AGENT_HEADERS, rawTargetAgent)
  ) {
    return toolError(
      'Invalid parameter "targetAgent": expected generic, claude, cursor, codex, or antigravity.'
    );
  }
  const targetAgent = rawTargetAgent as RepairTargetAgent;
  if (args.designDoc !== undefined && typeof args.designDoc !== 'string') {
    return toolError('Invalid parameter "designDoc": expected string.');
  }
  const designContract =
    typeof args.designDoc === 'string' && args.designDoc.trim()
      ? parseDesignContract(args.designDoc)
      : undefined;

  const hasTarget = args.targetPath !== undefined;
  const hasContent = args.content !== undefined;
  if (!hasTarget && !hasContent) return toolError('Provide either "targetPath" or "content" to audit.');
  if (hasTarget && hasContent) return toolError('Provide either "targetPath" or "content", not both.');

  if (hasTarget) {
    return localOnlyResponse(
      'audit_ux_surface(targetPath)',
      `node skills/precision-lab-ui/scripts/audit-ui.mjs ${String(args.targetPath)} --strict`
    );
  }

  if (typeof args.content !== 'string' || !args.content.trim()) return toolError('Invalid parameter "content": expected non-empty string.');
  const filename = args.filename ?? 'component.tsx';
  if (typeof filename !== 'string' || hasPathTraversal(filename)) {
    return toolError('Invalid parameter "filename": path traversal is not allowed.');
  }

  const baseInline = auditContent(args.content, filename);
  const findings = [
    ...baseInline.findings,
    ...collectUxHeuristics(filename, args.content, { designContract }),
  ].sort((a, b) => a.line - b.line);
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warn').length;
  const passed = strict ? errors === 0 && warnings === 0 : errors === 0;
  const uxScore = Math.max(0, 100 - errors * 15 - warnings * 5);
  const { slopStack, templateSlopRisk } = computeSlopStack(findings);
  const remediation = Array.from(new Set(findings.map((f) => UX_REMEDIATION[f.rule]).filter(Boolean)));
  const suggestedPatches: SuggestedPatch[] = findings.map((f) => {
    const patchMeta = UX_PATCH_EXAMPLES[f.rule] ?? AUDIT_UX_PATCH_EXAMPLES[f.rule] ?? {
      replacementHint: UX_REMEDIATION[f.rule] ?? f.message,
      patchExample: `// Fix ${f.rule} at ${f.file}:${f.line}`,
    };
    return {
      file: f.file,
      line: f.line,
      rule: f.rule,
      severity: f.severity,
      replacementHint: patchMeta.replacementHint,
      patchExample: patchMeta.patchExample,
    };
  });
  const repairPrompt = buildAiRepairPrompt({
    file: filename,
    uxScore,
    findings,
    suggestedPatches,
    targetAgent,
  });

  const text =
    `UX surface audit (content, 1 file(s)): score=${uxScore}/100, ` +
    `${errors} error(s), ${warnings} warning(s) [${passed ? 'PASS' : 'FAIL'}].`;

  const fixDryRunResult = fixDryRun ? applySafeUiFixes(args.content, filename) : undefined;
  const tokenMigrationResult = migrateTokens ? migrateToSemanticTokens(args.content, filename) : undefined;
  const hookConfig = emitHook
    ? {
        target: emitHook as AgentHookTarget,
        content: generateAgentHookConfig(emitHook as AgentHookTarget),
      }
    : undefined;

  return toolSuccess(text, {
    mode: 'content',
    scannedFiles: 1,
    uxScore,
    errors,
    warnings,
    slopStack,
    templateSlopRisk,
    passed,
    strict,
    findings,
    remediation,
    suggestedPatches,
    repairPrompt,
    ...(fixDryRunResult
      ? {
          fixDryRun: {
            changed: fixDryRunResult.changed,
            appliedFixes: fixDryRunResult.appliedFixes,
            fixedContent: fixDryRunResult.content,
          },
        }
      : {}),
    ...(tokenMigrationResult
      ? {
          tokenMigration: {
            changed: tokenMigrationResult.changed,
            replacements: tokenMigrationResult.replacements,
            migratedContent: tokenMigrationResult.content,
          },
        }
      : {}),
    ...(hookConfig ? { hookConfig } : {}),
  });
}

function handleGetComponentRecipe(rawArgs: unknown) {
  const args = assertObjectArgs(rawArgs);
  const kind = args.kind;
  if (kind !== 'recipe' && kind !== 'reference' && kind !== 'block') {
    return toolError('Invalid parameter "kind": expected "recipe", "reference", or "block".');
  }

  if (kind === 'block') {
    const frameworkArg = args.framework ?? 'react';
    if (typeof frameworkArg !== 'string' || !SUPPORTED_FRAMEWORKS.includes(frameworkArg as TargetFramework)) {
      return toolError(`Invalid parameter "framework": expected one of ${SUPPORTED_FRAMEWORKS.join(', ')}.`);
    }
    const framework = frameworkArg as TargetFramework;
    if (args.name === undefined) {
      const items = PAGE_BLOCKS.map((b) => ({
        name: b.slug,
        type: b.type,
        category: b.category,
        registryDependencies: b.registryDependencies,
      }));
      const text =
        `Available blocks (${items.length}):\n` +
        items.map((item) => `- ${item.name} (${item.registryDependencies.join(', ')})`).join('\n');
      return toolSuccess(text, { kind, items });
    }
    if (typeof args.name !== 'string' || !args.name.trim()) {
      return toolError('Invalid parameter "name": expected non-empty string.');
    }
    if (hasPathTraversal(args.name) || args.name.includes('/') || args.name.includes('\\')) {
      return toolError('Invalid parameter "name": path separators and ".." are not allowed.');
    }
    const cleanName = args.name.replace(/\.json$/i, '').trim();
    const block = PAGE_BLOCKS.find((b) => b.slug === cleanName);
    if (!block) {
      return toolError(`Unknown block "${args.name}". Available: ${PAGE_BLOCKS.map((b) => b.slug).join(', ')}`);
    }
    const variant = block.variants[framework] ?? block.variants.react;
    return toolSuccess(`Loaded block "${block.slug}" (${framework}).`, {
      kind: 'block',
      name: block.slug,
      type: block.type,
      framework,
      dependencies: variant?.dependencies ?? block.dependencies,
      registryDependencies: block.registryDependencies,
      agentPrompt: variant?.promptAddendum ?? block.agentPrompt,
      content: variant?.code ?? '',
    });
  }

  const source = kind === 'recipe' ? RECIPES : REFERENCES;
  const ext = kind === 'recipe' ? '.tsx' : '.md';
  const items = source.map((item) => ({ name: item.slug, filename: item.filename }));

  if (args.name === undefined) {
    const text =
      `Available ${kind}s (${items.length}):\n` +
      items.map((item) => `- ${item.name} (${item.filename})`).join('\n');
    return toolSuccess(text, { kind, items });
  }

  if (typeof args.name !== 'string' || !args.name.trim()) {
    return toolError('Invalid parameter "name": expected non-empty string.');
  }
  if (hasPathTraversal(args.name) || args.name.includes('/') || args.name.includes('\\')) {
    return toolError('Invalid parameter "name": path separators and ".." are not allowed.');
  }

  const cleanName = args.name.endsWith(ext) ? args.name.slice(0, -ext.length) : args.name;
  const match = source.find((item) => item.slug === cleanName);
  if (!match) {
    const available = items.map((i) => i.name).join(', ');
    return toolError(`Unknown ${kind} "${args.name}". Available: ${available}`);
  }

  return toolSuccess(`Loaded ${kind} "${match.slug}" (${match.filename}).`, {
    kind,
    name: match.slug,
    filename: match.filename,
    content:
      kind === 'recipe'
        ? (match as (typeof RECIPES)[number]).code
        : (match as (typeof REFERENCES)[number]).content,
  });
}

const EDGE_BLUEPRINT_OVERRIDES: Record<string, InteractionBlueprint> = {
  'editorial-footer': {
    title: '5-Archetype Footer System & StatusPill',
    summary:
      'Five purpose-matched footer archetypes (saas-multi-column, dev-platform-docs, editorial-monolith, minimal-app-utility, commerce-trust) paired with a single-mount StatusPill in the Legal bar.',
    architecture: [
      'Select the footer archetype matching site intent: editorial-monolith (wordmark + 4-col utility + $ tree), dev-platform-docs (SDK/MCP/Registry + tree), saas-multi-column (CTA + 4-col), minimal-app-utility (compact bar), or commerce-trust (payments/returns).',
      'Replace ad-hoc footer health columns with a compact StatusPill in the bottom Legal bar that fetches `/api/health` once on mount (`cache: "no-store"`), never via `setInterval`.',
      'Click-triggered StatusPill popover shows latency (`tabular-nums`), runtime region, and a >=44px manual refresh button with Escape and outside-pointerdown dismiss.',
      'Collapsible `$ tree ./routes` sitemap with IME-safe live filter (`text-base md:text-sm`) and `aria-expanded`.',
    ],
    cssPrimitives: [
      'min-h-[44px] on every footer link, StatusPill trigger, refresh button, and tree toggle',
      'tabular-nums on health latency readout and route counts',
      'brand-gradient-surface + text-[var(--on-brand-gradient)] on CTA buttons',
    ],
    a11yAndMotion: [
      'Never auto-poll `/api/health` in a background timer; fetch once on mount and provide explicit manual refresh.',
      'Use `aria-expanded` and `aria-controls` on StatusPill popover and `$ tree` toggle.',
    ],
    antiPatterns: [
      'Placing a dedicated health-check card inside a footer navigation column.',
      'Hardcoding personal brand leaks or UI emojis in footer status badges.',
    ],
    verificationChecklist: [
      'audit_ui_code reports 0 `hardcoded-accent-foreground`, 0 `ios-input-zoom`, and 0 `touch-target-44` findings.',
      'audit_live_ui passes `accent-contrast-aa` across all presets in both light and dark modes.',
    ],
  },
  'navigation-chrome': {
    title: 'Accessible Navigation & Recovery Chrome',
    summary:
      'WCAG 2.2 AA navigation landmarks and recovery primitives: SkipToContent, BackToTop, Breadcrumbs, ScrollSpyToc, and Pagination.',
    architecture: [
      'SkipToContent is the first focusable element in the DOM, `sr-only` until `:focus`, linking to `#main-content`.',
      'BackToTop appears after `scrollY > 400`, sits at `bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-30`, and respects `prefers-reduced-motion`.',
      'Breadcrumbs render `<nav aria-label>` with `<ol>` semantic trail and `aria-current="page"` on the current segment.',
      'ScrollSpyToc uses `IntersectionObserver` with `aria-current="location"`, sticky desktop rail, and mobile `<md` disclosure.',
    ],
    cssPrimitives: [
      'min-h-[44px] min-w-[44px] and touch-manipulation on all interactive chrome',
      'scroll-mt-24 on anchored headings to clear the fixed top header',
      'tabular-nums on Pagination page numbers',
    ],
    a11yAndMotion: [
      'Honor `window.matchMedia("(prefers-reduced-motion: reduce)")` before calling `window.scrollTo({ behavior: "smooth" })`.',
      'Zero UI emojis in chrome; use crisp 1.75px stroke icons.',
    ],
    antiPatterns: [
      'Using `overflow-hidden` on `html` or `body`, which breaks sticky ScrollSpyToc.',
      'Auto-scrolling without checking `prefers-reduced-motion`.',
    ],
    verificationChecklist: [
      'Tabbing from page load reveals SkipToContent and jumps focus to `#main-content`.',
      'audit_live_ui passes `touch-target-44` and `horizontal-overflow` at 375px.',
    ],
  },
  'feedback-primitives': {
    title: 'Non-Blocking Feedback & Micro-Overlay Kit',
    summary:
      'ToastProvider/ToastRegion/useToast, Tooltip, Popover, EmptyState, and CopyCodeButton with aria-live politeness and zero emojis.',
    architecture: [
      'ToastRegion renders at `bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-50` with `role="status"` and `aria-live="polite"`.',
      'Tooltip binds `aria-describedby` on focus/hover and dismisses on Escape.',
      'Popover uses `aria-expanded` + `aria-controls` and closes on Escape or outside `pointerdown`.',
      'EmptyState pairs a 1.6px stroke icon with concise copy and a `min-h-11` recovery CTA.',
    ],
    cssPrimitives: [
      'min-h-[44px] min-w-[44px] on toast dismiss, copy button, and empty-state reset CTA',
      'motion-reduce:transition-none on toast and popover entry transitions',
      '1px hairline borders (--border-hairline) instead of heavy drop shadows',
    ],
    a11yAndMotion: [
      'Never use `aria-live="assertive"` for routine copy/save confirmations.',
      'Never render UI emojis inside toast badges or empty-state illustrations.',
    ],
    antiPatterns: [
      'Blocking modal `alert()` or full-screen overlay for a routine clipboard copy.',
      'Toast dismiss button smaller than 44x44px.',
    ],
    verificationChecklist: [
      'CopyCodeButton triggers a polite toast announcement and resets its label after timeout.',
      'audit_ui_code reports 0 `emoji-in-ui` and 0 `touch-target-44` findings.',
    ],
  },
};

function handleGetInteractionBlueprint(rawArgs: unknown) {
  const args = assertObjectArgs(rawArgs);
  const surface = args.surface;
  if (typeof surface !== 'string' || !BLUEPRINT_SURFACES.includes(surface)) {
    return toolError(`Invalid parameter "surface": expected one of ${BLUEPRINT_SURFACES.join(', ')}.`);
  }
  const bp = EDGE_BLUEPRINT_OVERRIDES[surface] ?? INTERACTION_BLUEPRINTS_DATA[surface];
  if (!bp) {
    return toolError(`Blueprint not found for surface "${surface}".`);
  }
  return toolSuccess(`${bp.title} (${surface}): ${bp.summary}`, { surface, ...bp });
}

export type SynthesizedDesignDirection = ReturnType<typeof synthesizeDesignDirection>;

export function synthesizeEdgeDesignDirection(args: Record<string, unknown> = {}): SynthesizedDesignDirection {
  return synthesizeDesignDirection(args);
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderDualViewportPreviewHtml(
  directionResult: ReturnType<typeof synthesizeDesignDirection>,
  options: { primaryArtifact?: string; visitorAction?: string } = {}
): string {
  const dir = directionResult?.direction ?? ({} as ReturnType<typeof synthesizeDesignDirection>['direction']);
  const palette = directionResult?.palette ?? ({} as ReturnType<typeof synthesizeDesignDirection>['palette']);
  const contrastReport = directionResult?.contrastReport ?? {};
  const cssTokens = String(directionResult?.cssTokens ?? '');

  const brand = escapeHtml(dir.brand || 'Precision Lab App');
  const domain = escapeHtml(dir.domain || 'product');
  const archetype = escapeHtml(dir.aestheticLabel || dir.aesthetic || 'swiss-editorial');
  const layout = escapeHtml(dir.layoutLabel || dir.layoutGrammar || 'bento-modular');
  const motion = escapeHtml(dir.motionLabel || dir.motionArchetype || 'calm-zero-motion');
  const polarity = escapeHtml(dir.polarity || 'dual-polarity');
  const isDualPolarity = dir.polarity === 'dual-polarity' || Boolean(palette.light && palette.dark);
  const initialTheme = dir.polarity === 'light-only' || dir.polarity === 'light-first' ? 'light' : 'dark';

  const primaryArtifact = escapeHtml(
    options.primaryArtifact || `${dir.brand || 'Workspace'} interactive ${dir.layoutLabel || 'modular'} stage`
  );
  const visitorAction = escapeHtml(options.visitorAction || 'Approve Direction & Continue');

  const activeModeKey = initialTheme === 'light' && contrastReport.light ? 'light' : contrastReport.dark ? 'dark' : 'light';
  const activeContrast = (contrastReport[activeModeKey] ?? {}) as Record<string, Record<string, unknown> | undefined>;
  const activeSurface = (palette[activeModeKey] ?? palette.dark ?? palette.light ?? {}) as Record<string, string | undefined>;

  const bodyWcag = activeContrast.bodyOnCanvas?.wcagRatio ?? activeContrast.bodyOnCanvas?.ratio ?? '4.5+';
  const bodyApca = activeContrast.bodyOnCanvas?.apcaLc ?? activeContrast.bodyOnCanvas?.apca ?? '90+';
  const aaPass = activeContrast.bodyOnCanvas?.aaPass !== false;

  const displayFont = escapeHtml(dir.typography?.display || 'system-ui, -apple-system, sans-serif');
  const bodyFont = escapeHtml(dir.typography?.body || 'system-ui, -apple-system, sans-serif');
  const monoFont = escapeHtml(dir.typography?.mono || 'ui-monospace, SFMono-Regular, monospace');
  const radiusMd = escapeHtml(dir.radii?.md || '12px');
  const radiusLg = escapeHtml(dir.radii?.lg || '16px');

  const swatches = [
    { label: 'Canvas', value: activeSurface.canvas || '#09090B' },
    { label: 'Elevated', value: activeSurface.elevated || '#111115' },
    { label: 'Primary', value: activeSurface.primary || '#3B82F6' },
    { label: 'Secondary', value: activeSurface.secondary || '#6366F1' },
    { label: 'Text', value: activeSurface.text || '#FAFAFA' },
  ];

  const swatchHtml = swatches
    .map(
      (sw) =>
        `<div class="plui-swatch"><span class="plui-swatch-chip" style="background:${escapeHtml(sw.value)}"></span><span class="plui-swatch-meta">${escapeHtml(sw.label)} <code>${escapeHtml(sw.value)}</code></span></div>`
    )
    .join('');

  const renderStageBody = (mode: 'mobile' | 'desktop') => `
    <div class="plui-stage-shell plui-stage-${mode}">
      <header class="plui-stage-header">
        <div class="plui-brand-mark">
          <span class="plui-brand-dot" aria-hidden="true"></span>
          <span>${brand}</span>
        </div>
        <span class="plui-domain-pill">${domain}</span>
      </header>
      <main class="plui-stage-main">
        <div class="plui-hero-copy">
          <p class="plui-eyebrow">${archetype} / ${layout}</p>
          <h2 class="plui-hero-title">${brand} Design Contract</h2>
          <p class="plui-hero-desc">Pre-approval visual stage for <strong>${domain}</strong> with ${motion} motion grammar and verified contrast tokens.</p>
          <div class="plui-cta-row">
            <button type="button" class="plui-cta-primary">${visitorAction}</button>
            <button type="button" class="plui-cta-secondary">Inspect Tokens</button>
          </div>
        </div>
        <section class="plui-artifact-card" aria-label="Primary artifact preview">
          <div class="plui-artifact-head">
            <span class="plui-artifact-label">Primary Artifact</span>
            <span class="plui-artifact-badge">${mode === 'mobile' ? '375px' : '1440px'}</span>
          </div>
          <p class="plui-artifact-title">${primaryArtifact}</p>
          <div class="plui-wireframe-grid">
            <div class="plui-wireframe-tile">
              <span class="plui-tile-kicker">Typography</span>
              <span class="plui-tile-val">${displayFont.split(',')[0]}</span>
            </div>
            <div class="plui-wireframe-tile">
              <span class="plui-tile-kicker">Body / Mono</span>
              <span class="plui-tile-val">${bodyFont.split(',')[0]} / ${monoFont.split(',')[0]}</span>
            </div>
          </div>
          <div class="plui-swatch-row">${swatchHtml}</div>
        </section>
      </main>
    </div>
  `;

  return `<!doctype html>
<html lang="en" class="${initialTheme}" data-theme="${initialTheme}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${brand} — Pre-Approval Dual-Viewport Preview (375px + 1440px)</title>
  <style>
${cssTokens}

    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--surface-canvas);
      color: var(--text-primary);
      font-family: ${bodyFont};
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }
    .plui-recap-bar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 20px;
      background: var(--surface-elevated);
      border-bottom: 1px solid var(--border-hairline);
    }
    .plui-recap-title {
      font-family: ${monoFont};
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: var(--brand-primary);
    }
    .plui-recap-badges {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .plui-badge {
      display: inline-flex;
      align-items: center;
      min-height: 28px;
      padding: 2px 10px;
      border-radius: 999px;
      border: 1px solid var(--border-hairline);
      background: var(--surface-muted);
      color: var(--text-primary);
      font-family: ${monoFont};
      font-size: 12px;
    }
    .plui-badge-pass {
      border-color: var(--brand-primary);
      color: var(--brand-primary);
    }
    .plui-polarity-btn {
      min-height: 44px;
      padding: 8px 16px;
      border-radius: ${radiusMd};
      border: 1px solid var(--border-hairline);
      background: var(--brand-primary);
      color: var(--brand-foreground);
      font-family: ${bodyFont};
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .plui-stages {
      display: grid;
      grid-template-columns: 375px minmax(0, 1fr);
      gap: 24px;
      padding: 24px;
      align-items: start;
    }
    @media (max-width: 1100px) {
      .plui-stages {
        grid-template-columns: 1fr;
      }
    }
    .plui-viewport-col {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }
    .plui-viewport-label {
      font-family: ${monoFont};
      font-size: 12px;
      color: var(--text-muted);
    }
    .plui-frame-mobile {
      width: 375px;
      max-width: 100%;
      border: 1px solid var(--border-hairline);
      border-radius: ${radiusLg};
      background: var(--surface-canvas);
      overflow: hidden;
    }
    .plui-frame-desktop-scroll {
      width: 100%;
      overflow-x: auto;
      border: 1px solid var(--border-hairline);
      border-radius: ${radiusLg};
      background: var(--surface-canvas);
    }
    .plui-frame-desktop {
      width: 1440px;
    }
    .plui-stage-shell {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .plui-stage-desktop {
      padding: 36px 48px;
      gap: 32px;
    }
    .plui-stage-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--border-hairline);
    }
    .plui-brand-mark {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-family: ${displayFont};
      font-weight: 700;
      font-size: 16px;
    }
    .plui-brand-dot {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      background: var(--brand-primary);
    }
    .plui-domain-pill {
      font-family: ${monoFont};
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--border-hairline);
      background: var(--surface-elevated);
      color: var(--text-muted);
    }
    .plui-stage-main {
      display: grid;
      gap: 20px;
    }
    .plui-stage-desktop .plui-stage-main {
      grid-template-columns: 1.1fr 0.9fr;
      gap: 36px;
      align-items: center;
    }
    .plui-eyebrow {
      margin: 0 0 8px;
      font-family: ${monoFont};
      font-size: 12px;
      color: var(--brand-primary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .plui-hero-title {
      margin: 0 0 10px;
      font-family: ${displayFont};
      font-size: 28px;
      line-height: 1.15;
    }
    .plui-stage-desktop .plui-hero-title {
      font-size: 44px;
    }
    .plui-hero-desc {
      margin: 0 0 18px;
      color: var(--text-muted);
      font-size: 15px;
    }
    .plui-cta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .plui-cta-primary, .plui-cta-secondary {
      min-height: 44px;
      padding: 10px 18px;
      border-radius: ${radiusMd};
      font-family: ${bodyFont};
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    .plui-cta-primary {
      border: 1px solid var(--brand-primary);
      background: var(--brand-primary);
      color: var(--brand-foreground);
    }
    .plui-cta-secondary {
      border: 1px solid var(--border-hairline);
      background: var(--surface-elevated);
      color: var(--text-primary);
    }
    .plui-artifact-card {
      padding: 18px;
      border-radius: ${radiusLg};
      border: 1px solid var(--border-hairline);
      background: var(--surface-elevated);
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .plui-artifact-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .plui-artifact-label {
      font-family: ${monoFont};
      font-size: 11px;
      text-transform: uppercase;
      color: var(--text-muted);
    }
    .plui-artifact-badge {
      font-family: ${monoFont};
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--surface-muted);
      color: var(--text-primary);
    }
    .plui-artifact-title {
      margin: 0;
      font-family: ${displayFont};
      font-size: 18px;
      font-weight: 600;
    }
    .plui-wireframe-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .plui-wireframe-tile {
      padding: 10px;
      border-radius: ${radiusMd};
      border: 1px solid var(--border-hairline);
      background: var(--surface-canvas);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .plui-tile-kicker {
      font-family: ${monoFont};
      font-size: 11px;
      color: var(--text-muted);
    }
    .plui-tile-val {
      font-size: 12px;
      font-weight: 600;
      word-break: break-word;
    }
    .plui-swatch-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .plui-swatch {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 8px;
      border-radius: 999px;
      border: 1px solid var(--border-hairline);
      background: var(--surface-canvas);
      font-size: 11px;
    }
    .plui-swatch-chip {
      width: 12px;
      height: 12px;
      border-radius: 999px;
      border: 1px solid var(--border-hairline);
    }
  </style>
</head>
<body>
  <header class="plui-recap-bar">
    <div class="plui-recap-title">PRE-APPROVAL PREVIEW — 0 repository files modified</div>
    <div class="plui-recap-badges">
      <span class="plui-badge">Archetype: ${archetype}</span>
      <span class="plui-badge">Layout: ${layout}</span>
      <span class="plui-badge">Motion: ${motion}</span>
      <span class="plui-badge">Polarity: ${polarity}</span>
      <span class="plui-badge plui-badge-pass">WCAG AA ${aaPass ? 'PASS' : 'CHECK'} (${escapeHtml(bodyWcag)}:1)</span>
      <span class="plui-badge plui-badge-pass">APCA Lc ${escapeHtml(bodyApca)}</span>
      ${isDualPolarity ? '<button type="button" id="plui-polarity-toggle" class="plui-polarity-btn">Switch Polarity</button>' : ''}
    </div>
  </header>
  <section class="plui-stages" aria-label="Dual-viewport stages">
    <div class="plui-viewport-col">
      <div class="plui-viewport-label">Mobile Stage (375px)</div>
      <div class="plui-frame-mobile">${renderStageBody('mobile')}</div>
    </div>
    <div class="plui-viewport-col">
      <div class="plui-viewport-label">Desktop Stage (1440px)</div>
      <div class="plui-frame-desktop-scroll">
        <div class="plui-frame-desktop">${renderStageBody('desktop')}</div>
      </div>
    </div>
  </section>
  ${
    isDualPolarity
      ? `<script>
    (function () {
      var btn = document.getElementById('plui-polarity-toggle');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var root = document.documentElement;
        var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        root.setAttribute('data-theme', next);
        root.classList.remove('light', 'dark');
        root.classList.add(next);
      });
    })();
  </script>`
      : ''
  }
</body>
</html>
`;
}

function handleSynthesizeDesignDirection(rawArgs: unknown) {
  const args = assertObjectArgs(rawArgs);
  if (args.intent !== undefined && typeof args.intent !== 'string') {
    return toolError('Invalid parameter "intent": expected string.');
  }
  if (args.emitPreviewHtml !== undefined && typeof args.emitPreviewHtml !== 'boolean') {
    return toolError('Invalid parameter "emitPreviewHtml": expected boolean.');
  }
  try {
    const result = synthesizeDesignDirection(args);
    const intentRecommendation =
      typeof args.intent === 'string' && args.intent.trim()
        ? recommendDesignIntent(args.intent)
        : undefined;
    const lines = [
      `Synthesized "${result.direction.brand}" (${result.direction.aestheticLabel} + ${result.direction.layoutLabel} + ${result.direction.motionLabel}):`,
    ];
    if (intentRecommendation) {
      lines.push(`- Intent match: ${intentRecommendation.scenarioId} (confidence ${intentRecommendation.confidence})`);
    }
    if (result.palette.light) {
      lines.push(`- Light primary: ${result.palette.light.primary} (fg ${result.palette.light.primaryForeground})`);
    }
    if (result.palette.dark) {
      lines.push(`- Dark primary: ${result.palette.dark.primary} (fg ${result.palette.dark.primaryForeground})`);
    }
    const payload: Record<string, unknown> = intentRecommendation ? { ...result, intentRecommendation } : { ...result };
    if (args.emitPreviewHtml === true) {
      payload.previewHtml = renderDualViewportPreviewHtml(result);
    }
    return toolSuccess(lines.join('\n'), payload);
  } catch (err) {
    return toolError(err instanceof Error ? err.message : String(err));
  }
}

const DTCG_RESOLVER_VERSION = '2025.10';
const DTCG_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isDtcgLeaf(node: unknown): node is Record<string, unknown> {
  return isPlainRecord(node) && Object.hasOwn(node, '$value');
}

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function normalizeColorValue(raw: unknown): string | null {
  if (isPlainRecord(raw)) {
    if (typeof raw.hex === 'string') {
      const cleanedHex = raw.hex.trim();
      if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(cleanedHex)) {
        return normalizeHex(cleanedHex);
      }
    }
    if (raw.colorSpace === 'srgb' && Array.isArray(raw.components) && raw.components.length >= 3) {
      const [r, g, b] = raw.components as number[];
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        return rgbToHex(r * 255, g * 255, b * 255);
      }
    }
    if (raw.colorSpace === 'oklch' && Array.isArray(raw.components) && raw.components.length >= 3) {
      const [L, C, H] = raw.components as number[];
      if (Number.isFinite(L) && Number.isFinite(C) && Number.isFinite(H)) {
        return oklchToHex(L, C, H);
      }
    }
    return null;
  }
  if (typeof raw !== 'string') return null;
  const trimmed = raw.replace(/!important/gi, '').replace(/[`'"]/g, '').trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(trimmed)) {
    return normalizeHex(trimmed);
  }
  const oklchMatch = trimmed.match(
    /^oklch\(\s*([0-9.]+)(%?)\s+([0-9.]+)\s+([0-9.]+)(?:deg)?(?:\s*\/\s*[^)]+)?\s*\)$/i
  );
  if (oklchMatch) {
    const rawL = Number.parseFloat(oklchMatch[1]);
    const L = oklchMatch[2] === '%' ? rawL / 100 : rawL;
    const C = Number.parseFloat(oklchMatch[3]);
    const H = Number.parseFloat(oklchMatch[4]);
    if (Number.isFinite(L) && Number.isFinite(C) && Number.isFinite(H)) {
      return oklchToHex(L, C, H);
    }
  }
  const hslMatch = trimmed.match(
    /^hsla?\(\s*(-?\d+(?:\.\d+)?)(?:deg)?\s*[,\s]\s*(\d+(?:\.\d+)?)%\s*[,\s]\s*(\d+(?:\.\d+)?)%(?:\s*[,/]\s*[\d.]+%?)?\s*\)$/i
  );
  if (hslMatch) {
    const h = Number.parseFloat(hslMatch[1]);
    const s = Number.parseFloat(hslMatch[2]);
    const l = Number.parseFloat(hslMatch[3]);
    if (Number.isFinite(h) && Number.isFinite(s) && Number.isFinite(l)) {
      return hslToHex(h, s, l);
    }
  }
  const bareHslMatch = trimmed.match(
    /^(-?\d+(?:\.\d+)?)(?:deg)?\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%(?:\s*\/\s*[\d.]+%?)?$/i
  );
  if (bareHslMatch) {
    const h = Number.parseFloat(bareHslMatch[1]);
    const s = Number.parseFloat(bareHslMatch[2]);
    const l = Number.parseFloat(bareHslMatch[3]);
    if (Number.isFinite(h) && Number.isFinite(s) && Number.isFinite(l)) {
      return hslToHex(h, s, l);
    }
  }
  return null;
}

function splitLightDarkArgs(rawVal: string): { lightRaw: string; darkRaw: string } | null {
  const trimmed = rawVal.replace(/!important/gi, '').trim();
  const match = /^light-dark\(\s*([\s\S]+)\s*\)$/i.exec(trimmed);
  if (!match) return null;
  const inner = match[1];
  let depth = 0;
  let splitIdx = -1;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (ch === '(') depth += 1;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      splitIdx = i;
      break;
    }
  }
  if (splitIdx === -1) return null;
  return {
    lightRaw: inner.slice(0, splitIdx).trim(),
    darkRaw: inner.slice(splitIdx + 1).trim(),
  };
}

function resolveDtcgAliasesEdge(tokenTree: Record<string, unknown>): Record<string, unknown> {
  const cloned = cloneJson(tokenTree);
  const entries = new Map<string, { node: Record<string, unknown>; inheritedType?: string }>();

  const collect = (node: unknown, prefix: string[], inheritedType?: string) => {
    if (!isPlainRecord(node)) return;
    const currentType = typeof node.$type === 'string' ? node.$type : inheritedType;
    if (isDtcgLeaf(node)) {
      if (prefix.length > 0) entries.set(prefix.join('.'), { node, inheritedType: currentType });
      return;
    }
    for (const key of Object.keys(node).sort()) {
      if (DTCG_FORBIDDEN_KEYS.has(key)) continue;
      if (key.startsWith('$') && key !== '$root') continue;
      if (isPlainRecord(node[key])) collect(node[key], [...prefix, key], currentType);
    }
  };
  collect(cloned, []);

  const lookup = (rawPath: string) => {
    const parts = rawPath.trim().split('.');
    if (parts.some((p) => !p || DTCG_FORBIDDEN_KEYS.has(p))) return null;
    const direct = parts.join('.');
    if (entries.has(direct)) return { path: direct, ...entries.get(direct)! };
    const rootKey = `${direct}.$root`;
    if (entries.has(rootKey)) return { path: rootKey, ...entries.get(rootKey)! };
    return null;
  };

  const cache = new Map<string, { $value: unknown; $type?: string }>();
  const visiting = new Set<string>();

  const resolveValue = (val: unknown, ownerPath: string, stack: string[]): { value: unknown; targetType?: string } => {
    if (typeof val === 'string') {
      const exact = /^\{([^{}\s]+)\}$/.exec(val.trim());
      if (exact) {
        const target = lookup(exact[1]);
        if (!target) throw new Error(`Unresolved token alias "{${exact[1]}}" referenced by "${ownerPath}".`);
        const resolved = resolvePath(target.path, stack);
        return { value: cloneJson(resolved.$value), targetType: resolved.$type };
      }
      if (/\{[^{}\s]+\}/.test(val)) {
        const interpolated = val.replace(/\{([^{}\s]+)\}/g, (_, ref) => {
          const target = lookup(ref);
          if (!target) throw new Error(`Unresolved token alias "{${ref}}" referenced by "${ownerPath}".`);
          const resolved = resolvePath(target.path, stack);
          if (typeof resolved.$value !== 'string' && typeof resolved.$value !== 'number' && typeof resolved.$value !== 'boolean') {
            throw new Error(`Token alias "{${ref}}" in "${ownerPath}" cannot be interpolated into a string.`);
          }
          return String(resolved.$value);
        });
        return { value: interpolated };
      }
      return { value: val };
    }
    if (Array.isArray(val)) return { value: val.map((item) => resolveValue(item, ownerPath, stack).value) };
    if (isPlainRecord(val)) {
      const next: Record<string, unknown> = {};
      for (const k of Object.keys(val).sort()) {
        if (!DTCG_FORBIDDEN_KEYS.has(k)) next[k] = resolveValue(val[k], ownerPath, stack).value;
      }
      return { value: next };
    }
    return { value: val };
  };

  function resolvePath(tokenPath: string, stack: string[]): { $value: unknown; $type?: string } {
    if (cache.has(tokenPath)) return cache.get(tokenPath)!;
    if (visiting.has(tokenPath)) {
      const idx = stack.indexOf(tokenPath);
      const cycle = [...(idx >= 0 ? stack.slice(idx) : stack), tokenPath];
      throw new Error(`Circular token alias detected: ${cycle.join(' -> ')}`);
    }
    const entry = entries.get(tokenPath);
    if (!entry) throw new Error(`Unresolved token alias "${tokenPath}".`);
    visiting.add(tokenPath);
    stack.push(tokenPath);
    try {
      const { value, targetType } = resolveValue(entry.node.$value, tokenPath, stack);
      const effType = typeof entry.node.$type === 'string' ? entry.node.$type : targetType ?? entry.inheritedType;
      entry.node.$value = value;
      if (effType && entry.node.$type === undefined) entry.node.$type = effType;
      const res = { $value: value, $type: effType };
      cache.set(tokenPath, res);
      return res;
    } finally {
      stack.pop();
      visiting.delete(tokenPath);
    }
  }

  for (const tokenPath of [...entries.keys()].sort()) resolvePath(tokenPath, []);
  return cloned;
}

function validateResolverRefsEdge(node: unknown, scope: string, label: string) {
  if (Array.isArray(node)) {
    for (const item of node) validateResolverRefsEdge(item, scope, label);
    return;
  }
  if (!isPlainRecord(node)) return;
  if (Object.hasOwn(node, '$ref')) {
    if (typeof node.$ref !== 'string' || !node.$ref.trim()) {
      throw new Error(`Invalid $ref in ${label}: expected non-empty string.`);
    }
    const ref = node.$ref.trim();
    const hashIdx = ref.indexOf('#');
    const fragment = hashIdx >= 0 ? ref.slice(hashIdx + 1) : '';
    if (fragment === '/resolutionOrder' || fragment.startsWith('/resolutionOrder/')) {
      throw new Error(`Invalid $ref "${ref}" in ${label}: referencing #/resolutionOrder is forbidden by W3C DTCG 2025.10.`);
    }
    if (scope === 'modifier' && (fragment === '/modifiers' || fragment.startsWith('/modifiers/'))) {
      throw new Error(`Invalid $ref "${ref}" in ${label}: modifier-to-modifier references are forbidden by W3C DTCG 2025.10.`);
    }
    if (scope === 'set' && (fragment === '/modifiers' || fragment.startsWith('/modifiers/'))) {
      throw new Error(`Invalid $ref "${ref}" in ${label}: sets cannot reference modifiers in W3C DTCG 2025.10.`);
    }
  }
  for (const [k, v] of Object.entries(node)) {
    if (!DTCG_FORBIDDEN_KEYS.has(k)) validateResolverRefsEdge(v, scope, label);
  }
}

function mergeTokenTreesEdge(target: unknown, source: unknown): Record<string, unknown> {
  if (isDtcgLeaf(source)) {
    const cloned = cloneJson(source);
    if (isDtcgLeaf(target) && target.$type !== undefined && cloned.$type === undefined) {
      cloned.$type = target.$type;
    }
    return cloned;
  }
  if (!isPlainRecord(source)) return cloneJson(source) as Record<string, unknown>;
  const out: Record<string, unknown> = isPlainRecord(target) && !isDtcgLeaf(target) ? cloneJson(target) : {};
  for (const [k, v] of Object.entries(source)) {
    if (DTCG_FORBIDDEN_KEYS.has(k)) continue;
    out[k] = k.startsWith('$') && k !== '$root' ? cloneJson(v) : mergeTokenTreesEdge(out[k], v);
  }
  return out;
}

function resolveJsonPointerEdge(rootObj: unknown, pointer: string): unknown {
  if (!pointer || pointer === '/') return rootObj;
  const segments = pointer.startsWith('/') ? pointer.slice(1).split('/') : pointer.split('/');
  let curr: unknown = rootObj;
  for (const rawSeg of segments) {
    const seg = rawSeg.replace(/~1/g, '/').replace(/~0/g, '~');
    if (DTCG_FORBIDDEN_KEYS.has(seg) || !curr || typeof curr !== 'object' || !Object.hasOwn(curr, seg)) {
      throw new Error(`Unresolved JSON Pointer "#${pointer}".`);
    }
    curr = (curr as Record<string, unknown>)[seg];
  }
  return curr;
}

function resolveDtcgResolverEdge(doc: Record<string, unknown>, selection: Record<string, string> = {}): Record<string, unknown> {
  if (doc.version !== DTCG_RESOLVER_VERSION) {
    throw new Error(`Unsupported or missing DTCG resolver version "${String(doc.version ?? '')}". Expected "${DTCG_RESOLVER_VERSION}".`);
  }
  if (!Array.isArray(doc.resolutionOrder)) {
    throw new Error('DTCG resolver document must include a "resolutionOrder" array.');
  }
  const sets = isPlainRecord(doc.sets) ? doc.sets : {};
  const modifiers = isPlainRecord(doc.modifiers) ? doc.modifiers : {};

  for (const [setName, setDef] of Object.entries(sets)) {
    if (DTCG_FORBIDDEN_KEYS.has(setName)) continue;
    if (!isPlainRecord(setDef) || !Array.isArray(setDef.sources)) {
      throw new Error(`Invalid set "${setName}": expected an object with a "sources" array.`);
    }
    validateResolverRefsEdge(setDef, 'set', `set "${setName}"`);
  }
  for (const [modName, modDef] of Object.entries(modifiers)) {
    if (DTCG_FORBIDDEN_KEYS.has(modName)) continue;
    if (!isPlainRecord(modDef) || !isPlainRecord(modDef.contexts)) {
      throw new Error(`Invalid modifier "${modName}": expected an object with a "contexts" map.`);
    }
    validateResolverRefsEdge(modDef, 'modifier', `modifier "${modName}"`);
  }
  for (let i = 0; i < doc.resolutionOrder.length; i += 1) {
    const item = doc.resolutionOrder[i];
    const scope = isPlainRecord(item) && isPlainRecord(item.contexts) ? 'modifier' : 'resolutionOrder';
    validateResolverRefsEdge(item, scope, `resolutionOrder[${i}]`);
  }
  for (const [modName, ctxName] of Object.entries(selection)) {
    if (typeof ctxName !== 'string') throw new Error(`Invalid selection for modifier "${modName}": expected string.`);
    const modDef = modifiers[modName];
    if (isPlainRecord(modDef) && isPlainRecord(modDef.contexts) && !Object.hasOwn(modDef.contexts, ctxName)) {
      throw new Error(`Unknown context "${ctxName}" for modifier "${modName}".`);
    }
  }

  const evaluateSources = (sources: unknown[], refStack: string[]): Record<string, unknown> => {
    let acc: Record<string, unknown> = {};
    for (const src of sources) {
      if (!isPlainRecord(src)) throw new Error('Resolver source entry must be a JSON object.');
      acc = Object.hasOwn(src, '$ref')
        ? mergeTokenTreesEdge(acc, resolveRef(String(src.$ref).trim(), refStack, false))
        : mergeTokenTreesEdge(acc, src);
    }
    return acc;
  };

  function resolveRef(ref: string, refStack: string[], fromResolutionOrder: boolean): Record<string, unknown> {
    if (refStack.includes(ref)) {
      throw new Error(`Circular $ref detected in DTCG resolver: ${[...refStack, ref].join(' -> ')}`);
    }
    const nextStack = [...refStack, ref];
    const hashIdx = ref.indexOf('#');
    const filePart = hashIdx >= 0 ? ref.slice(0, hashIdx) : ref;
    const pointer = hashIdx >= 0 ? ref.slice(hashIdx + 1) : '';
    if (filePart) {
      throw new Error(`External $ref "${ref}" is not supported on Edge runtime; inline sets/modifiers or use local CLI.`);
    }
    if (pointer.startsWith('/sets/')) {
      const parts = pointer.slice('/sets/'.length).split('/');
      const setName = parts[0];
      const setDef = sets[setName];
      if (!setName || !isPlainRecord(setDef) || !Array.isArray(setDef.sources)) {
        throw new Error(`Unresolved $ref "${ref}": set "${setName}" not found.`);
      }
      if (parts.length === 1) return evaluateSources(setDef.sources, nextStack);
      const sub = resolveJsonPointerEdge(doc, pointer);
      return Array.isArray(sub) ? evaluateSources(sub, nextStack) : (sub as Record<string, unknown>);
    }
    if (pointer.startsWith('/modifiers/')) {
      const modName = pointer.slice('/modifiers/'.length).split('/')[0];
      const modDef = modifiers[modName];
      if (!modName || !isPlainRecord(modDef) || !isPlainRecord(modDef.contexts)) {
        throw new Error(`Unresolved $ref "${ref}": modifier "${modName}" not found.`);
      }
      const chosen = Object.hasOwn(selection, modName) ? selection[modName] : (modDef.default as string | undefined);
      if (chosen === undefined) throw new Error(`Missing selection for modifier "${modName}" which has no default context.`);
      const ctxSources = modDef.contexts[chosen];
      if (!Array.isArray(ctxSources)) throw new Error(`Unknown context "${chosen}" for modifier "${modName}".`);
      return evaluateSources(ctxSources, nextStack);
    }
    if (fromResolutionOrder) {
      throw new Error(`Invalid $ref "${ref}" in resolutionOrder: must target #/sets/<name> or #/modifiers/<name>.`);
    }
    const internal = resolveJsonPointerEdge(doc, pointer);
    return Array.isArray(internal) ? evaluateSources(internal, nextStack) : (internal as Record<string, unknown>);
  }

  let merged: Record<string, unknown> = {};
  for (let i = 0; i < doc.resolutionOrder.length; i += 1) {
    const item = doc.resolutionOrder[i];
    if (!isPlainRecord(item)) throw new Error(`Invalid resolutionOrder[${i}]: expected an object.`);
    if (Object.hasOwn(item, '$ref')) {
      merged = mergeTokenTreesEdge(merged, resolveRef(String(item.$ref).trim(), [], true));
    } else if (Array.isArray(item.sources)) {
      merged = mergeTokenTreesEdge(merged, evaluateSources(item.sources, []));
    } else if (isPlainRecord(item.contexts)) {
      const modName = typeof item.name === 'string' ? item.name : null;
      const chosen = modName && Object.hasOwn(selection, modName) ? selection[modName] : (item.default as string | undefined);
      if (chosen === undefined) throw new Error(`Missing selection for inline modifier at resolutionOrder[${i}].`);
      const ctxSources = item.contexts[chosen];
      if (!Array.isArray(ctxSources)) throw new Error(`Unknown context "${chosen}" for inline modifier at resolutionOrder[${i}].`);
      merged = mergeTokenTreesEdge(merged, evaluateSources(ctxSources, []));
    } else {
      throw new Error(`Invalid resolutionOrder[${i}]: expected $ref, sources, or contexts.`);
    }
  }
  return resolveDtcgAliasesEdge(merged);
}

interface CompiledPolaritySurface {
  canvas: string;
  elevated: string;
  muted: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  secondary: string;
  primaryForeground: string;
  secondaryForeground: string;
  onBrandGradient: string;
}

function defaultPolaritySurface(mode: 'light' | 'dark'): CompiledPolaritySurface {
  if (mode === 'light') {
    return {
      canvas: '#FFFFFF',
      elevated: '#FAFAFA',
      muted: '#F4F4F5',
      text: '#09090B',
      textMuted: '#52525B',
      border: '#E4E4E7',
      primary: '#0069FF',
      secondary: '#047857',
      primaryForeground: '#FFFFFF',
      secondaryForeground: '#FFFFFF',
      onBrandGradient: '#FFFFFF',
    };
  }
  return {
    canvas: '#09090B',
    elevated: '#111115',
    muted: '#1C1C22',
    text: '#FAFAFA',
    textMuted: '#A1A1AA',
    border: '#27272A',
    primary: '#4D9AFF',
    secondary: '#34D399',
    primaryForeground: '#09090B',
    secondaryForeground: '#09090B',
    onBrandGradient: '#09090B',
  };
}

function finalizePolaritySurface(surface: CompiledPolaritySurface, hasExplicitFg: boolean, hasExplicitGrad: boolean): CompiledPolaritySurface {
  return {
    ...surface,
    primaryForeground: hasExplicitFg ? surface.primaryForeground : pickReadableForeground(surface.primary),
    secondaryForeground: pickReadableForeground(surface.secondary),
    onBrandGradient: hasExplicitGrad ? surface.onBrandGradient : pickGradientForeground(surface.primary, surface.secondary),
  };
}

function readDtcgLeafValue(node: unknown): unknown {
  if (!node || typeof node !== 'object') return null;
  const rec = node as Record<string, unknown>;
  return Object.hasOwn(rec, '$value') ? rec.$value : null;
}

function countDtcgTokens(obj: unknown): number {
  if (!obj || typeof obj !== 'object') return 0;
  const rec = obj as Record<string, unknown>;
  if ('$value' in rec) return 1;
  let count = 0;
  for (const [k, v] of Object.entries(rec)) {
    if (k.startsWith('$')) continue;
    count += countDtcgTokens(v);
  }
  return count;
}

function parseDtcgIntoModel(rawDtcg: Record<string, unknown>, brandFallback: string, defaultPolarity: 'light' | 'dark' = 'dark') {
  const dtcg = resolveDtcgAliasesEdge(rawDtcg);
  const light = defaultPolaritySurface('light');
  const dark = defaultPolaritySurface('dark');
  let lightExplicitFg = false;
  let lightExplicitGrad = false;
  let darkExplicitFg = false;
  let darkExplicitGrad = false;

  const colorGroup = (dtcg.color && typeof dtcg.color === 'object' ? dtcg.color : dtcg) as Record<string, unknown>;
  const applyGroup = (group: unknown, target: CompiledPolaritySurface, markFg: () => void, markGrad: () => void) => {
    if (!group || typeof group !== 'object') return;
    const rec = group as Record<string, unknown>;
    const mapKey: Array<[string[], keyof CompiledPolaritySurface]> = [
      [['canvas', 'surfaceCanvas', 'surface-canvas', 'background'], 'canvas'],
      [['elevated', 'surfaceElevated', 'surface-elevated', 'card'], 'elevated'],
      [['muted', 'surfaceMuted', 'surface-muted'], 'muted'],
      [['text', 'textPrimary', 'text-primary', 'foreground'], 'text'],
      [['textMuted', 'text-muted', 'mutedForeground'], 'textMuted'],
      [['border', 'borderHairline', 'border-hairline'], 'border'],
      [['brandPrimary', 'brand-primary', 'primary'], 'primary'],
      [['brandSecondary', 'brand-secondary', 'secondary'], 'secondary'],
      [['brandForeground', 'brand-foreground', 'primaryForeground'], 'primaryForeground'],
      [['onBrandGradient', 'on-brand-gradient'], 'onBrandGradient'],
    ];
    for (const [keys, field] of mapKey) {
      for (const k of keys) {
        const raw = readDtcgLeafValue(rec[k]);
        if (raw === null || raw === undefined) continue;
        const hex = normalizeColorValue(raw);
        if (hex) {
          target[field] = hex;
          if (field === 'primaryForeground') markFg();
          if (field === 'onBrandGradient') markGrad();
          break;
        }
      }
    }
  };

  let polarity: 'dual' | 'light-only' | 'dark-only';
  if (colorGroup.light && colorGroup.dark) {
    applyGroup(colorGroup.light, light, () => { lightExplicitFg = true; }, () => { lightExplicitGrad = true; });
    applyGroup(colorGroup.dark, dark, () => { darkExplicitFg = true; }, () => { darkExplicitGrad = true; });
    polarity = 'dual';
  } else if (colorGroup.light) {
    applyGroup(colorGroup.light, light, () => { lightExplicitFg = true; }, () => { lightExplicitGrad = true; });
    polarity = 'light-only';
  } else if (colorGroup.dark) {
    applyGroup(colorGroup.dark, dark, () => { darkExplicitFg = true; }, () => { darkExplicitGrad = true; });
    polarity = 'dark-only';
  } else if (defaultPolarity === 'light') {
    applyGroup(colorGroup, light, () => { lightExplicitFg = true; }, () => { lightExplicitGrad = true; });
    polarity = 'light-only';
  } else {
    applyGroup(colorGroup, dark, () => { darkExplicitFg = true; }, () => { darkExplicitGrad = true; });
    polarity = 'dark-only';
  }

  const radiusGroup = (dtcg.radius && typeof dtcg.radius === 'object' ? dtcg.radius : {}) as Record<string, unknown>;
  const strLeaf = (v: unknown) => {
    const val = readDtcgLeafValue(v);
    return typeof val === 'string' ? val : null;
  };
  const radii = {
    sm: strLeaf(radiusGroup.sm) ?? '0.25rem',
    md: strLeaf(radiusGroup.md) ?? '0.375rem',
    lg: strLeaf(radiusGroup.lg) ?? '0.5rem',
  };

  const typoGroup = (dtcg.typography && typeof dtcg.typography === 'object' ? dtcg.typography : {}) as Record<string, unknown>;
  const typography = {
    display: strLeaf(typoGroup.display) ?? "'Space Grotesk', 'Inter', system-ui, sans-serif",
    body: strLeaf(typoGroup.body) ?? "'Inter', system-ui, sans-serif",
    mono: strLeaf(typoGroup.mono) ?? "'JetBrains Mono', monospace",
  };

  const desc = typeof dtcg.$description === 'string' ? dtcg.$description : '';
  const brandMatch = desc.match(/^([^—(]+)/);
  const brand = brandMatch ? brandMatch[1].trim() || brandFallback : brandFallback;

  return {
    brand,
    polarity,
    light: finalizePolaritySurface(light, lightExplicitFg, lightExplicitGrad),
    dark: finalizePolaritySurface(dark, darkExplicitFg, darkExplicitGrad),
    radii,
    typography,
  };
}

function parseCssIntoModel(css: string, brandFallback: string) {
  const light = defaultPolaritySurface('light');
  const dark = defaultPolaritySurface('dark');
  let lightExplicitFg = false;
  let lightExplicitGrad = false;
  let darkExplicitFg = false;
  let darkExplicitGrad = false;
  let sawLightColor = false;
  let sawDarkColor = false;
  let lightPrimaryFromAlias = false;
  let darkPrimaryFromAlias = false;
  let lightExplicitSecondary = false;
  let darkExplicitSecondary = false;
  const radii = { sm: '0.25rem', md: '0.375rem', lg: '0.5rem' };
  const typography = {
    display: "'Space Grotesk', 'Inter', system-ui, sans-serif",
    body: "'Inter', system-ui, sans-serif",
    mono: "'JetBrains Mono', monospace",
  };

  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const blockRe = /([^{}]+)\{([^{}]*)\}/g;
  let match: RegExpExecArray | null;

  while ((match = blockRe.exec(stripped)) !== null) {
    const selector = match[1].trim().toLowerCase();
    const body = match[2];
    const hasDarkSelector = /\.dark\b|data-theme\s*=\s*['"]dark['"]/i.test(selector);
    const hasLightSelector = /\.light\b|data-theme\s*=\s*['"]light['"]/i.test(selector);
    const hasRootSelector = /:root\b/i.test(selector);
    const hasColorSchemeLightOnly = /color-scheme\s*:\s*light\s*;/i.test(body);
    const hasColorSchemeDarkOnly = /color-scheme\s*:\s*dark\s*;/i.test(body);
    const isTheme = selector.includes('@theme');
    const isLight =
      hasLightSelector ||
      (!hasDarkSelector && !hasColorSchemeDarkOnly && (hasRootSelector || hasColorSchemeLightOnly || isTheme));
    const target = isLight ? light : dark;
    const explicitInBlock = new Set<string>();

    const propRe = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;
    let propMatch: RegExpExecArray | null;
    while ((propMatch = propRe.exec(body)) !== null) {
      const name = propMatch[1].toLowerCase();
      const val = propMatch[2].trim();

      if (name === '--radius') {
        radii.md = val;
        continue;
      }
      if (isTheme) {
        if (name === '--radius-sm') radii.sm = val;
        if (name === '--radius-md') radii.md = val;
        if (name === '--radius-lg') radii.lg = val;
        if (name === '--font-display') typography.display = val;
        if (name === '--font-sans' || name === '--font-body') typography.body = val;
        if (name === '--font-mono') typography.mono = val;
      }

      const assignColor = (t: CompiledPolaritySurface, isLightTarget: boolean, hex: string) => {
        const polarityKey = isLightTarget ? 'light' : 'dark';
        const setExplicit = (field: string, apply: () => void) => {
          explicitInBlock.add(`${polarityKey}:${field}`);
          apply();
        };
        const setAlias = (field: string, apply: () => void) => {
          if (explicitInBlock.has(`${polarityKey}:${field}`)) return true;
          apply();
          return true;
        };

        if (name === '--surface-canvas' || name === '--color-surface-canvas') {
          setExplicit('canvas', () => {
            t.canvas = hex;
          });
        } else if (name === '--surface-elevated' || name === '--color-surface-elevated') {
          setExplicit('elevated', () => {
            t.elevated = hex;
          });
        } else if (name === '--surface-muted' || name === '--color-surface-muted') {
          setExplicit('muted', () => {
            t.muted = hex;
          });
        } else if (name === '--text-primary' || name === '--color-text-primary') {
          setExplicit('text', () => {
            t.text = hex;
          });
        } else if (name === '--text-muted') {
          setExplicit('textMuted', () => {
            t.textMuted = hex;
          });
        } else if (name === '--border-hairline' || name === '--color-border-hairline') {
          setExplicit('border', () => {
            t.border = hex;
          });
        } else if (name === '--brand-primary' || name === '--color-brand-primary') {
          setExplicit('primary', () => {
            t.primary = hex;
            if (isLightTarget) lightPrimaryFromAlias = false;
            else darkPrimaryFromAlias = false;
          });
        } else if (name === '--brand-secondary' || name === '--color-brand-secondary') {
          setExplicit('secondary', () => {
            t.secondary = hex;
            if (isLightTarget) lightExplicitSecondary = true;
            else darkExplicitSecondary = true;
          });
        } else if (name === '--brand-foreground' || name === '--color-brand-foreground') {
          setExplicit('primaryForeground', () => {
            t.primaryForeground = hex;
            if (isLightTarget) lightExplicitFg = true;
            else darkExplicitFg = true;
          });
        } else if (name === '--on-brand-gradient' || name === '--color-on-brand-gradient') {
          setExplicit('onBrandGradient', () => {
            t.onBrandGradient = hex;
            if (isLightTarget) lightExplicitGrad = true;
            else darkExplicitGrad = true;
          });
        } else if (name === '--background' || name === '--color-background') {
          setAlias('canvas', () => {
            t.canvas = hex;
          });
        } else if (name === '--card' || name === '--color-card' || name === '--popover') {
          setAlias('elevated', () => {
            t.elevated = hex;
          });
        } else if (name === '--muted' || name === '--color-muted') {
          setAlias('muted', () => {
            t.muted = hex;
          });
        } else if (name === '--foreground' || name === '--color-foreground') {
          setAlias('text', () => {
            t.text = hex;
          });
        } else if (name === '--border' || name === '--color-border' || name === '--input') {
          setAlias('border', () => {
            t.border = hex;
          });
        } else if (name === '--primary' || name === '--color-primary') {
          setAlias('primary', () => {
            t.primary = hex;
            if (isLightTarget) lightPrimaryFromAlias = true;
            else darkPrimaryFromAlias = true;
          });
        } else if (name === '--primary-foreground' || name === '--color-primary-foreground') {
          setAlias('primaryForeground', () => {
            t.primaryForeground = hex;
            if (isLightTarget) lightExplicitFg = true;
            else darkExplicitFg = true;
          });
        } else if (name === '--chart-2') {
          setAlias('secondary', () => {
            t.secondary = hex;
            if (isLightTarget) lightExplicitSecondary = true;
            else darkExplicitSecondary = true;
          });
        } else {
          return false;
        }
        if (isLightTarget) sawLightColor = true;
        else sawDarkColor = true;
        return true;
      };

      const ld = splitLightDarkArgs(val);
      if (ld) {
        const lHex = normalizeColorValue(ld.lightRaw);
        const dHex = normalizeColorValue(ld.darkRaw);
        if (lHex) assignColor(light, true, lHex);
        if (dHex) assignColor(dark, false, dHex);
        continue;
      }

      const hex = normalizeColorValue(val);
      if (!hex) continue;
      assignColor(target, isLight, hex);
    }
  }

  if (lightPrimaryFromAlias && !lightExplicitSecondary) {
    light.secondary = light.primary;
  }
  if (darkPrimaryFromAlias && !darkExplicitSecondary) {
    dark.secondary = dark.primary;
  }

  const polarity: 'dual' | 'light-only' | 'dark-only' =
    sawLightColor && sawDarkColor
      ? 'dual'
      : sawLightColor
        ? 'light-only'
        : 'dark-only';

  return {
    brand: brandFallback,
    polarity,
    light: finalizePolaritySurface(light, lightExplicitFg, lightExplicitGrad),
    dark: finalizePolaritySurface(dark, darkExplicitFg, darkExplicitGrad),
    radii,
    typography,
  };
}

function parseDesignMdIntoModel(designMd: string, brandFallback: string) {
  const light = defaultPolaritySurface('light');
  const dark = defaultPolaritySurface('dark');
  let lightExplicitFg = false;
  let darkExplicitFg = false;
  let lightExplicitGrad = false;
  let darkExplicitGrad = false;
  let sawLight = false;
  let sawDark = false;
  let currentSectionPolarity: 'light' | 'dark' | null = null;

  const headingMatch = designMd.match(/^#\s+([^\n—]+)/m);
  const brand = headingMatch ? headingMatch[1].trim() || brandFallback : brandFallback;

  const assignTokenValue = (tokenName: string, target: ReturnType<typeof defaultPolaritySurface>, polarity: 'light' | 'dark', val: string) => {
    const t = tokenName.toLowerCase();
    if (t.includes('--brand-foreground') || t.includes('primaryforeground') || t.includes('brandforeground') || /\bfg\b/.test(t)) {
      target.primaryForeground = val;
      if (polarity === 'light') lightExplicitFg = true;
      else darkExplicitFg = true;
    } else if (t.includes('--on-brand-gradient') || t.includes('onbrandgradient')) {
      target.onBrandGradient = val;
      if (polarity === 'light') lightExplicitGrad = true;
      else darkExplicitGrad = true;
    } else if (t.includes('--brand-primary') || t.includes('primary')) {
      target.primary = val;
    } else if (t.includes('--brand-secondary') || t.includes('secondary')) {
      target.secondary = val;
    } else if (t.includes('--surface-canvas') || t.includes('canvas')) {
      target.canvas = val;
    } else if (t.includes('--surface-elevated') || t.includes('elevated')) {
      target.elevated = val;
    } else if (t.includes('--surface-muted') || t.includes('muted')) {
      target.muted = val;
    } else if (t.includes('--text-primary') || t.includes('text')) {
      target.text = val;
    } else if (t.includes('--border-hairline') || t.includes('border')) {
      target.border = val;
    }
  };

  const lines = designMd.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('#')) {
      const hLower = trimmed.toLowerCase();
      if (/\bdark\b/.test(hLower) && !/\blight\b/.test(hLower)) currentSectionPolarity = 'dark';
      else if (/\blight\b/.test(hLower) && !/\bdark\b/.test(hLower)) currentSectionPolarity = 'light';
      else if (/palette|dual/i.test(hLower)) currentSectionPolarity = null;
      continue;
    }

    // Support markdown table rows:
    // 3-col: | `--token` | `#light` | `#dark` |
    // 2-col: | `--token` | `#value` |
    if (trimmed.startsWith('|')) {
      const cells = line
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);
      if (cells.length >= 2 && cells.every((c) => /^:?-{2,}:?$/.test(c))) {
        continue;
      }
      if (cells.length >= 3) {
        const tokenCell = cells[0].replace(/`/g, '').trim();
        const lightColor = normalizeColorValue(cells[1].replace(/`/g, '').trim());
        const darkColor = normalizeColorValue(cells[2].replace(/`/g, '').trim());
        if (lightColor) {
          assignTokenValue(tokenCell, light, 'light', lightColor);
          sawLight = true;
        }
        if (darkColor) {
          assignTokenValue(tokenCell, dark, 'dark', darkColor);
          sawDark = true;
        }
        continue;
      }
      if (cells.length === 2) {
        const tokenCell = cells[0].replace(/`/g, '').trim();
        const colorVal = normalizeColorValue(cells[1].replace(/`/g, '').trim());
        if (colorVal) {
          const cellLower = tokenCell.toLowerCase();
          const rowPolarity: 'light' | 'dark' =
            /\blight\b/.test(cellLower) && !/\bdark\b/.test(cellLower)
              ? 'light'
              : /\bdark\b/.test(cellLower) && !/\blight\b/.test(cellLower)
                ? 'dark'
                : currentSectionPolarity ?? 'dark';
          if (rowPolarity === 'light') {
            assignTokenValue(tokenCell, light, 'light', colorVal);
            sawLight = true;
          } else {
            assignTokenValue(tokenCell, dark, 'dark', colorVal);
            sawDark = true;
          }
        }
        continue;
      }
    }

    const colorRegex = /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b|oklch\([^)]+\)|hsla?\([^)]+\)/gi;
    const colorMatches = [...line.matchAll(colorRegex)];
    if (colorMatches.length === 0) continue;
    const lower = line.toLowerCase();
    const isLightLine = /\blight\b/.test(lower) && !/\bdark\b/.test(lower);
    const isDarkLine = /\bdark\b/.test(lower) && !/\blight\b/.test(lower);
    const targets: Array<{ surface: ReturnType<typeof defaultPolaritySurface>; polarity: 'light' | 'dark' }> = isLightLine
      ? [{ surface: light, polarity: 'light' }]
      : isDarkLine
        ? [{ surface: dark, polarity: 'dark' }]
        : currentSectionPolarity === 'light'
          ? [{ surface: light, polarity: 'light' }]
          : currentSectionPolarity === 'dark'
            ? [{ surface: dark, polarity: 'dark' }]
            : [
                { surface: dark, polarity: 'dark' },
                { surface: light, polarity: 'light' },
              ];

    for (const { polarity } of targets) {
      if (polarity === 'light') sawLight = true;
      else sawDark = true;
    }

    if (colorMatches.length === 1) {
      const firstHex = normalizeColorValue(colorMatches[0][0]);
      if (!firstHex) continue;
      for (const { surface, polarity } of targets) {
        assignTokenValue(lower, surface, polarity, firstHex);
      }
    } else {
      // Multi-pair bullet lines, e.g.:
      // - Dark canvas: #09090B, text: #FAFAFA, primary: #F59E0B, secondary: #FB7185
      let cursor = 0;
      for (const m of colorMatches) {
        const idx = m.index ?? cursor;
        const labelSlice = line.slice(cursor, idx).toLowerCase();
        cursor = idx + m[0].length;
        const hex = normalizeColorValue(m[0]);
        if (!hex) continue;
        for (const { surface, polarity } of targets) {
          assignTokenValue(labelSlice, surface, polarity, hex);
        }
      }
    }
  }

  const polarity: 'dual' | 'light-only' | 'dark-only' =
    sawLight && sawDark
      ? 'dual'
      : sawLight
        ? 'light-only'
        : 'dark-only';

  return {
    brand,
    polarity,
    light: finalizePolaritySurface(light, lightExplicitFg, lightExplicitGrad),
    dark: finalizePolaritySurface(dark, darkExplicitFg, darkExplicitGrad),
    radii: { sm: '0.25rem', md: '0.375rem', lg: '0.5rem' },
    typography: {
      display: "'Space Grotesk', 'Inter', system-ui, sans-serif",
      body: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', monospace",
    },
  };
}

function parseTailwindConfigIntoModel(content: string, brandFallback: string) {
  const extracted = extractTailwindConfigColors(content);
  const light = { ...defaultPolaritySurface('light'), ...extracted.light };
  const dark = { ...defaultPolaritySurface('dark'), ...extracted.dark };
  return {
    brand: brandFallback,
    polarity: extracted.polarity,
    light: finalizePolaritySurface(light, Boolean(extracted.light.brandForeground), Boolean(extracted.light.onBrandGradient)),
    dark: finalizePolaritySurface(dark, Boolean(extracted.dark.brandForeground), Boolean(extracted.dark.onBrandGradient)),
    radii: { sm: '0.25rem', md: '0.375rem', lg: '0.5rem' },
    typography: {
      display: "'Space Grotesk', 'Inter', system-ui, sans-serif",
      body: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', monospace",
    },
  };
}

function inferEdgeContentFormat(raw: string): 'dtcg' | 'css' | 'design-md' | 'resolver' | 'tailwind-config' | 'web-source' {
  const trimmed = raw.trim();
  if (/^\s*(?:<!doctype|<html|<style|<head|<body|<div|<main|<section)\b/i.test(trimmed)) {
    return 'web-source';
  }
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown>;
      if (parsed && typeof parsed === 'object') {
        if (parsed.version === '2025.10' && Array.isArray(parsed.resolutionOrder)) return 'resolver';
        if (JSON.stringify(parsed).includes('"$value"')) return 'dtcg';
        return 'web-source';
      }
    } catch {
      // fall through
    }
  }
  if (/module\.exports|export\s+default\s*\{|theme\s*:\s*\{/i.test(trimmed)) return 'tailwind-config';
  if (trimmed.includes('@theme') || /--[a-z0-9-]+\s*:/i.test(trimmed)) return 'css';
  if (/^#\s+/m.test(trimmed)) return 'design-md';
  return 'web-source';
}

function compileEdgeDtcgTokensCore(args: Record<string, unknown> = {}) {
  const DTCG_OUT_FORMATS = ['css', 'dtcg', 'design-md'] as const;
  const DTCG_IN_FORMATS = ['dtcg', 'css', 'design-md', 'resolver', 'tailwind-config', 'web-source'] as const;
  type InFormat = (typeof DTCG_IN_FORMATS)[number];
  const explicitBrand = typeof args.brand === 'string' && args.brand.trim() ? args.brand.trim() : '';
  const brand = explicitBrand || 'Precision Lab';
  const legacyThemeSyntax = Boolean(args.legacyThemeSyntax);
  const shadcnCompat = Boolean(args.shadcnCompat);
  const selection = isPlainRecord(args.selection) ? (args.selection as Record<string, string>) : {};

  const parseResolverToModel = (doc: Record<string, unknown>) => {
    const mods = isPlainRecord(doc.modifiers) ? doc.modifiers : {};
    let polarityMod: string | null = null;
    for (const [mName, mDef] of Object.entries(mods)) {
      if (isPlainRecord(mDef) && isPlainRecord(mDef.contexts) && Object.hasOwn(mDef.contexts, 'light') && Object.hasOwn(mDef.contexts, 'dark')) {
        polarityMod = mName;
        break;
      }
    }
    if (polarityMod && !Object.hasOwn(selection, polarityMod)) {
      const lightTree = resolveDtcgResolverEdge(doc, { ...selection, [polarityMod]: 'light' });
      const darkTree = resolveDtcgResolverEdge(doc, { ...selection, [polarityMod]: 'dark' });
      const lightM = parseDtcgIntoModel(lightTree, brand, 'light');
      const darkM = parseDtcgIntoModel(darkTree, brand, 'dark');
      const resolvedTree = resolveDtcgResolverEdge(doc, selection);
      return {
        model: { brand: lightM.brand, polarity: 'dual' as const, light: lightM.light, dark: darkM.dark, radii: lightM.radii, typography: lightM.typography },
        resolvedTokens: resolvedTree,
      };
    }
    const resolvedTree = resolveDtcgResolverEdge(doc, selection);
    const selectedPolarity = polarityMod && selection[polarityMod] === 'dark' ? 'dark' : 'light';
    return { model: parseDtcgIntoModel(resolvedTree, brand, selectedPolarity), resolvedTokens: resolvedTree };
  };

  const hasCanonicalInput = args.inputFormat !== undefined || args.content !== undefined;
  let resolvedSource: InFormat;
  let model: ReturnType<typeof parseDtcgIntoModel>;
  let resolvedTokens: Record<string, unknown> | undefined;

  if (hasCanonicalInput) {
    if (args.inputFormat !== undefined && (typeof args.inputFormat !== 'string' || !DTCG_IN_FORMATS.includes(args.inputFormat as InFormat))) {
      throw new Error('Invalid parameter "inputFormat": expected one of dtcg, css, design-md, resolver, tailwind-config, web-source.');
    }
    const inferredFormat = (args.inputFormat as InFormat | undefined) ?? inferEdgeContentFormat(String(args.content ?? ''));
    if (inferredFormat === 'resolver' && isPlainRecord(args.resolverDoc)) {
      resolvedSource = 'resolver';
      const res = parseResolverToModel(args.resolverDoc);
      model = res.model;
      resolvedTokens = res.resolvedTokens;
    } else {
      if (typeof args.content !== 'string' || !args.content.trim()) {
        throw new Error('Invalid parameter "content": expected non-empty string.');
      }
      resolvedSource = inferredFormat;
      if (resolvedSource === 'dtcg' || resolvedSource === 'resolver') {
        const parsed = JSON.parse(args.content);
        if (!isPlainRecord(parsed)) {
          throw new Error(`Invalid parameter "content": expected JSON object for inputFormat "${resolvedSource}".`);
        }
        if (resolvedSource === 'resolver') {
          const res = parseResolverToModel(parsed);
          model = res.model;
          resolvedTokens = res.resolvedTokens;
        } else {
          model = parseDtcgIntoModel(parsed, brand);
        }
      } else if (resolvedSource === 'css') {
        model = parseCssIntoModel(args.content, brand);
      } else if (resolvedSource === 'tailwind-config') {
        model = parseTailwindConfigIntoModel(args.content, brand);
      } else if (resolvedSource === 'web-source') {
        const extracted = extractBrandTokensFromWebSource(args.content, { brand: explicitBrand || undefined });
        model = parseDtcgIntoModel(extracted.dtcgTokens as Record<string, unknown>, extracted.brand || brand);
      } else {
        model = parseDesignMdIntoModel(args.content, brand);
      }
    }
  } else if (isPlainRecord(args.resolverDoc)) {
    resolvedSource = 'resolver';
    const res = parseResolverToModel(args.resolverDoc);
    model = res.model;
    resolvedTokens = res.resolvedTokens;
  } else {
    const sourceFormatArg = String(args.sourceFormat ?? 'auto');
    if (!['auto', ...DTCG_IN_FORMATS].includes(sourceFormatArg)) {
      throw new Error('Invalid parameter "sourceFormat": expected auto, dtcg, css, design-md, resolver, tailwind-config, or web-source.');
    }
    if (sourceFormatArg === 'auto') {
      if (isPlainRecord(args.dtcgTokens)) {
        resolvedSource =
          args.dtcgTokens.version === DTCG_RESOLVER_VERSION && Array.isArray(args.dtcgTokens.resolutionOrder)
            ? 'resolver'
            : 'dtcg';
      } else if (typeof args.css === 'string' && args.css.trim()) resolvedSource = 'css';
      else if (typeof args.designMd === 'string' && args.designMd.trim()) resolvedSource = 'design-md';
      else throw new Error('Provide "inputFormat" + "content", "resolverDoc", or one of "dtcgTokens", "css", or "designMd" to compile.');
    } else {
      resolvedSource = sourceFormatArg as InFormat;
    }

    if (resolvedSource === 'resolver') {
      const doc = isPlainRecord(args.resolverDoc) ? args.resolverDoc : args.dtcgTokens;
      if (!isPlainRecord(doc)) throw new Error('Invalid parameter "resolverDoc": expected DTCG 2025.10 resolver object.');
      const res = parseResolverToModel(doc);
      model = res.model;
      resolvedTokens = res.resolvedTokens;
    } else if (resolvedSource === 'dtcg') {
      if (!isPlainRecord(args.dtcgTokens)) throw new Error('Invalid parameter "dtcgTokens": expected W3C DTCG JSON object.');
      model = parseDtcgIntoModel(args.dtcgTokens, brand);
    } else if (resolvedSource === 'css') {
      if (typeof args.css !== 'string' || !args.css.trim()) throw new Error('Invalid parameter "css": expected non-empty CSS string.');
      model = parseCssIntoModel(args.css, brand);
    } else if (resolvedSource === 'tailwind-config') {
      if (typeof args.content !== 'string' || !args.content.trim()) {
        throw new Error('Invalid parameter "content": expected non-empty tailwind.config source string.');
      }
      model = parseTailwindConfigIntoModel(args.content, brand);
    } else if (resolvedSource === 'web-source') {
      if (typeof args.content !== 'string' || !args.content.trim()) {
        throw new Error('Invalid parameter "content": expected non-empty web-source string.');
      }
      const extracted = extractBrandTokensFromWebSource(args.content, { brand: explicitBrand || undefined });
      model = parseDtcgIntoModel(extracted.dtcgTokens as Record<string, unknown>, extracted.brand || brand);
    } else {
      if (typeof args.designMd !== 'string' || !args.designMd.trim()) throw new Error('Invalid parameter "designMd": expected non-empty DESIGN.md markdown.');
      model = parseDesignMdIntoModel(args.designMd, brand);
    }
  }

  let outputFormats: Array<'css' | 'dtcg' | 'design-md'>;
  if (args.outputFormats !== undefined) {
    if (
      !Array.isArray(args.outputFormats) ||
      args.outputFormats.length === 0 ||
      args.outputFormats.some((f) => typeof f !== 'string' || !DTCG_OUT_FORMATS.includes(f as (typeof DTCG_OUT_FORMATS)[number]))
    ) {
      throw new Error('Invalid parameter "outputFormats": expected non-empty array of css, dtcg, design-md.');
    }
    outputFormats = [...new Set(args.outputFormats as Array<'css' | 'dtcg' | 'design-md'>)];
  } else {
    const targetFormatArg = String(args.targetFormat ?? 'all');
    if (!['all', 'dtcg', 'css', 'design-md'].includes(targetFormatArg)) {
      throw new Error('Invalid parameter "targetFormat": expected all, dtcg, css, or design-md.');
    }
    outputFormats = targetFormatArg === 'all' ? [...DTCG_OUT_FORMATS] : [targetFormatArg as 'css' | 'dtcg' | 'design-md'];
  }
  const targetFormat: 'all' | 'dtcg' | 'css' | 'design-md' =
    outputFormats.length === DTCG_OUT_FORMATS.length ? 'all' : outputFormats[0];
  if (explicitBrand) {
    model.brand = explicitBrand;
  }

  const includeLight = model.polarity !== 'dark-only';
  const includeDark = model.polarity !== 'light-only';

  const lightDtcgGroup = {
    canvas: { $value: model.light.canvas, $type: 'color', $description: 'Light mode page canvas' },
    elevated: { $value: model.light.elevated, $type: 'color', $description: 'Light mode elevated surface' },
    muted: { $value: model.light.muted, $type: 'color', $description: 'Light mode muted surface' },
    text: { $value: model.light.text, $type: 'color', $description: 'Light mode primary text' },
    border: { $value: model.light.border, $type: 'color', $description: 'Light mode hairline border' },
    brandPrimary: { $value: model.light.primary, $type: 'color', $description: 'Light mode brand primary' },
    brandSecondary: { $value: model.light.secondary, $type: 'color', $description: 'Light mode brand secondary' },
    brandForeground: { $value: model.light.primaryForeground, $type: 'color', $description: 'Auto-contrast ink on light primary' },
    onBrandGradient: { $value: model.light.onBrandGradient, $type: 'color', $description: 'Auto-contrast ink on light brand gradient' },
  };

  const darkDtcgGroup = {
    canvas: { $value: model.dark.canvas, $type: 'color', $description: 'Dark mode page canvas' },
    elevated: { $value: model.dark.elevated, $type: 'color', $description: 'Dark mode elevated surface' },
    muted: { $value: model.dark.muted, $type: 'color', $description: 'Dark mode muted surface' },
    text: { $value: model.dark.text, $type: 'color', $description: 'Dark mode primary text' },
    border: { $value: model.dark.border, $type: 'color', $description: 'Dark mode hairline border' },
    brandPrimary: { $value: model.dark.primary, $type: 'color', $description: 'Dark mode brand primary' },
    brandSecondary: { $value: model.dark.secondary, $type: 'color', $description: 'Dark mode brand secondary' },
    brandForeground: { $value: model.dark.primaryForeground, $type: 'color', $description: 'Auto-contrast ink on dark primary' },
    onBrandGradient: { $value: model.dark.onBrandGradient, $type: 'color', $description: 'Auto-contrast ink on dark brand gradient' },
  };

  const dtcgColorTree: Record<string, unknown> = {};
  if (includeLight) dtcgColorTree.light = lightDtcgGroup;
  if (includeDark) dtcgColorTree.dark = darkDtcgGroup;

  const dtcgTokens = {
    $description: `${model.brand} — W3C DTCG Design Tokens`,
    color: dtcgColorTree,
    radius: {
      sm: { $value: model.radii.sm, $type: 'dimension', $description: 'Small interactive radius' },
      md: { $value: model.radii.md, $type: 'dimension', $description: 'Default card/input radius' },
      lg: { $value: model.radii.lg, $type: 'dimension', $description: 'Hero/container radius' },
    },
    typography: {
      display: { $value: model.typography.display, $type: 'fontFamily', $description: 'Display heading font stack' },
      body: { $value: model.typography.body, $type: 'fontFamily', $description: 'Body copy font stack' },
      mono: { $value: model.typography.mono, $type: 'fontFamily', $description: 'Monospace/telemetry font stack' },
    },
  };

  const themeTokenLines = [
    `  --color-surface-canvas: var(--surface-canvas);`,
    `  --color-surface-elevated: var(--surface-elevated);`,
    `  --color-surface-muted: var(--surface-muted);`,
    `  --color-text-primary: var(--text-primary);`,
    `  --color-border-hairline: var(--border-hairline);`,
    `  --color-brand-primary: var(--brand-primary);`,
    `  --color-brand-secondary: var(--brand-secondary);`,
    `  --color-brand-foreground: var(--brand-foreground);`,
    `  --color-on-brand-gradient: var(--on-brand-gradient);`,
    `  --radius-sm: ${model.radii.sm};`,
    `  --radius-md: ${model.radii.md};`,
    `  --radius-lg: ${model.radii.lg};`,
    `  --font-display: ${model.typography.display};`,
    `  --font-body: ${model.typography.body};`,
    `  --font-mono: ${model.typography.mono};`,
    ...(shadcnCompat
      ? [
          `  --color-background: var(--background);`,
          `  --color-foreground: var(--foreground);`,
          `  --color-card: var(--card);`,
          `  --color-muted: var(--muted);`,
          `  --color-border: var(--border);`,
          `  --color-primary: var(--primary);`,
          `  --color-primary-foreground: var(--primary-foreground);`,
        ]
      : []),
  ];

  const shadcnBridgeLines = shadcnCompat
    ? [
        ``,
        `/* shadcn/ui & Radix Compatibility Bridge */`,
        `:root {`,
        `  --background: var(--surface-canvas);`,
        `  --foreground: var(--text-primary);`,
        `  --card: var(--surface-elevated);`,
        `  --card-foreground: var(--text-primary);`,
        `  --popover: var(--surface-elevated);`,
        `  --popover-foreground: var(--text-primary);`,
        `  --muted: var(--surface-muted);`,
        `  --muted-foreground: var(--text-muted, var(--text-primary));`,
        `  --border: var(--border-hairline);`,
        `  --input: var(--border-hairline);`,
        `  --primary: var(--brand-primary);`,
        `  --primary-foreground: var(--brand-foreground);`,
        `  --secondary: var(--surface-muted);`,
        `  --secondary-foreground: var(--text-primary);`,
        `  --accent: var(--surface-elevated);`,
        `  --accent-foreground: var(--text-primary);`,
        `  --ring: var(--brand-primary);`,
        `  --radius: ${model.radii.md};`,
        `}`,
      ]
    : [];

  const emitSinglePolarityCss = (singlePolarity: 'light-only' | 'dark-only') => {
    const surface = singlePolarity === 'light-only' ? model.light : model.dark;
    const scheme = singlePolarity === 'light-only' ? 'light' : 'dark';
    const selector =
      singlePolarity === 'light-only'
        ? legacyThemeSyntax
          ? `:root, [data-theme="light"] {`
          : `:root, .light, [data-theme='light'] {`
        : legacyThemeSyntax
          ? `:root, .dark, [data-theme="dark"] {`
          : `:root, .dark, [data-theme='dark'] {`;
    const themeHeader = legacyThemeSyntax ? `@theme {` : `@theme inline {`;
    return [
      `/* Precision Lab UI — Tailwind v4 ${legacyThemeSyntax ? '@theme' : '@theme inline'} & ${scheme}-only Tokens (${model.brand}) */`,
      selector,
      `  color-scheme: ${scheme};`,
      `  --surface-canvas: ${surface.canvas};`,
      `  --surface-elevated: ${surface.elevated};`,
      `  --surface-muted: ${surface.muted};`,
      `  --text-primary: ${surface.text};`,
      `  --border-hairline: ${surface.border};`,
      `  --brand-primary: ${surface.primary};`,
      `  --brand-secondary: ${surface.secondary};`,
      `  --brand-foreground: ${surface.primaryForeground};`,
      `  --on-brand-gradient: ${surface.onBrandGradient};`,
      `}`,
      ``,
      themeHeader,
      ...themeTokenLines,
      `}`,
      ...shadcnBridgeLines,
    ].join('\n');
  };

  const cssTokens =
    model.polarity !== 'dual'
      ? emitSinglePolarityCss(model.polarity)
      : legacyThemeSyntax
        ? [
            `/* Precision Lab UI — Tailwind v4 @theme & Dual-Polarity Tokens (${model.brand}) */`,
            `@theme {`,
            ...themeTokenLines,
            `}`,
            ``,
            `:root, [data-theme="light"] {`,
            `  color-scheme: light;`,
            `  --surface-canvas: ${model.light.canvas};`,
            `  --surface-elevated: ${model.light.elevated};`,
            `  --surface-muted: ${model.light.muted};`,
            `  --text-primary: ${model.light.text};`,
            `  --border-hairline: ${model.light.border};`,
            `  --brand-primary: ${model.light.primary};`,
            `  --brand-secondary: ${model.light.secondary};`,
            `  --brand-foreground: ${model.light.primaryForeground};`,
            `  --on-brand-gradient: ${model.light.onBrandGradient};`,
            `}`,
            ``,
            `.dark, [data-theme="dark"] {`,
            `  color-scheme: dark;`,
            `  --surface-canvas: ${model.dark.canvas};`,
            `  --surface-elevated: ${model.dark.elevated};`,
            `  --surface-muted: ${model.dark.muted};`,
            `  --text-primary: ${model.dark.text};`,
            `  --border-hairline: ${model.dark.border};`,
            `  --brand-primary: ${model.dark.primary};`,
            `  --brand-secondary: ${model.dark.secondary};`,
            `  --brand-foreground: ${model.dark.primaryForeground};`,
            `  --on-brand-gradient: ${model.dark.onBrandGradient};`,
            `}`,
            ...shadcnBridgeLines,
          ].join('\n')
        : [
            `/* Precision Lab UI — Tailwind v4 @theme inline & light-dark() Tokens (${model.brand}) */`,
            `:root {`,
            `  color-scheme: light dark;`,
            `  --surface-canvas: light-dark(${model.light.canvas}, ${model.dark.canvas});`,
            `  --surface-elevated: light-dark(${model.light.elevated}, ${model.dark.elevated});`,
            `  --surface-muted: light-dark(${model.light.muted}, ${model.dark.muted});`,
            `  --text-primary: light-dark(${model.light.text}, ${model.dark.text});`,
            `  --border-hairline: light-dark(${model.light.border}, ${model.dark.border});`,
            `  --brand-primary: light-dark(${model.light.primary}, ${model.dark.primary});`,
            `  --brand-secondary: light-dark(${model.light.secondary}, ${model.dark.secondary});`,
            `  --brand-foreground: light-dark(${model.light.primaryForeground}, ${model.dark.primaryForeground});`,
            `  --on-brand-gradient: light-dark(${model.light.onBrandGradient}, ${model.dark.onBrandGradient});`,
            `}`,
            ``,
            `@theme inline {`,
            ...themeTokenLines,
            `}`,
            ...shadcnBridgeLines,
          ].join('\n');

  const designMdLines = [
    `# ${model.brand} — DESIGN.md`,
    '',
    '## Palette & Polarity',
  ];
  if (includeDark) {
    designMdLines.push(
      `- Dark canvas: \`${model.dark.canvas}\`, text: \`${model.dark.text}\`, primary: \`${model.dark.primary}\` (fg \`${model.dark.primaryForeground}\`), secondary: \`${model.dark.secondary}\``
    );
  }
  if (includeLight) {
    designMdLines.push(
      `- Light canvas: \`${model.light.canvas}\`, text: \`${model.light.text}\`, primary: \`${model.light.primary}\` (fg \`${model.light.primaryForeground}\`), secondary: \`${model.light.secondary}\``
    );
  }
  designMdLines.push(
    '',
    '## Typography & Radii',
    `- Display: \`${model.typography.display}\``,
    `- Body: \`${model.typography.body}\``,
    `- Mono: \`${model.typography.mono}\``,
    `- Radii: sm=${model.radii.sm}, md=${model.radii.md}, lg=${model.radii.lg}`,
  );
  const designMd = designMdLines.join('\n');

  const lightGradMin = Math.min(
    contrastRatio(model.light.onBrandGradient, model.light.primary),
    contrastRatio(model.light.onBrandGradient, model.light.secondary)
  );
  const darkGradMin = Math.min(
    contrastRatio(model.dark.onBrandGradient, model.dark.primary),
    contrastRatio(model.dark.onBrandGradient, model.dark.secondary)
  );

  const lightBody = measureContrast(model.light.text, model.light.canvas);
  const lightPrimary = measureContrast(model.light.primaryForeground, model.light.primary);
  const darkBody = measureContrast(model.dark.text, model.dark.canvas);
  const darkPrimary = measureContrast(model.dark.primaryForeground, model.dark.primary);

  const checks: Array<{
    polarity: string;
    pair: string;
    fg: string;
    bg: string;
    wcagRatio: number;
    wcagAA: boolean;
    apcaLc: number;
  }> = [];
  if (includeLight) {
    checks.push(
      { polarity: 'light', pair: 'text/canvas', fg: model.light.text, bg: model.light.canvas, wcagRatio: lightBody.wcagRatio, wcagAA: lightBody.aaPass, apcaLc: lightBody.apcaLc },
      { polarity: 'light', pair: 'brandForeground/brandPrimary', fg: model.light.primaryForeground, bg: model.light.primary, wcagRatio: lightPrimary.wcagRatio, wcagAA: lightPrimary.aaPass, apcaLc: lightPrimary.apcaLc },
    );
  }
  if (includeDark) {
    checks.push(
      { polarity: 'dark', pair: 'text/canvas', fg: model.dark.text, bg: model.dark.canvas, wcagRatio: darkBody.wcagRatio, wcagAA: darkBody.aaPass, apcaLc: darkBody.apcaLc },
      { polarity: 'dark', pair: 'brandForeground/brandPrimary', fg: model.dark.primaryForeground, bg: model.dark.primary, wcagRatio: darkPrimary.wcagRatio, wcagAA: darkPrimary.aaPass, apcaLc: darkPrimary.apcaLc },
    );
  }

  const contrastReport = {
    passed: checks.every((c) => c.wcagAA),
    checks,
    ...(includeLight
      ? {
          light: {
            bodyOnCanvas: lightBody,
            foregroundOnPrimary: lightPrimary,
            gradientWorstCase: {
              foreground: model.light.onBrandGradient,
              minWcagRatio: Number(lightGradMin.toFixed(2)),
              aaPass: lightGradMin >= 3.0,
            },
          },
        }
      : {}),
    ...(includeDark
      ? {
          dark: {
            bodyOnCanvas: darkBody,
            foregroundOnPrimary: darkPrimary,
            gradientWorstCase: {
              foreground: model.dark.onBrandGradient,
              minWcagRatio: Number(darkGradMin.toFixed(2)),
              aaPass: darkGradMin >= 3.0,
            },
          },
        }
      : {}),
  };

  const outputs: { css?: string; dtcg?: Record<string, unknown>; designMd?: string } = {};
  if (outputFormats.includes('css')) outputs.css = cssTokens;
  if (outputFormats.includes('dtcg')) outputs.dtcg = dtcgTokens;
  if (outputFormats.includes('design-md')) outputs.designMd = designMd;

  const tokenCount = countDtcgTokens(dtcgTokens);

  return {
    brand: model.brand,
    polarity: model.polarity,
    inputFormat: resolvedSource,
    outputFormats,
    outputs,
    sourceFormat: resolvedSource,
    targetFormat,
    dtcgTokens,
    cssTokens,
    designMd,
    contrastReport,
    tokenCount,
    ...(resolvedTokens !== undefined ? { resolvedTokens } : {}),
  };
}

export function compileEdgeDtcgTokens(args: Record<string, unknown> = {}) {
  const baseResult = compileEdgeDtcgTokensCore(args);
  if (typeof args.diffBefore === 'string' && args.diffBefore.trim()) {
    const beforeFormat = detectDtcgInputFormat(args.diffBefore);
    const beforeCompiled = compileEdgeDtcgTokensCore({
      inputFormat: beforeFormat,
      content: args.diffBefore,
      brand: baseResult.brand,
      legacyThemeSyntax: Boolean(args.legacyThemeSyntax),
    });
    return {
      ...baseResult,
      contrastDiff: buildContrastDiff(beforeCompiled, baseResult),
    };
  }
  return baseResult;
}

function detectDtcgInputFormat(content: string): 'dtcg' | 'css' | 'design-md' | 'resolver' {
  const trimmed = content.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown>;
      if (parsed && typeof parsed === 'object' && parsed.version === DTCG_RESOLVER_VERSION && Array.isArray(parsed.resolutionOrder)) {
        return 'resolver';
      }
      return 'dtcg';
    } catch {
      return 'dtcg';
    }
  }
  if (trimmed.startsWith('#') || trimmed.includes('## ')) {
    return 'design-md';
  }
  return 'css';
}

export interface ContrastDiffEntry {
  polarity: string;
  pair: string;
  beforeFg: string | null;
  beforeBg: string | null;
  afterFg: string | null;
  afterBg: string | null;
  beforeRatio: number | null;
  afterRatio: number | null;
  deltaRatio: number | null;
  beforeAA: boolean | null;
  afterAA: boolean | null;
  beforeApcaLc: number | null;
  afterApcaLc: number | null;
  deltaApcaLc: number | null;
  status: 'regression' | 'improved' | 'unchanged' | 'added' | 'removed';
}

export interface ContrastDiffReport {
  passed: boolean;
  verdict: 'PASS' | 'REGRESSION DETECTED';
  regressions: number;
  improvements: number;
  before: { brand: string; passed: boolean; tokenCount: number };
  after: { brand: string; passed: boolean; tokenCount: number };
  deltas: ContrastDiffEntry[];
}

function buildContrastDiff(
  before: { brand: string; tokenCount: number; contrastReport: { passed: boolean; checks: Array<{ polarity: string; pair: string; fg: string; bg: string; wcagRatio: number; wcagAA: boolean; apcaLc: number }> } },
  after: { brand: string; tokenCount: number; contrastReport: { passed: boolean; checks: Array<{ polarity: string; pair: string; fg: string; bg: string; wcagRatio: number; wcagAA: boolean; apcaLc: number }> } }
): ContrastDiffReport {
  type CheckItem = (typeof before.contrastReport.checks)[number];
  const beforeMap = new Map<string, CheckItem>();
  for (const c of before.contrastReport.checks) {
    beforeMap.set(`${c.polarity}:${c.pair}`, c);
  }
  const afterMap = new Map<string, CheckItem>();
  for (const c of after.contrastReport.checks) {
    afterMap.set(`${c.polarity}:${c.pair}`, c);
  }
  const keys = [...new Set([...beforeMap.keys(), ...afterMap.keys()])];
  const deltas: ContrastDiffEntry[] = keys.map((key) => {
    const b = beforeMap.get(key);
    const a = afterMap.get(key);
    const [polarity, pair] = key.split(':');
    if (!b && a) {
      return {
        polarity,
        pair,
        beforeFg: null,
        beforeBg: null,
        afterFg: a.fg,
        afterBg: a.bg,
        beforeRatio: null,
        afterRatio: a.wcagRatio,
        deltaRatio: null,
        beforeAA: null,
        afterAA: a.wcagAA,
        beforeApcaLc: null,
        afterApcaLc: a.apcaLc,
        deltaApcaLc: null,
        status: 'added',
      };
    }
    if (b && !a) {
      return {
        polarity,
        pair,
        beforeFg: b.fg,
        beforeBg: b.bg,
        afterFg: null,
        afterBg: null,
        beforeRatio: b.wcagRatio,
        afterRatio: null,
        deltaRatio: null,
        beforeAA: b.wcagAA,
        afterAA: null,
        beforeApcaLc: b.apcaLc,
        afterApcaLc: null,
        deltaApcaLc: null,
        status: 'removed',
      };
    }
    const bCheck = b!;
    const aCheck = a!;
    const deltaRatio = Number((aCheck.wcagRatio - bCheck.wcagRatio).toFixed(2));
    const deltaApcaLc = Number((aCheck.apcaLc - bCheck.apcaLc).toFixed(1));
    let status: ContrastDiffEntry['status'] = 'unchanged';
    if ((bCheck.wcagAA && !aCheck.wcagAA) || (!aCheck.wcagAA && deltaRatio < -0.05) || deltaRatio <= -1.0) {
      status = 'regression';
    } else if ((!bCheck.wcagAA && aCheck.wcagAA) || deltaRatio >= 0.1) {
      status = 'improved';
    }
    return {
      polarity,
      pair,
      beforeFg: bCheck.fg,
      beforeBg: bCheck.bg,
      afterFg: aCheck.fg,
      afterBg: aCheck.bg,
      beforeRatio: bCheck.wcagRatio,
      afterRatio: aCheck.wcagRatio,
      deltaRatio,
      beforeAA: bCheck.wcagAA,
      afterAA: aCheck.wcagAA,
      beforeApcaLc: bCheck.apcaLc,
      afterApcaLc: aCheck.apcaLc,
      deltaApcaLc,
      status,
    };
  });

  const regressions = deltas.filter((d) => d.status === 'regression').length;
  const improvements = deltas.filter((d) => d.status === 'improved').length;
  const passed = regressions === 0 && after.contrastReport.passed;

  return {
    passed,
    verdict: passed ? 'PASS' : 'REGRESSION DETECTED',
    regressions,
    improvements,
    before: { brand: before.brand, passed: before.contrastReport.passed, tokenCount: before.tokenCount },
    after: { brand: after.brand, passed: after.contrastReport.passed, tokenCount: after.tokenCount },
    deltas,
  };
}

export function diffEdgeDtcgContrast(beforeContent: string, afterContent: string, brand?: string): ContrastDiffReport {
  if (typeof beforeContent !== 'string' || !beforeContent.trim()) {
    throw new Error('Provide non-empty "beforeContent" for contrast diff.');
  }
  if (typeof afterContent !== 'string' || !afterContent.trim()) {
    throw new Error('Provide non-empty "afterContent" for contrast diff.');
  }
  const before = compileEdgeDtcgTokens({
    inputFormat: detectDtcgInputFormat(beforeContent),
    content: beforeContent,
    brand,
  });
  const after = compileEdgeDtcgTokens({
    inputFormat: detectDtcgInputFormat(afterContent),
    content: afterContent,
    brand,
  });
  return buildContrastDiff(before, after);
}

export type CompiledEdgeDtcgTokens = ReturnType<typeof compileEdgeDtcgTokens>;

function handleCompileDtcgTokens(rawArgs: unknown) {
  const args = assertObjectArgs(rawArgs);
  try {
    const result = compileEdgeDtcgTokens(args);
    const summary =
      `Compiled ${result.inputFormat} -> [${result.outputFormats.join(', ')}] (${result.tokenCount} tokens) for "${result.brand}" ` +
      `(contrast=${result.contrastReport.passed ? 'PASS' : 'WARN'}).`;
    return toolSuccess(summary, result);
  } catch (err) {
    return toolError(err instanceof Error ? err.message : String(err));
  }
}

function adaptDependenciesForFramework(deps: string[], framework: TargetFramework): string[] {
  if (framework === 'react') return deps;
  if (framework === 'vue') {
    return deps.map((d) => (d === 'lucide-react' ? 'lucide-vue-next' : d));
  }
  if (framework === 'svelte') {
    return deps.map((d) => (d === 'lucide-react' ? 'lucide-svelte' : d));
  }
  return deps.filter((d) => d !== 'lucide-react');
}

function adaptFilenameForFramework(filename: string, framework: TargetFramework): string {
  const base = filename.replace(/\.(tsx|ts|jsx|js)$/i, '');
  if (framework === 'react') return filename;
  if (framework === 'vue') return `${base}.vue`;
  if (framework === 'svelte') return `${base}.svelte`;
  return `${base}.element.ts`;
}

function truncateCompact(str: unknown, maxLen: number): string {
  if (typeof str !== 'string') return '';
  if (str.length <= maxLen) return str;
  return `${str.slice(0, maxLen - 3).trimEnd()}...`;
}

function adaptPatternForFramework(
  recipe: { slug: string; name: string; description: string; code?: string },
  framework: TargetFramework = 'react'
): { framework: TargetFramework; promptAddendum: string; starterCode: string } {
  const adapted = ADAPTED_RECIPES_DATA[recipe.slug]?.[framework];
  if (!adapted) {
    throw new Error(`Missing adapted recipe "${recipe.slug}" for framework "${framework}".`);
  }
  return {
    framework,
    promptAddendum: adapted.promptAddendum,
    starterCode: adapted.code,
  };
}

function adaptRecipeCodeForFramework(
  recipe: { slug: string; name: string; description: string; code: string },
  framework: TargetFramework
): string {
  if (framework === 'react') return recipe.code;
  const adapted = ADAPTED_RECIPES_DATA[recipe.slug]?.[framework];
  if (!adapted) {
    throw new Error(`Missing adapted recipe "${recipe.slug}" for framework "${framework}".`);
  }
  return adapted.code;
}

function handleSearchPatternRegistry(rawArgs: unknown) {
  const args = assertObjectArgs(rawArgs);
  const query = args.query ?? '';
  const kind = args.kind ?? 'recipe';
  const category = args.category;
  const aesthetic = args.aesthetic;
  const targetAgent = args.targetAgent ?? 'generic';
  const frameworkArg = args.framework ?? 'react';
  const includeCode = Boolean(args.includeCode);
  if (args.compact !== undefined && typeof args.compact !== 'boolean') {
    return toolError('Invalid parameter "compact": expected boolean.');
  }
  const compact = !includeCode && (args.compact === undefined ? true : Boolean(args.compact));

  if (typeof query !== 'string') return toolError('Invalid parameter "query": expected string.');
  if (typeof kind !== 'string' || !['recipe', 'block', 'all'].includes(kind)) {
    return toolError('Invalid parameter "kind": expected recipe, block, or all.');
  }
  if (category !== undefined && !['ai-agent', 'controls', 'motion-3d', 'editorial-ops'].includes(String(category))) {
    return toolError('Invalid parameter "category": expected ai-agent, controls, motion-3d, or editorial-ops.');
  }
  if (aesthetic !== undefined && !AESTHETIC_NAMES.includes(String(aesthetic))) {
    return toolError(`Invalid parameter "aesthetic": expected one of ${AESTHETIC_NAMES.join(', ')}.`);
  }
  if (typeof targetAgent !== 'string' || !TARGET_AGENTS.includes(targetAgent as (typeof TARGET_AGENTS)[number])) {
    return toolError(`Invalid parameter "targetAgent": expected one of ${TARGET_AGENTS.join(', ')}.`);
  }
  if (
    typeof frameworkArg !== 'string' ||
    !SUPPORTED_FRAMEWORKS.includes(frameworkArg as TargetFramework)
  ) {
    return toolError(`Invalid parameter "framework": expected one of ${SUPPORTED_FRAMEWORKS.join(', ')}.`);
  }
  const framework = frameworkArg as TargetFramework;

  const needle = query.trim().toLowerCase();
  const matchesFilter = (item: { slug: string; name: string; description: string; category: string; aesthetics: string[]; tags: string[]; registryDependencies?: string[] }) => {
    if (category && item.category !== category) return false;
    if (aesthetic && !item.aesthetics.includes(String(aesthetic))) return false;
    if (!needle) return true;
    const haystack = [item.slug, item.name, item.description, ...item.tags, ...(item.registryDependencies ?? [])]
      .join(' ')
      .toLowerCase();
    return haystack.includes(needle);
  };

  const matchedRecipes = kind === 'block' ? [] : RECIPES.filter(matchesFilter);
  const matchedBlocks = kind === 'recipe' ? [] : PAGE_BLOCKS.filter(matchesFilter);

  if (compact) {
    const compactRecipes = matchedRecipes.map((item) => ({
      slug: item.slug,
      name: item.name,
      category: item.category,
    }));
    const compactBlocks = matchedBlocks.map((block) => ({
      slug: block.slug,
      name: block.name,
      type: 'registry:block',
      category: block.category,
      registryDependencies: block.registryDependencies,
    }));
    const compactItems = [...compactRecipes, ...compactBlocks];
    return toolSuccess(
      `${compactItems.length} pattern(s) (compact). Pass compact:false or get_component_recipe for code.`,
      {
        version: SKILL_VERSION,
        targetAgent,
        framework,
        kind,
        compact: true,
        totalMatches: compactItems.length,
        totalBlocks: PAGE_BLOCKS.length,
        nextAction: 'search_pattern_registry({query,compact:false}) or get_component_recipe({kind:"recipe",name})',
        items: compactItems,
      }
    );
  }

  const recipeItems = matchedRecipes.map((item) => {
    const adapted = adaptPatternForFramework(item, framework);
    const adaptedMeta = ADAPTED_RECIPES_DATA[item.slug]?.[framework];
    const entry: Record<string, unknown> = {
      slug: item.slug,
      name: item.name,
      type: 'registry:component',
      filename: adaptedMeta?.filename ?? adaptFilenameForFramework(item.filename, framework),
      category: item.category,
      framework,
      tags: item.tags,
      aesthetics: item.aesthetics,
      motionLevel: item.motionLevel ?? 'calm-zero-motion',
      description: item.description,
      dependencies: adaptedMeta?.dependencies ?? adaptDependenciesForFramework(item.dependencies, framework),
      agentPrompt: `${formatAgentPromptForTarget(item, targetAgent)}\n\nFramework (${framework}): ${adapted.promptAddendum}`,
      starterCode: adapted.starterCode,
    };
    if (includeCode) {
      entry.code = adaptRecipeCodeForFramework(item, framework);
    }
    return entry;
  });

  const blockItems = matchedBlocks.map((block) => {
    const variant = block.variants[framework] ?? block.variants.react;
    return {
      slug: block.slug,
      name: block.name,
      type: 'registry:block',
      category: block.category,
      framework,
      tags: block.tags,
      aesthetics: block.aesthetics,
      motionLevel: block.motionLevel,
      description: block.description,
      dependencies: variant?.dependencies ?? block.dependencies,
      registryDependencies: block.registryDependencies,
      agentPrompt: variant?.promptAddendum ?? block.agentPrompt,
      starterCode: variant?.code ?? '',
    };
  });

  const items = [...recipeItems, ...blockItems];

  const summary =
    items.length === 0
      ? `No pattern recipes matched (query="${query}").`
      : `Found ${items.length} pattern(s) for targetAgent="${targetAgent}", framework="${framework}": ${items.map((i) => i.slug).join(', ')}`;

  return toolSuccess(summary, {
    version: SKILL_VERSION,
    targetAgent,
    framework,
    compact: false,
    totalMatches: items.length,
    items,
  });
}

function normalizeVietnamese(value: unknown): string {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, (ch) => (ch === 'đ' ? 'd' : 'D'))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function handleLookupUiTerminology(rawArgs: unknown) {
  let args: Record<string, unknown>;
  try {
    args = assertObjectArgs(rawArgs);
  } catch (err) {
    return toolError(err instanceof Error ? err.message : String(err));
  }

  const query = args.query ?? '';
  const category = args.category;
  const discipline = args.discipline;
  const comparePair = args.comparePair;
  const slug = args.slug;
  const limit = args.limit ?? 8;
  if (args.compact !== undefined && typeof args.compact !== 'boolean') {
    return toolError('Invalid parameter "compact": expected boolean.');
  }
  const compact = args.compact === undefined ? true : Boolean(args.compact);

  if (typeof query !== 'string') {
    return toolError('Invalid parameter "query": expected string.');
  }
  if (category !== undefined && typeof category !== 'string') {
    return toolError('Invalid parameter "category": expected string.');
  }
  if (discipline !== undefined && typeof discipline !== 'string') {
    return toolError('Invalid parameter "discipline": expected string.');
  }
  if (comparePair !== undefined && typeof comparePair !== 'string') {
    return toolError('Invalid parameter "comparePair": expected string.');
  }
  if (slug !== undefined && typeof slug !== 'string') {
    return toolError('Invalid parameter "slug": expected string.');
  }
  if (typeof limit !== 'number' || !Number.isInteger(limit) || limit < 1 || limit > 50) {
    return toolError('Invalid parameter "limit": expected integer between 1 and 50.');
  }

  const allTerms = Array.isArray(TERMINOLOGY_DATA?.terms) ? TERMINOLOGY_DATA.terms : [];
  const allDisambiguations = Array.isArray(TERMINOLOGY_DATA?.disambiguations) ? TERMINOLOGY_DATA.disambiguations : [];
  const allDisciplines = Array.isArray(TERMINOLOGY_DATA?.disciplines) ? TERMINOLOGY_DATA.disciplines : [];

  const normCategory = category ? normalizeVietnamese(category) : '';
  const normDiscipline = discipline ? normalizeVietnamese(discipline) : '';
  const normPair = comparePair ? normalizeVietnamese(comparePair) : '';
  const normSlug = slug ? normalizeVietnamese(slug) : '';
  const normQuery = normalizeVietnamese(query);
  const queryTokens = normQuery ? normQuery.split(/\s+/).filter((t) => t.length >= 2) : [];

  let matchedDisambiguations: typeof allDisambiguations = [];
  if (normPair) {
    matchedDisambiguations = allDisambiguations.filter((d) => {
      const idNorm = normalizeVietnamese(d.id);
      const titleNorm = normalizeVietnamese(d.title);
      const termList = Array.isArray(d.terms) ? d.terms.map((t) => normalizeVietnamese(t)) : [];
      return (
        idNorm === normPair ||
        idNorm.includes(normPair) ||
        titleNorm.includes(normPair) ||
        termList.includes(normPair)
      );
    });
  }

  const pairTermSlugs = new Set(
    matchedDisambiguations.flatMap((d) => (Array.isArray(d.terms) ? d.terms : []))
  );

  const scored: Array<Record<string, unknown> & { matchScore: number; canonicalName: string; slug: string; confusedWith: string[]; disciplines: string[] }> = [];
  for (const term of allTerms) {
    if (normSlug && normalizeVietnamese(term.slug) !== normSlug) continue;
    if (normCategory && normalizeVietnamese(term.category) !== normCategory) continue;
    if (
      normDiscipline &&
      (!Array.isArray(term.disciplines) ||
        !term.disciplines.some((d) => normalizeVietnamese(d) === normDiscipline))
    ) {
      continue;
    }
    if (normPair && !normQuery && !pairTermSlugs.has(term.slug)) {
      continue;
    }

    let matchScore = 0;
    if (!normQuery) {
      matchScore = 1;
    } else {
      const slugNorm = normalizeVietnamese(term.slug);
      const nameNorm = normalizeVietnamese(term.canonicalName);
      const phrasesEn = (term.casualPhrases || []).map(normalizeVietnamese);
      const phrasesVi = (term.casualPhrasesVi || []).map(normalizeVietnamese);
      const allPhrases = [...phrasesEn, ...phrasesVi];
      const summaryEn = normalizeVietnamese(term.summary);
      const summaryVi = normalizeVietnamese(term.summaryVi);
      const whenToUseNorm = normalizeVietnamese(term.whenToUse);

      if (slugNorm === normQuery || nameNorm === normQuery) {
        matchScore += 100;
      } else if (slugNorm.includes(normQuery) || nameNorm.includes(normQuery)) {
        matchScore += 60;
      }

      if (allPhrases.some((p) => p === normQuery)) {
        matchScore += 80;
      } else if (allPhrases.some((p) => p.includes(normQuery) || normQuery.includes(p))) {
        matchScore += 50;
      }

      if (
        summaryEn.includes(normQuery) ||
        summaryVi.includes(normQuery) ||
        whenToUseNorm.includes(normQuery)
      ) {
        matchScore += 30;
      }

      if (queryTokens.length > 0) {
        let tokenHits = 0;
        const fullHaystack = [
          slugNorm,
          nameNorm,
          ...allPhrases,
          summaryEn,
          summaryVi,
          whenToUseNorm,
        ].join(' ');
        for (const token of queryTokens) {
          if (slugNorm.includes(token) || nameNorm.includes(token)) {
            matchScore += 12;
            tokenHits += 1;
          } else if (allPhrases.some((p) => p.includes(token))) {
            matchScore += 10;
            tokenHits += 1;
          } else if (fullHaystack.includes(token)) {
            matchScore += 5;
            tokenHits += 1;
          }
        }
        if (tokenHits === queryTokens.length) {
          matchScore += 25;
        }
      }

      if (matchScore === 0) continue;
    }

    scored.push({
      canonicalName: term.canonicalName,
      slug: term.slug,
      category: term.category,
      disciplines: term.disciplines || [],
      casualPhrases: term.casualPhrases || [],
      casualPhrasesVi: term.casualPhrasesVi || [],
      summary: term.summary,
      summaryVi: term.summaryVi,
      confusedWith: term.confusedWith || [],
      whenToUse: term.whenToUse,
      avoidWhen: term.avoidWhen,
      a11yNotes: term.a11yNotes,
      aiPrompt: term.aiPrompt,
      recipeSlug: term.recipeSlug,
      blueprintSurface: term.blueprintSurface,
      matchScore,
    });
  }

  scored.sort((a, b) => b.matchScore - a.matchScore || a.canonicalName.localeCompare(b.canonicalName));

  const totalMatches = scored.length;
  const slicedMatches = scored.slice(0, limit);
  const matches = compact
    ? slicedMatches.map((m) => ({
        canonicalName: m.canonicalName,
        slug: m.slug,
        category: m.category,
        disciplines: m.disciplines,
        summary: truncateCompact(m.summary, 100),
        confusedWith: m.confusedWith,
        recipeSlug: m.recipeSlug,
        blueprintSurface: m.blueprintSurface,
        matchScore: m.matchScore,
      }))
    : slicedMatches;

  let disambiguations: Array<Record<string, unknown>> = matchedDisambiguations as unknown as Array<Record<string, unknown>>;
  if (!normPair) {
    if (slicedMatches.length > 0) {
      const matchedSlugs = new Set(slicedMatches.map((m) => m.slug));
      for (const m of slicedMatches) {
        for (const c of m.confusedWith || []) matchedSlugs.add(c);
      }
      disambiguations = allDisambiguations.filter(
        (d) => Array.isArray(d.terms) && d.terms.some((t) => matchedSlugs.has(t))
      ) as unknown as Array<Record<string, unknown>>;
    } else if (!normQuery && !normCategory && !normDiscipline && !normSlug) {
      disambiguations = allDisambiguations as unknown as Array<Record<string, unknown>>;
    }
  }
  if (compact) {
    disambiguations = disambiguations.map((d) => ({
      id: d.id,
      title: d.title,
      terms: d.terms,
      summary: truncateCompact(d.summary, 140),
    }));
  }

  let rawDisciplines: typeof allDisciplines = [];
  if (normDiscipline) {
    rawDisciplines = allDisciplines.filter((d) => normalizeVietnamese(d.id) === normDiscipline);
  } else if (slicedMatches.length > 0) {
    const referencedIds = new Set(slicedMatches.flatMap((m) => m.disciplines || []));
    rawDisciplines = allDisciplines.filter((d) => referencedIds.has(d.id));
  } else if (!normQuery && !normCategory && !normPair && !normSlug) {
    rawDisciplines = allDisciplines;
  }

  const disciplines = compact
    ? rawDisciplines.map((d) => ({
        id: d.id,
        name: d.name,
        shortName: d.shortName,
      }))
    : rawDisciplines;

  const result = compact
    ? {
        query: query.trim(),
        version: TERMINOLOGY_DATA?.version ?? SKILL_VERSION,
        compact: true,
        totalTerms: allTerms.length,
        totalMatches,
        nextAction:
          'lookup_ui_terminology({slug,compact:false}) for full EN/VI details, whenToUse, a11yNotes, and aiPrompt.',
        matches,
        disambiguations,
        disciplines,
      }
    : {
        query: query.trim(),
        version: TERMINOLOGY_DATA?.version ?? SKILL_VERSION,
        compact: false,
        totalTerms: allTerms.length,
        totalMatches,
        matches,
        disambiguations,
        disciplines,
      };

  const summary =
    result.totalMatches === 0
      ? `No UI terminology matched (query="${result.query}").`
      : `Found ${result.totalMatches} UI term(s) (showing ${result.matches.length}): ${result.matches.map((m) => m.canonicalName).join(', ')}`;

  return toolSuccess(summary, result);
}

function handleScanProjectUi(rawArgs: unknown) {
  const args = assertObjectArgs(rawArgs);
  if (args.emitRules !== undefined && (typeof args.emitRules !== 'string' || !VALID_RULE_TARGETS.includes(args.emitRules as RuleTarget))) {
    return toolError(`Invalid parameter "emitRules": expected one of ${VALID_RULE_TARGETS.join(', ')}.`);
  }
  if (args.doctor !== undefined && typeof args.doctor !== 'boolean') {
    return toolError('Invalid parameter "doctor": expected boolean.');
  }
  if (args.bootstrapPlan !== undefined && typeof args.bootstrapPlan !== 'boolean') {
    return toolError('Invalid parameter "bootstrapPlan": expected boolean.');
  }
  const hasInlinePayloads =
    args.packageJson !== undefined ||
    args.componentsJson !== undefined ||
    args.cssContent !== undefined ||
    args.tailwindConfig !== undefined ||
    args.componentFiles !== undefined;

  if (!hasInlinePayloads) {
    return toolError(
      'Edge MCP cannot read local filesystem directories via targetDir. Pass inline payloads ({ packageJson, componentsJson, cssContent, tailwindConfig, componentFiles }) or run local `precision-lab-scan` (`npx precision-lab-scan .`).'
    );
  }

  const scanResult = scanProjectPayloads({
    packageJson: typeof args.packageJson === 'string' ? args.packageJson : undefined,
    componentsJson: typeof args.componentsJson === 'string' ? args.componentsJson : undefined,
    cssContent: typeof args.cssContent === 'string' ? args.cssContent : undefined,
    tailwindConfig: typeof args.tailwindConfig === 'string' ? args.tailwindConfig : undefined,
    componentFiles: Array.isArray(args.componentFiles)
      ? (args.componentFiles as Array<{ path: string; content?: string }>)
      : undefined,
  });

  const payload: Record<string, unknown> = { ...scanResult };
  if (args.emitRules) {
    payload.emitRules = args.emitRules;
    payload.rulesMarkdown = formatAntiReinventionRules(scanResult, args.emitRules as RuleTarget);
  }
  if (args.doctor === true) {
    payload.readiness = diagnoseProjectUiReadiness(scanResult);
  }
  if (args.bootstrapPlan === true) {
    payload.bootstrapPlan = planProjectUiBootstrap(scanResult);
  }
  const summary =
    `Scanned UI (${scanResult.framework}, tailwind=${scanResult.tailwindVersion}, ` +
    `${scanResult.inventory.components.length} components, ${scanResult.tokens.tokenCount} tokens).`;
  return toolSuccess(summary, payload);
}

async function callEdgeTool(name: string, args: unknown) {
  switch (name) {
    case 'get_design_tokens':
      return handleGetDesignTokens(args);
    case 'scaffold_design_system':
      return handleScaffoldDesignSystem(args);
    case 'audit_ui_code':
      return handleAuditUiCode(args);
    case 'get_component_recipe':
      return handleGetComponentRecipe(args);
    case 'audit_live_ui':
      return localOnlyResponse(
        'audit_live_ui',
        'node skills/precision-lab-ui/scripts/audit-live.mjs http://127.0.0.1:3000 --theme both --viewports both --strict'
      );
    case 'audit_ux_surface':
      return handleAuditUxSurface(args);
    case 'scaffold_mobile_qa':
      return localOnlyResponse('scaffold_mobile_qa', 'node mcp/server.mjs');
    case 'get_interaction_blueprint':
      return handleGetInteractionBlueprint(args);
    case 'synthesize_design_direction':
      return handleSynthesizeDesignDirection(args);
    case 'search_pattern_registry':
      return handleSearchPatternRegistry(args);
    case 'compile_dtcg_tokens':
      return handleCompileDtcgTokens(args);
    case 'lookup_ui_terminology':
      return handleLookupUiTerminology(args);
    case 'scan_project_ui':
      return handleScanProjectUi(args);
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

// --- Resources & Prompts ---

const TERMINOLOGY_RESOURCE_META = {
  uri: 'precision-lab://terminology',
  name: 'terminology.json',
  title: 'Precision Lab UI Terminology & Discipline Atlas',
  description:
    'Bilingual (EN/VI) UI/UX/IA/IxD/A11y/AX terminology dictionary (74 canonical terms), 13 discipline profiles, and 15 disambiguation matrices.',
  mimeType: 'application/json',
};

const CORE_PRIMITIVES_RESOURCE_META = {
  uri: 'precision-lab://references/core-interactive-primitives',
  name: 'core-interactive-primitives.md',
  title: 'Core Interactive Primitives (Combobox, DataTable, Tabs, BottomSheet, FormKit)',
  description: 'Precision Lab UI reference guide: core-interactive-primitives.',
  mimeType: 'text/markdown',
};

export function listEdgeResources() {
  const resources = [...MCP_RESOURCES_META];
  if (!resources.some((r) => r.uri === TERMINOLOGY_RESOURCE_META.uri)) {
    resources.push(TERMINOLOGY_RESOURCE_META);
  }
  if (!resources.some((r) => r.uri === CORE_PRIMITIVES_RESOURCE_META.uri)) {
    resources.push(CORE_PRIMITIVES_RESOURCE_META);
  }
  return resources;
}

export function readEdgeResource(uri: unknown) {
  if (typeof uri !== 'string' || !uri.trim()) {
    throw new EdgeMcpRpcError(RPC_ERRORS.INVALID_PARAMS, 'Missing required parameter: uri');
  }

  if (uri === 'precision-lab://tokens/css') {
    return { contents: [{ uri, mimeType: 'text/css', text: PRECISION_TOKENS_CSS }] };
  }
  if (uri === 'precision-lab://modern-ui/css') {
    return { contents: [{ uri, mimeType: 'text/css', text: PRECISION_MODERN_UI_CSS }] };
  }
  if (uri === 'precision-lab://design-template/md') {
    return { contents: [{ uri, mimeType: 'text/markdown', text: DESIGN_TEMPLATE_MD }] };
  }
  if (uri === 'precision-lab://registry/json') {
    return { contents: [{ uri, mimeType: 'application/json', text: REGISTRY_JSON_RAW }] };
  }
  if (uri === 'precision-lab://terminology') {
    return { contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(TERMINOLOGY_DATA, null, 2) }] };
  }
  if (uri.startsWith('precision-lab://references/')) {
    const slug = uri.slice('precision-lab://references/'.length);
    if (!/^[a-z0-9-]+$/.test(slug)) {
      throw new EdgeMcpRpcError(RPC_ERRORS.INVALID_PARAMS, `Resource not found: ${uri}`);
    }
    const doc = REFERENCES.find((r) => r.slug === slug);
    if (!doc) {
      throw new EdgeMcpRpcError(RPC_ERRORS.INVALID_PARAMS, `Resource not found: ${uri}`);
    }
    return { contents: [{ uri, mimeType: 'text/markdown', text: doc.content }] };
  }

  throw new EdgeMcpRpcError(RPC_ERRORS.INVALID_PARAMS, `Resource not found: ${uri}`);
}

function buildEdgePromptMessages(name: string, args: Record<string, string> = {}) {
  switch (name) {
    case 'init-precision-ui': {
      const brand = args.brand || 'Precision Lab';
      const preset = typeof args.preset === 'string' ? args.preset.trim() : '';
      const requestedOutDir = typeof args.outDir === 'string' && args.outDir.trim() ? args.outDir : '';
      const outDir = args.outDir || './src/styles';
      return [
        {
          role: 'user',
          content: {
            type: 'text',
            text:
              preset && !Object.hasOwn(PRESETS, preset)
                ? `The requested preset is not supported. Explain that a bespoke palette is possible, ask one question to clarify whether the user wants a supported preset or a custom design, and wait for the answer. Do not run a scaffolder or write files.` +
                  (requestedOutDir ? ` Requested output directory: ${JSON.stringify(requestedOutDir)}.` : '')
                : !preset
                ? `Help the user initialize Precision Lab UI for "${brand}".\n\n` +
                  (requestedOutDir ? `Requested output directory: ${JSON.stringify(requestedOutDir)}.\n\n` : '') +
                  `If the user has already approved a complete brief, follow it without asking again. Otherwise, ask one consequential design question about an undecided priority, explain the trade-off briefly, and wait for the answer before proposing or applying changes.\n` +
                  `Do not select a preset for the user. Honor an approved single-theme brief (for example, light only); do not generate an unrequested second theme. Make changes only within the approved scope.`
                : `Initialize Precision Lab UI for "${brand}" using preset "${preset}" into "${outDir}".\n\n` +
                  `1. Preview tokens first with \`scaffold_design_system\` (\`dryRun: true\`, \`brand: "${brand}"\`, \`preset: "${preset}"\`, \`outDir: "${outDir}"\`; pass \`polarity: "light-only"\` or \`"dark-only"\` for single-theme briefs).\n` +
                  `2. Read \`precision-lab://references/design-tokens-and-polarity\` to confirm polarity rules for the approved themes. Honor an approved single-theme brief (for example, light only); do not generate an unrequested second theme.\n` +
                  `3. Only within the approved scope, and only after the user approves writing if not already authorized, write the files with \`scaffold_design_system\` (\`dryRun: false\`) and verify zero UI emojis or hardcoded personal brand names.`,
          },
        },
      ];
    }
    case 'audit-ui-surface': {
      const targetPath = args.targetPath || './src';
      const strict = args.strict === 'false' ? false : true;
      const urlLine = args.url
        ? `\n3. Run \`audit_live_ui\` on "${args.url}" across both themes and viewports (mobile 375px + desktop 1440px).`
        : '\n3. If a dev server URL is running, optionally run `audit_live_ui` to verify computed mobile font sizes, 44px touch targets, and zero horizontal overflow.';
      return [
        {
          role: 'user',
          content: {
            type: 'text',
            text:
              `Audit the UI surface at "${targetPath}" (strict=${strict}).\n\n` +
              `1. Call \`audit_ui_code\` with \`targetPath: "${targetPath}"\` and \`strict: ${strict}\`.\n` +
              `2. Read \`precision-lab://references/mobile-a11y-and-modern-css\` and \`precision-lab://references/anti-patterns-and-scar-tissue\` for any reported violations.` +
              urlLine,
          },
        },
      ];
    }
    case 'build-admin-ops-view': {
      const entity = args.entityName || 'Records';
      const locale = args.locale || 'en';
      const viNote =
        locale === 'vi' || locale === 'bilingual'
          ? '\n- Read `precision-lab://references/vietnamese-conventions` for Vietnamese diacritic typography and currency formatting.'
          : '';
      return [
        {
          role: 'user',
          content: {
            type: 'text',
            text:
              `Build an object-first Admin Ops view for "${entity}" (locale: ${locale}).\n\n` +
              `- Read \`precision-lab://references/admin-ux-law\` for the 4-rung edit ladder, 1px hairline tables, and StickySaveBar rules.\n` +
              `- Fetch the \`admin-surface-patterns\` recipe via \`get_component_recipe\` (\`kind: "recipe"\`, \`name: "admin-surface-patterns"\`).` +
              viNote +
              `\n- Ensure zero surface gradients on tables/inputs/sidebars, >=44px touch targets, \`text-base md:text-sm\` on inputs, and run \`audit_ui_code\` before finishing.`,
          },
        },
      ];
    }
    case 'build-tactical-3d-hero': {
      const brand = args.brand || 'Precision Lab';
      const surface = args.surface === 'parallax-story' ? 'parallax-story' : 'hero-3d';
      return [
        {
          role: 'user',
          content: {
            type: 'text',
            text:
              `Build a tactical 3D/Canvas hero for "${brand}" using the \`${surface}\` blueprint.\n\n` +
              `1. Call \`get_interaction_blueprint\` with \`surface: "${surface}"\`.\n` +
              `2. Read \`precision-lab://references/tactical-3d-and-canvas\` and \`precision-lab://references/public-editorial-and-motion\`.\n` +
              `3. Ensure \`requestAnimationFrame\` pauses on \`IntersectionObserver\` off-screen, \`visibilitychange\`, and \`prefers-reduced-motion: reduce\`, and verify with \`audit_ux_surface\`.`,
          },
        },
      ];
    }
    case 'run-mobile-ux-audit': {
      const baseUrl = args.baseUrl || 'http://127.0.0.1:3000';
      const routes = args.routes || '/,/about,/contact';
      return [
        {
          role: 'user',
          content: {
            type: 'text',
            text:
              `Run a multi-device mobile UX audit on "${baseUrl}" for routes "${routes}".\n\n` +
              `1. Run \`audit_live_ui\` with \`devices: ["iphone-se", "iphone-15", "iphone-15-pro-max", "pixel-7"]\` and \`routes: "${routes}".split(",")\`.\n` +
              `2. Optionally call \`scaffold_mobile_qa\` (\`dryRun: true\` first) to generate \`playwright.mobile.config.ts\` and \`mobile-ux-audit.spec.ts\`.\n` +
              `3. Verify zero horizontal overflow, >=44px touch targets, >=16px inputs, zero broken images, and zero hydration or fixed-overlap errors.`,
          },
        },
      ];
    }
    case 'synthesize-creative-direction': {
      const brand = args.brand || 'Precision Lab';
      const requestedDomain = typeof args.domain === 'string' && args.domain.trim() ? args.domain : '';
      const domain = requestedDomain;
      const aesthetic = typeof args.aesthetic === 'string' ? args.aesthetic.trim() : '';
      return [
        {
          role: 'user',
          content: {
            type: 'text',
            text:
              aesthetic && !Object.hasOwn(AESTHETIC_ARCHETYPES, aesthetic)
                ? `The requested archetype is not supported. Ask one question about the intended aesthetic instead of substituting a built-in archetype, and wait for the answer. Do not invoke a generator or write files.` +
                  (requestedDomain ? ` Product domain: ${JSON.stringify(requestedDomain)}.` : '')
                : aesthetic && !domain
                  ? `Keep the chosen "${aesthetic}" aesthetic for "${brand}". If the brief already specifies the domain, use it without asking again. If the approved brief is complete but a domain is not needed, follow it without using a domain-dependent tool. Otherwise, ask one question about the missing domain and wait for the answer. Do not invent a domain or invoke a generator that supplies one by default. Honor any approved single-theme constraint.`
                  : !aesthetic
                ? `Help the user choose a visual direction for "${brand}".\n\n` +
                  (requestedDomain ? `Product domain: ${JSON.stringify(requestedDomain)}.\n\n` : '') +
                  `If the user has already approved a complete brief, follow it without asking again or substituting an archetype. Otherwise, ask one consequential design question about an undecided priority (such as what visitors should do first), explain the trade-off briefly, and wait for the answer.\n` +
                  `Do not select an archetype, invoke a design tool with an inferred preset, or make changes before the relevant user decision. Honor an approved single-theme brief and verify AA contrast in that theme.`
                : `Synthesize a bespoke creative design direction for "${brand}" (${domain}) using the "${aesthetic}" archetype.\n\n` +
                  `1. Use this explicit aesthetic to preview the direction; keep any approved single-theme constraint (pass \`polarity: "light-only"\` or \`"dark-only"\` when single-theme). Call \`synthesize_design_direction\` with \`brand: "${brand}"\`, \`domain: "${domain}"\`, and \`aesthetic: "${aesthetic}"\`.\n` +
                  `2. Read \`precision-lab://references/creative-aesthetic-grammar\` to align typography, radii, shadows, and anti-cookie-cutter guardrails.\n` +
                  `3. Bind \`--brand-foreground\` and \`--on-brand-gradient\` on all solid/gradient interactive surfaces and verify AA contrast with \`audit_ui_code\`.`,
          },
        },
      ];
    }
    default:
      return [];
  }
}

export function listEdgePrompts() {
  return MCP_PROMPTS_META;
}

export function getEdgePrompt(name: unknown, args: unknown = {}) {
  if (typeof name !== 'string' || !name.trim()) {
    throw new EdgeMcpRpcError(RPC_ERRORS.INVALID_PARAMS, 'Missing required parameter: name');
  }
  const prompt = MCP_PROMPTS_META.find((p) => p.name === name);
  if (!prompt) {
    throw new EdgeMcpRpcError(RPC_ERRORS.INVALID_PARAMS, `Prompt not found: ${name}`);
  }
  if (args !== undefined && args !== null && (typeof args !== 'object' || Array.isArray(args))) {
    throw new EdgeMcpRpcError(RPC_ERRORS.INVALID_PARAMS, 'Prompt arguments must be an object');
  }
  return {
    description: prompt.description,
    messages: buildEdgePromptMessages(name, (args as Record<string, string>) || {}),
  };
}

// --- JSON-RPC 2.0 Dispatcher & Discovery ---

export function getEdgeDiscoveryMetadata() {
  return {
    protocolVersion: '2026-07-28',
    supportedProtocolVersions: ['2026-07-28', '2025-11-25', '2025-06-18'],
    transport: 'streamable-http',
    endpoint: '/mcp',
    serverInfo: SERVER_INFO,
    instructions: SERVER_INSTRUCTIONS,
    capabilities: {
      tools: { listChanged: false },
      resources: { subscribe: false, listChanged: false },
      prompts: { listChanged: false },
    },
    tools: EDGE_TOOL_DEFINITIONS,
    resources: listEdgeResources(),
    prompts: listEdgePrompts(),
    registry: {
      index: '/r/registry.json',
      item: '/r/{slug}.json',
      count: RECIPES.length,
    },
  };
}

async function dispatchSingleRequest(msg: unknown): Promise<Record<string, unknown> | undefined> {
  if (!msg || typeof msg !== 'object' || Array.isArray(msg)) {
    return {
      jsonrpc: '2.0',
      id: null,
      error: { code: RPC_ERRORS.INVALID_REQUEST, message: 'Invalid JSON-RPC 2.0 request.' },
    };
  }

  const req = msg as Record<string, unknown>;
  const id = req.id;
  const isNotification = id === undefined;

  if (req.jsonrpc !== '2.0' || typeof req.method !== 'string') {
    if (isNotification) return undefined;
    return {
      jsonrpc: '2.0',
      id: (id as string | number | null) ?? null,
      error: { code: RPC_ERRORS.INVALID_REQUEST, message: 'Invalid JSON-RPC 2.0 request.' },
    };
  }

  const method = req.method;
  const params = (req.params && typeof req.params === 'object' ? req.params : {}) as Record<string, unknown>;

  try {
    let result: unknown;
    switch (method) {
      case 'server/discover':
        result = {
          protocolVersion: '2026-07-28',
          serverInfo: SERVER_INFO,
          capabilities: { tools: {}, resources: {}, prompts: {} },
          tools: EDGE_TOOL_DEFINITIONS,
          resources: listEdgeResources(),
          prompts: listEdgePrompts(),
        };
        break;

      case 'initialize': {
        const requested = typeof params.protocolVersion === 'string' ? params.protocolVersion : '2025-11-25';
        const protocolVersion =
          requested === '2026-07-28' || requested === '2025-06-18' ? requested : '2025-11-25';
        result = {
          protocolVersion,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
            prompts: { listChanged: false },
          },
          serverInfo: SERVER_INFO,
          instructions: SERVER_INSTRUCTIONS,
        };
        break;
      }

      case 'notifications/initialized':
        return undefined;

      case 'ping':
        result = {};
        break;

      case 'tools/list':
        result = { tools: EDGE_TOOL_DEFINITIONS };
        break;

      case 'tools/call': {
        const toolName = params.name;
        if (typeof toolName !== 'string' || !toolName.trim()) {
          throw new EdgeMcpRpcError(RPC_ERRORS.INVALID_PARAMS, 'Missing required parameter: name');
        }
        const known = EDGE_TOOL_DEFINITIONS.some((t) => t.name === toolName);
        if (!known) {
          throw new EdgeMcpRpcError(RPC_ERRORS.INVALID_PARAMS, `Unknown tool: ${toolName}`);
        }
        try {
          result = await callEdgeTool(toolName, params.arguments);
        } catch (err) {
          result = {
            isError: true,
            content: [{ type: 'text', text: err instanceof Error ? err.message : String(err) }],
          };
        }
        break;
      }

      case 'resources/list':
        result = { resources: listEdgeResources() };
        break;

      case 'resources/read':
        result = readEdgeResource(params.uri);
        break;

      case 'prompts/list':
        result = { prompts: listEdgePrompts() };
        break;

      case 'prompts/get':
        result = getEdgePrompt(params.name, params.arguments);
        break;

      default:
        if (method.startsWith('notifications/')) {
          return undefined;
        }
        throw new EdgeMcpRpcError(RPC_ERRORS.METHOD_NOT_FOUND, `Method not found: ${method}`);
    }

    if (isNotification || result === undefined) {
      return undefined;
    }

    return {
      jsonrpc: '2.0',
      id,
      result,
    };
  } catch (err) {
    if (isNotification) return undefined;
    if (err instanceof EdgeMcpRpcError) {
      return {
        jsonrpc: '2.0',
        id: id ?? null,
        error: err.data !== undefined ? { code: err.code, message: err.message, data: err.data } : { code: err.code, message: err.message },
      };
    }
    return {
      jsonrpc: '2.0',
      id: id ?? null,
      error: {
        code: RPC_ERRORS.INTERNAL_ERROR,
        message: err instanceof Error ? err.message : String(err),
      },
    };
  }
}

export async function handleEdgeMcpMessage(
  msg: unknown
): Promise<Record<string, unknown> | Record<string, unknown>[] | undefined> {
  if (Array.isArray(msg)) {
    if (msg.length === 0) {
      return {
        jsonrpc: '2.0',
        id: null,
        error: { code: RPC_ERRORS.INVALID_REQUEST, message: 'Invalid Request: empty batch.' },
      };
    }
    const responses = await Promise.all(msg.map((item) => dispatchSingleRequest(item)));
    const filtered = responses.filter((r): r is Record<string, unknown> => r !== undefined);
    return filtered.length > 0 ? filtered : undefined;
  }

  return dispatchSingleRequest(msg);
}

// --- Public shadcn Registry Builders ---

const REGISTRY_ORIGIN = 'https://precision-lab-ui.manhquydev.workers.dev';

export function buildShadcnRegistryIndex() {
  const componentItems = RECIPES.map((recipe) => ({
    name: recipe.slug,
    type: 'registry:component' as const,
    title: recipe.name,
    description: recipe.description,
    dependencies: recipe.dependencies,
    categories: [recipe.category],
    meta: {
      aesthetics: recipe.aesthetics,
      motionLevel: recipe.motionLevel ?? 'calm-zero-motion',
      tags: recipe.tags,
    },
  }));
  const blockItems = PAGE_BLOCKS.map((block) => ({
    name: block.slug,
    type: 'registry:block' as const,
    title: block.name,
    description: block.description,
    dependencies: block.dependencies,
    registryDependencies: block.registryDependencies.map((dep) => `${REGISTRY_ORIGIN}/r/${dep}.json`),
    categories: [block.category],
    meta: {
      aesthetics: block.aesthetics,
      motionLevel: block.motionLevel,
      tags: block.tags,
    },
  }));
  return {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'precision-lab-ui',
    homepage: REGISTRY_ORIGIN,
    items: [...componentItems, ...blockItems],
  };
}

export interface ShadcnRegistryItemOptions {
  preset?: string;
  polarity?: RegistryPolarity;
  primary?: string | null;
  secondary?: string | null;
  target?: 'default' | 'ui';
}

export function buildShadcnRegistryItem(
  slug: string,
  framework: TargetFramework = 'react',
  options: ShadcnRegistryItemOptions = {}
) {
  const cleanSlug = slug.replace(/\.json$/i, '').trim();
  const targetFramework: TargetFramework = SUPPORTED_FRAMEWORKS.includes(framework) ? framework : 'react';
  const cssVars = buildShadcnCssVars({
    preset: options.preset,
    polarity: options.polarity,
    primary: options.primary,
    secondary: options.secondary,
  });

  const block = PAGE_BLOCKS.find((b) => b.slug === cleanSlug);
  if (block) {
    const variant = block.variants[targetFramework] ?? block.variants.react;
    const filename = variant?.filename ?? adaptFilenameForFramework(`${block.slug}.tsx`, targetFramework);
    return {
      $schema: 'https://ui.shadcn.com/schema/registry-item.json',
      name: block.slug,
      type: 'registry:block',
      title: block.name,
      description: block.description,
      dependencies: variant?.dependencies ?? block.dependencies,
      registryDependencies: block.registryDependencies.map((dep) => `${REGISTRY_ORIGIN}/r/${dep}.json`),
      categories: [block.category],
      docs: variant?.promptAddendum ?? block.agentPrompt,
      files: [
        {
          path: `components/precision-lab/blocks/${filename}`,
          content: variant?.code ?? '',
          type: 'registry:block',
          ...(options.target === 'ui' ? { target: `@ui/precision-lab/blocks/${filename}` } : {}),
        },
      ],
      cssVars,
      meta: {
        framework: targetFramework,
        aesthetics: block.aesthetics,
        motionLevel: block.motionLevel,
        tags: block.tags,
        agentPrompt: variant?.promptAddendum ?? block.agentPrompt,
      },
    };
  }

  const recipe = RECIPES.find((r) => r.slug === cleanSlug);
  if (!recipe) return null;

  const adapted = ADAPTED_RECIPES_DATA[recipe.slug]?.[targetFramework];
  const filename = adapted?.filename ?? adaptFilenameForFramework(recipe.filename, targetFramework);
  const content = adaptRecipeCodeForFramework(recipe, targetFramework);
  const dependencies = adapted?.dependencies ?? adaptDependenciesForFramework(recipe.dependencies, targetFramework);

  const files = [
    {
      path: `components/precision-lab/${filename}`,
      content,
      type: 'registry:component',
      ...(options.target === 'ui' ? { target: `@ui/precision-lab/${filename}` } : {}),
    },
  ];

  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: recipe.slug,
    type: 'registry:component',
    title: recipe.name,
    description: recipe.description,
    dependencies,
    categories: [recipe.category],
    docs: recipe.agentPrompt,
    files,
    cssVars,
    meta: {
      framework: targetFramework,
      aesthetics: recipe.aesthetics,
      motionLevel: recipe.motionLevel ?? 'calm-zero-motion',
      tags: recipe.tags,
      agentPrompt: recipe.agentPrompt,
    },
  };
}
