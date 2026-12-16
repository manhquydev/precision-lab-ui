import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRESETS } from '../skills/precision-lab-ui/scripts/init-tokens.mjs';
import { AESTHETIC_ARCHETYPES } from '../skills/precision-lab-ui/scripts/creative-engine.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_ROOT = path.resolve(__dirname, '..', 'skills', 'precision-lab-ui');
const ASSETS_DIR = path.join(SKILL_ROOT, 'assets');
const REFERENCES_DIR = path.join(SKILL_ROOT, 'references');

export class McpRpcError extends Error {
  constructor(code, message, data) {
    super(message);
    this.name = 'McpRpcError';
    this.code = code;
    this.data = data;
  }
}

export const RPC_ERRORS = {
  PARSE_ERROR: -32700,
  INVALID_REQUEST: -32600,
  METHOD_NOT_FOUND: -32601,
  INVALID_PARAMS: -32602,
  INTERNAL_ERROR: -32603,
};

const REFERENCE_TITLES = {
  'admin-ux-law': 'Admin UX Law (Object-First Ops, 4-Rung Ladder, StickySaveBar)',
  'anti-patterns-and-scar-tissue': 'Anti-Patterns & Scar Tissue',
  'core-interactive-primitives': 'Core Interactive Primitives (Combobox, AdminDataTable, Tabs, Accordion, BottomSheet, FormKit)',
  'creative-aesthetic-grammar': 'Creative Aesthetic Grammar (Archetypes, OKLCH & Anti-Cookie-Cutter)',
  'design-tokens-and-polarity': 'Design Tokens & Dual Polarity (Obsidian Dark / Crisp Light)',
  'editorial-footer-architecture': 'Editorial Monolith Footer Architecture (Tree, Health Probe & Contrast)',
  'mobile-a11y-and-modern-css': 'Mobile Accessibility (WCAG 2.2 AA) & Modern CSS',
  'modern-web-baseline': 'Modern Web Baseline (2026 HTML/CSS Primitives & Zero-Hack UI)',
  'navigation-and-feedback-chrome': 'Navigation Chrome & Feedback Primitives (SkipToContent, Toast, Popover)',
  'public-editorial-and-motion': 'Public Swiss Editorial & Tactile Motion',
  'tactical-3d-and-canvas': 'Tactical 3D, WebGL/Canvas & GPU Budget Discipline',
  'touch-tap-and-interactions': 'Touch, Tap Targets, IME Safety & Micro-Interactions',
  'ui-terminology-and-disciplines': 'UI Terminology & Beyond-UI/UX Discipline Atlas (EN/VI)',
  'vietnamese-conventions': 'Vietnamese Typography & Bilingual UX Conventions',
};

function getReferenceSlugs() {
  if (!fs.existsSync(REFERENCES_DIR)) return [];
  return fs
    .readdirSync(REFERENCES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name.replace(/\.md$/, ''))
    .sort();
}

function getAssetCounts() {
  let recipeCount = 0;
  try {
    const registry = JSON.parse(fs.readFileSync(path.join(ASSETS_DIR, 'registry.json'), 'utf8'));
    if (typeof registry?.counts?.recipes === 'number') {
      recipeCount = registry.counts.recipes;
    } else if (Array.isArray(registry?.items)) {
      recipeCount = registry.items.length;
    }
  } catch {
    // Fall back to counting recipe files on disk
  }
  if (!recipeCount) {
    const recipesDir = path.join(ASSETS_DIR, 'recipes');
    if (fs.existsSync(recipesDir)) {
      recipeCount = fs
        .readdirSync(recipesDir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith('.tsx')).length;
    }
  }

  let termCount = 0;
  let disciplineCount = 0;
  let disambiguationCount = 0;
  try {
    const terminology = JSON.parse(fs.readFileSync(path.join(ASSETS_DIR, 'terminology.json'), 'utf8'));
    termCount = Array.isArray(terminology?.terms) ? terminology.terms.length : 0;
    disciplineCount = Array.isArray(terminology?.disciplines) ? terminology.disciplines.length : 0;
    disambiguationCount = Array.isArray(terminology?.disambiguations) ? terminology.disambiguations.length : 0;
  } catch {
    // Keep 0 fallback if terminology.json cannot be read
  }

  return { recipeCount, termCount, disciplineCount, disambiguationCount };
}

