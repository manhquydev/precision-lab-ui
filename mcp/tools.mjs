import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  PRESETS,
  resolveTokens,
  generateTokensCss,
  renderDesignDoc,
} from '../skills/precision-lab-ui/scripts/init-tokens.mjs';
import {
  AESTHETIC_ARCHETYPES,
  LAYOUT_GRAMMARS,
  MOTION_ARCHETYPES,
  synthesizeDesignDirection,
} from '../skills/precision-lab-ui/scripts/creative-engine.mjs';
import {
  DTCG_INPUT_FORMATS,
  DTCG_OUTPUT_FORMATS,
  compileDtcgTokens,
  diffDtcgContrast,
} from '../skills/precision-lab-ui/scripts/dtcg-compiler.mjs';
import {
  SUPPORTED_FRAMEWORKS,
  adaptPatternForFramework,
} from '../skills/precision-lab-ui/scripts/framework-adapters.mjs';
import * as auditUiModule from '../skills/precision-lab-ui/scripts/audit-ui.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_ROOT = path.resolve(__dirname, '..', 'skills', 'precision-lab-ui');
const ASSETS_DIR = path.join(SKILL_ROOT, 'assets');
const REGISTRY_PATH = path.join(ASSETS_DIR, 'registry.json');
const TERMINOLOGY_PATH = path.join(ASSETS_DIR, 'terminology.json');
const RECIPES_DIR = path.join(ASSETS_DIR, 'recipes');
const REFERENCES_DIR = path.join(SKILL_ROOT, 'references');
const AUDIT_LIVE_PATH = path.join(SKILL_ROOT, 'scripts', 'audit-live.mjs');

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

function hasPathTraversal(inputPath) {
  if (typeof inputPath !== 'string' || !inputPath.trim() || inputPath.includes('\0')) {
    return true;
  }
  const normalized = inputPath.replace(/\\/g, '/');
  return normalized.split('/').some((seg) => seg === '..');
}

function resolveWorkspaceBaseDir(context = {}) {
  if (typeof context?.workspaceRoot === 'string' && context.workspaceRoot.trim() && path.isAbsolute(context.workspaceRoot)) {
    return path.resolve(context.workspaceRoot);
  }
  if (context?.pluginCwd === true) {
    return null;
  }
  return process.cwd();
}

function resolveSafePath(inputPath, label, context = {}) {
  if (hasPathTraversal(inputPath)) {
    throw new Error(`Invalid ${label}: path traversal ("..") or empty path is not allowed.`);
  }
  if (path.isAbsolute(inputPath)) {
    return path.resolve(inputPath);
  }
  const baseDir = resolveWorkspaceBaseDir(context);
  if (!baseDir) {
    throw new Error(
      `Cannot resolve relative ${label} "${inputPath}" when running from the plugin directory without an MCP client workspace root. Pass an absolute path.`
    );
  }
  return path.resolve(baseDir, inputPath);
}

function toolError(message) {
  return {
    isError: true,
    content: [{ type: 'text', text: message }],
  };
}

function toolSuccess(text, structuredContent) {
  return {
    content: [{ type: 'text', text }],
    structuredContent,
  };
}

function assertObjectArgs(args) {
  if (args === undefined || args === null) return {};
  if (typeof args !== 'object' || Array.isArray(args)) {
    throw new Error('Tool arguments must be a JSON object.');
  }
  return args;
}

const SCHEMA_2020 = 'https://json-schema.org/draft/2020-12/schema';

