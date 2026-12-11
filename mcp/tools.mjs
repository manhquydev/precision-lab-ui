import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  PRESETS,
  resolveTokens,
  generateTokensCss,
  renderDesignDoc,
} from '../skills/precision-lab-ui/scripts/init-tokens.mjs';
import * as auditUiModule from '../skills/precision-lab-ui/scripts/audit-ui.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_ROOT = path.resolve(__dirname, '..', 'skills', 'precision-lab-ui');
const ASSETS_DIR = path.join(SKILL_ROOT, 'assets');
const RECIPES_DIR = path.join(ASSETS_DIR, 'recipes');
const REFERENCES_DIR = path.join(SKILL_ROOT, 'references');
const AUDIT_LIVE_PATH = path.join(SKILL_ROOT, 'scripts', 'audit-live.mjs');

const PRESET_NAMES = Object.keys(PRESETS);

function hasPathTraversal(inputPath) {
  if (typeof inputPath !== 'string' || !inputPath.trim() || inputPath.includes('\0')) {
    return true;
  }
  const normalized = inputPath.replace(/\\/g, '/');
  return normalized.split('/').some((seg) => seg === '..');
}

function resolveSafePath(inputPath, label) {
  if (hasPathTraversal(inputPath)) {
    throw new Error(`Invalid ${label}: path traversal ("..") or empty path is not allowed.`);
  }
  return path.resolve(process.cwd(), inputPath);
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

export const TOOL_DEFINITIONS = [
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
        tokens: {
          type: 'object',
          required: ['brand', 'preset', 'primary', 'secondary', 'primaryDark', 'secondaryDark'],
          properties: {
            brand: { type: 'string' },
            preset: { type: 'string' },
            primary: { type: 'string' },
            secondary: { type: 'string' },
            primaryDark: { type: 'string' },
            secondaryDark: { type: 'string' },
          },
        },
        tokensCss: { type: 'string' },
        designDoc: { type: 'string' },
      },
    },
    annotations: {
      readOnlyHint: true,
      idempotentHint: true,
      destructiveHint: false,
    },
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
        brand: {
          type: 'string',
          default: 'Precision Lab',
          description: 'Brand or product name for DESIGN.md.',
        },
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
        outDir: {
          type: 'string',
          default: '.',
          description: 'Output directory for CSS files (no ".." traversal allowed).',
        },
        designDocPath: {
          type: 'string',
          description: 'Optional output path for DESIGN.md (defaults to <outDir>/DESIGN.md).',
        },
        dryRun: {
          type: 'boolean',
          default: true,
          description: 'When true (default), return planned outputs without writing files.',
        },
      },
    },
    outputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      required: ['dryRun', 'tokens', 'files'],
      properties: {
        dryRun: { type: 'boolean' },
        tokens: { type: 'object' },
        files: {
          type: 'array',
          items: {
            type: 'object',
            required: ['path', 'bytes'],
            properties: {
              path: { type: 'string' },
              bytes: { type: 'integer' },
            },
          },
        },
      },
    },
    annotations: {
      readOnlyHint: false,
      idempotentHint: true,
      destructiveHint: false,
    },
  },
  {
    name: 'audit_ui_code',
    title: 'Audit UI Code (Static)',
    description:
      'Run Precision Lab UI static rules (no-ui-emoji, ios-input-zoom, touch-target-44, dvh-viewport, reduced-motion-guard, forbidden-surface-gradient, shadow-stacking, no-raw-template-leak) on a directory/file or inline content.',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      properties: {
        targetPath: {
          type: 'string',
          description: 'File or directory path to audit (mutually exclusive with content).',
        },
        content: {
          type: 'string',
          description: 'Inline UI source code to audit (mutually exclusive with targetPath).',
        },
        filename: {
          type: 'string',
          default: 'component.tsx',
          description: 'Virtual filename with extension (.tsx, .jsx, .css, .html, .vue, .svelte) when auditing inline content.',
        },
        strict: {
          type: 'boolean',
          default: false,
          description: 'When true, warnings also cause passed=false.',
        },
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
        findings: {
          type: 'array',
          items: {
            type: 'object',
            required: ['file', 'line', 'rule', 'severity', 'message'],
            properties: {
              file: { type: 'string' },
              line: { type: 'integer' },
              rule: { type: 'string' },
              severity: { type: 'string' },
              message: { type: 'string' },
            },
          },
        },
      },
    },
    annotations: {
      readOnlyHint: true,
      idempotentHint: true,
      destructiveHint: false,
    },
  },
  {
    name: 'get_component_recipe',
    title: 'Get Component Recipe or Reference',
    description:
      'List or retrieve Precision Lab UI React/Tailwind v4 component recipes or Markdown design references.',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      required: ['kind'],
      properties: {
        kind: {
          type: 'string',
          enum: ['recipe', 'reference'],
          description: 'Whether to read from component recipes (.tsx) or design references (.md).',
        },
        name: {
          type: 'string',
          description: 'Optional recipe or reference slug (omit to list all available items).',
        },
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
        items: {
          type: 'array',
          items: {
            type: 'object',
            required: ['name', 'filename'],
            properties: {
              name: { type: 'string' },
              filename: { type: 'string' },
            },
          },
        },
      },
    },
    annotations: {
      readOnlyHint: true,
      idempotentHint: true,
      destructiveHint: false,
    },
  },
  {
    name: 'audit_live_ui',
    title: 'Audit Live UI (Playwright)',
    description:
      'Run live DOM/computed-style checks (375px/1440px horizontal overflow, <16px mobile inputs, <44px touch targets, dark/light polarity, reduced-motion collapse) against a running URL via opt-in Playwright.',
    inputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      additionalProperties: false,
      required: ['url'],
      properties: {
        url: {
          type: 'string',
          description: 'HTTP or HTTPS URL of the running UI to audit.',
        },
        theme: {
          type: 'string',
          enum: ['dark', 'light', 'both'],
          default: 'both',
          description: 'Color theme polarity to check.',
        },
        viewports: {
          type: 'string',
          enum: ['mobile', 'desktop', 'both'],
          default: 'both',
          description: 'Viewport sizes to check (mobile=375px, desktop=1440px).',
        },
        screenshotDir: {
          type: 'string',
          description: 'Optional directory to save verification screenshots.',
        },
        timeout: {
          type: 'integer',
          minimum: 1000,
          maximum: 120000,
          default: 15000,
          description: 'Navigation timeout in milliseconds.',
        },
      },
    },
    outputSchema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      required: ['status'],
      properties: {
        status: { type: 'string' },
        exitCode: { type: 'integer' },
        url: { type: 'string' },
        checksRun: { type: 'integer' },
        errors: { type: 'integer' },
        warnings: { type: 'integer' },
        passed: { type: 'boolean' },
        findings: { type: 'array' },
        screenshots: { type: 'array', items: { type: 'string' } },
        message: { type: 'string' },
        installHint: { type: 'string' },
      },
    },
    annotations: {
      readOnlyHint: true,
      idempotentHint: true,
      destructiveHint: false,
    },
  },
];