export function listResources() {
  const { recipeCount, termCount, disciplineCount, disambiguationCount } = getAssetCounts();
  const staticResources = [
    {
      uri: 'precision-lab://tokens/css',
      name: 'precision-tokens.css',
      title: 'Precision Lab CSS Tokens',
      description: 'Obsidian Dark & Crisp Light CSS custom properties, Tailwind v4 @theme block, and motion keyframes.',
      mimeType: 'text/css',
    },
    {
      uri: 'precision-lab://modern-ui/css',
      name: 'precision-modern-ui.css',
      title: 'Precision Lab Modern CSS Primitives',
      description: 'Progressive-enhancement CSS primitives (@starting-style, scroll-driven animations, dialog backdrop, reduced-motion guards).',
      mimeType: 'text/css',
    },
    {
      uri: 'precision-lab://design-template/md',
      name: 'DESIGN.template.md',
      title: 'Precision Lab DESIGN.md Template',
      description: 'Parameterized DESIGN.md template for brand tokens, polarity, typography, and core UI laws.',
      mimeType: 'text/markdown',
    },
    {
      uri: 'precision-lab://registry/json',
      name: 'registry.json',
      title: 'Precision Lab Pattern Registry',
      description: `Single Source of Truth JSON registry for all ${recipeCount} recipes, categories, aesthetic tags, live counts, and stack-agnostic agent prompts.`,
      mimeType: 'application/json',
    },
    {
      uri: 'precision-lab://terminology',
      name: 'terminology.json',
      title: 'Precision Lab UI Terminology & Discipline Atlas',
      description: `Bilingual (EN/VI) UI/UX/IA/IxD/A11y/AX terminology dictionary (${termCount} canonical terms), ${disciplineCount} discipline profiles, and ${disambiguationCount} disambiguation matrices.`,
      mimeType: 'application/json',
    },
  ];

  const refResources = getReferenceSlugs().map((slug) => ({
    uri: `precision-lab://references/${slug}`,
    name: `${slug}.md`,
    title: REFERENCE_TITLES[slug] || slug,
    description: `Precision Lab UI reference guide: ${slug}.`,
    mimeType: 'text/markdown',
  }));

  return [...staticResources, ...refResources];
}

export function readResource(uri) {
  if (typeof uri !== 'string' || !uri.trim()) {
    throw new McpRpcError(RPC_ERRORS.INVALID_PARAMS, 'Missing required parameter: uri');
  }

  let filePath = null;
  let mimeType = 'text/plain';

  if (uri === 'precision-lab://tokens/css') {
    filePath = path.join(ASSETS_DIR, 'precision-tokens.css');
    mimeType = 'text/css';
  } else if (uri === 'precision-lab://modern-ui/css') {
    filePath = path.join(ASSETS_DIR, 'precision-modern-ui.css');
    mimeType = 'text/css';
  } else if (uri === 'precision-lab://design-template/md') {
    filePath = path.join(ASSETS_DIR, 'DESIGN.template.md');
    mimeType = 'text/markdown';
  } else if (uri === 'precision-lab://registry/json') {
    filePath = path.join(ASSETS_DIR, 'registry.json');
    mimeType = 'application/json';
  } else if (uri === 'precision-lab://terminology') {
    filePath = path.join(ASSETS_DIR, 'terminology.json');
    mimeType = 'application/json';
  } else if (uri.startsWith('precision-lab://references/')) {
    const slug = uri.slice('precision-lab://references/'.length);
    if (!/^[a-z0-9-]+$/.test(slug)) {
      throw new McpRpcError(RPC_ERRORS.INVALID_PARAMS, `Resource not found: ${uri}`);
    }
    filePath = path.join(REFERENCES_DIR, `${slug}.md`);
    mimeType = 'text/markdown';
  } else {
    throw new McpRpcError(RPC_ERRORS.INVALID_PARAMS, `Resource not found: ${uri}`);
  }

  if (!fs.existsSync(filePath)) {
    throw new McpRpcError(RPC_ERRORS.INVALID_PARAMS, `Resource not found: ${uri}`);
  }

  const text = fs.readFileSync(filePath, 'utf8');
  return {
    contents: [
      {
        uri,
        mimeType,
        text,
      },
    ],
  };
}

