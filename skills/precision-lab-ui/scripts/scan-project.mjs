#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { compileDtcgTokens, parseTailwindConfigTokens } from './dtcg-compiler.mjs';
import { isMainModule } from './is-main-module.mjs';

export const VALID_RULE_TARGETS = ['design-md', 'claude', 'cursor', 'agents'];
export const VALID_OUTPUT_FORMATS = ['text', 'json', 'markdown'];

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  '.nuxt',
  '.svelte-kit',
  'coverage',
  '.turbo',
]);

const COMPONENT_EXTENSIONS = new Set(['.tsx', '.jsx', '.ts', '.js', '.vue', '.svelte']);

const UI_STACK_PACKAGES = [
  'tailwindcss',
  '@tailwindcss/vite',
  '@tailwindcss/postcss',
  'shadcn-ui',
  'class-variance-authority',
  'clsx',
  'tailwind-merge',
  'lucide-react',
  'lucide-vue-next',
  'lucide-svelte',
  'framer-motion',
  'motion',
  '@tanstack/react-table',
  'cmdk',
  'sonner',
  'vaul',
  'recharts',
  'zod',
  'react-hook-form',
  'radix-vue',
  'reka-ui',
  'bits-ui',
];

function safeReadJson(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function detectFramework(deps) {
  if (deps.next) return 'nextjs';
  if (deps.nuxt) return 'nuxt';
  if (deps['@sveltejs/kit']) return 'sveltekit';
  if (deps.svelte) return 'svelte';
  if (deps.vue) return 'vue';
  if (deps.react || deps['react-dom']) return 'react';
  if (deps.astro) return 'astro';
  if (deps['solid-js']) return 'solid';
  if (deps.lit) return 'web-components';
  return 'unknown';
}

function detectUiStack(deps) {
  const stack = [];
  for (const pkg of UI_STACK_PACKAGES) {
    if (deps[pkg]) stack.push(pkg);
  }
  const hasRadix = Object.keys(deps).some((name) => name.startsWith('@radix-ui/'));
  if (hasRadix) stack.push('@radix-ui');
  const hasHeadless = Object.keys(deps).some((name) => name.startsWith('@headlessui/'));
  if (hasHeadless) stack.push('@headlessui');
  const hasArk = Object.keys(deps).some((name) => name.startsWith('@ark-ui/'));
  if (hasArk) stack.push('@ark-ui');
  return Array.from(new Set(stack));
}

function toPascalCaseFromFilename(stem) {
  return stem
    .split(/[-_.\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

/**
 * Static zero-eval extraction of PascalCase component exports from a source file.
 */
function extractPascalCaseExports(source, ext, fileStem) {
  const found = new Set();

  const fnRegex = /export\s+(?:async\s+)?function\s+([A-Z][A-Za-z0-9_]*)\b/g;
  for (const m of source.matchAll(fnRegex)) {
    found.add(m[1]);
  }

  const varRegex = /export\s+(?:const|let|var|class)\s+([A-Z][A-Za-z0-9_]*)\b/g;
  for (const m of source.matchAll(varRegex)) {
    found.add(m[1]);
  }

  const defaultRegex = /export\s+default\s+(?:async\s+)?(?:function\s+|class\s+)?([A-Z][A-Za-z0-9_]*)\b/g;
  for (const m of source.matchAll(defaultRegex)) {
    found.add(m[1]);
  }

  const namedBlockRegex = /export\s*\{([^}]+)\}/g;
  for (const m of source.matchAll(namedBlockRegex)) {
    const entries = m[1].split(',');
    for (const rawEntry of entries) {
      const cleaned = rawEntry.replace(/\btype\s+/g, '').trim();
      if (!cleaned) continue;
      const asMatch = cleaned.match(/^([A-Za-z0-9_$]+)\s+as\s+([A-Za-z0-9_$]+)$/);
      const exportedName = asMatch ? asMatch[2] : cleaned;
      if (/^[A-Z][A-Za-z0-9_]*$/.test(exportedName)) {
        found.add(exportedName);
      }
    }
  }

  if (found.size === 0 && (ext === '.vue' || ext === '.svelte')) {
    const derived = toPascalCaseFromFilename(fileStem);
    if (/^[A-Z][A-Za-z0-9_]*$/.test(derived)) {
      found.add(derived);
    }
  }

  return Array.from(found).sort();
}

function resolveAliasCandidates(rootDir, aliasPath) {
  if (!aliasPath || typeof aliasPath !== 'string') return [];
  const normalized = aliasPath.trim().replace(/\\/g, '/');
  const candidates = [];

  if (normalized.startsWith('@/') || normalized.startsWith('~/')) {
    const stripped = normalized.slice(2);
    candidates.push(path.join(rootDir, stripped));
    candidates.push(path.join(rootDir, 'src', stripped));
  } else {
    const stripped = normalized.replace(/^\.\//, '');
    candidates.push(path.join(rootDir, stripped));
  }
  return candidates;
}

function collectUiDirectories(rootDir, componentsJson) {
  const rawCandidates = [
    ...resolveAliasCandidates(rootDir, componentsJson?.aliases?.ui),
    path.join(rootDir, 'src', 'components', 'ui'),
    path.join(rootDir, 'components', 'ui'),
    path.join(rootDir, 'app', 'components', 'ui'),
  ];

  const seen = new Set();
  const existing = [];
  for (const candidate of rawCandidates) {
    const resolved = path.resolve(candidate);
    if (seen.has(resolved)) continue;
    seen.add(resolved);
    try {
      if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
        existing.push(resolved);
      }
    } catch {
      // Ignore unreadable candidates
    }
  }
  return existing;
}

function walkUiDir(dirPath, rootDir, maxDepth = 3) {
  const results = [];

  function visit(currentDir, depth) {
    if (depth > maxDepth) return;
    let entries;
    try {
      entries = fs.readdirSync(currentDir, { withFileTypes: true });
    } catch {
      return;
    }

    entries.sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (IGNORED_DIRS.has(entry.name)) continue;
        visit(path.join(currentDir, entry.name), depth + 1);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (!COMPONENT_EXTENSIONS.has(ext)) continue;
        if (entry.name.endsWith('.d.ts')) continue;
        if (/\.(test|spec|stories)\.[^.]+$/i.test(entry.name)) continue;

        const fullPath = path.join(currentDir, entry.name);
        const stem = path.basename(entry.name, ext);
        if (stem === 'index') continue;

        let source = '';
        try {
          source = fs.readFileSync(fullPath, 'utf8');
        } catch {
          continue;
        }

        const exports = extractPascalCaseExports(source, ext, stem);
        results.push({
          path: path.relative(rootDir, fullPath).replace(/\\/g, '/'),
          name: stem,
          exports,
        });
      }
    }
  }

  visit(dirPath, 0);
  return results;
}

function readDtcgColorHex(node) {
  if (!node || typeof node !== 'object') return null;
  const val = node.$value ?? node.hex;
  if (typeof val === 'string' && /^#[0-9a-f]{3,6}$/i.test(val.trim())) {
    return val.trim().toUpperCase();
  }
  if (val && typeof val === 'object' && typeof val.hex === 'string') {
    return val.hex.trim().toUpperCase();
  }
  return null;
}

function inspectTokens(rootDir, componentsJson, brandName) {
  const cssCandidates = [];
  if (componentsJson?.tailwind?.css) {
    cssCandidates.push(path.join(rootDir, componentsJson.tailwind.css.replace(/^\.\//, '')));
  }
  cssCandidates.push(
    path.join(rootDir, 'src', 'app', 'globals.css'),
    path.join(rootDir, 'app', 'globals.css'),
    path.join(rootDir, 'src', 'globals.css'),
    path.join(rootDir, 'src', 'index.css'),
    path.join(rootDir, 'src', 'styles', 'globals.css'),
    path.join(rootDir, 'src', 'styles', 'tokens.css'),
    path.join(rootDir, 'styles', 'globals.css')
  );

  const twCandidates = [];
  if (componentsJson?.tailwind?.config) {
    twCandidates.push(path.join(rootDir, componentsJson.tailwind.config.replace(/^\.\//, '')));
  }
  twCandidates.push(
    path.join(rootDir, 'tailwind.config.ts'),
    path.join(rootDir, 'tailwind.config.js'),
    path.join(rootDir, 'tailwind.config.mjs'),
    path.join(rootDir, 'tailwind.config.cjs')
  );

  let cssFile = null;
  let cssSummary = null;
  for (const candidate of cssCandidates) {
    if (!fs.existsSync(candidate)) continue;
    try {
      const content = fs.readFileSync(candidate, 'utf8');
      if (!content.trim()) continue;
      const compiled = compileDtcgTokens({
        inputFormat: 'css',
        content,
        brand: brandName || 'Project',
        outputFormats: ['dtcg'],
      });
      const dtcg = compiled?.outputs?.dtcg;
      const colorRoot = dtcg?.color && typeof dtcg.color === 'object' ? dtcg.color : {};
      const hasLight = Boolean(colorRoot.light && typeof colorRoot.light === 'object');
      const hasDark = Boolean(colorRoot.dark && typeof colorRoot.dark === 'object');
      const polarity = hasLight && hasDark ? 'dual' : hasDark ? 'dark-only' : 'light-only';
      const activeGroup = hasLight ? colorRoot.light : hasDark ? colorRoot.dark : colorRoot;
      const primaryHex =
        readDtcgColorHex(activeGroup?.brand?.primary) ??
        readDtcgColorHex(activeGroup?.brandPrimary);
      const secondaryHex =
        readDtcgColorHex(activeGroup?.brand?.secondary) ??
        readDtcgColorHex(activeGroup?.brandSecondary);

      cssFile = path.relative(rootDir, candidate).replace(/\\/g, '/');
      cssSummary = {
        polarity,
        primaryHex,
        secondaryHex,
        tokenCount: Object.keys(activeGroup || {}).length,
      };
      break;
    } catch {
      // Try next candidate
    }
  }

  let tailwindConfigFile = null;
  let twSummary = null;
  for (const candidate of twCandidates) {
    if (!fs.existsSync(candidate)) continue;
    try {
      const content = fs.readFileSync(candidate, 'utf8');
      if (!content.trim()) continue;
      const parsed = parseTailwindConfigTokens(content);
      tailwindConfigFile = path.relative(rootDir, candidate).replace(/\\/g, '/');
      twSummary = {
        polarity: parsed.polarity || null,
        primaryHex:
          parsed.light?.brandPrimary ??
          parsed.dark?.brandPrimary ??
          Object.values(parsed.extractedColors || {})[0] ??
          null,
        secondaryHex: parsed.light?.brandSecondary ?? parsed.dark?.brandSecondary ?? null,
        tokenCount: parsed.tokenCount || 0,
      };
      break;
    } catch {
      // Try next candidate
    }
  }

  const active = cssSummary ?? twSummary;
  return {
    found: Boolean(cssFile || tailwindConfigFile),
    sourceFile: cssFile ?? tailwindConfigFile,
    cssFile,
    tailwindConfigFile,
    polarity: active?.polarity ?? null,
    primaryHex: active?.primaryHex ?? null,
    secondaryHex: active?.secondaryHex ?? null,
    tokenCount: active?.tokenCount ?? 0,
  };
}

/**
 * Scan a brownfield project directory for framework, shadcn components.json,
 * existing UI primitives, and design tokens without executing any project code.
 */
export function scanProjectUi(projectDir = '.', options = {}) {
  const rootDir = path.resolve(projectDir || '.');
  if (!fs.existsSync(rootDir) || !fs.statSync(rootDir).isDirectory()) {
    throw new Error(`Project directory does not exist: ${rootDir}`);
  }

  const maxDepth = typeof options.maxDepth === 'number' ? options.maxDepth : 3;
  const pkg = safeReadJson(path.join(rootDir, 'package.json'));
  const allDeps = {
    ...(pkg?.dependencies || {}),
    ...(pkg?.devDependencies || {}),
    ...(pkg?.peerDependencies || {}),
  };

  const framework = detectFramework(allDeps);
  const uiStack = detectUiStack(allDeps);
  const typescript =
    Boolean(allDeps.typescript) || fs.existsSync(path.join(rootDir, 'tsconfig.json'));

  const rawComponentsJson = safeReadJson(path.join(rootDir, 'components.json'));
  const componentsJson = rawComponentsJson
    ? {
        present: true,
        style: typeof rawComponentsJson.style === 'string' ? rawComponentsJson.style : null,
        rsc: typeof rawComponentsJson.rsc === 'boolean' ? rawComponentsJson.rsc : null,
        tsx: typeof rawComponentsJson.tsx === 'boolean' ? rawComponentsJson.tsx : null,
        tailwind:
          rawComponentsJson.tailwind && typeof rawComponentsJson.tailwind === 'object'
            ? rawComponentsJson.tailwind
            : null,
        aliases:
          rawComponentsJson.aliases && typeof rawComponentsJson.aliases === 'object'
            ? rawComponentsJson.aliases
            : null,
        registries:
          rawComponentsJson.registries && typeof rawComponentsJson.registries === 'object'
            ? rawComponentsJson.registries
            : null,
        iconLibrary:
          typeof rawComponentsJson.iconLibrary === 'string' ? rawComponentsJson.iconLibrary : null,
      }
    : {
        present: false,
        style: null,
        rsc: null,
        tsx: null,
        tailwind: null,
        aliases: null,
        registries: null,
        iconLibrary: null,
      };

  const uiDirPaths = collectUiDirectories(rootDir, rawComponentsJson);
  const uiDirectories = uiDirPaths.map((dir) => path.relative(rootDir, dir).replace(/\\/g, '/'));
  const files = [];
  const componentNames = new Set();

  for (const uiDir of uiDirPaths) {
    const discovered = walkUiDir(uiDir, rootDir, maxDepth);
    for (const fileInfo of discovered) {
      files.push(fileInfo);
      if (fileInfo.exports.length > 0) {
        for (const exp of fileInfo.exports) {
          componentNames.add(exp);
        }
      } else {
        componentNames.add(toPascalCaseFromFilename(fileInfo.name));
      }
    }
  }

  const brandName = typeof pkg?.name === 'string' ? pkg.name : path.basename(rootDir);
  const tokens = inspectTokens(rootDir, rawComponentsJson, brandName);

  return {
    projectDir: rootDir,
    packageName: typeof pkg?.name === 'string' ? pkg.name : null,
    framework,
    typescript,
    uiStack,
    componentsJson,
    inventory: {
      uiDirectories,
      files,
      components: Array.from(componentNames).sort(),
    },
    tokens,
  };
}

/**
 * Format anti-reinvention and token discipline rules for DESIGN.md, CLAUDE.md, Cursor, or AGENTS.md.
 */
export function formatAntiReinventionRules(scanResult, target = 'design-md') {
  if (!VALID_RULE_TARGETS.includes(target)) {
    throw new Error(
      `Unsupported target "${target}". Expected one of: ${VALID_RULE_TARGETS.join(', ')}.`
    );
  }

  const uiDirLabel =
    scanResult?.inventory?.uiDirectories?.length > 0
      ? scanResult.inventory.uiDirectories.join(', ')
      : scanResult?.componentsJson?.aliases?.ui || 'src/components/ui';

  const componentList =
    scanResult?.inventory?.components?.length > 0
      ? scanResult.inventory.components.join(', ')
      : 'None detected yet';

  const aliasList = scanResult?.componentsJson?.aliases
    ? Object.entries(scanResult.componentsJson.aliases)
        .map(([k, v]) => `${k}: \`${v}\``)
        .join(', ')
    : null;

  const tokenSource =
    scanResult?.tokens?.cssFile ||
    scanResult?.tokens?.tailwindConfigFile ||
    'semantic CSS variables';

  const bodyLines = [
    `## Existing UI Components Inventory (Reuse — Do Not Reinvent)`,
    ``,
    `- Reuse existing UI primitives in \`${uiDirLabel}\`: ${componentList}. Do not create duplicate local wrappers; stop and ask if a primitive is missing.`,
    scanResult?.componentsJson?.present
      ? `- shadcn/ui config detected (\`components.json\`, style: \`${scanResult.componentsJson.style ?? 'default'}\`${scanResult.componentsJson.rsc !== null ? `, rsc: \`${scanResult.componentsJson.rsc}\`` : ''}).${aliasList ? ` Aliases: ${aliasList}.` : ''}`
      : `- Framework: \`${scanResult?.framework ?? 'unknown'}\` (UI stack: ${scanResult?.uiStack?.length ? scanResult.uiStack.join(', ') : 'none detected'}).`,
    ``,
    `### Token & Styling Discipline`,
    `- Source of truth: \`${tokenSource}\`${scanResult?.tokens?.polarity ? ` (polarity: \`${scanResult.tokens.polarity}\`)` : ''}${scanResult?.tokens?.primaryHex ? ` — primary \`${scanResult.tokens.primaryHex}\`` : ''}.`,
    `- Never hardcode raw hex or RGB colors in feature components when semantic tokens (\`--primary\`, \`--background\`, \`--foreground\`, \`--border\`) exist.`,
    `- Preserve existing layout routes, state hooks, and accessibility attributes; verify with \`audit-ui.mjs --ux --strict\`.`,
  ];

  const body = bodyLines.join('\n');

  if (target === 'cursor') {
    const frontmatter = [
      `---`,
      `description: Anti-reinvention UI primitives and token discipline rules`,
      `globs: "**/*.{tsx,jsx,vue,svelte,css,html}"`,
      `alwaysApply: false`,
      `---`,
      ``,
    ].join('\n');
    return `${frontmatter}${body}\n`;
  }

  return `${body}\n`;
}

export function printHelp() {
  process.stdout.write(`Usage: scan-project.mjs [dir] [options]

Scan a brownfield project for UI framework, components.json, UI primitives, and tokens.

Options:
  --format <text|json|markdown>         Output format (default: text)
  --emit-rules <design-md|claude|cursor|agents>  Emit anti-reinvention rules for target
  --out <path>                          Write output to file path instead of stdout
  -h, --help                            Show this help message
`);
}

export function parseArgs(argv) {
  const opts = {
    dir: '.',
    format: 'text',
    emitRules: null,
    out: null,
    help: false,
  };

  let positionalSet = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--format' || arg === '--emit-rules' || arg === '--out') {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error(`Missing value for ${arg}`);
      }
      if (arg === '--format') {
        if (!VALID_OUTPUT_FORMATS.includes(val)) {
          throw new Error(`Invalid --format "${val}". Expected: ${VALID_OUTPUT_FORMATS.join(', ')}`);
        }
        opts.format = val;
      } else if (arg === '--emit-rules') {
        if (!VALID_RULE_TARGETS.includes(val)) {
          throw new Error(
            `Invalid --emit-rules "${val}". Expected: ${VALID_RULE_TARGETS.join(', ')}`
          );
        }
        opts.emitRules = val;
      } else if (arg === '--out') {
        opts.out = val;
      }
      i += 1;
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown argument: ${arg}`);
    } else if (!positionalSet) {
      opts.dir = arg;
      positionalSet = true;
    } else {
      throw new Error(`Unexpected positional argument: ${arg}`);
    }
  }

  return opts;
}

function formatTextReport(scan) {
  const lines = [
    `Project UI Scan: ${scan.projectDir}`,
    `Framework: ${scan.framework}${scan.typescript ? ' (TypeScript)' : ''}`,
    `UI Stack: ${scan.uiStack.length ? scan.uiStack.join(', ') : 'none'}`,
    `components.json: ${scan.componentsJson.present ? `yes (style=${scan.componentsJson.style ?? 'default'})` : 'no'}`,
    `UI Directories: ${scan.inventory.uiDirectories.length ? scan.inventory.uiDirectories.join(', ') : 'none'}`,
    `UI Components (${scan.inventory.components.length}): ${scan.inventory.components.length ? scan.inventory.components.join(', ') : 'none'}`,
    `Tokens: ${scan.tokens.found ? `${scan.tokens.sourceFile} (polarity=${scan.tokens.polarity ?? 'unknown'}, primary=${scan.tokens.primaryHex ?? 'n/a'})` : 'none'}`,
  ];
  return `${lines.join('\n')}\n`;
}

export function runScanProjectCli(argv = process.argv.slice(2)) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    return { exitCode: 1 };
  }

  if (opts.help) {
    printHelp();
    return { exitCode: 0, help: true };
  }

  let scan;
  try {
    scan = scanProjectUi(opts.dir);
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    return { exitCode: 1 };
  }

  let output;
  if (opts.emitRules) {
    output = formatAntiReinventionRules(scan, opts.emitRules);
  } else if (opts.format === 'json') {
    output = `${JSON.stringify(scan, null, 2)}\n`;
  } else if (opts.format === 'markdown') {
    output = formatAntiReinventionRules(scan, 'design-md');
  } else {
    output = formatTextReport(scan);
  }

  if (opts.out) {
    const outPath = path.resolve(process.cwd(), opts.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, output, 'utf8');
  } else {
    process.stdout.write(output);
  }

  return { exitCode: 0, scan, output };
}

if (isMainModule(import.meta.url)) {
  const res = runScanProjectCli();
  if (res.exitCode !== 0) {
    process.exitCode = res.exitCode;
  }
}