function handleGetDesignTokens(rawArgs) {
  const args = assertObjectArgs(rawArgs);
  const preset = args.preset ?? 'a4-duo';
  const brand = args.brand ?? 'Precision Lab';

  if (typeof brand !== 'string') {
    return toolError('Invalid parameter "brand": expected string.');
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
    `Generated tokens for "${tokens.brand}" (preset: ${tokens.preset}):\n` +
    `- Light duo: ${tokens.primary} -> ${tokens.secondary}\n` +
    `- Dark duo: ${tokens.primaryDark} -> ${tokens.secondaryDark}`;

  return toolSuccess(summary, { tokens, tokensCss, designDoc });
}

function handleScaffoldDesignSystem(rawArgs) {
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
    outDir = resolveSafePath(outDirRaw, 'outDir');
    designDocPath = args.designDocPath
      ? resolveSafePath(args.designDocPath, 'designDocPath')
      : path.join(outDir, 'DESIGN.md');
    tokens = resolveTokens({
      brand,
      preset,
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

function handleAuditUiCode(rawArgs) {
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
      resolvedTarget = resolveSafePath(args.targetPath, 'targetPath');
    } catch (err) {
      return toolError(err.message);
    }

    let result;
    try {
      result = auditUiModule.auditDirectory(resolvedTarget);
    } catch (err) {
      return toolError(err.message);
    }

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

  if (typeof args.content !== 'string') {
    return toolError('Invalid parameter "content": expected string.');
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

async function handleAuditLiveUi(rawArgs) {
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
      screenshotDir = resolveSafePath(args.screenshotDir, 'screenshotDir');
    } catch (err) {
      return toolError(err.message);
    }
  }

  const timeout = args.timeout ?? 15000;
  if (typeof timeout !== 'number' || !Number.isFinite(timeout) || timeout < 1000 || timeout > 120000) {
    return toolError('Invalid parameter "timeout": expected integer between 1000 and 120000 ms.');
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
    screenshotDir,
    timeout,
  });

  const text =
    result.status === 'playwright_unavailable'
      ? `${result.message} (${result.installHint || 'install playwright'})`
      : `Live audit for ${args.url}: status=${result.status}, passed=${Boolean(result.passed)}.`;

  return toolSuccess(text, result);
}

export async function callTool(name, args) {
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
      return handleAuditLiveUi(args);
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}
