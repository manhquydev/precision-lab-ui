import {
  DESIGN_TEMPLATE_MD,
  INTERACTION_BLUEPRINTS_DATA,
  MCP_PROMPTS_META,
  MCP_RESOURCES_META,
  PRECISION_MODERN_UI_CSS,
  PRECISION_TOKENS_CSS,
  RECIPES,
  REFERENCES,
  REGISTRY_JSON_RAW,
  SKILL_VERSION,
  TERMINOLOGY_DATA,
  type InteractionBlueprint,
} from '@/generated/content';
import { auditContent } from '@/lib/audit-engine';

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
  `Precision Lab UI v${SKILL_VERSION} Edge MCP server (12 tools): recommended workflow: ` +
  'lookup_ui_terminology -> synthesize_design_direction -> compile_dtcg_tokens -> search_pattern_registry -> get_design_tokens / scaffold_design_system(dryRun=true) -> ' +
  'get_interaction_blueprint -> get_component_recipe -> audit_ui_code(content) / audit_ux_surface(content).';

const PRESETS = {
  'a4-duo': {
    primary: '#0069FF',
    secondary: '#047857',
    primaryDark: '#3387FF',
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
const DEVICE_NAMES = ['iphone-se', 'iphone-15', 'iphone-15-pro-max', 'pixel-7', 'mobile', 'desktop'];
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
    title: 'Get Precision Lab Design Tokens',
    description:
      'Generate Obsidian Dark & Crisp Light CSS tokens and DESIGN.md content from a preset or custom primary/secondary hex colors without writing files.',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      properties: {
        preset: {
          type: 'string',
          enum: PRESET_NAMES,
          default: 'a4-duo',
          description: 'Color preset name.',
        },
        primary: {
          type: 'string',
          description: 'Optional light-mode primary hex color (#RGB or #RRGGBB).',
        },
        secondary: {
          type: 'string',
          description: 'Optional light-mode secondary hex color (#RGB or #RRGGBB).',
        },
        brand: {
          type: 'string',
          default: 'Precision Lab',
          description: 'Brand or product name for DESIGN.md.',
        },
      },
    },
    outputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      required: ['tokens', 'tokensCss', 'designDoc'],
      properties: {
        tokens: { type: 'object' },
        tokensCss: { type: 'string' },
        designDoc: { type: 'string' },
      },
    },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'scaffold_design_system',
    title: 'Scaffold Precision Lab Design System',
    description:
      'Preview (dryRun=true) or write precision-tokens.css, precision-modern-ui.css, and DESIGN.md into a target directory with path-traversal protection.',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      properties: {
        brand: { type: 'string', default: 'Precision Lab', description: 'Brand or product name for DESIGN.md.' },
        preset: { type: 'string', enum: PRESET_NAMES, default: 'a4-duo', description: 'Color preset name.' },
        primary: { type: 'string', description: 'Optional light-mode primary hex color (#RGB or #RRGGBB).' },
        secondary: { type: 'string', description: 'Optional light-mode secondary hex color (#RGB or #RRGGBB).' },
        outDir: { type: 'string', default: '.', description: 'Output directory for CSS files (no ".." traversal allowed).' },
        designDocPath: { type: 'string', description: 'Optional output path for DESIGN.md (defaults to <outDir>/DESIGN.md).' },
        dryRun: { type: 'boolean', default: true, description: 'When true (default), return planned outputs without writing files.' },
      },
    },
    outputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      required: ['dryRun', 'tokens', 'files'],
      properties: {
        dryRun: { type: 'boolean' },
        tokens: { type: 'object' },
        files: { type: 'array' },
      },
    },
    annotations: { readOnlyHint: false, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'audit_ui_code',
    title: 'Audit UI Code (Static)',
    description:
      'Run all 15 Precision Lab UI static rules on a directory/file or inline content.',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      properties: {
        targetPath: { type: 'string', description: 'File or directory path to audit (mutually exclusive with content).' },
        content: { type: 'string', description: 'Inline UI source code to audit (mutually exclusive with targetPath).' },
        filename: { type: 'string', default: 'component.tsx', description: 'Virtual filename with extension when auditing inline content.' },
        strict: { type: 'boolean', default: false, description: 'When true, warnings also cause passed=false.' },
      },
    },
    outputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      required: ['mode', 'scannedFiles', 'errors', 'warnings', 'passed', 'strict', 'findings'],
      properties: {
        mode: { type: 'string', enum: ['path', 'content'] },
        scannedFiles: { type: 'integer' },
        errors: { type: 'integer' },
        warnings: { type: 'integer' },
        passed: { type: 'boolean' },
        strict: { type: 'boolean' },
        findings: { type: 'array' },
      },
    },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'get_component_recipe',
    title: 'Get Component Recipe or Reference',
    description:
      'List or retrieve any of the 15 Precision Lab UI React/Tailwind v4 component recipes or 13 Markdown design references.',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      required: ['kind'],
      properties: {
        kind: { type: 'string', enum: ['recipe', 'reference'], description: 'Whether to read from component recipes (.tsx) or design references (.md).' },
        name: { type: 'string', description: 'Optional recipe or reference slug (omit to list all available items).' },
      },
    },
    outputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      required: ['kind'],
      properties: {
        kind: { type: 'string', enum: ['recipe', 'reference'] },
        name: { type: 'string' },
        filename: { type: 'string' },
        content: { type: 'string' },
        items: { type: 'array' },
      },
    },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'audit_live_ui',
    title: 'Audit Live UI (Playwright)',
    description:
      'Run live multi-device and multi-route DOM/computed-style checks against a running URL via opt-in Playwright (local stdio MCP / CLI).',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      required: ['url'],
      properties: {
        url: { type: 'string', description: 'HTTP or HTTPS URL of the running UI to audit.' },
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
    outputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      required: ['status'],
      properties: { status: { type: 'string' }, message: { type: 'string' } },
    },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'audit_ux_surface',
    title: 'Audit UX & 3D Interaction Surface',
    description:
      'Run all 15 static rules plus deep UX/3D/interaction heuristics and return a UX score, remediation, and suggestedPatches.',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      properties: {
        targetPath: { type: 'string', description: 'File or directory path to audit (mutually exclusive with content).' },
        content: { type: 'string', description: 'Inline UI source code to audit (mutually exclusive with targetPath).' },
        filename: { type: 'string', default: 'component.tsx', description: 'Virtual filename with extension when auditing inline content.' },
        strict: { type: 'boolean', default: false, description: 'When true, warnings also cause passed=false.' },
      },
    },
    outputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      required: ['mode', 'scannedFiles', 'uxScore', 'errors', 'warnings', 'passed', 'strict', 'findings', 'remediation', 'suggestedPatches'],
      properties: {
        mode: { type: 'string', enum: ['path', 'content'] },
        scannedFiles: { type: 'integer' },
        uxScore: { type: 'integer' },
        errors: { type: 'integer' },
        warnings: { type: 'integer' },
        passed: { type: 'boolean' },
        strict: { type: 'boolean' },
        findings: { type: 'array' },
        remediation: { type: 'array', items: { type: 'string' } },
        suggestedPatches: { type: 'array', items: { type: 'object' } },
      },
    },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'scaffold_mobile_qa',
    title: 'Scaffold Multi-Device Mobile QA Suite',
    description:
      'Generate parameterized playwright.mobile.config.ts and e2e/mobile-ux-audit.spec.ts (local stdio MCP / CLI).',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      properties: {
        baseUrl: { type: 'string', default: 'http://127.0.0.1:3000' },
        routes: { type: 'array', items: { type: 'string' }, default: ['/', '/about', '/contact'] },
        outDir: { type: 'string', default: '.' },
        dryRun: { type: 'boolean', default: true },
      },
    },
    outputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      required: ['status'],
      properties: { status: { type: 'string' }, message: { type: 'string' } },
    },
    annotations: { readOnlyHint: false, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'get_interaction_blueprint',
    title: 'Get Interaction & UX Blueprint',
    description:
      'Return a structured UX, 3D, or Modern Web Baseline architectural blueprint for a target surface.',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      required: ['surface'],
      properties: {
        surface: { type: 'string', enum: BLUEPRINT_SURFACES, description: 'Target interaction surface blueprint.' },
      },
    },
    outputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      required: ['surface', 'title', 'summary', 'architecture', 'cssPrimitives', 'a11yAndMotion', 'antiPatterns', 'verificationChecklist'],
      properties: {
        surface: { type: 'string' },
        title: { type: 'string' },
        summary: { type: 'string' },
        architecture: { type: 'array', items: { type: 'string' } },
        cssPrimitives: { type: 'array', items: { type: 'string' } },
        a11yAndMotion: { type: 'array', items: { type: 'string' } },
        antiPatterns: { type: 'array', items: { type: 'string' } },
        verificationChecklist: { type: 'array', items: { type: 'string' } },
      },
    },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'synthesize_design_direction',
    title: 'Synthesize Creative Design Direction',
    description:
      'Generate a bespoke, anti-cookie-cutter design direction (aesthetic archetype, layout grammar, motion archetype, OKLCH dual-polarity palette, auto-contrast foreground tokens, WCAG/APCA contrast report, CSS custom properties, W3C DTCG JSON, and bespoke DESIGN.md).',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      properties: {
        brand: { type: 'string', default: 'Precision Lab' },
        domain: { type: 'string', default: 'developer-platform' },
        aesthetic: { type: 'string', enum: AESTHETIC_NAMES, default: 'swiss-editorial' },
        hue: { type: 'number', minimum: 0, maximum: 360 },
        secondaryHue: { type: 'number', minimum: 0, maximum: 360 },
        polarity: { type: 'string', enum: ['dark-first', 'light-first', 'dual-polarity'], default: 'dark-first' },
        layoutGrammar: { type: 'string', enum: LAYOUT_NAMES },
        motionArchetype: { type: 'string', enum: MOTION_NAMES },
      },
    },
    outputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      required: ['direction', 'palette', 'contrastReport', 'cssTokens', 'dtcgTokens', 'designMd', 'invariantLaws', 'antiCookieCutterNotes'],
      properties: {
        direction: { type: 'object' },
        palette: { type: 'object' },
        contrastReport: { type: 'object' },
        cssTokens: { type: 'string' },
        dtcgTokens: { type: 'object' },
        designMd: { type: 'string' },
        invariantLaws: { type: 'array', items: { type: 'string' } },
        antiCookieCutterNotes: { type: 'array', items: { type: 'string' } },
      },
    },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'search_pattern_registry',
    title: 'Search Pattern Registry',
    description:
      'Search the 15 Precision Lab UI pattern recipes in registry.json by query, category, or aesthetic archetype, returning stack-agnostic agent prompts formatted for the target agent and optional framework-adapted code (react, vue, svelte, web-components).',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      properties: {
        query: { type: 'string', description: 'Optional keyword to match against slug, name, description, or tags.' },
        category: { type: 'string', enum: ['ai-agent', 'controls', 'motion-3d', 'editorial-ops'] },
        aesthetic: { type: 'string', enum: AESTHETIC_NAMES },
        targetAgent: { type: 'string', enum: [...TARGET_AGENTS], default: 'generic' },
        framework: { type: 'string', enum: [...SUPPORTED_FRAMEWORKS], default: 'react' },
        includeCode: { type: 'boolean', default: false },
      },
    },
    outputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      required: ['version', 'targetAgent', 'framework', 'totalMatches', 'items'],
      properties: {
        version: { type: 'string' },
        targetAgent: { type: 'string' },
        framework: { type: 'string', enum: [...SUPPORTED_FRAMEWORKS] },
        totalMatches: { type: 'integer' },
        items: { type: 'array' },
      },
    },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'compile_dtcg_tokens',
    title: 'Compile W3C DTCG 2025.10 Design Tokens',
    description:
      'Bidirectionally compile W3C DTCG 2025.10 JSON, Tailwind v4 @theme CSS, and DESIGN.md token matrices with WCAG AA & APCA Lc contrast verification.',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      properties: {
        inputFormat: {
          type: 'string',
          enum: ['dtcg', 'css', 'design-md'],
          description: 'Canonical source format: dtcg, css, or design-md (used with content).',
        },
        content: {
          type: 'string',
          description: 'Source token document string (JSON for dtcg, CSS for css, Markdown for design-md).',
        },
        outputFormats: {
          type: 'array',
          items: { type: 'string', enum: ['dtcg', 'css', 'design-md'] },
          default: ['css', 'dtcg', 'design-md'],
          description: 'Target output formats to emit.',
        },
        sourceFormat: {
          type: 'string',
          enum: ['auto', 'dtcg', 'css', 'design-md'],
          default: 'auto',
          description: 'Optional alias input format; defaults to auto-detecting from dtcgTokens/css/designMd.',
        },
        targetFormat: {
          type: 'string',
          enum: ['all', 'dtcg', 'css', 'design-md'],
          default: 'all',
          description: 'Optional alias output target format.',
        },
        dtcgTokens: {
          type: 'object',
          description: 'W3C DTCG JSON token object (with $value/$type leaves).',
        },
        css: {
          type: 'string',
          description: 'Tailwind v4 CSS (@theme / :root / .light custom properties).',
        },
        designMd: {
          type: 'string',
          description: 'DESIGN.md markdown specification containing color and token definitions.',
        },
        brand: {
          type: 'string',
          default: 'Precision Lab',
          description: 'Brand name used when generating DESIGN.md or DTCG metadata.',
        },
      },
    },
    outputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      required: [
        'brand',
        'inputFormat',
        'outputFormats',
        'outputs',
        'contrastReport',
        'sourceFormat',
        'targetFormat',
        'dtcgTokens',
        'cssTokens',
        'designMd',
        'tokenCount',
      ],
      properties: {
        brand: { type: 'string' },
        inputFormat: { type: 'string', enum: ['dtcg', 'css', 'design-md'] },
        outputFormats: { type: 'array', items: { type: 'string', enum: ['dtcg', 'css', 'design-md'] } },
        outputs: {
          type: 'object',
          properties: {
            css: { type: 'string' },
            dtcg: { type: 'object' },
            designMd: { type: 'string' },
          },
        },
        sourceFormat: { type: 'string', enum: ['dtcg', 'css', 'design-md'] },
        targetFormat: { type: 'string', enum: ['all', 'dtcg', 'css', 'design-md'] },
        dtcgTokens: { type: 'object' },
        cssTokens: { type: 'string' },
        designMd: { type: 'string' },
        contrastReport: {
          type: 'object',
          required: ['passed', 'checks'],
          properties: {
            passed: { type: 'boolean' },
            checks: { type: 'array' },
          },
        },
        tokenCount: { type: 'integer' },
      },
    },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'lookup_ui_terminology',
    title: 'Lookup UI Terminology & Discipline Atlas',
    description:
      'Reverse-lookup canonical UI/UX/IA/IxD/A11y/AX component names from casual English or Vietnamese descriptions (diacritic-insensitive), filter by category or discipline, and inspect disambiguation matrices.',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      properties: {
        query: {
          type: 'string',
          description:
            'Casual English or Vietnamese description, slug, or canonical name (diacritic-insensitive, e.g. "nut bam quay lai dau trang" or "small popup that fades away").',
        },
        category: {
          type: 'string',
          description:
            'Optional term category filter (e.g. navigation, feedback, overlays, actions, inputs, layout, disclosure, data-display).',
        },
        discipline: {
          type: 'string',
          description:
            'Optional discipline ID filter (e.g. ui, ux, ia, ixd, a11y, ax, design-tokens, visual-hierarchy, laws-of-ux, motion, content-design, performance-ux, dx).',
        },
        comparePair: {
          type: 'string',
          description:
            'Optional disambiguation pair ID or slug (e.g. "toast-vs-snackbar-vs-banner" or "tooltip-vs-popover-vs-dialog").',
        },
        slug: {
          type: 'string',
          description: 'Exact term slug to retrieve (e.g. "toast", "scroll-spy-toc", "status-pill").',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 50,
          default: 8,
          description: 'Maximum number of matched terms to return (default: 8).',
        },
      },
    },
    outputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      required: ['query', 'version', 'totalTerms', 'totalMatches', 'matches', 'disambiguations', 'disciplines'],
      properties: {
        query: { type: 'string' },
        version: { type: 'string' },
        totalTerms: { type: 'integer' },
        totalMatches: { type: 'integer' },
        matches: {
          type: 'array',
          items: {
            type: 'object',
            required: [
              'canonicalName',
              'slug',
              'category',
              'disciplines',
              'casualPhrases',
              'casualPhrasesVi',
              'summary',
              'summaryVi',
              'confusedWith',
              'whenToUse',
              'avoidWhen',
              'a11yNotes',
              'aiPrompt',
              'recipeSlug',
              'blueprintSurface',
              'matchScore',
            ],
            properties: {
              canonicalName: { type: 'string' },
              slug: { type: 'string' },
              category: { type: 'string' },
              disciplines: { type: 'array', items: { type: 'string' } },
              casualPhrases: { type: 'array', items: { type: 'string' } },
              casualPhrasesVi: { type: 'array', items: { type: 'string' } },
              summary: { type: 'string' },
              summaryVi: { type: 'string' },
              confusedWith: { type: 'array', items: { type: 'string' } },
              whenToUse: { type: 'string' },
              avoidWhen: { type: 'string' },
              a11yNotes: { type: 'string' },
              aiPrompt: { type: 'string' },
              recipeSlug: { type: 'string' },
              blueprintSurface: { type: 'string' },
              matchScore: { type: 'number' },
            },
          },
        },
        disambiguations: { type: 'array' },
        disciplines: { type: 'array' },
      },
    },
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

