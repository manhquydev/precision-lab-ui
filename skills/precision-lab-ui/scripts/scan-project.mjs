#!/usr/bin/env node

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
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

const ICON_LIBRARY_PACKAGES = [
  'lucide-react',
  'lucide-vue-next',
  'lucide-svelte',
  '@phosphor-icons/react',
  '@heroicons/react',
  '@tabler/icons-react',
  '@radix-ui/react-icons',
];

const CUSTOM_WRAPPER_SUBDIRS = [
  'src/components/layout',
  'src/components/common',
  'src/components/shared',
  'src/components/app',
  'components/layout',
  'components/common',
  'components/shared',
];

const CUSTOM_WRAPPER_ROOTS = ['src/components', 'components'];

const MAX_CUSTOM_WRAPPERS = 40;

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

function detectPrimitiveBase(deps, componentsJson) {
  const keys = Object.keys(deps);
  if (
    keys.some((name) => name === '@base-ui/react' || name.startsWith('@base-ui-components/')) ||
    (typeof componentsJson?.style === 'string' && componentsJson.style.startsWith('base-'))
  ) {
    return 'base-ui';
  }
  if (keys.some((name) => name.startsWith('@radix-ui/') || name === 'radix-ui' || name === 'radix-vue')) {
    return 'radix';
  }
  if (keys.some((name) => name.startsWith('@headlessui/'))) {
    return 'headlessui';
  }
  if (
    keys.some(
      (name) =>
        name === 'react-aria' ||
        name === 'react-aria-components' ||
        name.startsWith('@react-aria/')
    )
  ) {
    return 'react-aria';
  }
  if (keys.some((name) => name.startsWith('@ark-ui/'))) {
    return 'ark-ui';
  }
  if (deps['reka-ui']) {
    return 'reka-ui';
  }
  if (deps['bits-ui']) {
    return 'bits-ui';
  }
  return 'none';
}

function detectIconLibrary(deps, componentsJson) {
  if (typeof componentsJson?.iconLibrary === 'string' && componentsJson.iconLibrary.trim()) {
    return componentsJson.iconLibrary.trim();
  }
  for (const pkg of ICON_LIBRARY_PACKAGES) {
    if (deps[pkg]) return pkg;
  }
  return 'none';
}