export const TOOL_DEFINITIONS = [
  {
    name: 'get_design_tokens',
    title: 'Get Design Tokens',
    description: 'Generate Obsidian Dark & Crisp Light CSS tokens and DESIGN.md from a preset or hex pair without writing files.',
    inputSchema: {
      $schema: SCHEMA_2020,
      type: 'object',
      additionalProperties: false,
      properties: {
        preset: { type: 'string', enum: PRESET_NAMES, default: 'a4-duo' },
        polarity: { type: 'string', enum: ['dual', 'dark-only', 'light-only'], default: 'dual' },
        primary: { type: 'string' },
        secondary: { type: 'string' },
        brand: { type: 'string', default: 'Precision Lab' },
      },
    },
    outputSchema: { $schema: SCHEMA_2020, type: 'object', required: ['tokens', 'tokensCss', 'designDoc'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'scaffold_design_system',
    title: 'Scaffold Design System',
    description: 'Preview (dryRun=true) or write precision-tokens.css, precision-modern-ui.css, and DESIGN.md.',
    inputSchema: {
      $schema: SCHEMA_2020,
      type: 'object',
      additionalProperties: false,
      properties: {
        brand: { type: 'string', default: 'Precision Lab' },
        preset: { type: 'string', enum: PRESET_NAMES, default: 'a4-duo' },
        polarity: { type: 'string', enum: ['dual', 'dark-only', 'light-only'], default: 'dual' },
        primary: { type: 'string' },
        secondary: { type: 'string' },
        outDir: { type: 'string', default: '.' },
        designDocPath: { type: 'string' },
        dryRun: { type: 'boolean', default: true },
      },
    },
    outputSchema: { $schema: SCHEMA_2020, type: 'object', required: ['dryRun', 'tokens', 'files'] },
    annotations: { readOnlyHint: false, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'audit_ui_code',
    title: 'Audit UI Code',
    description: 'Run 18 static rules (WCAG 2.2 AA, iOS zoom, touch-44, IME, reduced-motion, contrast, tokens) on targetPath or content.',
    inputSchema: {
      $schema: SCHEMA_2020,
      type: 'object',
      additionalProperties: false,
      properties: {
        targetPath: { type: 'string' },
        content: { type: 'string' },
        filename: { type: 'string', default: 'component.tsx' },
        strict: { type: 'boolean', default: false },
      },
    },
    outputSchema: { $schema: SCHEMA_2020, type: 'object', required: ['mode', 'scannedFiles', 'errors', 'warnings', 'passed', 'strict', 'findings'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'get_component_recipe',
    title: 'Get Recipe or Reference',
    description: 'List or fetch any of the 22 recipes (.tsx) or 14 references (.md).',
    inputSchema: {
      $schema: SCHEMA_2020,
      type: 'object',
      additionalProperties: false,
      required: ['kind'],
      properties: {
        kind: { type: 'string', enum: ['recipe', 'reference'] },
        name: { type: 'string' },
      },
    },
    outputSchema: { $schema: SCHEMA_2020, type: 'object', required: ['kind'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'audit_live_ui',
    title: 'Audit Live UI',
    description: 'Run 13 Playwright layout, CLS, visual regression, touch-target, polarity, and contrast checks against a URL.',
    inputSchema: {
      $schema: SCHEMA_2020,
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
    outputSchema: { $schema: SCHEMA_2020, type: 'object', required: ['status'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'audit_ux_surface',
    title: 'Audit UX Surface',
    description: 'Run 18 static rules plus deep UX/3D/rAF/<dialog>/sticky heuristics and return uxScore with suggestedPatches.',
    inputSchema: {
      $schema: SCHEMA_2020,
      type: 'object',
      additionalProperties: false,
      properties: {
        targetPath: { type: 'string' },
        content: { type: 'string' },
        filename: { type: 'string', default: 'component.tsx' },
        strict: { type: 'boolean', default: false },
        targetAgent: { type: 'string', enum: ['generic', 'claude', 'cursor', 'codex', 'antigravity'], default: 'generic' },
      },
    },
    outputSchema: { $schema: SCHEMA_2020, type: 'object', required: ['mode', 'scannedFiles', 'uxScore', 'errors', 'warnings', 'passed', 'strict', 'findings', 'remediation', 'suggestedPatches', 'repairPrompt'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'scaffold_mobile_qa',
    title: 'Scaffold Mobile QA',
    description: 'Generate playwright.mobile.config.ts and e2e/mobile-ux-audit.spec.ts for 4 mobile devices.',
    inputSchema: {
      $schema: SCHEMA_2020,
      type: 'object',
      additionalProperties: false,
      properties: {
        baseUrl: { type: 'string', default: 'http://127.0.0.1:3000' },
        routes: { type: 'array', items: { type: 'string' }, default: ['/', '/about', '/contact'] },
        outDir: { type: 'string', default: '.' },
        dryRun: { type: 'boolean', default: true },
      },
    },
    outputSchema: { $schema: SCHEMA_2020, type: 'object', required: ['dryRun', 'baseUrl', 'routes', 'files'] },
    annotations: { readOnlyHint: false, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'get_interaction_blueprint',
    title: 'Get Interaction Blueprint',
    description: 'Return structured UX, 3D, or Modern Web Baseline architectural blueprint for a surface.',
    inputSchema: {
      $schema: SCHEMA_2020,
      type: 'object',
      additionalProperties: false,
      required: ['surface'],
      properties: {
        surface: { type: 'string', enum: BLUEPRINT_SURFACES },
      },
    },
    outputSchema: { $schema: SCHEMA_2020, type: 'object', required: ['surface', 'title', 'summary', 'architecture', 'cssPrimitives', 'a11yAndMotion', 'antiPatterns', 'verificationChecklist'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'synthesize_design_direction',
    title: 'Synthesize Design Direction',
    description: 'Generate aesthetic/layout/motion direction, OKLCH palette, WCAG/APCA contrast report, CSS, DTCG JSON, and DESIGN.md.',
    inputSchema: {
      $schema: SCHEMA_2020,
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
        polarity: { type: 'string', enum: ['dark-first', 'light-first', 'dual-polarity', 'dark-only', 'light-only'], default: 'dark-first' },
        layoutGrammar: { type: 'string', enum: LAYOUT_NAMES },
        motionArchetype: { type: 'string', enum: MOTION_NAMES },
      },
    },
    outputSchema: { $schema: SCHEMA_2020, type: 'object', required: ['direction', 'palette', 'contrastReport', 'cssTokens', 'dtcgTokens', 'designMd', 'invariantLaws', 'antiCookieCutterNotes'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'search_pattern_registry',
    title: 'Search Pattern Registry',
    description: 'Search 22 recipes across 14 references by query/category/aesthetic; compact=true (<5KB) by default, compact=false or includeCode=true for code.',
    inputSchema: {
      $schema: SCHEMA_2020,
      type: 'object',
      additionalProperties: false,
      properties: {
        query: { type: 'string' },
        category: { type: 'string', enum: ['ai-agent', 'controls', 'motion-3d', 'editorial-ops'] },
        aesthetic: { type: 'string', enum: AESTHETIC_NAMES },
        targetAgent: { type: 'string', enum: ['generic', 'claude', 'codex', 'cursor', 'antigravity'], default: 'generic' },
        framework: { type: 'string', enum: SUPPORTED_FRAMEWORKS, default: 'react' },
        compact: { type: 'boolean', default: true },
        includeCode: { type: 'boolean', default: false },
      },
    },
    outputSchema: { $schema: SCHEMA_2020, type: 'object', required: ['version', 'targetAgent', 'framework', 'totalMatches', 'items'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'compile_dtcg_tokens',
    title: 'Compile DTCG Tokens',
    description: 'Compile W3C DTCG 2025.10 JSON, resolver modules, Tailwind v4 CSS (@theme inline + light-dark() or legacyThemeSyntax), and DESIGN.md.',
    inputSchema: {
      $schema: SCHEMA_2020,
      type: 'object',
      additionalProperties: false,
      properties: {
        inputFormat: { type: 'string', enum: DTCG_INPUT_FORMATS },
        content: { type: 'string' },
        resolverDoc: { type: 'object' },
        selection: { type: 'object', additionalProperties: { type: 'string' } },
        legacyThemeSyntax: { type: 'boolean', default: false },
        baseDir: { type: 'string' },
        outputFormats: { type: 'array', items: { type: 'string', enum: DTCG_OUTPUT_FORMATS }, default: DTCG_OUTPUT_FORMATS },
        sourceFormat: { type: 'string', enum: ['auto', ...DTCG_INPUT_FORMATS], default: 'auto' },
        targetFormat: { type: 'string', enum: ['all', ...DTCG_OUTPUT_FORMATS], default: 'all' },
        dtcgTokens: { type: 'object' },
        css: { type: 'string' },
        designMd: { type: 'string' },
        diffBefore: { type: 'string' },
        brand: { type: 'string', default: 'Precision Lab' },
      },
    },
    outputSchema: { $schema: SCHEMA_2020, type: 'object', required: ['brand', 'inputFormat', 'outputFormats', 'outputs', 'contrastReport', 'sourceFormat', 'targetFormat', 'dtcgTokens', 'cssTokens', 'designMd', 'tokenCount'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
  {
    name: 'lookup_ui_terminology',
    title: 'Lookup UI Terminology',
    description: 'Reverse-lookup EN/VI UI/UX/A11y/AX terms (diacritic-insensitive); compact=true (<8KB) by default, compact=false for full details.',
    inputSchema: {
      $schema: SCHEMA_2020,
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
    outputSchema: { $schema: SCHEMA_2020, type: 'object', required: ['query', 'version', 'totalTerms', 'totalMatches', 'matches', 'disambiguations', 'disciplines'] },
    annotations: { readOnlyHint: true, idempotentHint: true, destructiveHint: false },
  },
];

function handleGetDesignTokens(rawArgs) {
  const args = assertObjectArgs(rawArgs);
  const preset = args.preset ?? 'a4-duo';
  const brand = args.brand ?? 'Precision Lab';

  if (typeof brand !== 'string') {
    return toolError('Invalid parameter "brand": expected string.');
  }
  if (typeof preset !== 'string') {
    return toolError('Invalid parameter "preset": expected string.');
  }
  if (args.polarity !== undefined && typeof args.polarity !== 'string') {
    return toolError('Invalid parameter "polarity": expected string.');
  }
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
      polarity: args.polarity ?? 'dual',
      primary: args.primary ?? null,
      secondary: args.secondary ?? null,
    });
  } catch (err) {
    return toolError(err.message);
  }

  const baseTokensCss = fs.readFileSync(path.join(ASSETS_DIR, 'precision-tokens.css'), 'utf8');
  const designTemplate = fs.readFileSync(path.join(ASSETS_DIR, 'DESIGN.template.md'), 'utf8');
  const tokensCss = generateTokensCss(baseTokensCss, tokens);
  const designDoc = renderDesignDoc(designTemplate, tokens);

  const summary =
    tokens.polarity === 'dark-only'
      ? `Generated dark-only tokens for "${tokens.brand}" (preset: ${tokens.preset}):\n- Dark duo: ${tokens.primaryDark} -> ${tokens.secondaryDark}`
      : tokens.polarity === 'light-only'
        ? `Generated light-only tokens for "${tokens.brand}" (preset: ${tokens.preset}):\n- Light duo: ${tokens.primary} -> ${tokens.secondary}`
        : `Generated tokens for "${tokens.brand}" (preset: ${tokens.preset}):\n` +
          `- Light duo: ${tokens.primary} -> ${tokens.secondary}\n` +
          `- Dark duo: ${tokens.primaryDark} -> ${tokens.secondaryDark}`;

  return toolSuccess(summary, { tokens, tokensCss, designDoc });
}

function handleScaffoldDesignSystem(rawArgs, context = {}) {
  const args = assertObjectArgs(rawArgs);
  const brand = args.brand ?? 'Precision Lab';
  const preset = args.preset ?? 'a4-duo';
  const outDirRaw = args.outDir ?? '.';
  const dryRun = args.dryRun ?? true;

  if (typeof brand !== 'string') {
    return toolError('Invalid parameter "brand": expected string.');
  }
  if (typeof dryRun !== 'boolean') {
    return toolError('Invalid parameter "dryRun": expected boolean.');
  }
  if (args.polarity !== undefined && typeof args.polarity !== 'string') {
    return toolError('Invalid parameter "polarity": expected string.');
  }
  if (args.primary !== undefined && typeof args.primary !== 'string') {
    return toolError('Invalid parameter "primary": expected hex string.');
  }
  if (args.secondary !== undefined && typeof args.secondary !== 'string') {
    return toolError('Invalid parameter "secondary": expected hex string.');
  }

  let outDir;
  let designDocPath;
  let tokens;
  try {
    outDir = resolveSafePath(outDirRaw, 'outDir', context);
    designDocPath = args.designDocPath
      ? resolveSafePath(args.designDocPath, 'designDocPath', context)
      : path.join(outDir, 'DESIGN.md');
    tokens = resolveTokens({
      brand,
      preset,
      polarity: args.polarity ?? 'dual',
      primary: args.primary ?? null,
      secondary: args.secondary ?? null,
    });
  } catch (err) {
    return toolError(err.message);
  }

  const baseTokensCss = fs.readFileSync(path.join(ASSETS_DIR, 'precision-tokens.css'), 'utf8');
  const modernUiCss = fs.readFileSync(path.join(ASSETS_DIR, 'precision-modern-ui.css'), 'utf8');
  const designTemplate = fs.readFileSync(path.join(ASSETS_DIR, 'DESIGN.template.md'), 'utf8');

  const customTokensCss = generateTokensCss(baseTokensCss, tokens);
  const customDesignDoc = renderDesignDoc(designTemplate, tokens);

  const outputs = [
    { path: path.join(outDir, 'precision-tokens.css'), content: customTokensCss },
    { path: path.join(outDir, 'precision-modern-ui.css'), content: modernUiCss },
    { path: designDocPath, content: customDesignDoc },
  ];

  const fileSummaries = outputs.map((f) => ({
    path: f.path,
    bytes: Buffer.byteLength(f.content, 'utf8'),
  }));

  if (!dryRun) {
    for (const file of outputs) {
      fs.mkdirSync(path.dirname(file.path), { recursive: true });
      fs.writeFileSync(file.path, file.content, 'utf8');
    }
  }

  const verb = dryRun ? 'Dry-run plan' : 'Scaffolded';
  const text =
    `${verb} for "${tokens.brand}" (${tokens.preset}):\n` +
    fileSummaries.map((f) => `- ${f.path} (${f.bytes} bytes)`).join('\n');

  return toolSuccess(text, { dryRun, tokens, files: fileSummaries });
}

function handleAuditUiCode(rawArgs, context = {}) {
  const args = assertObjectArgs(rawArgs);
  const strict = args.strict ?? false;
  if (typeof strict !== 'boolean') {
    return toolError('Invalid parameter "strict": expected boolean.');
  }

  const hasTarget = args.targetPath !== undefined;
  const hasContent = args.content !== undefined;
  if (!hasTarget && !hasContent) {
    return toolError('Provide either "targetPath" or "content" to audit.');
  }
  if (hasTarget && hasContent) {
    return toolError('Provide either "targetPath" or "content", not both.');
  }

  if (hasTarget) {
    let resolvedTarget;
    try {
      resolvedTarget = resolveSafePath(args.targetPath, 'targetPath', context);
    } catch (err) {
      return toolError(err.message);
    }

    let result;
    try {
      result = auditUiModule.auditDirectory(resolvedTarget);
    } catch (err) {
      return toolError(err.message);
    }

    if (result.scannedFiles === 0) return toolError(auditUiModule.NO_AUDIT_INPUT);
    const passed = strict ? result.errors === 0 && result.warnings === 0 : result.errors === 0;
    const text =
      `Audited ${result.scannedFiles} file(s) at ${args.targetPath}: ` +
      `${result.errors} error(s), ${result.warnings} warning(s) [${passed ? 'PASS' : 'FAIL'}].`;

    return toolSuccess(text, {
      mode: 'path',
      scannedFiles: result.scannedFiles,
      errors: result.errors,
      warnings: result.warnings,
      passed,
      strict,
      findings: result.findings,
    });
  }

  if (typeof args.content !== 'string' || !args.content.trim()) {
    return toolError('Invalid parameter "content": expected non-empty string.');
  }
  const filename = args.filename ?? 'component.tsx';
  if (typeof filename !== 'string' || hasPathTraversal(filename)) {
    return toolError('Invalid parameter "filename": path traversal is not allowed.');
  }

  const auditInline =
    typeof auditUiModule.auditContent === 'function'
      ? (content, file) => auditUiModule.auditContent(content, file)
      : (content, file) => auditUiModule.auditFileContent(file, content);

  const rawResult = auditInline(args.content, filename);
  const findings = Array.isArray(rawResult) ? rawResult : rawResult.findings || [];
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warn').length;
  const passed = strict ? errors === 0 && warnings === 0 : errors === 0;

  const text =
    `Audited inline "${filename}": ` +
    `${errors} error(s), ${warnings} warning(s) [${passed ? 'PASS' : 'FAIL'}].`;

  return toolSuccess(text, {
    mode: 'content',
    scannedFiles: 1,
    errors,
    warnings,
    passed,
    strict,
    findings,
  });
}

function handleGetComponentRecipe(rawArgs) {
  const args = assertObjectArgs(rawArgs);
  const kind = args.kind;
  if (kind !== 'recipe' && kind !== 'reference') {
    return toolError('Invalid parameter "kind": expected "recipe" or "reference".');
  }

  const dir = kind === 'recipe' ? RECIPES_DIR : REFERENCES_DIR;
  const ext = kind === 'recipe' ? '.tsx' : '.md';

  const files = fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((e) => e.isFile() && e.name.endsWith(ext))
        .map((e) => e.name)
        .sort()
    : [];

  const items = files.map((filename) => ({
    name: filename.slice(0, -ext.length),
    filename,
  }));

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
  const match = items.find((item) => item.name === cleanName);
  if (!match) {
    const available = items.map((i) => i.name).join(', ');
    return toolError(`Unknown ${kind} "${args.name}". Available: ${available}`);
  }

  const content = fs.readFileSync(path.join(dir, match.filename), 'utf8');
  return toolSuccess(`Loaded ${kind} "${match.name}" (${match.filename}).`, {
    kind,
    name: match.name,
    filename: match.filename,
    content,
  });
}

async function handleAuditLiveUi(rawArgs, context = {}) {
  const args = assertObjectArgs(rawArgs);
  if (typeof args.url !== 'string' || !args.url.trim()) {
    return toolError('Missing required parameter "url".');
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(args.url);
  } catch {
    return toolError(`Invalid URL "${args.url}". Expected http:// or https:// URL.`);
  }
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return toolError(`Unsupported URL protocol "${parsedUrl.protocol}". Use http: or https:.`);
  }

  const theme = args.theme ?? 'both';
  if (!['dark', 'light', 'both'].includes(theme)) {
    return toolError('Invalid parameter "theme": expected "dark", "light", or "both".');
  }

  const viewports = args.viewports ?? 'both';
  if (!['mobile', 'desktop', 'both'].includes(viewports)) {
    return toolError('Invalid parameter "viewports": expected "mobile", "desktop", or "both".');
  }

  let screenshotDir;
  if (args.screenshotDir !== undefined) {
    try {
      screenshotDir = resolveSafePath(args.screenshotDir, 'screenshotDir', context);
    } catch (err) {
      return toolError(err.message);
    }
  }

  const timeout = args.timeout ?? 15000;
  if (typeof timeout !== 'number' || !Number.isFinite(timeout) || timeout < 1000 || timeout > 120000) {
    return toolError('Invalid parameter "timeout": expected integer between 1000 and 120000 ms.');
  }

  let devices = null;
  if (args.devices !== undefined) {
    if (!Array.isArray(args.devices) || args.devices.some((d) => !DEVICE_NAMES.includes(d))) {
      return toolError(`Invalid parameter "devices": expected array of ${DEVICE_NAMES.join(', ')}.`);
    }
    devices = args.devices;
  }

  let routes = null;
  if (args.routes !== undefined) {
    if (!Array.isArray(args.routes) || args.routes.some((r) => typeof r !== 'string' || !r.trim())) {
      return toolError('Invalid parameter "routes": expected array of non-empty route strings.');
    }
    routes = args.routes;
  }

  let presets = null;
  if (args.presets !== undefined) {
    if (!Array.isArray(args.presets) || args.presets.some((p) => !PRESET_NAMES.includes(p))) {
      return toolError(`Invalid parameter "presets": expected array of ${PRESET_NAMES.join(', ')}.`);
    }
    presets = args.presets;
  }

  let playwrightFrom = null;
  if (args.playwrightFrom !== undefined) {
    try {
      playwrightFrom = resolveSafePath(args.playwrightFrom, 'playwrightFrom', context);
    } catch (err) {
      return toolError(err.message);
    }
  }

  if (!fs.existsSync(AUDIT_LIVE_PATH)) {
    const fallback = {
      status: 'playwright_unavailable',
      url: args.url,
      message: 'Live UI audit runner (audit-live.mjs) or Playwright is unavailable in this environment.',
      installHint: 'npm install --no-save playwright && npx playwright install chromium',
    };
    return toolSuccess(fallback.message, fallback);
  }

  const liveMod = await import(pathToFileURL(AUDIT_LIVE_PATH).href);
  const result = await liveMod.runLiveAudit({
    url: args.url,
    theme,
    viewports,
    devices,
    routes,
    presets,
    playwrightFrom,
    screenshotDir,
    timeout,
  });

  const text =
    result.status === 'playwright_unavailable'
      ? `${result.message} (${result.installHint || 'install playwright'})`
      : `Live audit for ${args.url}: status=${result.status}, passed=${Boolean(result.passed)}.`;

  return toolSuccess(text, result);
}

const UX_REMEDIATION = {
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
};

const UX_PATCH_EXAMPLES = {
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
};

const REPAIR_AGENT_HEADERS = {
  generic: 'AI Coding Assistant — Surgical UX/A11y Repair',
  claude: 'Claude Code — Surgical UX/A11y Repair',
  cursor: 'Cursor Agent — Surgical UX/A11y Repair',
  codex: 'Codex CLI — Surgical UX/A11y Repair',
  antigravity: 'Antigravity Agent — Surgical UX/A11y Repair',
};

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

function buildSuggestedPatches(findings) {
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

function findButtonBlocks(content) {
  const blocks = [];
  const openRe = /<button\b/gi;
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
    const closeMatch = /<\/button>/i.exec(rest);
    if (!closeMatch) continue;
    const inner = rest.slice(0, closeMatch.index);
    blocks.push({ index: startIdx, attrs, inner });
    openRe.lastIndex = openEnd + 1 + closeMatch.index + closeMatch[0].length;
  }
  return blocks;
}

export function collectUxHeuristics(filePath, content) {
  const findings = [];
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.css') return findings;

  const lines = content.split(/\r?\n/);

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
  for (const btn of findButtonBlocks(content)) {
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

  // 4. Flex container with code/pre missing min-w-0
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

  // 6 & 7. Opening-tag heuristics: non-semantic-click-handler & unlabeled-form-control
  const tags = auditUiModule.extractOpeningTags(content);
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
        const windowStart = Math.max(0, tag.startLine - 1 - 8);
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

  return findings;
}

function handleAuditUxSurface(rawArgs, context = {}) {
  const args = assertObjectArgs(rawArgs);
  const strict = args.strict ?? false;
  if (typeof strict !== 'boolean') {
    return toolError('Invalid parameter "strict": expected boolean.');
  }
  const targetAgent = args.targetAgent ?? 'generic';
  if (
    typeof targetAgent !== 'string' ||
    !Object.prototype.hasOwnProperty.call(REPAIR_AGENT_HEADERS, targetAgent)
  ) {
    return toolError(
      'Invalid parameter "targetAgent": expected generic, claude, cursor, codex, or antigravity.'
    );
  }

  const hasTarget = args.targetPath !== undefined;
  const hasContent = args.content !== undefined;
  if (!hasTarget && !hasContent) {
    return toolError('Provide either "targetPath" or "content" to audit.');
  }
  if (hasTarget && hasContent) {
    return toolError('Provide either "targetPath" or "content", not both.');
  }

  let mode = 'content';
  let scannedFiles = 1;
  let targetLabel = 'component.tsx';
  let findings = [];

  if (hasTarget) {
    mode = 'path';
    targetLabel = args.targetPath;
    let resolvedTarget;
    try {
      resolvedTarget = resolveSafePath(args.targetPath, 'targetPath', context);
    } catch (err) {
      return toolError(err.message);
    }

    try {
      const baseReport = auditUiModule.auditDirectory(resolvedTarget);
      scannedFiles = baseReport.scannedFiles;
      if (scannedFiles === 0) return toolError(auditUiModule.NO_AUDIT_INPUT);
      findings.push(...baseReport.findings);
      const files = auditUiModule.collectFiles(resolvedTarget);
      const baseDir = resolveWorkspaceBaseDir(context);
      for (const file of files) {
        const fileContent = fs.readFileSync(file, 'utf8');
        const rel = baseDir ? path.relative(baseDir, file) || file : file;
        findings.push(...collectUxHeuristics(rel, fileContent));
      }
    } catch (err) {
      return toolError(err.message);
    }
  } else {
    if (typeof args.content !== 'string' || !args.content.trim()) {
      return toolError('Invalid parameter "content": expected non-empty string.');
    }
    const filename = args.filename ?? 'component.tsx';
    if (typeof filename !== 'string' || hasPathTraversal(filename)) {
      return toolError('Invalid parameter "filename": path traversal is not allowed.');
    }
    targetLabel = filename;
    const baseInline = auditUiModule.auditContent(args.content, filename);
    findings.push(...baseInline.findings, ...collectUxHeuristics(filename, args.content));
  }

  findings.sort((a, b) => a.line - b.line);
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warn').length;
  const passed = strict ? errors === 0 && warnings === 0 : errors === 0;
  const uxScore = Math.max(0, 100 - errors * 15 - warnings * 5);
  const remediation = Array.from(
    new Set(findings.map((f) => UX_REMEDIATION[f.rule]).filter(Boolean))
  );
  const suggestedPatches = buildSuggestedPatches(findings);
  const repairPrompt = buildAiRepairPrompt({
    file: targetLabel,
    uxScore,
    findings,
    suggestedPatches,
    targetAgent,
  });

  const text =
    `UX surface audit (${mode}, ${scannedFiles} file(s)): score=${uxScore}/100, ` +
    `${errors} error(s), ${warnings} warning(s) [${passed ? 'PASS' : 'FAIL'}].`;

  return toolSuccess(text, {
    mode,
    scannedFiles,
    uxScore,
    errors,
    warnings,
    passed,
    strict,
    findings,
    remediation,
    suggestedPatches,
    repairPrompt,
  });
}

function generateMobilePlaywrightConfig(baseUrl) {
  return `import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

const chromePath = '/usr/bin/google-chrome';
const hasChrome = fs.existsSync(chromePath);

const IOS_SAFARI_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const PIXEL_CHROME_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';

const browserConfig = {
  browserName: 'chromium' as const,
  launchOptions: hasChrome ? { executablePath: chromePath } : undefined,
};

export default defineConfig({
  testDir: './e2e',
  testMatch: 'mobile-ux-audit.spec.ts',
  fullyParallel: true,
  retries: 0,
  workers: 4,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['json', { outputFile: 'test-results/mobile-qa/results.json' }]],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || ${JSON.stringify(baseUrl)},
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'iphone-se',
      use: {
        ...browserConfig,
        viewport: { width: 375, height: 667 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
        userAgent: IOS_SAFARI_UA,
      },
    },
    {
      name: 'iphone-15',
      use: {
        ...browserConfig,
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
        userAgent: IOS_SAFARI_UA,
      },
    },
    {
      name: 'iphone-15-pro-max',
      use: {
        ...browserConfig,
        viewport: { width: 430, height: 932 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
        userAgent: IOS_SAFARI_UA,
      },
    },
    {
      name: 'pixel-7',
      use: {
        ...browserConfig,
        viewport: { width: 412, height: 915 },
        deviceScaleFactor: 2.625,
        isMobile: true,
        hasTouch: true,
        userAgent: PIXEL_CHROME_UA,
      },
    },
  ],
});
`;
}

function generateMobileAuditSpec(routes) {
  const routesLiteral = JSON.stringify(routes, null, 2);
  return `import { test, expect, type Page } from '@playwright/test';

const ROUTES = ${routesLiteral} as const;

async function collectRouteDiagnostics(page: Page, device: string, route: string, pageErrors: string[], hydrationErrors: string[]) {
  const metrics = await page.evaluate(() => {
    const buildSelector = (el: Element): string => {
      if (el.id) return \`#\${el.id}\`;
      const tag = el.tagName.toLowerCase();
      const aria = el.getAttribute('aria-label');
      if (aria) return \`\${tag}[aria-label="\${aria.slice(0, 40)}"]\`;
      return tag;
    };

    const isVisible = (el: Element): boolean => {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };

    const innerWidth = window.innerWidth;
    const docScrollWidth = document.documentElement.scrollWidth;

    const brokenImages = Array.from(document.querySelectorAll('img'))
      .filter(isVisible)
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => ({ src: img.currentSrc || img.getAttribute('src') || '(no src)', alt: img.getAttribute('alt') || '' }));

    const inputZoomIssues = Array.from(document.querySelectorAll('input, textarea, select'))
      .filter((el) => !(el.tagName === 'INPUT' && (el as HTMLInputElement).type === 'hidden'))
      .filter(isVisible)
      .map((el) => ({ selector: buildSelector(el), fontSize: parseFloat(window.getComputedStyle(el).fontSize) }))
      .filter((item) => Number.isFinite(item.fontSize) && item.fontSize < 16);

    const touchTargetLt40: Array<{ selector: string; width: number; height: number }> = [];
    const touchTargetLt44: Array<{ selector: string; width: number; height: number }> = [];
    for (const el of Array.from(document.querySelectorAll('button, a, [role="tab"]'))) {
      if (!isVisible(el)) continue;
      if (el.tagName === 'A' && el.closest('p, li')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 40 || rect.height < 40) {
        touchTargetLt40.push({ selector: buildSelector(el), width: Math.round(rect.width), height: Math.round(rect.height) });
      } else if (rect.width < 44 || rect.height < 44) {
        touchTargetLt44.push({ selector: buildSelector(el), width: Math.round(rect.width), height: Math.round(rect.height) });
      }
    }

    const fixedOverlaps: Array<{ fixedSelector: string; targetSelector: string; intersectionArea: number }> = [];
    const fixedEls = Array.from(document.querySelectorAll('*')).filter((el) => isVisible(el) && window.getComputedStyle(el).position === 'fixed');
    const primaryControls = Array.from(document.querySelectorAll('input:not([type="hidden"]), textarea, select, button[type="submit"], [role="tab"]')).filter(isVisible);
    for (const fEl of fixedEls) {
      const fRect = fEl.getBoundingClientRect();
      for (const tEl of primaryControls) {
        if (fEl === tEl || fEl.contains(tEl)) continue;
        const tRect = tEl.getBoundingClientRect();
        const ox = Math.max(0, Math.min(fRect.right, tRect.right) - Math.max(fRect.left, tRect.left));
        const oy = Math.max(0, Math.min(fRect.bottom, tRect.bottom) - Math.max(fRect.top, tRect.top));
        if (ox * oy > 0) {
          fixedOverlaps.push({ fixedSelector: buildSelector(fEl), targetSelector: buildSelector(tEl), intersectionArea: Math.round(ox * oy) });
        }
      }
    }

    return { innerWidth, docScrollWidth, brokenImages, inputZoomIssues, touchTargetLt40, touchTargetLt44, fixedOverlaps };
  });

  return { device, route, ...metrics, pageErrors, hydrationErrors };
}

test.describe('Precision Lab Mobile UX Audit', () => {
  for (const route of ROUTES) {
    test(\`audit route \${route}\`, async ({ page }, testInfo) => {
      const pageErrors: string[] = [];
      const hydrationErrors: string[] = [];
      page.on('pageerror', (err) => pageErrors.push(err.message));
      page.on('console', (msg) => {
        if (msg.type() === 'error' || msg.type() === 'warning') {
          const text = msg.text();
          if (/hydration/i.test(text) || /Minified React error #(418|423|425)/i.test(text)) {
            hydrationErrors.push(text);
          }
        }
      });

      const response = await page.goto(route, { waitUntil: 'load' });
      expect(response).not.toBeNull();
      expect(response!.status()).toBeLessThan(400);

      const diagnostics = await collectRouteDiagnostics(page, testInfo.project.name, route, pageErrors, hydrationErrors);
      expect(diagnostics.docScrollWidth).toBeLessThanOrEqual(diagnostics.innerWidth);
      expect(diagnostics.pageErrors).toEqual([]);
      expect(diagnostics.hydrationErrors).toEqual([]);
      expect(diagnostics.brokenImages).toEqual([]);
      expect(diagnostics.fixedOverlaps).toEqual([]);
      expect(diagnostics.touchTargetLt40).toEqual([]);
    });
  }

  test('interactive flow: mobile nav drawer and tabs when present', async ({ page }) => {
    await page.goto(ROUTES[0], { waitUntil: 'load' });
    const menuToggle = page.locator('header button[aria-expanded]').first();
    if (await menuToggle.count()) {
      await menuToggle.click();
      await expect(menuToggle).toHaveAttribute('aria-expanded', 'true');
      await menuToggle.click();
    }
    const tabs = page.locator('[role="tab"]');
    if ((await tabs.count()) >= 2) {
      await tabs.nth(1).click();
      await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    }
  });
});
`;
}

function handleScaffoldMobileQa(rawArgs, context = {}) {
  const args = assertObjectArgs(rawArgs);
  const baseUrl = args.baseUrl ?? 'http://127.0.0.1:3000';
  const routes = args.routes ?? ['/', '/about', '/contact'];
  const outDirRaw = args.outDir ?? '.';
  const dryRun = args.dryRun ?? true;

  if (typeof baseUrl !== 'string' || !baseUrl.trim()) {
    return toolError('Invalid parameter "baseUrl": expected non-empty URL string.');
  }
  let parsedBase;
  try {
    parsedBase = new URL(baseUrl);
  } catch {
    return toolError(`Invalid parameter "baseUrl": "${baseUrl}".`);
  }
  if (!['http:', 'https:'].includes(parsedBase.protocol)) {
    return toolError(`Unsupported protocol "${parsedBase.protocol}" for baseUrl.`);
  }

  if (!Array.isArray(routes) || routes.length === 0 || routes.some((r) => typeof r !== 'string' || !r.startsWith('/'))) {
    return toolError('Invalid parameter "routes": expected non-empty array of routes starting with "/".');
  }
  if (typeof dryRun !== 'boolean') {
    return toolError('Invalid parameter "dryRun": expected boolean.');
  }

  let outDir;
  try {
    outDir = resolveSafePath(outDirRaw, 'outDir', context);
  } catch (err) {
    return toolError(err.message);
  }

  const configContent = generateMobilePlaywrightConfig(baseUrl);
  const specContent = generateMobileAuditSpec(routes);

  const outputs = [
    { path: path.join(outDir, 'playwright.mobile.config.ts'), content: configContent },
    { path: path.join(outDir, 'e2e', 'mobile-ux-audit.spec.ts'), content: specContent },
  ];

  const fileSummaries = outputs.map((f) => ({
    path: f.path,
    bytes: Buffer.byteLength(f.content, 'utf8'),
  }));

  if (!dryRun) {
    for (const file of outputs) {
      fs.mkdirSync(path.dirname(file.path), { recursive: true });
      fs.writeFileSync(file.path, file.content, 'utf8');
    }
  }

  const verb = dryRun ? 'Dry-run mobile QA plan' : 'Scaffolded mobile QA suite';
  const text = `${verb} (${routes.length} route(s), 4 devices):\n` + fileSummaries.map((f) => `- ${f.path} (${f.bytes} bytes)`).join('\n');

  return toolSuccess(text, {
    dryRun,
    baseUrl,
    routes,
    files: fileSummaries,
    previews: {
      config: configContent,
      spec: specContent,
    },
  });
}

export const INTERACTION_BLUEPRINTS = {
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
    title: '5-Archetype Editorial & Product Footer',
    summary: 'Five IA-matched footer archetypes (saas-multi-column, dev-platform-docs, editorial-monolith, minimal-app-utility, commerce-trust) with compact StatusPill legal-bar pattern and optional CTA band.',
    architecture: [
      'Select one of 5 archetypes: `saas-multi-column` (4-col link grid + newsletter/CTA), `dev-platform-docs` (API/SDK/CLI trees + compact legal bar), `editorial-monolith` (brand wordmark + `$ tree ./routes` + 4-col grid), `minimal-app-utility` (single-row legal/theme/locale bar), `commerce-trust` (shipping/returns/payment trust + support links).',
      'Optional top CTA band using `brand-gradient-surface text-[var(--on-brand-gradient)]` for guaranteed AA contrast across all presets.',
      'Compact `StatusPill` in the legal bar: single `/api/health` fetch on mount (`cache: "no-store"`), click toggles accessible Popover with `tabular-nums` latency, runtime label, and manual Refresh button.',
      'Collapsible `$ tree ./routes` sitemap with live filter input (`text-base md:text-sm`, IME-safe Enter guard) and `aria-expanded`.',
    ],
    cssPrimitives: [
      'min-h-[44px] on every footer link, StatusPill trigger, refresh button, and tree toggle',
      'tabular-nums on StatusPill latency and uptime metrics',
      'brand-gradient-surface + text-[var(--on-brand-gradient)] on CTA button',
      '1px hairline dividers (border-[var(--border-hairline)]) separating footer tiers',
    ],
    a11yAndMotion: [
      'Never auto-poll `/api/health` in a background timer; fetch once on mount and provide explicit manual refresh.',
      'Use `aria-expanded` and `aria-controls` on `$ tree` and `StatusPill` popover triggers, and `aria-label` on icon-only refresh button.',
    ],
    antiPatterns: [
      'Hardcoding personal brand leaks or UI emojis in footer status badges.',
      'Using `text-xs` or `text-sm` without `text-base md:text-sm` on footer newsletter or route filter inputs.',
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
  'navigation-chrome': {
    title: 'Navigation Chrome Primitives',
    summary: 'Accessible wayfinding primitives: SkipToContent, BackToTop, Breadcrumbs, ScrollSpyToc, and Pagination with 44px targets and reduced-motion guards.',
    architecture: [
      '`SkipToContent`: first focusable DOM anchor (`sr-only focus:not-sr-only`) targeting `#main-content` with `min-h-11`.',
      '`BackToTop`: appears after scroll threshold (`scrollY > 420`), uses `behavior: prefersReducedMotion ? "auto" : "smooth"`, and never obscures bottom mobile bars.',
      '`Breadcrumbs`: `<nav aria-label="Breadcrumb">` with `<ol>` semantic list and `aria-current="page"` on the terminal crumb.',
      '`ScrollSpyToc`: `IntersectionObserver`-driven active heading tracker with `aria-current="location"` and `scroll-mt-24` target offset.',
      '`Pagination`: `tabular-nums` page buttons (`min-h-11 min-w-11`), `aria-current="page"`, and explicit `aria-label` on prev/next arrows.',
    ],
    cssPrimitives: [
      'min-h-11 min-w-11 touch-manipulation on all interactive wayfinding controls',
      'tabular-nums on Pagination page numbers and ScrollSpyToc progress indicators',
      'scroll-mt-24 on anchored headings targeted by SkipToContent and ScrollSpyToc',
    ],
    a11yAndMotion: [
      'Honor `prefers-reduced-motion: reduce` in `BackToTop` and `ScrollSpyToc` scroll behavior.',
      'Ensure `SkipToContent` meets WCAG AA contrast in both Obsidian Dark and Crisp Light when focused.',
    ],
    antiPatterns: [
      'Using `<div>` click handlers instead of `<a href>` or `<button type="button">` for breadcrumbs and pagination.',
      'Floating `BackToTop` overlapping fixed bottom `StickySaveBar` or cookie/consent banners on 375px mobile.',
    ],
    verificationChecklist: [
      'audit_ui_code passes with 0 `touch-target-44` and 0 `icon-button-aria-label` findings.',
      'Tab from page load reveals `SkipToContent` above the header and jumps cleanly to `#main-content`.',
    ],
  },
  'feedback-primitives': {
    title: 'Transient & Inline Feedback Primitives',
    summary: 'Disambiguated feedback system: ToastRegion/useToast, Tooltip, Popover, EmptyState, and CopyCodeButton with ARIA live regions and keyboard escape.',
    architecture: [
      '`ToastProvider` + `ToastRegion` + `useToast`: polite `aria-live="polite"` stack (max 3 visible), auto-dismiss timer paused on hover/focus, and `min-h-11` dismiss/undo buttons.',
      '`Tooltip`: hover/focus-visible hint (`role="tooltip"`, `aria-describedby`), never holding interactive buttons or critical error text.',
      '`Popover`: click-triggered floating panel (`aria-expanded`, Escape + outside-click dismiss) for interactive details like `StatusPill` health metrics.',
      '`EmptyState`: structured zero-data surface with crisp SVG icon (zero emojis), clear explanation, and `min-h-11` recovery/reset CTA.',
      '`CopyCodeButton`: 1-click `navigator.clipboard.writeText` with `aria-live="polite"` confirmation and >=44px hit area.',
    ],
    cssPrimitives: [
      'min-h-11 on Toast dismiss, Popover trigger, EmptyState CTA, and CopyCodeButton',
      '1px hairline borders (--border-hairline) and surface tokens (--surface-elevated)',
      'motion-reduce:transition-none motion-reduce:animate-none on toast and popover entry',
    ],
    a11yAndMotion: [
      'Use `role="status"` / `aria-live="polite"` for non-urgent toasts and `role="alert"` only for critical errors.',
      'Restore focus to the trigger when closing a `Popover` via Escape.',
    ],
    antiPatterns: [
      'Putting interactive links or buttons inside a hover-only `Tooltip` instead of a `Popover`.',
      'Rendering UI emojis inside `EmptyState` or `Toast` status badges.',
    ],
    verificationChecklist: [
      'audit_ui_code reports 0 `emoji-in-ui` and 0 `touch-target-44` errors.',
      'Escape closes active `Popover` and returns focus to trigger element.',
    ],
  },
};

function handleSynthesizeDesignDirection(rawArgs) {
  const args = assertObjectArgs(rawArgs);
  try {
    const result = synthesizeDesignDirection({
      brand: args.brand,
      domain: args.domain,
      aesthetic: args.aesthetic,
      hue: args.hue,
      secondaryHue: args.secondaryHue,
      primaryHex: args.primaryHex,
      secondaryHex: args.secondaryHex,
      polarity: args.polarity,
      layoutGrammar: args.layoutGrammar,
      motionArchetype: args.motionArchetype,
    });
    const summaryLines = [
      `Synthesized "${result.direction.brand}" (${result.direction.aestheticLabel} + ${result.direction.layoutLabel} + ${result.direction.motionLabel}):`,
    ];
    if (result.palette.light) {
      summaryLines.push(`- Light primary: ${result.palette.light.primary} (fg ${result.palette.light.primaryForeground})`);
    }
    if (result.palette.dark) {
      summaryLines.push(`- Dark primary: ${result.palette.dark.primary} (fg ${result.palette.dark.primaryForeground})`);
    }
    return toolSuccess(summaryLines.join('\n'), result);
  } catch (err) {
    return toolError(err.message);
  }
}

function handleGetInteractionBlueprint(rawArgs) {
  const args = assertObjectArgs(rawArgs);
  const surface = args.surface;
  if (typeof surface !== 'string' || !BLUEPRINT_SURFACES.includes(surface)) {
    return toolError(
      `Invalid parameter "surface": expected one of ${BLUEPRINT_SURFACES.join(', ')}.`
    );
  }
  const bp = INTERACTION_BLUEPRINTS[surface];
  const payload = { surface, ...bp };
  const text = `${bp.title} (${surface}): ${bp.summary}`;
  return toolSuccess(text, payload);
}

const TARGET_AGENTS = ['generic', 'claude', 'codex', 'cursor', 'antigravity'];

function formatAgentPromptForTarget(item, targetAgent) {
  const header = `Pattern: ${item.name} (${item.slug}) | Category: ${item.category} | Motion: ${item.motionLevel}`;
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

function truncateCompact(str, maxLen) {
  if (typeof str !== 'string') return '';
  if (str.length <= maxLen) return str;
  return `${str.slice(0, maxLen - 3).trimEnd()}...`;
}

export function searchPatternRegistry(registryData, rawArgs = {}, recipesDir = RECIPES_DIR) {
  const args = assertObjectArgs(rawArgs);
  const query = args.query ?? '';
  const category = args.category;
  const aesthetic = args.aesthetic;
  const targetAgent = args.targetAgent ?? 'generic';
  const framework = args.framework ?? 'react';
  const includeCode = Boolean(args.includeCode);
  if (args.compact !== undefined && typeof args.compact !== 'boolean') {
    throw new Error('Invalid parameter "compact": expected boolean.');
  }
  const compact = !includeCode && (args.compact ?? true);

  if (typeof query !== 'string') {
    throw new Error('Invalid parameter "query": expected string.');
  }
  if (category !== undefined && !['ai-agent', 'controls', 'motion-3d', 'editorial-ops'].includes(category)) {
    throw new Error('Invalid parameter "category": expected ai-agent, controls, motion-3d, or editorial-ops.');
  }
  if (aesthetic !== undefined && !AESTHETIC_NAMES.includes(aesthetic)) {
    throw new Error(`Invalid parameter "aesthetic": expected one of ${AESTHETIC_NAMES.join(', ')}.`);
  }
  if (typeof targetAgent !== 'string' || !TARGET_AGENTS.includes(targetAgent)) {
    throw new Error(`Invalid parameter "targetAgent": expected one of ${TARGET_AGENTS.join(', ')}.`);
  }
  if (typeof framework !== 'string' || !SUPPORTED_FRAMEWORKS.includes(framework)) {
    throw new Error(`Invalid parameter "framework": expected one of ${SUPPORTED_FRAMEWORKS.join(', ')}.`);
  }

  const needle = query.trim().toLowerCase();
  const matched = (registryData?.items || []).filter((item) => {
    if (category && item.category !== category) return false;
    if (aesthetic && (!Array.isArray(item.aesthetics) || !item.aesthetics.includes(aesthetic))) {
      return false;
    }
    if (!needle) return true;
    const haystack = [
      item.slug,
      item.name,
      item.description,
      ...(Array.isArray(item.tags) ? item.tags : []),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(needle);
  });

  if (compact) {
    return {
      version: registryData?.version ?? '6.0.0',
      targetAgent,
      framework,
      compact: true,
      totalMatches: matched.length,
      nextAction: 'search_pattern_registry({query,compact:false}) or get_component_recipe({kind:"recipe",name})',
      items: matched.map((item) => ({
        slug: item.slug,
        name: item.name,
        category: item.category,
        description: truncateCompact(item.description, 32),
        aesthetics: item.aesthetics,
      })),
    };
  }

  const items = matched.map((item) => {
    const adapted = adaptPatternForFramework(item, framework);
    const entry = {
      slug: item.slug,
      name: item.name,
      filename: item.filename,
      category: item.category,
      tags: item.tags,
      aesthetics: item.aesthetics,
      motionLevel: item.motionLevel,
      description: item.description,
      dependencies: item.dependencies,
      agentPrompt: `${formatAgentPromptForTarget(item, targetAgent)}\n\nFramework (${framework}): ${adapted.promptAddendum}`,
      starterCode: adapted.starterCode,
    };
    if (includeCode) {
      const recipePath = path.join(recipesDir, item.filename);
      if (fs.existsSync(recipePath)) {
        entry.code = fs.readFileSync(recipePath, 'utf8');
      }
    }
    return entry;
  });

  return {
    version: registryData?.version ?? '6.0.0',
    targetAgent,
    framework,
    compact: false,
    totalMatches: items.length,
    items,
  };
}

function handleSearchPatternRegistry(rawArgs) {
  if (!fs.existsSync(REGISTRY_PATH)) {
    return toolError('Missing pattern registry: skills/precision-lab-ui/assets/registry.json');
  }
  try {
    const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
    const result = searchPatternRegistry(registry, rawArgs, RECIPES_DIR);
    const summary = result.compact
      ? `${result.totalMatches} pattern(s) (compact). Pass compact:false or get_component_recipe for code.`
      : result.totalMatches === 0
        ? `No pattern recipes matched (query="${rawArgs?.query ?? ''}").`
        : `Found ${result.totalMatches} pattern(s) for targetAgent="${result.targetAgent}", framework="${result.framework}": ${result.items.map((i) => i.slug).join(', ')}`;
    return toolSuccess(summary, result);
  } catch (err) {
    return toolError(err.message);
  }
}

function countDtcgTokens(obj) {
  if (!obj || typeof obj !== 'object') return 0;
  if ('$value' in obj) return 1;
  let count = 0;
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('$')) continue;
    count += countDtcgTokens(v);
  }
  return count;
}

function handleCompileDtcgTokens(rawArgs, context = {}) {
  const args = assertObjectArgs(rawArgs);
  if (args.brand !== undefined && typeof args.brand !== 'string') {
    return toolError('Invalid parameter "brand": expected string.');
  }
  if (args.legacyThemeSyntax !== undefined && typeof args.legacyThemeSyntax !== 'boolean') {
    return toolError('Invalid parameter "legacyThemeSyntax": expected boolean.');
  }
  if (args.diffBefore !== undefined && typeof args.diffBefore !== 'string') {
    return toolError('Invalid parameter "diffBefore": expected string.');
  }
  if (args.selection !== undefined && (!args.selection || typeof args.selection !== 'object' || Array.isArray(args.selection))) {
    return toolError('Invalid parameter "selection": expected object mapping modifier names to context strings.');
  }
  let baseDir;
  if (args.baseDir !== undefined) {
    try {
      baseDir = resolveSafePath(args.baseDir, 'baseDir', context);
    } catch (err) {
      return toolError(err.message);
    }
  }

  const explicitBrand = typeof args.brand === 'string' && args.brand.trim() ? args.brand.trim() : '';
  const brand = explicitBrand || 'Precision Lab';
  const legacyThemeSyntax = Boolean(args.legacyThemeSyntax);
  const selection = args.selection ?? {};

  const hasCanonicalInput = args.inputFormat !== undefined || args.content !== undefined;
  let resolvedSource;
  let resolvedContent;
  let resolverDoc;

  if (hasCanonicalInput) {
    if (typeof args.inputFormat !== 'string' || !DTCG_INPUT_FORMATS.includes(args.inputFormat)) {
      return toolError(`Invalid parameter "inputFormat": expected one of ${DTCG_INPUT_FORMATS.join(', ')}.`);
    }
    if (args.inputFormat === 'resolver' && args.resolverDoc && typeof args.resolverDoc === 'object' && !Array.isArray(args.resolverDoc)) {
      resolvedSource = 'resolver';
      resolverDoc = args.resolverDoc;
    } else if (typeof args.content !== 'string' || !args.content.trim()) {
      return toolError('Invalid parameter "content": expected non-empty string.');
    } else {
      resolvedSource = args.inputFormat;
      resolvedContent = args.content;
    }
  } else {
    const sourceFormatArg = String(args.sourceFormat ?? 'auto');
    if (!['auto', ...DTCG_INPUT_FORMATS].includes(sourceFormatArg)) {
      return toolError('Invalid parameter "sourceFormat": expected auto, dtcg, css, design-md, or resolver.');
    }
    if (sourceFormatArg === 'auto') {
      if (args.resolverDoc && typeof args.resolverDoc === 'object' && !Array.isArray(args.resolverDoc)) {
        resolvedSource = 'resolver';
      } else if (args.dtcgTokens && typeof args.dtcgTokens === 'object' && !Array.isArray(args.dtcgTokens)) {
        resolvedSource = args.dtcgTokens.version === '2025.10' && Array.isArray(args.dtcgTokens.resolutionOrder) ? 'resolver' : 'dtcg';
      } else if (typeof args.css === 'string' && args.css.trim()) {
        resolvedSource = 'css';
      } else if (typeof args.designMd === 'string' && args.designMd.trim()) {
        resolvedSource = 'design-md';
      } else {
        return toolError('Provide "inputFormat" + "content", or one of "resolverDoc", "dtcgTokens", "css", or "designMd".');
      }
    } else {
      resolvedSource = sourceFormatArg;
    }

    if (resolvedSource === 'resolver') {
      const doc = args.resolverDoc ?? args.dtcgTokens;
      if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
        return toolError('Invalid parameter "resolverDoc": expected W3C DTCG 2025.10 resolver object.');
      }
      resolverDoc = doc;
    } else if (resolvedSource === 'dtcg') {
      if (!args.dtcgTokens || typeof args.dtcgTokens !== 'object' || Array.isArray(args.dtcgTokens)) {
        return toolError('Invalid parameter "dtcgTokens": expected W3C DTCG JSON object.');
      }
      resolvedContent = JSON.stringify(args.dtcgTokens);
    } else if (resolvedSource === 'css') {
      if (typeof args.css !== 'string' || !args.css.trim()) {
        return toolError('Invalid parameter "css": expected non-empty CSS string.');
      }
      resolvedContent = args.css;
    } else {
      if (typeof args.designMd !== 'string' || !args.designMd.trim()) {
        return toolError('Invalid parameter "designMd": expected non-empty DESIGN.md markdown.');
      }
      resolvedContent = args.designMd;
    }
  }

  let outputFormats;
  if (args.outputFormats !== undefined) {
    if (
      !Array.isArray(args.outputFormats) ||
      args.outputFormats.length === 0 ||
      args.outputFormats.some((f) => typeof f !== 'string' || !DTCG_OUTPUT_FORMATS.includes(f))
    ) {
      return toolError(`Invalid parameter "outputFormats": expected non-empty array of ${DTCG_OUTPUT_FORMATS.join(', ')}.`);
    }
    outputFormats = [...new Set(args.outputFormats)];
  } else {
    const targetFormatArg = String(args.targetFormat ?? 'all');
    if (!['all', ...DTCG_OUTPUT_FORMATS].includes(targetFormatArg)) {
      return toolError('Invalid parameter "targetFormat": expected all, dtcg, css, or design-md.');
    }
    outputFormats = targetFormatArg === 'all' ? [...DTCG_OUTPUT_FORMATS] : [targetFormatArg];
  }
  const targetFormat = outputFormats.length === DTCG_OUTPUT_FORMATS.length ? 'all' : outputFormats[0];

  try {
    const fullResult = compileDtcgTokens({
      inputFormat: resolvedSource,
      content: resolvedContent,
      resolverDoc,
      selection,
      legacyThemeSyntax,
      baseDir,
      brand,
      outputFormats: DTCG_OUTPUT_FORMATS,
    });
    const outputs = {};
    if (outputFormats.includes('css')) outputs.css = fullResult.outputs.css;
    if (outputFormats.includes('dtcg')) outputs.dtcg = fullResult.outputs.dtcg;
    if (outputFormats.includes('design-md')) outputs.designMd = fullResult.outputs.designMd;

    const tokenCount = countDtcgTokens(fullResult.outputs.dtcg);
    const summary =
      `Compiled ${resolvedSource} -> [${outputFormats.join(', ')}] (${tokenCount} tokens) for "${fullResult.brand}" ` +
      `(contrast=${fullResult.contrastReport.passed ? 'PASS' : 'WARN'}).`;

    const payload = {
      brand: fullResult.brand,
      inputFormat: resolvedSource,
      outputFormats,
      outputs,
      sourceFormat: resolvedSource,
      targetFormat,
      dtcgTokens: fullResult.outputs.dtcg,
      cssTokens: fullResult.outputs.css,
      designMd: fullResult.outputs.designMd,
      contrastReport: fullResult.contrastReport,
      tokenCount,
    };
    if (fullResult.resolvedTokens !== undefined) {
      payload.resolvedTokens = fullResult.resolvedTokens;
    }
    if (typeof args.diffBefore === 'string' && args.diffBefore.trim()) {
      payload.contrastDiff = diffDtcgContrast(args.diffBefore, fullResult.outputs.dtcg, { brand });
    }

    return toolSuccess(summary, payload);
  } catch (err) {
    return toolError(err.message);
  }
}

function normalizeVietnamese(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, (ch) => (ch === 'đ' ? 'd' : 'D'))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function lookupUiTerminology(terminologyData, rawArgs = {}) {
  const args = assertObjectArgs(rawArgs);
  const query = args.query ?? '';
  const category = args.category;
  const discipline = args.discipline;
  const comparePair = args.comparePair;
  const slug = args.slug;
  const limit = args.limit ?? 8;
  if (args.compact !== undefined && typeof args.compact !== 'boolean') {
    throw new Error('Invalid parameter "compact": expected boolean.');
  }
  const compact = args.compact ?? true;

  if (typeof query !== 'string') {
    throw new Error('Invalid parameter "query": expected string.');
  }
  if (category !== undefined && typeof category !== 'string') {
    throw new Error('Invalid parameter "category": expected string.');
  }
  if (discipline !== undefined && typeof discipline !== 'string') {
    throw new Error('Invalid parameter "discipline": expected string.');
  }
  if (comparePair !== undefined && typeof comparePair !== 'string') {
    throw new Error('Invalid parameter "comparePair": expected string.');
  }
  if (slug !== undefined && typeof slug !== 'string') {
    throw new Error('Invalid parameter "slug": expected string.');
  }
  if (typeof limit !== 'number' || !Number.isInteger(limit) || limit < 1 || limit > 50) {
    throw new Error('Invalid parameter "limit": expected integer between 1 and 50.');
  }

  const allTerms = Array.isArray(terminologyData?.terms) ? terminologyData.terms : [];
  const allDisambiguations = Array.isArray(terminologyData?.disambiguations) ? terminologyData.disambiguations : [];
  const allDisciplines = Array.isArray(terminologyData?.disciplines) ? terminologyData.disciplines : [];

  const normCategory = category ? normalizeVietnamese(category) : '';
  const normDiscipline = discipline ? normalizeVietnamese(discipline) : '';
  const normPair = comparePair ? normalizeVietnamese(comparePair) : '';
  const normSlug = slug ? normalizeVietnamese(slug) : '';
  const normQuery = normalizeVietnamese(query);
  const queryTokens = normQuery ? normQuery.split(/\s+/).filter((t) => t.length >= 2) : [];

  let matchedDisambiguations = [];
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

  const scored = [];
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

  let disciplines = [];
  if (normDiscipline) {
    disciplines = allDisciplines.filter((d) => normalizeVietnamese(d.id) === normDiscipline);
  } else if (matches.length > 0) {
    const referencedIds = new Set(matches.flatMap((m) => m.disciplines || []));
    disciplines = allDisciplines.filter((d) => referencedIds.has(d.id));
  } else if (!normQuery && !normCategory && !normPair && !normSlug) {
    disciplines = allDisciplines;
  }

  const basePayload = {
    query: query.trim(),
    version: terminologyData?.version ?? '6.0.0',
    compact,
    totalTerms: allTerms.length,
    totalMatches,
  };

  if (compact) {
    return {
      ...basePayload,
      nextAction: 'lookup_ui_terminology({slug,compact:false}) for full EN/VI details, whenToUse, a11yNotes, and aiPrompt.',
      matches: matches.map((m) => ({
        canonicalName: m.canonicalName,
        slug: m.slug,
        category: m.category,
        disciplines: m.disciplines,
        summary: truncateCompact(m.summary, 100),
        confusedWith: m.confusedWith,
        recipeSlug: m.recipeSlug,
        blueprintSurface: m.blueprintSurface,
        matchScore: m.matchScore,
      })),
      disambiguations: disambiguations.map((d) => ({
        id: d.id,
        title: d.title,
        terms: d.terms,
        summary: truncateCompact(d.summary, 140),
      })),
      disciplines: disciplines.map((d) => ({
        id: d.id,
        name: d.name,
        shortName: d.shortName,
      })),
    };
  }

  return {
    ...basePayload,
    matches,
    disambiguations,
    disciplines,
  };
}

function handleLookupUiTerminology(rawArgs) {
  if (!fs.existsSync(TERMINOLOGY_PATH)) {
    return toolError('Missing terminology dictionary: skills/precision-lab-ui/assets/terminology.json');
  }
  try {
    const terminologyData = JSON.parse(fs.readFileSync(TERMINOLOGY_PATH, 'utf8'));
    const result = lookupUiTerminology(terminologyData, rawArgs);
    const summary =
      result.totalMatches === 0
        ? `No UI terminology matched (query="${result.query}").`
        : `Found ${result.totalMatches} UI term(s) (showing ${result.matches.length}): ${result.matches.map((m) => m.canonicalName).join(', ')}`;
    return toolSuccess(summary, result);
  } catch (err) {
    return toolError(err.message);
  }
}

export async function callTool(name, args, context = {}) {
  switch (name) {
    case 'get_design_tokens':
      return handleGetDesignTokens(args);
    case 'scaffold_design_system':
      return handleScaffoldDesignSystem(args, context);
    case 'audit_ui_code':
      return handleAuditUiCode(args, context);
    case 'get_component_recipe':
      return handleGetComponentRecipe(args);
    case 'audit_live_ui':
      return handleAuditLiveUi(args, context);
    case 'audit_ux_surface':
      return handleAuditUxSurface(args, context);
    case 'scaffold_mobile_qa':
      return handleScaffoldMobileQa(args, context);
    case 'get_interaction_blueprint':
      return handleGetInteractionBlueprint(args);
    case 'synthesize_design_direction':
      return handleSynthesizeDesignDirection(args);
    case 'search_pattern_registry':
      return handleSearchPatternRegistry(args);
    case 'compile_dtcg_tokens':
      return handleCompileDtcgTokens(args, context);
    case 'lookup_ui_terminology':
      return handleLookupUiTerminology(args);
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}