function resolveTokens(opts: {
  brand: string;
  preset: string;
  primary: string | null;
  secondary: string | null;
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
  out = replaceMarkedBlock(out, 'precision-lab-brand', [
    `--color-brand-primary: ${tokens.primary.toLowerCase()};`,
    `--color-brand-secondary: ${tokens.secondary.toLowerCase()};`,
    `--color-brand-primary-dark: ${tokens.primaryDark.toLowerCase()};`,
    `--color-brand-secondary-dark: ${tokens.secondaryDark.toLowerCase()};`,
  ]);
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
  return out;
}

function renderDesignDoc(template: string, tokens: ReturnType<typeof resolveTokens>): string {
  const tokenMap: Record<string, string> = {
    BRAND_NAME: tokens.brand,
    PRESET_NAME: tokens.preset,
    PRIMARY_HEX: tokens.primary,
    SECONDARY_HEX: tokens.secondary,
    PRIMARY_DARK_HEX: tokens.primaryDark,
    SECONDARY_DARK_HEX: tokens.secondaryDark,
  };
  return template.replace(/\{\{([A-Z0-9_]+)\}\}/g, (full, key: string) => tokenMap[key] ?? full);
}

function synthesizeDesignDirection(options: Record<string, unknown> = {}) {
  const brand = (typeof options.brand === 'string' ? options.brand : 'Precision Lab').trim() || 'Precision Lab';
  const domain = (typeof options.domain === 'string' ? options.domain : 'developer-platform').trim() || 'developer-platform';
  const aestheticKey = (typeof options.aesthetic === 'string' ? options.aesthetic : 'swiss-editorial') as keyof typeof AESTHETIC_ARCHETYPES;
  const archetype = AESTHETIC_ARCHETYPES[aestheticKey];
  if (!archetype) {
    throw new Error(`Unknown aesthetic "${String(options.aesthetic)}". Valid aesthetics: ${AESTHETIC_NAMES.join(', ')}`);
  }

  const layoutKey = (typeof options.layoutGrammar === 'string' ? options.layoutGrammar : archetype.defaultLayout) as keyof typeof LAYOUT_GRAMMARS;
  const layout = LAYOUT_GRAMMARS[layoutKey];
  if (!layout) {
    throw new Error(`Unknown layoutGrammar "${String(options.layoutGrammar)}". Valid grammars: ${LAYOUT_NAMES.join(', ')}`);
  }

  const motionKey = (typeof options.motionArchetype === 'string' ? options.motionArchetype : archetype.defaultMotion) as keyof typeof MOTION_ARCHETYPES;
  const motion = MOTION_ARCHETYPES[motionKey];
  if (!motion) {
    throw new Error(`Unknown motionArchetype "${String(options.motionArchetype)}". Valid motion archetypes: ${MOTION_NAMES.join(', ')}`);
  }

  const polarity = typeof options.polarity === 'string' ? options.polarity : 'dark-first';
  if (!['dark-first', 'light-first', 'dual-polarity'].includes(polarity)) {
    throw new Error(`Unknown polarity "${polarity}". Expected dark-first, light-first, or dual-polarity.`);
  }

  const baseHue = options.hue !== undefined && options.hue !== null ? Number(options.hue) : archetype.defaultHue;
  const secondaryHue =
    options.secondaryHue !== undefined && options.secondaryHue !== null
      ? Number(options.secondaryHue)
      : (baseHue + (archetype.defaultSecondaryHue - archetype.defaultHue) + 360) % 360;

  if (!Number.isFinite(baseHue) || !Number.isFinite(secondaryHue)) {
    throw new Error('hue and secondaryHue must be finite numbers.');
  }

  const chromaBase = 0.17 * archetype.chromaScale;
  const lightPrimary = tuneAccentForContrast(0.54, chromaBase, baseHue);
  const lightSecondary = tuneAccentForContrast(0.64, chromaBase * 0.9, secondaryHue);
  const darkPrimary = tuneAccentForContrast(0.70, chromaBase * 0.95, baseHue);
  const darkSecondary = tuneAccentForContrast(0.76, chromaBase * 0.85, secondaryHue);

  const isWarm = aestheticKey === 'warm-organic';
  const lightSurface = {
    canvas: isWarm ? '#FAF8F5' : '#FFFFFF',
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
    canvas: isWarm ? '#0E0C0A' : '#09090B',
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

  const contrastReport = {
    light: {
      bodyOnCanvas: measureContrast(lightSurface.text, lightSurface.canvas),
      mutedOnCanvas: measureContrast(lightSurface.textMuted, lightSurface.canvas),
      foregroundOnPrimary: measureContrast(lightSurface.primaryForeground, lightSurface.primary),
      foregroundOnSecondary: measureContrast(lightSurface.secondaryForeground, lightSurface.secondary),
      gradientWorstCase: {
        foreground: lightSurface.onBrandGradient,
        minWcagRatio: Number(lightGradMin.toFixed(2)),
        aaPass: lightGradMin >= 3.0,
      },
    },
    dark: {
      bodyOnCanvas: measureContrast(darkSurface.text, darkSurface.canvas),
      mutedOnCanvas: measureContrast(darkSurface.textMuted, darkSurface.canvas),
      foregroundOnPrimary: measureContrast(darkSurface.primaryForeground, darkSurface.primary),
      foregroundOnSecondary: measureContrast(darkSurface.secondaryForeground, darkSurface.secondary),
      gradientWorstCase: {
        foreground: darkSurface.onBrandGradient,
        minWcagRatio: Number(darkGradMin.toFixed(2)),
        aaPass: darkGradMin >= 3.0,
      },
    },
  };

  const cssTokens = [
    `:root, .dark, [data-theme='dark'] {`,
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
    ``,
    `:root.light, .light, [data-theme='light'] {`,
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

  const dtcgTokens = {
    $description: `${brand} (${domain}) — ${archetype.label} W3C DTCG Design Tokens`,
    color: {
      light: {
        canvas: { $value: lightSurface.canvas, $type: 'color', $description: 'Light mode page canvas' },
        elevated: { $value: lightSurface.elevated, $type: 'color', $description: 'Light mode elevated surface' },
        muted: { $value: lightSurface.muted, $type: 'color', $description: 'Light mode muted surface' },
        text: { $value: lightSurface.text, $type: 'color', $description: 'Light mode primary text' },
        border: { $value: lightSurface.border, $type: 'color', $description: 'Light mode hairline border' },
        brandPrimary: { $value: lightSurface.primary, $type: 'color', $description: 'Light mode brand primary' },
        brandSecondary: { $value: lightSurface.secondary, $type: 'color', $description: 'Light mode brand secondary' },
        brandForeground: { $value: lightSurface.primaryForeground, $type: 'color', $description: 'Auto-contrast ink on light primary' },
        onBrandGradient: { $value: lightSurface.onBrandGradient, $type: 'color', $description: 'Auto-contrast ink on light brand gradient' },
      },
      dark: {
        canvas: { $value: darkSurface.canvas, $type: 'color', $description: 'Dark mode page canvas' },
        elevated: { $value: darkSurface.elevated, $type: 'color', $description: 'Dark mode elevated surface' },
        muted: { $value: darkSurface.muted, $type: 'color', $description: 'Dark mode muted surface' },
        text: { $value: darkSurface.text, $type: 'color', $description: 'Dark mode primary text' },
        border: { $value: darkSurface.border, $type: 'color', $description: 'Dark mode hairline border' },
        brandPrimary: { $value: darkSurface.primary, $type: 'color', $description: 'Dark mode brand primary' },
        brandSecondary: { $value: darkSurface.secondary, $type: 'color', $description: 'Dark mode brand secondary' },
        brandForeground: { $value: darkSurface.primaryForeground, $type: 'color', $description: 'Auto-contrast ink on dark primary' },
        onBrandGradient: { $value: darkSurface.onBrandGradient, $type: 'color', $description: 'Auto-contrast ink on dark brand gradient' },
      },
    },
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
    ``,
    `---`,
    ``,
    `## 3. WCAG 2.2 AA & APCA Contrast Verification`,
    ``,
    `| Pair | Light WCAG / APCA | Dark WCAG / APCA | Status |`,
    `| :--- | :--- | :--- | :--- |`,
    `| Body on Canvas | ${contrastReport.light.bodyOnCanvas.wcagRatio}:1 (Lc ${contrastReport.light.bodyOnCanvas.apcaLc}) | ${contrastReport.dark.bodyOnCanvas.wcagRatio}:1 (Lc ${contrastReport.dark.bodyOnCanvas.apcaLc}) | ${contrastReport.light.bodyOnCanvas.aaPass && contrastReport.dark.bodyOnCanvas.aaPass ? 'PASS' : 'WARN'} |`,
    `| Muted on Canvas | ${contrastReport.light.mutedOnCanvas.wcagRatio}:1 (Lc ${contrastReport.light.mutedOnCanvas.apcaLc}) | ${contrastReport.dark.mutedOnCanvas.wcagRatio}:1 (Lc ${contrastReport.dark.mutedOnCanvas.apcaLc}) | ${contrastReport.light.mutedOnCanvas.aaPass && contrastReport.dark.mutedOnCanvas.aaPass ? 'PASS' : 'WARN'} |`,
    `| Foreground on Primary | ${contrastReport.light.foregroundOnPrimary.wcagRatio}:1 (Lc ${contrastReport.light.foregroundOnPrimary.apcaLc}) | ${contrastReport.dark.foregroundOnPrimary.wcagRatio}:1 (Lc ${contrastReport.dark.foregroundOnPrimary.apcaLc}) | ${contrastReport.light.foregroundOnPrimary.aaPass && contrastReport.dark.foregroundOnPrimary.aaPass ? 'PASS' : 'WARN'} |`,
    `| Foreground on Secondary | ${contrastReport.light.foregroundOnSecondary.wcagRatio}:1 (Lc ${contrastReport.light.foregroundOnSecondary.apcaLc}) | ${contrastReport.dark.foregroundOnSecondary.wcagRatio}:1 (Lc ${contrastReport.dark.foregroundOnSecondary.apcaLc}) | ${contrastReport.light.foregroundOnSecondary.aaPass && contrastReport.dark.foregroundOnSecondary.aaPass ? 'PASS' : 'WARN'} |`,
    `| Brand Gradient Worst-Case | ${contrastReport.light.gradientWorstCase.minWcagRatio}:1 | ${contrastReport.dark.gradientWorstCase.minWcagRatio}:1 | ${contrastReport.light.gradientWorstCase.aaPass && contrastReport.dark.gradientWorstCase.aaPass ? 'PASS' : 'WARN'} |`,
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
      typography: archetype.typography,
      radii: archetype.radii,
      borders: archetype.borders,
      shadowPhilosophy: archetype.shadowPhilosophy,
      motionSpec: motion,
    },
    palette: { light: lightSurface, dark: darkSurface },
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
  'raf-lifecycle-guard': 'Pause `requestAnimationFrame` loops when off-screen (`IntersectionObserver`), hidden (`visibilitychange`), or `prefers-reduced-motion` is enabled.',
  'dialog-dismiss-guard': 'Add `closedby="any"` or backdrop dismiss plus `overscroll-behavior: contain` on `<dialog>` overlays.',
  'icon-button-aria-label': 'Provide `aria-label` (or `sr-only` text) on icon-only `<button>` elements.',
  'flex-overflow-risk': `Add \`min-w-0\` on flex children containing \`<code>\`/\`${'<'}pre>\` or long unbroken text.`,
  'sticky-ancestor-overflow': 'Replace `overflow-hidden` / `overflow-x-hidden` on `html`, `body`, and layout/shell wrappers with `overflow-x-clip` so `position: sticky` rails stay pinned.',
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
};

interface UxFinding {
  file: string;
  line: number;
  rule: string;
  severity: 'error' | 'warn';
  message: string;
}

function collectUxHeuristics(filePath: string, content: string): UxFinding[] {
  const findings: UxFinding[] = [];
  const lastDot = filePath.lastIndexOf('.');
  const ext = lastDot === -1 ? '' : filePath.slice(lastDot).toLowerCase();
  if (ext === '.css') return findings;

  const lines = content.split(/\r?\n/);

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

  const buttonBlockRe = /<button\b([\s\S]*?)>([\s\S]*?)<\/button>/gi;
  let btnMatch: RegExpExecArray | null;
  while ((btnMatch = buttonBlockRe.exec(content)) !== null) {
    const attrs = btnMatch[1] || '';
    const inner = btnMatch[2] || '';
    const hasAccessibleName = /\b(aria-label|aria-labelledby|title)\s*=/.test(attrs) || /\bsr-only\b/.test(inner);
    if (hasAccessibleName) continue;
    const strippedText = inner.replace(/<[^>]+>/g, '').replace(/\{[^}]*\}/g, '').trim();
    const hasIconChild = /<(?:svg|[A-Z][A-Za-z0-9]*Icon)\b/.test(inner);
    if (hasIconChild && strippedText.length === 0) {
      const line = content.slice(0, btnMatch.index).split(/\r?\n/).length;
      findings.push({
        file: filePath,
        line,
        rule: 'icon-button-aria-label',
        severity: 'error',
        message: 'Icon-only `<button>` is missing `aria-label`, `aria-labelledby`, or `.sr-only` text.',
      });
    }
  }

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/\bflex\b/.test(line) && !/\bflex-col\b/.test(line)) {
      const windowSlice = lines.slice(i, Math.min(lines.length, i + 6)).join('\n');
      if (/<(?:code|pre)\b/.test(windowSlice) && !/\bmin-w-0\b/.test(windowSlice)) {
        findings.push({
          file: filePath,
          line: i + 1,
          rule: 'flex-overflow-risk',
          severity: 'warn',
          message: `Flex row containing \`<code>\`/\`${'<'}pre>\` lacks \`min-w-0\`, risking horizontal overflow on narrow screens.`,
        });
      }
    }
  }

  const hasSticky = /\bsticky\b|position\s*:\s*sticky/.test(content);
  const hasOverflowClip = /\boverflow-(?:x-)?clip\b/.test(content);
  if (hasSticky && !hasOverflowClip) {
    const layoutHintRe = /\b(?:html|body|main|app|shell|layout|wrapper|container|min-h-|max-w-|flex|grid)\b/i;
    const stickyOverflowLine = lines.findIndex((l) => {
      if (/\boverflow-x-hidden\b/.test(l)) return true;
      if (/\boverflow-hidden\b/.test(l) && layoutHintRe.test(l) && !/\brounded-/.test(l)) return true;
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

  return findings;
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

  let tokens;
  try {
    tokens = resolveTokens({
      brand,
      preset,
      primary: (args.primary as string | undefined) ?? null,
      secondary: (args.secondary as string | undefined) ?? null,
    });
  } catch (err) {
    return toolError(err instanceof Error ? err.message : String(err));
  }

  const tokensCss = generateTokensCss(PRECISION_TOKENS_CSS, tokens);
  const designDoc = renderDesignDoc(DESIGN_TEMPLATE_MD, tokens);
  const summary =
    `Generated tokens for "${tokens.brand}" (preset: ${tokens.preset}):\n` +
    `- Light duo: ${tokens.primary} -> ${tokens.secondary}\n` +
    `- Dark duo: ${tokens.primaryDark} -> ${tokens.secondaryDark}`;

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
  if (!dryRun) {
    return localOnlyResponse(
      'scaffold_design_system(dryRun=false)',
      `node skills/precision-lab-ui/scripts/init-tokens.mjs --brand "${brand}" --preset ${preset} --out ${outDirRaw}`
    );
  }

  let tokens;
  try {
    tokens = resolveTokens({
      brand,
      preset,
      primary: (args.primary as string | undefined) ?? null,
      secondary: (args.secondary as string | undefined) ?? null,
    });
  } catch (err) {
    return toolError(err instanceof Error ? err.message : String(err));
  }

  const baseOut = outDirRaw.replace(/\/+$/, '') || '.';
  const designDocPath = typeof args.designDocPath === 'string' ? args.designDocPath : `${baseOut}/DESIGN.md`;
  const customTokensCss = generateTokensCss(PRECISION_TOKENS_CSS, tokens);
  const customDesignDoc = renderDesignDoc(DESIGN_TEMPLATE_MD, tokens);

  const encoder = new TextEncoder();
  const files = [
    { path: `${baseOut}/precision-tokens.css`, bytes: encoder.encode(customTokensCss).length },
    { path: `${baseOut}/precision-modern-ui.css`, bytes: encoder.encode(PRECISION_MODERN_UI_CSS).length },
    { path: designDocPath, bytes: encoder.encode(customDesignDoc).length },
  ];

  const text =
    `Dry-run plan for "${tokens.brand}" (${tokens.preset}):\n` +
    files.map((f) => `- ${f.path} (${f.bytes} bytes)`).join('\n');

  return toolSuccess(text, {
    dryRun: true,
    tokens,
    files,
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

  if (typeof args.content !== 'string') return toolError('Invalid parameter "content": expected string.');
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

  if (typeof args.content !== 'string') return toolError('Invalid parameter "content": expected string.');
  const filename = args.filename ?? 'component.tsx';
  if (typeof filename !== 'string' || hasPathTraversal(filename)) {
    return toolError('Invalid parameter "filename": path traversal is not allowed.');
  }

  const baseInline = auditContent(args.content, filename);
  const findings = [...baseInline.findings, ...collectUxHeuristics(filename, args.content)].sort(
    (a, b) => a.line - b.line
  );
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warn').length;
  const passed = strict ? errors === 0 && warnings === 0 : errors === 0;
  const uxScore = Math.max(0, 100 - errors * 15 - warnings * 5);
  const remediation = Array.from(new Set(findings.map((f) => UX_REMEDIATION[f.rule]).filter(Boolean)));
  const suggestedPatches: SuggestedPatch[] = findings.map((f) => {
    const patchMeta = UX_PATCH_EXAMPLES[f.rule] ?? {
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

  const text =
    `UX surface audit (content, 1 file(s)): score=${uxScore}/100, ` +
    `${errors} error(s), ${warnings} warning(s) [${passed ? 'PASS' : 'FAIL'}].`;

  return toolSuccess(text, {
    mode: 'content',
    scannedFiles: 1,
    uxScore,
    errors,
    warnings,
    passed,
    strict,
    findings,
    remediation,
    suggestedPatches,
  });
}

function handleGetComponentRecipe(rawArgs: unknown) {
  const args = assertObjectArgs(rawArgs);
  const kind = args.kind;
  if (kind !== 'recipe' && kind !== 'reference') {
    return toolError('Invalid parameter "kind": expected "recipe" or "reference".');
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

function handleSynthesizeDesignDirection(rawArgs: unknown) {
  const args = assertObjectArgs(rawArgs);
  try {
    const result = synthesizeDesignDirection(args);
    const summary =
      `Synthesized "${result.direction.brand}" (${result.direction.aestheticLabel} + ${result.direction.layoutLabel} + ${result.direction.motionLabel}):\n` +
      `- Light primary: ${result.palette.light.primary} (fg ${result.palette.light.primaryForeground})\n` +
      `- Dark primary: ${result.palette.dark.primary} (fg ${result.palette.dark.primaryForeground})`;
    return toolSuccess(summary, result);
  } catch (err) {
    return toolError(err instanceof Error ? err.message : String(err));
  }
}

function normalizeColorValue(raw: string): string | null {
  const trimmed = raw.trim();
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
  return null;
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
    primary: '#3387FF',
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

function readDtcgLeafValue(node: unknown): string | null {
  if (!node || typeof node !== 'object') return null;
  const val = (node as Record<string, unknown>).$value;
  return typeof val === 'string' ? val : null;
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

function parseDtcgIntoModel(dtcg: Record<string, unknown>, brandFallback: string) {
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
        if (!raw) continue;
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

  if (colorGroup.light || colorGroup.dark) {
    applyGroup(colorGroup.light, light, () => { lightExplicitFg = true; }, () => { lightExplicitGrad = true; });
    applyGroup(colorGroup.dark, dark, () => { darkExplicitFg = true; }, () => { darkExplicitGrad = true; });
  } else {
    applyGroup(colorGroup, dark, () => { darkExplicitFg = true; }, () => { darkExplicitGrad = true; });
  }

  const radiusGroup = (dtcg.radius && typeof dtcg.radius === 'object' ? dtcg.radius : {}) as Record<string, unknown>;
  const radii = {
    sm: readDtcgLeafValue(radiusGroup.sm) ?? '0.25rem',
    md: readDtcgLeafValue(radiusGroup.md) ?? '0.375rem',
    lg: readDtcgLeafValue(radiusGroup.lg) ?? '0.5rem',
  };

  const typoGroup = (dtcg.typography && typeof dtcg.typography === 'object' ? dtcg.typography : {}) as Record<string, unknown>;
  const typography = {
    display: readDtcgLeafValue(typoGroup.display) ?? "'Space Grotesk', 'Inter', system-ui, sans-serif",
    body: readDtcgLeafValue(typoGroup.body) ?? "'Inter', system-ui, sans-serif",
    mono: readDtcgLeafValue(typoGroup.mono) ?? "'JetBrains Mono', monospace",
  };

  const desc = typeof dtcg.$description === 'string' ? dtcg.$description : '';
  const brandMatch = desc.match(/^([^—(]+)/);
  const brand = brandMatch ? brandMatch[1].trim() || brandFallback : brandFallback;

  return {
    brand,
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
    const isLight = /\.light\b|data-theme\s*=\s*['"]light['"]/i.test(selector);
    const isTheme = selector.includes('@theme');
    const target = isLight ? light : dark;

    const propRe = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;
    let propMatch: RegExpExecArray | null;
    while ((propMatch = propRe.exec(body)) !== null) {
      const name = propMatch[1].toLowerCase();
      const val = propMatch[2].trim();

      if (isTheme) {
        if (name === '--radius-sm') radii.sm = val;
        if (name === '--radius-md') radii.md = val;
        if (name === '--radius-lg') radii.lg = val;
        if (name === '--font-display') typography.display = val;
        if (name === '--font-sans') typography.body = val;
        if (name === '--font-mono') typography.mono = val;
      }

      const hex = normalizeColorValue(val);
      if (!hex) continue;
      if (name === '--surface-canvas') target.canvas = hex;
      else if (name === '--surface-elevated') target.elevated = hex;
      else if (name === '--surface-muted') target.muted = hex;
      else if (name === '--text-primary') target.text = hex;
      else if (name === '--text-muted') target.textMuted = hex;
      else if (name === '--border-hairline') target.border = hex;
      else if (name === '--brand-primary' || name === '--color-brand-primary') target.primary = hex;
      else if (name === '--brand-secondary' || name === '--color-brand-secondary') target.secondary = hex;
      else if (name === '--brand-foreground') {
        target.primaryForeground = hex;
        if (isLight) lightExplicitFg = true;
        else darkExplicitFg = true;
      } else if (name === '--on-brand-gradient') {
        target.onBrandGradient = hex;
        if (isLight) lightExplicitGrad = true;
        else darkExplicitGrad = true;
      }
    }
  }

  return {
    brand: brandFallback,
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

  const headingMatch = designMd.match(/^#\s+([^\n—]+)/m);
  const brand = headingMatch ? headingMatch[1].trim() || brandFallback : brandFallback;

  const assignTokenValue = (tokenName: string, target: ReturnType<typeof defaultPolaritySurface>, polarity: 'light' | 'dark', val: string) => {
    const t = tokenName.toLowerCase();
    if (t.includes('--brand-foreground') || t.includes('primaryforeground') || t.includes('brandforeground')) {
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
    // Support markdown table rows: | `--token` | `#light` | `#dark` |
    if (line.trim().startsWith('|')) {
      const cells = line
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);
      if (cells.length >= 3) {
        const tokenCell = cells[0].replace(/`/g, '').trim();
        const lightColor = normalizeColorValue(cells[1].replace(/`/g, '').trim());
        const darkColor = normalizeColorValue(cells[2].replace(/`/g, '').trim());
        if (lightColor) assignTokenValue(tokenCell, light, 'light', lightColor);
        if (darkColor) assignTokenValue(tokenCell, dark, 'dark', darkColor);
        continue;
      }
    }

    const colorMatches = line.match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b|oklch\([^)]+\)/gi);
    if (!colorMatches || colorMatches.length === 0) continue;
    const lower = line.toLowerCase();
    const isLightLine = lower.includes('light') && !lower.includes('dark');
    const isDarkLine = lower.includes('dark') && !lower.includes('light');
    const targets: Array<{ surface: ReturnType<typeof defaultPolaritySurface>; polarity: 'light' | 'dark' }> = isLightLine
      ? [{ surface: light, polarity: 'light' }]
      : isDarkLine
        ? [{ surface: dark, polarity: 'dark' }]
        : [
            { surface: dark, polarity: 'dark' },
            { surface: light, polarity: 'light' },
          ];

    const firstHex = normalizeColorValue(colorMatches[0]);
    if (!firstHex) continue;

    for (const { surface, polarity } of targets) {
      assignTokenValue(lower, surface, polarity, firstHex);
    }
  }

  return {
    brand,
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

function handleCompileDtcgTokens(rawArgs: unknown) {
  const args = assertObjectArgs(rawArgs);
  const DTCG_OUT_FORMATS = ['css', 'dtcg', 'design-md'] as const;
  const explicitBrand = typeof args.brand === 'string' && args.brand.trim() ? args.brand.trim() : '';
  const brand = explicitBrand || 'Precision Lab';

  const hasCanonicalInput = args.inputFormat !== undefined || args.content !== undefined;
  let resolvedSource: 'dtcg' | 'css' | 'design-md';
  let model: ReturnType<typeof parseDtcgIntoModel>;

  if (hasCanonicalInput) {
    if (typeof args.inputFormat !== 'string' || !['dtcg', 'css', 'design-md'].includes(args.inputFormat)) {
      return toolError('Invalid parameter "inputFormat": expected one of dtcg, css, design-md.');
    }
    if (typeof args.content !== 'string' || !args.content.trim()) {
      return toolError('Invalid parameter "content": expected non-empty string.');
    }
    resolvedSource = args.inputFormat as 'dtcg' | 'css' | 'design-md';
    if (resolvedSource === 'dtcg') {
      let parsed: unknown;
      try {
        parsed = JSON.parse(args.content);
      } catch (err) {
        return toolError(`Invalid JSON in "content": ${(err as Error).message}`);
      }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return toolError('Invalid parameter "content": expected JSON object for inputFormat "dtcg".');
      }
      model = parseDtcgIntoModel(parsed as Record<string, unknown>, brand);
    } else if (resolvedSource === 'css') {
      model = parseCssIntoModel(args.content, brand);
    } else {
      model = parseDesignMdIntoModel(args.content, brand);
    }
  } else {
    const sourceFormatArg = String(args.sourceFormat ?? 'auto');
    if (!['auto', 'dtcg', 'css', 'design-md'].includes(sourceFormatArg)) {
      return toolError('Invalid parameter "sourceFormat": expected auto, dtcg, css, or design-md.');
    }
    if (sourceFormatArg === 'auto') {
      if (args.dtcgTokens && typeof args.dtcgTokens === 'object') resolvedSource = 'dtcg';
      else if (typeof args.css === 'string' && args.css.trim()) resolvedSource = 'css';
      else if (typeof args.designMd === 'string' && args.designMd.trim()) resolvedSource = 'design-md';
      else return toolError('Provide "inputFormat" + "content", or one of "dtcgTokens", "css", or "designMd" to compile.');
    } else {
      resolvedSource = sourceFormatArg as 'dtcg' | 'css' | 'design-md';
    }

    if (resolvedSource === 'dtcg') {
      if (!args.dtcgTokens || typeof args.dtcgTokens !== 'object' || Array.isArray(args.dtcgTokens)) {
        return toolError('Invalid parameter "dtcgTokens": expected W3C DTCG JSON object.');
      }
      model = parseDtcgIntoModel(args.dtcgTokens as Record<string, unknown>, brand);
    } else if (resolvedSource === 'css') {
      if (typeof args.css !== 'string' || !args.css.trim()) {
        return toolError('Invalid parameter "css": expected non-empty CSS string.');
      }
      model = parseCssIntoModel(args.css, brand);
    } else {
      if (typeof args.designMd !== 'string' || !args.designMd.trim()) {
        return toolError('Invalid parameter "designMd": expected non-empty DESIGN.md markdown.');
      }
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
      return toolError('Invalid parameter "outputFormats": expected non-empty array of css, dtcg, design-md.');
    }
    outputFormats = [...new Set(args.outputFormats as Array<'css' | 'dtcg' | 'design-md'>)];
  } else {
    const targetFormatArg = String(args.targetFormat ?? 'all');
    if (!['all', 'dtcg', 'css', 'design-md'].includes(targetFormatArg)) {
      return toolError('Invalid parameter "targetFormat": expected all, dtcg, css, or design-md.');
    }
    outputFormats = targetFormatArg === 'all' ? [...DTCG_OUT_FORMATS] : [targetFormatArg as 'css' | 'dtcg' | 'design-md'];
  }
  const targetFormat: 'all' | 'dtcg' | 'css' | 'design-md' =
    outputFormats.length === DTCG_OUT_FORMATS.length ? 'all' : outputFormats[0];
  if (explicitBrand) {
    model.brand = explicitBrand;
  }

  const dtcgTokens = {
    $description: `${model.brand} — W3C DTCG Design Tokens`,
    color: {
      light: {
        canvas: { $value: model.light.canvas, $type: 'color', $description: 'Light mode page canvas' },
        elevated: { $value: model.light.elevated, $type: 'color', $description: 'Light mode elevated surface' },
        muted: { $value: model.light.muted, $type: 'color', $description: 'Light mode muted surface' },
        text: { $value: model.light.text, $type: 'color', $description: 'Light mode primary text' },
        border: { $value: model.light.border, $type: 'color', $description: 'Light mode hairline border' },
        brandPrimary: { $value: model.light.primary, $type: 'color', $description: 'Light mode brand primary' },
        brandSecondary: { $value: model.light.secondary, $type: 'color', $description: 'Light mode brand secondary' },
        brandForeground: { $value: model.light.primaryForeground, $type: 'color', $description: 'Auto-contrast ink on light primary' },
        onBrandGradient: { $value: model.light.onBrandGradient, $type: 'color', $description: 'Auto-contrast ink on light brand gradient' },
      },
      dark: {
        canvas: { $value: model.dark.canvas, $type: 'color', $description: 'Dark mode page canvas' },
        elevated: { $value: model.dark.elevated, $type: 'color', $description: 'Dark mode elevated surface' },
        muted: { $value: model.dark.muted, $type: 'color', $description: 'Dark mode muted surface' },
        text: { $value: model.dark.text, $type: 'color', $description: 'Dark mode primary text' },
        border: { $value: model.dark.border, $type: 'color', $description: 'Dark mode hairline border' },
        brandPrimary: { $value: model.dark.primary, $type: 'color', $description: 'Dark mode brand primary' },
        brandSecondary: { $value: model.dark.secondary, $type: 'color', $description: 'Dark mode brand secondary' },
        brandForeground: { $value: model.dark.primaryForeground, $type: 'color', $description: 'Auto-contrast ink on dark primary' },
        onBrandGradient: { $value: model.dark.onBrandGradient, $type: 'color', $description: 'Auto-contrast ink on dark brand gradient' },
      },
    },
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

  const cssTokens = [
    `@theme {`,
    `  --color-brand-primary: ${model.light.primary.toLowerCase()};`,
    `  --color-brand-secondary: ${model.light.secondary.toLowerCase()};`,
    `  --radius-sm: ${model.radii.sm};`,
    `  --radius-md: ${model.radii.md};`,
    `  --radius-lg: ${model.radii.lg};`,
    `  --font-display: ${model.typography.display};`,
    `  --font-sans: ${model.typography.body};`,
    `  --font-mono: ${model.typography.mono};`,
    `}`,
    ``,
    `:root, .dark, [data-theme='dark'] {`,
    `  --surface-canvas: ${model.dark.canvas.toLowerCase()};`,
    `  --surface-elevated: ${model.dark.elevated.toLowerCase()};`,
    `  --surface-muted: ${model.dark.muted.toLowerCase()};`,
    `  --text-primary: ${model.dark.text.toLowerCase()};`,
    `  --text-muted: ${model.dark.textMuted.toLowerCase()};`,
    `  --border-hairline: ${model.dark.border.toLowerCase()};`,
    `  --brand-primary: ${model.dark.primary.toLowerCase()};`,
    `  --brand-secondary: ${model.dark.secondary.toLowerCase()};`,
    `  --brand-foreground: ${model.dark.primaryForeground.toLowerCase()};`,
    `  --on-brand-gradient: ${model.dark.onBrandGradient.toLowerCase()};`,
    `}`,
    ``,
    `:root.light, .light, [data-theme='light'] {`,
    `  --surface-canvas: ${model.light.canvas.toLowerCase()};`,
    `  --surface-elevated: ${model.light.elevated.toLowerCase()};`,
    `  --surface-muted: ${model.light.muted.toLowerCase()};`,
    `  --text-primary: ${model.light.text.toLowerCase()};`,
    `  --text-muted: ${model.light.textMuted.toLowerCase()};`,
    `  --border-hairline: ${model.light.border.toLowerCase()};`,
    `  --brand-primary: ${model.light.primary.toLowerCase()};`,
    `  --brand-secondary: ${model.light.secondary.toLowerCase()};`,
    `  --brand-foreground: ${model.light.primaryForeground.toLowerCase()};`,
    `  --on-brand-gradient: ${model.light.onBrandGradient.toLowerCase()};`,
    `}`,
  ].join('\n');

  const designMd = [
    `# ${model.brand} — DESIGN.md`,
    '',
    '## Palette & Polarity',
    `- Dark canvas: \`${model.dark.canvas}\`, text: \`${model.dark.text}\`, primary: \`${model.dark.primary}\` (fg \`${model.dark.primaryForeground}\`), secondary: \`${model.dark.secondary}\``,
    `- Light canvas: \`${model.light.canvas}\`, text: \`${model.light.text}\`, primary: \`${model.light.primary}\` (fg \`${model.light.primaryForeground}\`), secondary: \`${model.light.secondary}\``,
    '',
    '## Typography & Radii',
    `- Display: \`${model.typography.display}\``,
    `- Body: \`${model.typography.body}\``,
    `- Mono: \`${model.typography.mono}\``,
    `- Radii: sm=${model.radii.sm}, md=${model.radii.md}, lg=${model.radii.lg}`,
  ].join('\n');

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

  const checks = [
    { polarity: 'light', pair: 'text/canvas', fg: model.light.text, bg: model.light.canvas, wcagRatio: lightBody.wcagRatio, wcagAA: lightBody.aaPass, apcaLc: lightBody.apcaLc },
    { polarity: 'light', pair: 'brandForeground/brandPrimary', fg: model.light.primaryForeground, bg: model.light.primary, wcagRatio: lightPrimary.wcagRatio, wcagAA: lightPrimary.aaPass, apcaLc: lightPrimary.apcaLc },
    { polarity: 'dark', pair: 'text/canvas', fg: model.dark.text, bg: model.dark.canvas, wcagRatio: darkBody.wcagRatio, wcagAA: darkBody.aaPass, apcaLc: darkBody.apcaLc },
    { polarity: 'dark', pair: 'brandForeground/brandPrimary', fg: model.dark.primaryForeground, bg: model.dark.primary, wcagRatio: darkPrimary.wcagRatio, wcagAA: darkPrimary.aaPass, apcaLc: darkPrimary.apcaLc },
  ];

  const contrastReport = {
    passed: checks.every((c) => c.wcagAA),
    checks,
    light: {
      bodyOnCanvas: lightBody,
      foregroundOnPrimary: lightPrimary,
      gradientWorstCase: {
        foreground: model.light.onBrandGradient,
        minWcagRatio: Number(lightGradMin.toFixed(2)),
        aaPass: lightGradMin >= 3.0,
      },
    },
    dark: {
      bodyOnCanvas: darkBody,
      foregroundOnPrimary: darkPrimary,
      gradientWorstCase: {
        foreground: model.dark.onBrandGradient,
        minWcagRatio: Number(darkGradMin.toFixed(2)),
        aaPass: darkGradMin >= 3.0,
      },
    },
  };

  const outputs: { css?: string; dtcg?: Record<string, unknown>; designMd?: string } = {};
  if (outputFormats.includes('css')) outputs.css = cssTokens;
  if (outputFormats.includes('dtcg')) outputs.dtcg = dtcgTokens;
  if (outputFormats.includes('design-md')) outputs.designMd = designMd;

  const tokenCount = countDtcgTokens(dtcgTokens);
  const summary =
    `Compiled ${resolvedSource} -> [${outputFormats.join(', ')}] (${tokenCount} tokens) for "${model.brand}" ` +
    `(contrast=${contrastReport.passed ? 'PASS' : 'WARN'}).`;

  return toolSuccess(summary, {
    brand: model.brand,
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
  });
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

function adaptRecipeCodeForFramework(
  recipe: { slug: string; name: string; description: string; code: string; motionLevel?: string },
  framework: TargetFramework
): string {
  if (framework === 'react') return recipe.code;
  const tagSlug = `pl-${recipe.slug.replace(/[^a-z0-9-]/gi, '-').toLowerCase()}`;
  const className =
    recipe.slug
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('') + 'Element';

  if (framework === 'vue') {
    return [
      `<script setup lang="ts">`,
      `export interface Props {`,
      `  title?: string;`,
      `  disabled?: boolean;`,
      `}`,
      ``,
      `withDefaults(defineProps<Props>(), {`,
      `  title: ${JSON.stringify(recipe.name)},`,
      `  disabled: false,`,
      `});`,
      `</script>`,
      ``,
      `<template>`,
      `  <section`,
      `    class="pl-surface rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 text-[var(--text-primary)]"`,
      `    :aria-label="title"`,
      `  >`,
      `    <header class="flex items-center justify-between gap-3">`,
      `      <h3 class="text-sm font-semibold tracking-tight">${'{{'} title ${'}}'}</h3>`,
      `      <slot name="actions" />`,
      `    </header>`,
      `    <div class="mt-3 min-w-0">`,
      `      <slot />`,
      `    </div>`,
      `  </section>`,
      `</template>`,
      ``,
      `<style scoped>`,
      `.pl-surface {`,
      `  touch-action: manipulation;`,
      `}`,
      `@media (prefers-reduced-motion: reduce) {`,
      `  .pl-surface {`,
      `    transition: none;`,
      `    animation: none;`,
      `  }`,
      `}`,
      `</style>`,
    ].join('\n');
  }

  if (framework === 'svelte') {
    return [
      `<script lang="ts">`,
      `  import type { Snippet } from 'svelte';`,
      ``,
      `  interface Props {`,
      `    title?: string;`,
      `    disabled?: boolean;`,
      `    children?: Snippet;`,
      `  }`,
      ``,
      `  let { title = ${JSON.stringify(recipe.name)}, disabled = false, children }: Props = $props();`,
      `</script>`,
      ``,
      `<section`,
      `  class="pl-surface rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 text-[var(--text-primary)]"`,
      `  aria-label={title}`,
      `  aria-disabled={disabled}`,
      `>`,
      `  <header class="flex items-center justify-between gap-3">`,
      `    <h3 class="text-sm font-semibold tracking-tight">{title}</h3>`,
      `  </header>`,
      `  <div class="mt-3 min-w-0">`,
      `    {@render children?.()}`,
      `  </div>`,
      `</section>`,
      ``,
      `<style>`,
      `  .pl-surface {`,
      `    touch-action: manipulation;`,
      `  }`,
      `  @media (prefers-reduced-motion: reduce) {`,
      `    .pl-surface {`,
      `      transition: none;`,
      `      animation: none;`,
      `    }`,
      `  }`,
      `</style>`,
    ].join('\n');
  }

  return [
    `export class ${className} extends HTMLElement {`,
    `  static observedAttributes = ['title'];`,
    ``,
    `  constructor() {`,
    `    super();`,
    `    this.attachShadow({ mode: 'open' });`,
    `  }`,
    ``,
    `  connectedCallback(): void {`,
    `    this.render();`,
    `  }`,
    ``,
    `  attributeChangedCallback(): void {`,
    `    this.render();`,
    `  }`,
    ``,
    `  private render(): void {`,
    `    if (!this.shadowRoot) return;`,
    `    const title = this.getAttribute('title') ?? ${JSON.stringify(recipe.name)};`,
    `    this.shadowRoot.innerHTML = \``,
    `      <style>`,
    `        :host {`,
    `          display: block;`,
    `          border: 1px solid var(--border-hairline, #27272a);`,
    `          border-radius: 0.375rem;`,
    `          background: var(--surface-elevated, #111115);`,
    `          color: var(--text-primary, #fafafa);`,
    `          padding: 1rem;`,
    `          touch-action: manipulation;`,
    `        }`,
    `        @media (prefers-reduced-motion: reduce) {`,
    `          :host { transition: none; animation: none; }`,
    `        }`,
    `      </style>`,
    `      <section aria-label="\${title.replace(/"/g, '&quot;')}">`,
    `        <h3 style="margin:0;font-size:0.875rem;font-weight:600;">\${title}</h3>`,
    `        <div style="margin-top:0.75rem;min-width:0;"><slot></slot></div>`,
    `      </section>\`;`,
    `  }`,
    `}`,
    ``,
    `if (typeof customElements !== 'undefined' && !customElements.get('${tagSlug}')) {`,
    `  customElements.define('${tagSlug}', ${className});`,
    `}`,
  ].join('\n');
}
function handleSearchPatternRegistry(rawArgs: unknown) {
  const args = assertObjectArgs(rawArgs);
  const query = args.query ?? '';
  const category = args.category;
  const aesthetic = args.aesthetic;
  const targetAgent = args.targetAgent ?? 'generic';
  const frameworkArg = args.framework ?? 'react';
  const includeCode = Boolean(args.includeCode);

  if (typeof query !== 'string') return toolError('Invalid parameter "query": expected string.');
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
  const matched = RECIPES.filter((item) => {
    if (category && item.category !== category) return false;
    if (aesthetic && !item.aesthetics.includes(String(aesthetic))) return false;
    if (!needle) return true;
    const haystack = [item.slug, item.name, item.description, ...item.tags].join(' ').toLowerCase();
    return haystack.includes(needle);
  });

  const items = matched.map((item) => {
    const entry: Record<string, unknown> = {
      slug: item.slug,
      name: item.name,
      filename: adaptFilenameForFramework(item.filename, framework),
      category: item.category,
      framework,
      tags: item.tags,
      aesthetics: item.aesthetics,
      motionLevel: item.motionLevel ?? 'calm-zero-motion',
      description: item.description,
      dependencies: adaptDependenciesForFramework(item.dependencies, framework),
      agentPrompt: formatAgentPromptForTarget(item, targetAgent),
    };
    if (includeCode) {
      entry.code = adaptRecipeCodeForFramework(item, framework);
    }
    return entry;
  });

  const summary =
    items.length === 0
      ? `No pattern recipes matched (query="${query}").`
      : `Found ${items.length} pattern(s) for targetAgent="${targetAgent}", framework="${framework}": ${items.map((i) => i.slug).join(', ')}`;

  return toolSuccess(summary, {
    version: SKILL_VERSION,
    targetAgent,
    framework,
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
  const matches = scored.slice(0, limit);

  let disambiguations = matchedDisambiguations;
  if (!normPair) {
    if (matches.length > 0) {
      const matchedSlugs = new Set(matches.map((m) => m.slug));
      for (const m of matches) {
        for (const c of m.confusedWith || []) matchedSlugs.add(c);
      }
      disambiguations = allDisambiguations.filter(
        (d) => Array.isArray(d.terms) && d.terms.some((t) => matchedSlugs.has(t))
      );
    } else if (!normQuery && !normCategory && !normDiscipline && !normSlug) {
      disambiguations = allDisambiguations;
    }
  }

  let disciplines: typeof allDisciplines = [];
  if (normDiscipline) {
    disciplines = allDisciplines.filter((d) => normalizeVietnamese(d.id) === normDiscipline);
  } else if (matches.length > 0) {
    const referencedIds = new Set(matches.flatMap((m) => m.disciplines || []));
    disciplines = allDisciplines.filter((d) => referencedIds.has(d.id));
  } else if (!normQuery && !normCategory && !normPair && !normSlug) {
    disciplines = allDisciplines;
  }

  const result = {
    query: query.trim(),
    version: TERMINOLOGY_DATA?.version ?? '4.1.0',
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
    'Bilingual (EN/VI) UI/UX/IA/IxD/A11y/AX terminology dictionary, 13 discipline profiles, and 12 disambiguation matrices.',
  mimeType: 'application/json',
};

export function listEdgeResources() {
  if (MCP_RESOURCES_META.some((r) => r.uri === TERMINOLOGY_RESOURCE_META.uri)) {
    return MCP_RESOURCES_META;
  }
  return [...MCP_RESOURCES_META, TERMINOLOGY_RESOURCE_META];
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
      const preset = args.preset || 'a4-duo';
      const outDir = args.outDir || './src/styles';
      return [
        {
          role: 'user',
          content: {
            type: 'text',
            text:
              `Initialize Precision Lab UI for "${brand}" using preset "${preset}" into "${outDir}".\n\n` +
              `1. Preview tokens first with \`scaffold_design_system\` (\`dryRun: true\`, \`brand: "${brand}"\`, \`preset: "${preset}"\`, \`outDir: "${outDir}"\`).\n` +
              `2. Read \`precision-lab://references/design-tokens-and-polarity\` to confirm Obsidian Dark (#09090B) and Crisp Light (#FFFFFF) polarity rules.\n` +
              `3. Write the files with \`scaffold_design_system\` (\`dryRun: false\`) and verify zero UI emojis or hardcoded personal brand names.`,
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
      const domain = args.domain || 'developer-platform';
      const aesthetic = args.aesthetic || 'swiss-editorial';
      return [
        {
          role: 'user',
          content: {
            type: 'text',
            text:
              `Synthesize a bespoke creative design direction for "${brand}" (${domain}) using the "${aesthetic}" archetype.\n\n` +
              `1. Call \`synthesize_design_direction\` with \`brand: "${brand}"\`, \`domain: "${domain}"\`, and \`aesthetic: "${aesthetic}"\`.\n` +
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

export function buildShadcnRegistryIndex() {
  return {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'precision-lab-ui',
    homepage: 'https://precision-lab-ui.dev',
    items: RECIPES.map((recipe) => ({
      name: recipe.slug,
      type: 'registry:component',
      title: recipe.name,
      description: recipe.description,
      dependencies: recipe.dependencies,
      categories: [recipe.category],
      meta: {
        aesthetics: recipe.aesthetics,
        motionLevel: recipe.motionLevel ?? 'calm-zero-motion',
        tags: recipe.tags,
      },
    })),
  };
}

export function buildShadcnRegistryItem(slug: string, framework: TargetFramework = 'react') {
  const cleanSlug = slug.replace(/\.json$/i, '').trim();
  const recipe = RECIPES.find((r) => r.slug === cleanSlug);
  if (!recipe) return null;

  const targetFramework: TargetFramework = SUPPORTED_FRAMEWORKS.includes(framework) ? framework : 'react';
  const filename = adaptFilenameForFramework(recipe.filename, targetFramework);
  const content = adaptRecipeCodeForFramework(recipe, targetFramework);
  const dependencies = adaptDependenciesForFramework(recipe.dependencies, targetFramework);

  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: recipe.slug,
    type: 'registry:component',
    title: recipe.name,
    description: recipe.description,
    dependencies,
    categories: [recipe.category],
    docs: recipe.agentPrompt,
    files: [
      {
        path: `components/precision-lab/${filename}`,
        content,
        type: 'registry:component',
      },
    ],
    meta: {
      framework: targetFramework,
      aesthetics: recipe.aesthetics,
      motionLevel: recipe.motionLevel ?? 'calm-zero-motion',
      tags: recipe.tags,
      agentPrompt: recipe.agentPrompt,
    },
  };
}