const PROMPTS = [
  {
    name: 'init-precision-ui',
    title: 'Initialize Precision Lab UI Design System',
    description: 'Scaffold Obsidian Dark / Crisp Light tokens, modern CSS primitives, and DESIGN.md for a brand.',
    arguments: [
      {
        name: 'brand',
        description: 'Brand or product name for DESIGN.md (default: "Precision Lab")',
        required: false,
      },
      {
        name: 'preset',
        description: 'Color preset: a4-duo | indigo-cyan | amber-rose | monochrome-ink',
        required: false,
      },
      {
        name: 'outDir',
        description: 'Target directory for generated CSS files (default: ./src/styles)',
        required: false,
      },
    ],
    buildMessages(args = {}) {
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
    },
  },
  {
    name: 'audit-ui-surface',
    title: 'Audit UI Surface (Static + Live)',
    description: 'Run static Precision Lab UI rules and optional live Playwright runtime checks against a UI surface.',
    arguments: [
      {
        name: 'targetPath',
        description: 'Directory or file path to audit statically (default: ./src)',
        required: false,
      },
      {
        name: 'strict',
        description: 'Treat warnings as failures ("true" or "false", default: "true")',
        required: false,
      },
      {
        name: 'url',
        description: 'Optional running URL for live Playwright mobile/desktop/polarity audit',
        required: false,
      },
    ],
    buildMessages(args = {}) {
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
    },
  },
  {
    name: 'build-admin-ops-view',
    title: 'Build Object-First Admin Ops View',
    description: 'Design and implement an object-first Admin Ops table, detail lens, and StickySaveBar form.',
    arguments: [
      {
        name: 'entityName',
        description: 'Domain object being managed (e.g., "Orders", "Customers", "Deployments")',
        required: false,
      },
      {
        name: 'locale',
        description: 'Target locale: en | vi | bilingual (default: en)',
        required: false,
      },
    ],
    buildMessages(args = {}) {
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
    },
  },
  {
    name: 'build-tactical-3d-hero',
    title: 'Build Tactical 3D / Canvas Hero',
    description: 'Architect a reduced-motion-safe, GPU-budgeted interactive 3D or Canvas hero section.',
    arguments: [
      {
        name: 'brand',
        description: 'Brand or product name (default: "Precision Lab")',
        required: false,
      },
      {
        name: 'surface',
        description: 'Blueprint surface: hero-3d | parallax-story (default: hero-3d)',
        required: false,
      },
    ],
    buildMessages(args = {}) {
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
    },
  },
  {
    name: 'run-mobile-ux-audit',
    title: 'Run Multi-Device Mobile UX Audit',
    description: 'Scaffold or run a multi-device mobile UX audit across iPhone SE, iPhone 15, iPhone 15 Pro Max, and Pixel 7.',
    arguments: [
      {
        name: 'baseUrl',
        description: 'Base URL of the running app (default: "http://127.0.0.1:3000")',
        required: false,
      },
      {
        name: 'routes',
        description: 'Comma-separated routes to audit (default: "/,/about,/contact")',
        required: false,
      },
    ],
    buildMessages(args = {}) {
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
    },
  },
  {
    name: 'synthesize-creative-direction',
    title: 'Synthesize Creative Design Direction',
    description: 'Generate a bespoke aesthetic archetype, layout grammar, motion archetype, and OKLCH auto-contrast token system.',
    arguments: [
      {
        name: 'brand',
        description: 'Brand or product name (default: "Precision Lab")',
        required: false,
      },
      {
        name: 'domain',
        description: 'Product domain (e.g., "developer-platform", "fintech", "editorial-media")',
        required: false,
      },
      {
        name: 'aesthetic',
        description: 'Aesthetic archetype: swiss-editorial | neo-brutalist | warm-organic | spatial-bento | high-craft-monochrome | kinetic-typographic',
        required: false,
      },
    ],
    buildMessages(args = {}) {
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
    },
  },
];

export function listPrompts() {
  return PROMPTS.map(({ buildMessages: _ignore, ...meta }) => meta);
}

export function getPrompt(name, args = {}) {
  if (typeof name !== 'string' || !name.trim()) {
    throw new McpRpcError(RPC_ERRORS.INVALID_PARAMS, 'Missing required parameter: name');
  }
  const prompt = PROMPTS.find((p) => p.name === name);
  if (!prompt) {
    throw new McpRpcError(RPC_ERRORS.INVALID_PARAMS, `Prompt not found: ${name}`);
  }
  if (args !== undefined && args !== null && (typeof args !== 'object' || Array.isArray(args))) {
    throw new McpRpcError(RPC_ERRORS.INVALID_PARAMS, 'Prompt arguments must be an object');
  }
  return {
    description: prompt.description,
    messages: prompt.buildMessages(args || {}),
  };
}