function detectTailwindVersion(deps, cssContent, tailwindConfig, hasTailwindConfigFile = false) {
  const twVersion = typeof deps.tailwindcss === 'string' ? deps.tailwindcss.trim() : '';
  const hasV4Dep =
    Boolean(deps['@tailwindcss/vite']) ||
    Boolean(deps['@tailwindcss/postcss']) ||
    /^(?:\^|~|>=|>|=)?\s*4(?:\.|$|x)/i.test(twVersion);
  const hasV4Css =
    typeof cssContent === 'string' &&
    (/@import\s+["']tailwindcss["']/.test(cssContent) || /@theme(?:\s+inline)?\s*\{/.test(cssContent));

  if (hasV4Dep || hasV4Css) {
    return 'v4';
  }

  const hasV3Dep = /^(?:\^|~|>=|>|=)?\s*3(?:\.|$|x)/i.test(twVersion);
  const hasV3Css =
    typeof cssContent === 'string' && /@tailwind\s+(?:utilities|base|components)\b/.test(cssContent);
  const hasV3Config =
    Boolean(hasTailwindConfigFile) ||
    (typeof tailwindConfig === 'string' && tailwindConfig.trim().length > 0);

  if (hasV3Dep || hasV3Css || hasV3Config) {
    return 'v3';
  }

  return 'none';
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

function parseJsonPayload(input) {
  if (!input) return null;
  if (typeof input === 'string') {
    try {
      const parsed = JSON.parse(input);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return typeof input === 'object' && !Array.isArray(input) ? input : null;
}

function normalizeComponentFilePath(rawPath) {
  return String(rawPath || '')
    .trim()
    .replace(/\\/g, '/')
    .replace(/^\.\//, '');
}

function getFileExt(filePath) {
  const idx = filePath.lastIndexOf('.');
  return idx >= 0 ? filePath.slice(idx).toLowerCase() : '';
}

function getFileStem(filePath, ext) {
  const base = filePath.slice(filePath.lastIndexOf('/') + 1);
  return ext ? base.slice(0, -ext.length) : base;
}

function isIgnoredComponentPath(normPath) {
  const parts = normPath.split('/').filter(Boolean);
  return parts.some((part) => IGNORED_DIRS.has(part));
}

function isUiComponentPath(normPath, uiPrefixes) {
  return uiPrefixes.some((prefix) => normPath.startsWith(`${prefix}/`));
}

function isCustomWrapperPath(normPath, uiPrefixes) {
  if (!normPath || isIgnoredComponentPath(normPath) || isUiComponentPath(normPath, uiPrefixes)) {
    return false;
  }
  const ext = getFileExt(normPath);
  if (!COMPONENT_EXTENSIONS.has(ext)) return false;
  if (normPath.endsWith('.d.ts')) return false;
  if (/\.(test|spec|stories)\.[^.]+$/i.test(normPath)) return false;
  const stem = getFileStem(normPath, ext);
  if (stem === 'index') return false;

  for (const dir of CUSTOM_WRAPPER_SUBDIRS) {
    if (normPath.startsWith(`${dir}/`)) return true;
  }

  for (const root of CUSTOM_WRAPPER_ROOTS) {
    if (normPath.startsWith(`${root}/`)) {
      const rest = normPath.slice(root.length + 1);
      if (!rest.includes('/') && ext === '.tsx') {
        return true;
      }
    }
  }

  return false;
}

function collectCustomWrappersFromDisk(rootDir, maxDepth = 3) {
  const collected = [];
  const seenFiles = new Set();

  for (const relSubdir of CUSTOM_WRAPPER_SUBDIRS) {
    const absDir = path.join(rootDir, relSubdir);
    if (!fs.existsSync(absDir) || !fs.statSync(absDir).isDirectory()) continue;
    const files = walkUiDir(absDir, rootDir, maxDepth);
    for (const fileInfo of files) {
      if (seenFiles.has(fileInfo.path)) continue;
      seenFiles.add(fileInfo.path);
      collected.push(fileInfo);
    }
  }

  for (const relRoot of CUSTOM_WRAPPER_ROOTS) {
    const absRoot = path.join(rootDir, relRoot);
    if (!fs.existsSync(absRoot) || !fs.statSync(absRoot).isDirectory()) continue;
    let entries;
    try {
      entries = fs.readdirSync(absRoot, { withFileTypes: true });
    } catch {
      continue;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      if (path.extname(entry.name).toLowerCase() !== '.tsx') continue;
      if (entry.name.endsWith('.d.ts')) continue;
      if (/\.(test|spec|stories)\.[^.]+$/i.test(entry.name)) continue;
      const stem = path.basename(entry.name, '.tsx');
      if (stem === 'index') continue;

      const fullPath = path.join(absRoot, entry.name);
      const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');
      if (seenFiles.has(relPath)) continue;
      let source = '';
      try {
        source = fs.readFileSync(fullPath, 'utf8');
      } catch {
        continue;
      }
      seenFiles.add(relPath);
      collected.push({
        path: relPath,
        name: stem,
        exports: extractPascalCaseExports(source, '.tsx', stem),
      });
    }
  }

  return collected;
}

function formatCustomWrappers(fileInfos) {
  const entries = [];
  const seen = new Set();

  for (const fileInfo of fileInfos) {
    const exportsList =
      fileInfo.exports && fileInfo.exports.length > 0
        ? fileInfo.exports
        : [toPascalCaseFromFilename(fileInfo.name)].filter((n) => /^[A-Z][A-Za-z0-9_]*$/.test(n));

    for (const exp of exportsList) {
      const key = `${exp}::${fileInfo.path}`;
      if (seen.has(key)) continue;
      seen.add(key);
      entries.push({ name: exp, path: fileInfo.path });
    }
  }

  entries.sort((a, b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path));
  return entries.slice(0, MAX_CUSTOM_WRAPPERS);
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

function summarizeTokensFromPayloads({ cssContent, cssFile = null, tailwindConfig, tailwindConfigFile = null, brandName = 'Project' }) {
  let cssSummary = null;
  if (typeof cssContent === 'string' && cssContent.trim()) {
    try {
      const compiled = compileDtcgTokens({
        inputFormat: 'css',
        content: cssContent,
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

      cssSummary = {
        polarity,
        primaryHex,
        secondaryHex,
        tokenCount: Object.keys(activeGroup || {}).length,
      };
    } catch {
      // Ignore unparseable CSS
    }
  }

  let twSummary = null;
  if (typeof tailwindConfig === 'string' && tailwindConfig.trim()) {
    try {
      const parsed = parseTailwindConfigTokens(tailwindConfig);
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
    } catch {
      // Ignore unparseable Tailwind config
    }
  }

  const effectiveCssFile = cssSummary ? cssFile || 'globals.css' : null;
  const effectiveTwFile = twSummary ? tailwindConfigFile || 'tailwind.config.ts' : null;
  const active = cssSummary ?? twSummary;

  return {
    found: Boolean(effectiveCssFile || effectiveTwFile),
    sourceFile: effectiveCssFile ?? effectiveTwFile,
    cssFile: effectiveCssFile,
    tailwindConfigFile: effectiveTwFile,
    polarity: active?.polarity ?? null,
    primaryHex: active?.primaryHex ?? null,
    secondaryHex: active?.secondaryHex ?? null,
    tokenCount: active?.tokenCount ?? 0,
  };
}

function normalizeComponentsJson(rawComponentsJson) {
  return rawComponentsJson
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
}

/**
 * Pure zero-filesystem brownfield scanner operating on in-memory payloads
 * (shared by both local CLI scanning and Edge/browser payload scanning).
 */
export function scanProjectPayloads({
  packageJson = null,
  componentsJson: rawComponentsInput = null,
  cssContent = null,
  tailwindConfig = null,
  componentFiles = [],
  cssFile = null,
  tailwindConfigFile = null,
  hasTsConfig = false,
  hasTailwindConfigFile = false,
  uiDirectories: explicitUiDirs = null,
} = {}) {
  const pkg = parseJsonPayload(packageJson);
  const rawComponentsJson = parseJsonPayload(rawComponentsInput);

  const allDeps = {
    ...(pkg?.dependencies || {}),
    ...(pkg?.devDependencies || {}),
    ...(pkg?.peerDependencies || {}),
  };

  const framework = detectFramework(allDeps);
  const uiStack = detectUiStack(allDeps);
  const typescript = Boolean(allDeps.typescript) || Boolean(hasTsConfig);
  const componentsJson = normalizeComponentsJson(rawComponentsJson);
  const primitiveBase = detectPrimitiveBase(allDeps, rawComponentsJson);
  const iconLibrary = detectIconLibrary(allDeps, rawComponentsJson);
  const tailwindVersion = detectTailwindVersion(
    allDeps,
    cssContent,
    tailwindConfig,
    hasTailwindConfigFile || Boolean(tailwindConfigFile)
  );

  const uiPrefixes = ['src/components/ui', 'components/ui', 'app/components/ui'];
  const aliasUi = rawComponentsJson?.aliases?.ui;
  if (typeof aliasUi === 'string' && aliasUi.trim()) {
    const cleaned = aliasUi
      .trim()
      .replace(/\\/g, '/')
      .replace(/^(@\/|~\/)/, '')
      .replace(/^\.\//, '');
    if (cleaned) {
      uiPrefixes.unshift(cleaned, `src/${cleaned}`);
    }
  }
  const uniqueUiPrefixes = Array.from(new Set(uiPrefixes));

  const uiFiles = [];
  const componentNames = new Set();
  const discoveredUiDirs = new Set(Array.isArray(explicitUiDirs) ? explicitUiDirs : []);
  const wrapperFileInfos = [];

  for (const item of Array.isArray(componentFiles) ? componentFiles : []) {
    if (!item || typeof item !== 'object') continue;
    const normPath = normalizeComponentFilePath(item.path);
    if (!normPath || isIgnoredComponentPath(normPath)) continue;

    const ext = getFileExt(normPath);
    if (!COMPONENT_EXTENSIONS.has(ext)) continue;
    if (normPath.endsWith('.d.ts')) continue;
    if (/\.(test|spec|stories)\.[^.]+$/i.test(normPath)) continue;
    const stem = getFileStem(normPath, ext);
    if (stem === 'index') continue;

    const source = typeof item.content === 'string' ? item.content : typeof item.source === 'string' ? item.source : '';
    const exportsList = Array.isArray(item.exports)
      ? item.exports
      : extractPascalCaseExports(source, ext, stem);
    const fileInfo = {
      path: normPath,
      name: stem,
      exports: exportsList,
    };

    if (isUiComponentPath(normPath, uniqueUiPrefixes)) {
      uiFiles.push(fileInfo);
      const matchedPrefix = uniqueUiPrefixes.find((p) => normPath.startsWith(`${p}/`));
      if (matchedPrefix) discoveredUiDirs.add(matchedPrefix);
      if (exportsList.length > 0) {
        for (const exp of exportsList) componentNames.add(exp);
      } else {
        componentNames.add(toPascalCaseFromFilename(stem));
      }
    } else if (isCustomWrapperPath(normPath, uniqueUiPrefixes)) {
      wrapperFileInfos.push(fileInfo);
    }
  }

  const customWrappers = formatCustomWrappers(wrapperFileInfos);
  const brandName = typeof pkg?.name === 'string' ? pkg.name : 'Project';
  const tokens = summarizeTokensFromPayloads({
    cssContent,
    cssFile,
    tailwindConfig,
    tailwindConfigFile,
    brandName,
  });

  return {
    packageName: typeof pkg?.name === 'string' ? pkg.name : null,
    framework,
    typescript,
    primitiveBase,
    iconLibrary,
    tailwindVersion,
    uiStack,
    componentsJson,
    customWrappers,
    inventory: {
      uiDirectories: Array.from(discoveredUiDirs),
      files: uiFiles,
      components: Array.from(componentNames).sort(),
    },
    tokens,
  };
}

function readFirstTokenAssets(rootDir, componentsJson) {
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

  let cssContent = null;
  let cssFile = null;
  for (const candidate of cssCandidates) {
    if (!fs.existsSync(candidate)) continue;
    try {
      const content = fs.readFileSync(candidate, 'utf8');
      if (!content.trim()) continue;
      cssContent = content;
      cssFile = path.relative(rootDir, candidate).replace(/\\/g, '/');
      break;
    } catch {
      // Try next candidate
    }
  }

  let tailwindConfig = null;
  let tailwindConfigFile = null;
  let hasTailwindConfigFile = false;
  for (const candidate of twCandidates) {
    if (!fs.existsSync(candidate)) continue;
    hasTailwindConfigFile = true;
    try {
      const content = fs.readFileSync(candidate, 'utf8');
      tailwindConfig = content;
      tailwindConfigFile = path.relative(rootDir, candidate).replace(/\\/g, '/');
      break;
    } catch {
      // Try next candidate
    }
  }

  return {
    cssContent,
    cssFile,
    tailwindConfig,
    tailwindConfigFile,
    hasTailwindConfigFile,
  };
}

/**
 * Scan a brownfield project directory for framework, shadcn components.json,
 * existing UI primitives, custom wrappers, and design tokens without executing any project code.
 */
export function scanProjectUi(projectDir = '.', options = {}) {
  const rootDir = path.resolve(projectDir || '.');
  if (!fs.existsSync(rootDir) || !fs.statSync(rootDir).isDirectory()) {
    throw new Error(`Project directory does not exist: ${rootDir}`);
  }

  const maxDepth = typeof options.maxDepth === 'number' ? options.maxDepth : 3;
  const pkg = safeReadJson(path.join(rootDir, 'package.json'));
  const rawComponentsJson = safeReadJson(path.join(rootDir, 'components.json'));
  const hasTsConfig = fs.existsSync(path.join(rootDir, 'tsconfig.json'));

  const uiDirPaths = collectUiDirectories(rootDir, rawComponentsJson);
  const uiDirectories = uiDirPaths.map((dir) => path.relative(rootDir, dir).replace(/\\/g, '/'));
  const componentFiles = [];

  for (const uiDir of uiDirPaths) {
    const discovered = walkUiDir(uiDir, rootDir, maxDepth);
    for (const fileInfo of discovered) {
      componentFiles.push(fileInfo);
    }
  }

  const wrapperFiles = collectCustomWrappersFromDisk(rootDir, maxDepth);
  for (const wrapperInfo of wrapperFiles) {
    componentFiles.push(wrapperInfo);
  }

  const tokenAssets = readFirstTokenAssets(rootDir, rawComponentsJson);
  const payloadScan = scanProjectPayloads({
    packageJson: pkg,
    componentsJson: rawComponentsJson,
    cssContent: tokenAssets.cssContent,
    tailwindConfig: tokenAssets.tailwindConfig,
    componentFiles,
    cssFile: tokenAssets.cssFile,
    tailwindConfigFile: tokenAssets.tailwindConfigFile,
    hasTsConfig,
    hasTailwindConfigFile: tokenAssets.hasTailwindConfigFile,
    uiDirectories,
  });

  return {
    projectDir: rootDir,
    ...payloadScan,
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

  const customWrapperList =
    scanResult?.customWrappers?.length > 0
      ? scanResult.customWrappers.map((w) => `\`${w.name}\` (\`${w.path}\`)`).join(', ')
      : null;

  const aliasList = scanResult?.componentsJson?.aliases
    ? Object.entries(scanResult.componentsJson.aliases)
        .map(([k, v]) => `${k}: \`${v}\``)
        .join(', ')
    : null;

  const tokenSource =
    scanResult?.tokens?.cssFile ||
    scanResult?.tokens?.tailwindConfigFile ||
    'semantic CSS variables';

  const primitiveRule =
    scanResult?.primitiveBase && scanResult.primitiveBase !== 'none'
      ? `- Primitive base is \`${scanResult.primitiveBase}\` — never install a second primitive library (do not mix Radix, Base UI, Headless UI, React Aria, or Ark UI).`
      : `- Never install multiple competing primitive libraries (do not mix Radix, Base UI, Headless UI, React Aria, or Ark UI).`;

  const tailwindRule =
    scanResult?.tailwindVersion === 'v4'
      ? `- Tailwind \`v4\` detected — use \`@import "tailwindcss"\` and \`@theme\` CSS variables; never mix Tailwind v3 \`tailwind.config.*\` or \`@tailwind\` directives.`
      : scanResult?.tailwindVersion === 'v3'
        ? `- Tailwind \`v3\` detected — use \`tailwind.config.*\` and \`@tailwind\` directives; never mix Tailwind v4 \`@theme\` syntax.`
        : `- Keep styling syntax consistent with the project's existing Tailwind/CSS setup; never mix Tailwind v3 and v4 syntax.`;

  const bodyLines = [
    `## Existing UI Components Inventory (Reuse — Do Not Reinvent)`,
    ``,
    `- Reuse existing UI primitives in \`${uiDirLabel}\`: ${componentList}. Do not create duplicate local wrappers; stop and ask if a primitive is missing.`,
    ...(customWrapperList
      ? [
          `- Reuse existing customWrappers (${customWrapperList}) before creating new layout, common, or shared components.`,
        ]
      : []),
    primitiveRule,
    scanResult?.iconLibrary && scanResult.iconLibrary !== 'none'
      ? `- Icon library is \`${scanResult.iconLibrary}\` — reuse it consistently instead of adding another icon package.`
      : null,
    scanResult?.componentsJson?.present
      ? `- shadcn/ui config detected (\`components.json\`, style: \`${scanResult.componentsJson.style ?? 'default'}\`${scanResult.componentsJson.rsc !== null ? `, rsc: \`${scanResult.componentsJson.rsc}\`` : ''}).${aliasList ? ` Aliases: ${aliasList}.` : ''}`
      : `- Framework: \`${scanResult?.framework ?? 'unknown'}\` (UI stack: ${scanResult?.uiStack?.length ? scanResult.uiStack.join(', ') : 'none detected'}).`,
    ``,
    `### Token & Styling Discipline`,
    `- Source of truth: \`${tokenSource}\`${scanResult?.tokens?.polarity ? ` (polarity: \`${scanResult.tokens.polarity}\`)` : ''}${scanResult?.tokens?.primaryHex ? ` — primary \`${scanResult.tokens.primaryHex}\`` : ''}.`,
    tailwindRule,
    `- Never hardcode raw hex or RGB colors in feature components when semantic tokens (\`--primary\`, \`--background\`, \`--foreground\`, \`--border\`) exist.`,
    `- Preserve existing layout routes, state hooks, and accessibility attributes; verify with \`audit-ui.mjs --ux --strict\`.`,
  ].filter((line) => line !== null);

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

function inspectWorkingTree(rootDir) {
  let statusOut;
  try {
    statusOut = execFileSync('git', ['status', '--porcelain'], {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch {
    return {
      isGitRepo: false,
      clean: null,
      modifiedCount: 0,
      untrackedCount: 0,
      headSha: null,
    };
  }

  const lines = statusOut.split(/\r?\n/).filter((line) => line.length > 0);
  let untrackedCount = 0;
  let modifiedCount = 0;
  for (const line of lines) {
    if (line.startsWith('?? ')) {
      untrackedCount += 1;
    } else {
      modifiedCount += 1;
    }
  }

  let headSha = null;
  try {
    const revOut = execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
    headSha = revOut || null;
  } catch {
    headSha = null;
  }

  return {
    isGitRepo: true,
    clean: lines.length === 0,
    modifiedCount,
    untrackedCount,
    headSha,
  };
}

function extractSkillMetadataVersion(skillMarkdown) {
  const fmMatch = skillMarkdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) return null;
  const verMatch = fmMatch[1].match(/^\s*version:\s*["']?([^"'\r\n]+)["']?\s*$/m);
  return verMatch ? verMatch[1].trim() : null;
}

function inspectInstalledSkill(rootDir, homeDir) {
  const candidates = [
    path.join(rootDir, '.agents', 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(rootDir, '.claude', 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(rootDir, 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(homeDir, '.agents', 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(homeDir, '.gemini', 'config', 'skills', 'precision-lab-ui', 'SKILL.md'),
  ];

  for (const candidate of candidates) {
    try {
      if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) continue;
      const content = fs.readFileSync(candidate);
      const sha256 = createHash('sha256').update(content).digest('hex');
      const version = extractSkillMetadataVersion(content.toString('utf8'));
      const relToRoot = path.relative(rootDir, candidate);
      const relToHome = path.relative(homeDir, candidate);
      let displayPath = candidate;
      if (relToRoot && !relToRoot.startsWith('..') && !path.isAbsolute(relToRoot)) {
        displayPath = relToRoot.replace(/\\/g, '/');
      } else if (relToHome && !relToHome.startsWith('..') && !path.isAbsolute(relToHome)) {
        displayPath = `~/${relToHome.replace(/\\/g, '/')}`;
      }
      return {
        found: true,
        path: displayPath,
        sha256,
        version,
      };
    } catch {
      // Try next candidate
    }
  }

  return {
    found: false,
    path: null,
    sha256: null,
    version: null,
  };
}

/**
 * Generate a non-sensitive post-session pilot evidence report for a project directory.
 * Never reads .env* files, credentials, git remotes, or source file contents.
 */
export function generatePilotEvidenceReport(rootDir = '.', options = {}) {
  const resolvedRoot = path.resolve(rootDir || '.');
  if (!fs.existsSync(resolvedRoot) || !fs.statSync(resolvedRoot).isDirectory()) {
    throw new Error(`Project directory does not exist: ${resolvedRoot}`);
  }

  const homeDir = options.homeDir || os.homedir();
  const scan = scanProjectUi(resolvedRoot, options);
  const workingTree = inspectWorkingTree(resolvedRoot);
  const installedSkill = inspectInstalledSkill(resolvedRoot, homeDir);

  return {
    generatedAt: new Date().toISOString(),
    nodeVersion: process.version,
    platform: `${process.platform}-${process.arch}`,
    workingTree,
    installedSkill,
    projectStack: {
      framework: scan.framework,
      tailwindVersion: scan.tailwindVersion,
      primitiveBase: scan.primitiveBase,
      iconLibrary: scan.iconLibrary,
      uiComponentCount: scan.inventory.components.length,
    },
  };
}

export function formatPilotEvidenceReport(report) {
  const wt = report.workingTree;
  const wtSummary = wt.isGitRepo
    ? `${wt.clean ? 'clean' : 'dirty'} (modified: ${wt.modifiedCount}, untracked: ${wt.untrackedCount}, head: ${wt.headSha ?? 'unborn'})`
    : 'not a git repository';
  const skill = report.installedSkill;
  const skillSummary = skill.found
    ? `${skill.path} (version: ${skill.version ?? 'unknown'}, sha256: ${skill.sha256})`
    : 'not found in standard project or home skill paths';
  const stack = report.projectStack;

  return [
    '### Precision Lab UI — Post-Session Pilot Evidence',
    '',
    `- **Generated:** ${report.generatedAt}`,
    `- **Node / Platform:** \`${report.nodeVersion}\` / \`${report.platform}\``,
    `- **Working Tree:** ${wtSummary}`,
    `- **Installed Skill:** ${skillSummary}`,
    `- **Project Stack:** framework=\`${stack.framework}\`, tailwind=\`${stack.tailwindVersion}\`, primitiveBase=\`${stack.primitiveBase}\`, iconLibrary=\`${stack.iconLibrary}\`, uiComponentCount=\`${stack.uiComponentCount}\``,
    '- **Assistant Host / Version:** <ASSISTANT_NAME> <ASSISTANT_VERSION>',
    '- **Mobile (375px) & Desktop (1440px) Preview:** <PASS_OR_FAIL>',
    '',
  ].join('\n');
}

export function printHelp() {
  process.stdout.write(`Usage: scan-project.mjs [dir] [options]

Scan a brownfield project for UI framework, components.json, UI primitives, and tokens.

Options:
  --format <text|json|markdown>         Output format (default: text)
  --emit-rules <design-md|claude|cursor|agents>  Emit anti-reinvention rules for target
  --pilot-report                        Emit non-sensitive post-session pilot evidence report
  --out <path>                          Write output to file path instead of stdout
  -h, --help                            Show this help message
`);
}

export function parseArgs(argv) {
  const opts = {
    dir: '.',
    format: 'text',
    emitRules: null,
    pilotReport: false,
    out: null,
    help: false,
  };

  let positionalSet = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--pilot-report') {
      opts.pilotReport = true;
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
    `Primitive Base: ${scan.primitiveBase ?? 'none'}`,
    `Icon Library: ${scan.iconLibrary ?? 'none'}`,
    `Tailwind Version: ${scan.tailwindVersion ?? 'none'}`,
    `UI Stack: ${scan.uiStack.length ? scan.uiStack.join(', ') : 'none'}`,
    `components.json: ${scan.componentsJson.present ? `yes (style=${scan.componentsJson.style ?? 'default'})` : 'no'}`,
    `UI Directories: ${scan.inventory.uiDirectories.length ? scan.inventory.uiDirectories.join(', ') : 'none'}`,
    `UI Components (${scan.inventory.components.length}): ${scan.inventory.components.length ? scan.inventory.components.join(', ') : 'none'}`,
    `Custom Wrappers (${scan.customWrappers?.length ?? 0}): ${scan.customWrappers?.length ? scan.customWrappers.map((w) => `${w.name} (${w.path})`).join(', ') : 'none'}`,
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

  if (opts.pilotReport) {
    let report;
    try {
      report = generatePilotEvidenceReport(opts.dir);
    } catch (err) {
      process.stderr.write(`Error: ${err.message}\n`);
      return { exitCode: 1 };
    }

    const output =
      opts.format === 'json'
        ? `${JSON.stringify(report, null, 2)}\n`
        : formatPilotEvidenceReport(report);

    if (opts.out) {
      const outPath = path.resolve(process.cwd(), opts.out);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, output, 'utf8');
    } else {
      process.stdout.write(output);
    }

    return { exitCode: 0, pilotReport: report, output };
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
