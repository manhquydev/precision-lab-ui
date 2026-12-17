#!/usr/bin/env node

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { compileDtcgTokens, parseTailwindConfigTokens } from './dtcg-compiler.mjs';
import { isMainModule } from './is-main-module.mjs';
import { PRECISION_REGISTRY_NAMESPACE_URL } from './shadcn-registry.mjs';

export const VALID_RULE_TARGETS = ['design-md', 'claude', 'cursor', 'agents'];
export const VALID_OUTPUT_FORMATS = ['text', 'json', 'markdown'];
export const VALID_PILOT_STAGES = ['pre-approval', 'post-session'];
export const VALID_BOOTSTRAP_AGENTS = ['claude', 'cursor', 'agents', 'all'];
const ROUTE_DIRS = ['src/routes', 'src/pages', 'src/app', 'app', 'pages'];
const MAX_ROUTE_FILES = 30;
const MAX_COMPONENT_SIGNATURES = 25;
const MAX_SIGNATURE_FILE_BYTES = 32 * 1024;
const MAX_SIGNATURE_PROPS = 8;
const MAX_SCAN_STEPS = 40000;
const SHELL_WRAPPER_NAME_RE = /(?:Shell|Layout|Header|Container|Frame|Page)/i;

/**
 * Resolve candidatePath and ensure its realpath stays contained within rootDir's realpath.
 * Returns the contained realpath string, or null if missing or outside rootDir.
 */
export function resolveContainedPath(rootDir, candidatePath) {
  if (!rootDir || !candidatePath) return null;
  try {
    const realRoot = fs.realpathSync(path.resolve(rootDir));
    const absCandidate = path.isAbsolute(candidatePath)
      ? path.resolve(candidatePath)
      : path.resolve(realRoot, candidatePath);
    if (!fs.existsSync(absCandidate)) return null;
    const realCandidate = fs.realpathSync(absCandidate);
    const rel = path.relative(realRoot, realCandidate);
    if (rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))) {
      return realCandidate;
    }
    return null;
  } catch {
    return null;
  }
}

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
    const contained = resolveContainedPath(rootDir, candidate);
    if (!contained || seen.has(contained)) continue;
    seen.add(contained);
    try {
      if (fs.statSync(contained).isDirectory()) {
        existing.push(contained);
      }
    } catch {
      // Ignore unreadable candidates
    }
  }
  return existing;
}

function safeReadTextPrefix(filePath, maxBytes = MAX_SIGNATURE_FILE_BYTES) {
  let fd;
  try {
    fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(maxBytes);
    const bytesRead = fs.readSync(fd, buf, 0, maxBytes, 0);
    return buf.toString('utf8', 0, bytesRead);
  } catch {
    return '';
  } finally {
    if (fd !== undefined) {
      try {
        fs.closeSync(fd);
      } catch {
        // Ignore close errors
      }
    }
  }
}

function walkUiDir(dirPath, rootDir, maxDepth = 3) {
  const results = [];
  const visitedDirs = new Set();

  function visit(currentDir, depth) {
    if (depth > maxDepth) return;
    const containedDir = resolveContainedPath(rootDir, currentDir);
    if (!containedDir || visitedDirs.has(containedDir)) return;
    visitedDirs.add(containedDir);

    let entries;
    try {
      entries = fs.readdirSync(containedDir, { withFileTypes: true });
    } catch {
      return;
    }

    entries.sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of entries) {
      if (entry.name.startsWith('.env')) continue;
      const fullPath = path.join(containedDir, entry.name);
      if (entry.isDirectory() || (entry.isSymbolicLink() && fs.statSync(fullPath, { throwIfNoEntry: false })?.isDirectory())) {
        if (IGNORED_DIRS.has(entry.name)) continue;
        visit(fullPath, depth + 1);
      } else if (entry.isFile() || (entry.isSymbolicLink() && fs.statSync(fullPath, { throwIfNoEntry: false })?.isFile())) {
        const containedFile = resolveContainedPath(rootDir, fullPath);
        if (!containedFile) continue;

        const ext = path.extname(entry.name).toLowerCase();
        if (!COMPONENT_EXTENSIONS.has(ext)) continue;
        if (entry.name.endsWith('.d.ts')) continue;
        if (/\.(test|spec|stories)\.[^.]+$/i.test(entry.name)) continue;

        const stem = path.basename(entry.name, ext);
        if (stem === 'index') continue;

        const source = safeReadTextPrefix(containedFile, MAX_SIGNATURE_FILE_BYTES);

        const exports = extractPascalCaseExports(source, ext, stem);
        results.push({
          path: path.relative(rootDir, containedFile).replace(/\\/g, '/'),
          name: stem,
          exports,
          content: source,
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
    const containedDir = resolveContainedPath(rootDir, path.join(rootDir, relSubdir));
    if (!containedDir || !fs.statSync(containedDir).isDirectory()) continue;
    const files = walkUiDir(containedDir, rootDir, maxDepth);
    for (const fileInfo of files) {
      if (seenFiles.has(fileInfo.path)) continue;
      seenFiles.add(fileInfo.path);
      collected.push(fileInfo);
    }
  }

  for (const relRoot of CUSTOM_WRAPPER_ROOTS) {
    const containedRoot = resolveContainedPath(rootDir, path.join(rootDir, relRoot));
    if (!containedRoot || !fs.statSync(containedRoot).isDirectory()) continue;
    let entries;
    try {
      entries = fs.readdirSync(containedRoot, { withFileTypes: true });
    } catch {
      continue;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const fullPath = path.join(containedRoot, entry.name);
      if (!entry.isFile() && !(entry.isSymbolicLink() && fs.statSync(fullPath, { throwIfNoEntry: false })?.isFile())) {
        continue;
      }
      const containedFile = resolveContainedPath(rootDir, fullPath);
      if (!containedFile) continue;
      if (path.extname(entry.name).toLowerCase() !== '.tsx') continue;
      if (entry.name.endsWith('.d.ts')) continue;
      if (/\.(test|spec|stories)\.[^.]+$/i.test(entry.name)) continue;
      const stem = path.basename(entry.name, '.tsx');
      if (stem === 'index') continue;

      const relPath = path.relative(rootDir, containedFile).replace(/\\/g, '/');
      if (seenFiles.has(relPath)) continue;
      let source = '';
      try {
        source = fs.readFileSync(containedFile, 'utf8');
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

function skipStringLiteral(source, startIdx, limit) {
  const quote = source[startIdx];
  let i = startIdx + 1;
  while (i < limit) {
    const ch = source[i];
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === quote) {
      return i;
    }
    i += 1;
  }
  return limit - 1;
}

function stripCommentsPreservingStrings(source) {
  const len = Math.min(source.length, MAX_SIGNATURE_FILE_BYTES);
  const out = [];
  let i = 0;
  while (i < len) {
    const ch = source[i];
    if (ch === "'" || ch === '"' || ch === '`') {
      const end = skipStringLiteral(source, i, len);
      out.push(source.slice(i, end + 1));
      i = end + 1;
      continue;
    }
    if (ch === '/' && source[i + 1] === '/') {
      out.push('  ');
      i += 2;
      while (i < len && source[i] !== '\n') {
        out.push(' ');
        i += 1;
      }
      continue;
    }
    if (ch === '/' && source[i + 1] === '*') {
      out.push('  ');
      i += 2;
      while (i < len) {
        if (source[i] === '*' && source[i + 1] === '/') {
          out.push('  ');
          i += 2;
          break;
        }
        out.push(source[i] === '\n' ? '\n' : ' ');
        i += 1;
      }
      continue;
    }
    out.push(ch);
    i += 1;
  }
  return out.join('');
}

function findMatchingDelimiter(source, openIdx, openChar, closeChar, maxSteps = MAX_SCAN_STEPS) {
  if (openIdx < 0 || openIdx >= source.length || source[openIdx] !== openChar) return -1;
  const limit = Math.min(source.length, openIdx + maxSteps);
  let depth = 0;
  let i = openIdx;
  while (i < limit) {
    const ch = source[i];
    if (ch === "'" || ch === '"' || ch === '`') {
      i = skipStringLiteral(source, i, limit) + 1;
      continue;
    }
    if (ch === openChar) {
      depth += 1;
    } else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) return i;
    }
    i += 1;
  }
  return -1;
}

function readObjectKeyAt(source, startIdx, limit) {
  let i = startIdx;
  while (i < limit && /\s/.test(source[i])) i += 1;
  if (i >= limit) return null;

  let key = '';
  if (source[i] === "'" || source[i] === '"') {
    const end = skipStringLiteral(source, i, limit);
    key = source.slice(i + 1, end);
    i = end + 1;
  } else {
    const match = /^[A-Za-z0-9_$-]+/.exec(source.slice(i, Math.min(limit, i + 80)));
    if (!match) return null;
    key = match[0];
    i += key.length;
  }

  while (i < limit && /\s/.test(source[i])) i += 1;
  if (i >= limit || source[i] !== ':') return null;
  return { key, colonIdx: i };
}

function extractTopLevelObjectKeys(blockContent, maxKeys = 30) {
  const keys = [];
  const seen = new Set();
  const limit = Math.min(blockContent.length, MAX_SCAN_STEPS);
  let braceDepth = 0;
  let bracketDepth = 0;
  let parenDepth = 0;
  let expectKey = true;
  let i = 0;

  while (i < limit && keys.length < maxKeys) {
    const ch = blockContent[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      if (braceDepth === 0 && bracketDepth === 0 && parenDepth === 0 && expectKey && ch !== '`') {
        const parsed = readObjectKeyAt(blockContent, i, limit);
        if (parsed && parsed.key && !seen.has(parsed.key)) {
          seen.add(parsed.key);
          keys.push(parsed.key);
          expectKey = false;
          i = parsed.colonIdx + 1;
          continue;
        }
      }
      i = skipStringLiteral(blockContent, i, limit) + 1;
      continue;
    }
    if (braceDepth === 0 && bracketDepth === 0 && parenDepth === 0) {
      if (ch === ',') {
        expectKey = true;
        i += 1;
        continue;
      }
      if (expectKey) {
        const parsed = readObjectKeyAt(blockContent, i, limit);
        if (parsed && parsed.key) {
          if (!seen.has(parsed.key)) {
            seen.add(parsed.key);
            keys.push(parsed.key);
          }
          expectKey = false;
          i = parsed.colonIdx + 1;
          continue;
        }
        expectKey = false;
      }
    }
    if (ch === '{') braceDepth += 1;
    else if (ch === '}') braceDepth = Math.max(0, braceDepth - 1);
    else if (ch === '[') bracketDepth += 1;
    else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1);
    else if (ch === '(') parenDepth += 1;
    else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1);
    i += 1;
  }

  return keys;
}

function extractCvaVariants(strippedSource) {
  const variants = {};
  const cvaRe = /\bcva\s*\(/g;
  let cvaMatch;
  let cvaCount = 0;

  while ((cvaMatch = cvaRe.exec(strippedSource)) !== null && cvaCount < 10) {
    cvaCount += 1;
    const openParenIdx = cvaMatch.index + cvaMatch[0].length - 1;
    const closeParenIdx = findMatchingDelimiter(strippedSource, openParenIdx, '(', ')', MAX_SCAN_STEPS);
    if (closeParenIdx < 0) continue;

    const cvaBody = strippedSource.slice(openParenIdx + 1, closeParenIdx);
    const variantsRe = /\bvariants\s*:\s*\{/g;
    let vMatch;
    while ((vMatch = variantsRe.exec(cvaBody)) !== null) {
      const openVariantsIdx = vMatch.index + vMatch[0].length - 1;
      const closeVariantsIdx = findMatchingDelimiter(cvaBody, openVariantsIdx, '{', '}', MAX_SCAN_STEPS);
      if (closeVariantsIdx < 0) continue;

      const variantsBlock = cvaBody.slice(openVariantsIdx + 1, closeVariantsIdx);
      const limit = Math.min(variantsBlock.length, MAX_SCAN_STEPS);
      let expectAxis = true;
      let braceDepth = 0;
      let bracketDepth = 0;
      let parenDepth = 0;
      let i = 0;

      while (i < limit) {
        const ch = variantsBlock[i];
        if (/\s/.test(ch)) {
          i += 1;
          continue;
        }
        if (ch === "'" || ch === '"' || ch === '`') {
          if (braceDepth === 0 && bracketDepth === 0 && parenDepth === 0 && expectAxis && ch !== '`') {
            const parsed = readObjectKeyAt(variantsBlock, i, limit);
            if (parsed) {
              let j = parsed.colonIdx + 1;
              while (j < limit && /\s/.test(variantsBlock[j])) j += 1;
              if (variantsBlock[j] === '{') {
                const closeAxisIdx = findMatchingDelimiter(variantsBlock, j, '{', '}', MAX_SCAN_STEPS);
                if (closeAxisIdx > j) {
                  const opts = extractTopLevelObjectKeys(variantsBlock.slice(j + 1, closeAxisIdx), 30);
                  if (opts.length > 0) {
                    variants[parsed.key] = Array.from(new Set([...(variants[parsed.key] || []), ...opts]));
                  }
                  expectAxis = false;
                  i = closeAxisIdx + 1;
                  continue;
                }
              }
            }
          }
          i = skipStringLiteral(variantsBlock, i, limit) + 1;
          continue;
        }
        if (braceDepth === 0 && bracketDepth === 0 && parenDepth === 0) {
          if (ch === ',') {
            expectAxis = true;
            i += 1;
            continue;
          }
          if (expectAxis) {
            const parsed = readObjectKeyAt(variantsBlock, i, limit);
            if (parsed) {
              let j = parsed.colonIdx + 1;
              while (j < limit && /\s/.test(variantsBlock[j])) j += 1;
              if (variantsBlock[j] === '{') {
                const closeAxisIdx = findMatchingDelimiter(variantsBlock, j, '{', '}', MAX_SCAN_STEPS);
                if (closeAxisIdx > j) {
                  const opts = extractTopLevelObjectKeys(variantsBlock.slice(j + 1, closeAxisIdx), 30);
                  if (opts.length > 0) {
                    variants[parsed.key] = Array.from(new Set([...(variants[parsed.key] || []), ...opts]));
                  }
                  expectAxis = false;
                  i = closeAxisIdx + 1;
                  continue;
                }
              }
            }
            expectAxis = false;
          }
        }
        if (ch === '{') braceDepth += 1;
        else if (ch === '}') braceDepth = Math.max(0, braceDepth - 1);
        else if (ch === '[') bracketDepth += 1;
        else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1);
        else if (ch === '(') parenDepth += 1;
        else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1);
        i += 1;
      }
    }
  }

  return variants;
}

function findExportedPropsBlocks(strippedSource) {
  const blocks = [];
  const declRe = /\bexport\s+(interface|type)\s+([A-Z][A-Za-z0-9_]*Props)\b/g;
  let match;
  let count = 0;

  while ((match = declRe.exec(strippedSource)) !== null && count < 10) {
    count += 1;
    const kind = match[1];
    const name = match[2];
    let i = match.index + match[0].length;
    const limit = Math.min(strippedSource.length, i + 2000);
    let sawEquals = kind === 'interface';
    let angleDepth = 0;
    let parenDepth = 0;
    let bracketDepth = 0;

    while (i < limit) {
      const ch = strippedSource[i];
      if (ch === "'" || ch === '"' || ch === '`') {
        i = skipStringLiteral(strippedSource, i, limit) + 1;
        continue;
      }
      if (ch === '<') angleDepth += 1;
      else if (ch === '>' && strippedSource[i - 1] !== '=') angleDepth = Math.max(0, angleDepth - 1);
      else if (ch === '(') parenDepth += 1;
      else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1);
      else if (ch === '[') bracketDepth += 1;
      else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1);
      else if (angleDepth === 0 && parenDepth === 0 && bracketDepth === 0) {
        if (!sawEquals && ch === '=') {
          sawEquals = true;
        } else if (ch === ';') {
          break;
        } else if (sawEquals && ch === '{') {
          const closeIdx = findMatchingDelimiter(strippedSource, i, '{', '}', MAX_SCAN_STEPS);
          if (closeIdx > i) {
            blocks.push({ name, body: strippedSource.slice(i + 1, closeIdx) });
          }
          break;
        }
      }
      i += 1;
    }
  }

  return blocks;
}

function extractTsProps(strippedSource, componentName) {
  const blocks = findExportedPropsBlocks(strippedSource);
  if (blocks.length === 0) return [];

  const targetName = componentName ? `${componentName}Props` : '';
  const chosen = blocks.find((b) => b.name === targetName) || blocks[0];
  const body = chosen.body;
  const limit = Math.min(body.length, MAX_SCAN_STEPS);

  const props = [];
  const seen = new Set();
  let braceDepth = 0;
  let bracketDepth = 0;
  let parenDepth = 0;
  let atMemberStart = true;
  let i = 0;

  while (i < limit && props.length < MAX_SIGNATURE_PROPS) {
    const ch = body[i];
    if (ch === ' ' || ch === '\t' || ch === '\r') {
      i += 1;
      continue;
    }
    if (ch === '\n') {
      if (braceDepth === 0 && bracketDepth === 0 && parenDepth === 0) {
        atMemberStart = true;
      }
      i += 1;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      i = skipStringLiteral(body, i, limit) + 1;
      atMemberStart = false;
      continue;
    }
    if (braceDepth === 0 && bracketDepth === 0 && parenDepth === 0) {
      if (ch === ';' || ch === ',') {
        atMemberStart = true;
        i += 1;
        continue;
      }
      if (atMemberStart) {
        const rest = body.slice(i, Math.min(limit, i + 120));
        const roMatch = /^readonly\s+/.exec(rest);
        if (roMatch) {
          i += roMatch[0].length;
          continue;
        }
        const propMatch = /^([A-Za-z_$][A-Za-z0-9_$]*)\s*(\?)?\s*:/.exec(rest);
        if (propMatch) {
          const propName = propMatch[1];
          if (!seen.has(propName)) {
            seen.add(propName);
            props.push(propName);
          }
          i += propMatch[0].length;
          atMemberStart = false;
          // Skip property type annotation until top-level ; , or newline not continued by | or &
          while (i < limit) {
            const tc = body[i];
            if (tc === "'" || tc === '"' || tc === '`') {
              i = skipStringLiteral(body, i, limit) + 1;
              continue;
            }
            if (tc === '{') braceDepth += 1;
            else if (tc === '}') braceDepth = Math.max(0, braceDepth - 1);
            else if (tc === '[') bracketDepth += 1;
            else if (tc === ']') bracketDepth = Math.max(0, bracketDepth - 1);
            else if (tc === '(') parenDepth += 1;
            else if (tc === ')') parenDepth = Math.max(0, parenDepth - 1);
            else if (braceDepth === 0 && bracketDepth === 0 && parenDepth === 0) {
              if (tc === ';' || tc === ',') {
                atMemberStart = true;
                i += 1;
                break;
              }
              if (tc === '\n') {
                let k = i + 1;
                while (k < limit && (body[k] === ' ' || body[k] === '\t' || body[k] === '\r')) k += 1;
                if (k < limit && body[k] !== '|' && body[k] !== '&' && body[k] !== '?' && body[k] !== ':') {
                  atMemberStart = true;
                  i += 1;
                  break;
                }
              }
            }
            i += 1;
          }
          continue;
        }
        atMemberStart = false;
      }
    }
    if (ch === '{') braceDepth += 1;
    else if (ch === '}') braceDepth = Math.max(0, braceDepth - 1);
    else if (ch === '[') bracketDepth += 1;
    else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1);
    else if (ch === '(') parenDepth += 1;
    else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1);
    i += 1;
  }

  return props;
}

/**
 * Zero-eval extraction of CVA variant axes/options and exported TypeScript *Props keys.
 */
export function extractComponentSignature(source, componentName = '', relPath = '') {
  const cleanName = typeof componentName === 'string' ? componentName : '';
  const cleanPath = typeof relPath === 'string' ? relPath : '';
  if (typeof source !== 'string' || !source) {
    return { component: cleanName, path: cleanPath, variants: {}, props: [] };
  }
  const stripped = stripCommentsPreservingStrings(source.slice(0, MAX_SIGNATURE_FILE_BYTES));
  const variants = extractCvaVariants(stripped);
  const props = extractTsProps(stripped, cleanName);
  return {
    component: cleanName,
    path: cleanPath,
    variants,
    props,
  };
}

function isCanonicalRouteCandidate(normPath, routeDir) {
  if (!normPath || !routeDir || !normPath.startsWith(`${routeDir}/`)) return false;
  if (normPath.includes('$') || normPath.includes('[')) return false;
  const baseName = normPath.slice(normPath.lastIndexOf('/') + 1);
  if (/^api\./i.test(baseName) || /\/api\//i.test(normPath)) return false;
  const ext = getFileExt(normPath);
  const stem = getFileStem(normPath, ext);
  if (stem === '__root' || stem === '_app' || stem === '_layout' || stem === '_document') return false;
  const segments = normPath.split('/');
  if (segments.some((seg) => seg === '__root' || seg === '_app' || seg === '_layout' || seg === '_document')) {
    return false;
  }
  return true;
}

function matchRouteDir(normPath) {
  for (const dir of ROUTE_DIRS) {
    if (normPath.startsWith(`${dir}/`)) return dir;
  }
  return null;
}

function isSkippedRoutePath(normPath) {
  if (!normPath || isIgnoredComponentPath(normPath)) return true;
  if (normPath.endsWith('.d.ts')) return true;
  const baseName = normPath.slice(normPath.lastIndexOf('/') + 1);
  if (baseName.startsWith('.env')) return true;
  if (/^api\./i.test(baseName) || /\/api\//i.test(normPath)) return true;
  if (/\.(test|spec|stories)\.[^.]+$/i.test(baseName)) return true;
  const ext = getFileExt(normPath);
  if (!COMPONENT_EXTENSIONS.has(ext)) return true;
  const stem = getFileStem(normPath, ext);
  if (stem === '__root' || stem === '_app' || stem === '_document') return true;
  return false;
}

function extractRouteMaxWidthTokens(source) {
  if (typeof source !== 'string' || !source) return [];
  const tokens = [];
  const containerTagRe = /<(?:main|div|section)\b[^>]*\bclass(?:Name)?\s*=\s*(?:["'`][^"'`]*["'`]|\{[^}]*\})/gi;
  let match;
  while ((match = containerTagRe.exec(source)) !== null) {
    const tagText = match[0];
    if (!/\bmx-auto\b/.test(tagText)) continue;
    const maxWMatches = tagText.match(/\bmax-w-(?:2xl|3xl|4xl|5xl|6xl|7xl|full|prose|screen-(?:sm|md|lg|xl|2xl)|\[[^\]]+\])/g);
    if (maxWMatches) {
      for (const token of maxWMatches) tokens.push(token);
    }
  }
  if (tokens.length > 0) return tokens;

  const fallbackMatches = source.match(/\bmax-w-(?:3xl|4xl|5xl|6xl|7xl|screen-(?:md|lg|xl|2xl))\b/g);
  return fallbackMatches ? Array.from(fallbackMatches) : [];
}

function extractRouteShellWrappers(source) {
  if (typeof source !== 'string' || !source) return [];
  const found = [];
  const jsxTagRe = /<([A-Z][A-Za-z0-9]*(?:Shell|Layout|Header|Container|Frame|Page))\b/g;
  let match;
  while ((match = jsxTagRe.exec(source)) !== null) {
    found.push(match[1]);
  }
  return found;
}

function analyzeRouteShell(routeFiles, customWrappers) {
  const dirCounts = new Map();
  const maxWidthCounts = new Map();
  const shellWrapperSet = new Set();
  const inspectedPaths = new Set();
  const inspectedRoutes = [];

  for (const wrapper of Array.isArray(customWrappers) ? customWrappers : []) {
    if (
      wrapper &&
      (SHELL_WRAPPER_NAME_RE.test(wrapper.name || '') || SHELL_WRAPPER_NAME_RE.test(wrapper.path || ''))
    ) {
      shellWrapperSet.add(wrapper.name);
    }
  }

  let routeCount = 0;
  for (const item of Array.isArray(routeFiles) ? routeFiles : []) {
    if (routeCount >= MAX_ROUTE_FILES) break;
    if (!item || typeof item !== 'object') continue;
    const normPath = normalizeComponentFilePath(item.path);
    if (!normPath || inspectedPaths.has(normPath)) continue;
    const matchedDir = matchRouteDir(normPath);
    if (!matchedDir || isSkippedRoutePath(normPath)) continue;

    inspectedPaths.add(normPath);
    routeCount += 1;
    dirCounts.set(matchedDir, (dirCounts.get(matchedDir) || 0) + 1);

    const source = typeof item.content === 'string' ? item.content : typeof item.source === 'string' ? item.source : '';
    const tokens = Array.from(new Set(extractRouteMaxWidthTokens(source)));
    for (const token of tokens) {
      maxWidthCounts.set(token, (maxWidthCounts.get(token) || 0) + 1);
    }
    const routeWrappers = extractRouteShellWrappers(source);
    for (const wrapperName of routeWrappers) {
      shellWrapperSet.add(wrapperName);
    }
    inspectedRoutes.push({
      path: normPath,
      tokens,
      wrappers: routeWrappers,
    });
  }

  let routeDir = null;
  let bestDirCount = 0;
  for (const dir of ROUTE_DIRS) {
    const count = dirCounts.get(dir) || 0;
    if (count > bestDirCount) {
      bestDirCount = count;
      routeDir = dir;
    }
  }

  let dominantMaxWidth = null;
  let bestMaxWidthCount = 0;
  for (const [token, count] of maxWidthCounts.entries()) {
    if (count > bestMaxWidthCount) {
      bestMaxWidthCount = count;
      dominantMaxWidth = token;
    }
  }

  const canonicalCandidates = routeDir
    ? inspectedRoutes
        .filter((r) => isCanonicalRouteCandidate(r.path, routeDir))
        .sort((a, b) => a.path.localeCompare(b.path))
    : [];
  const preferredCanonical = canonicalCandidates.find(
    (r) =>
      r.wrappers.some((w) => shellWrapperSet.has(w)) ||
      (dominantMaxWidth ? r.tokens.includes(dominantMaxWidth) : false)
  );
  const canonicalRouteExample = preferredCanonical?.path ?? canonicalCandidates[0]?.path ?? null;

  return {
    routeDir,
    routeCount,
    dominantMaxWidth,
    shellWrappers: Array.from(shellWrapperSet),
    canonicalRouteExample,
  };
}

function collectRouteFilesFromDisk(rootDir, maxDepth = 4) {
  const collected = [];
  const seen = new Set();

  for (const relDir of ROUTE_DIRS) {
    if (collected.length >= MAX_ROUTE_FILES) break;
    const containedDir = resolveContainedPath(rootDir, path.join(rootDir, relDir));
    if (!containedDir) continue;
    try {
      if (!fs.statSync(containedDir).isDirectory()) continue;
    } catch {
      continue;
    }

    const visit = (currentDir, depth) => {
      if (depth > maxDepth || collected.length >= MAX_ROUTE_FILES) return;
      let entries;
      try {
        entries = fs.readdirSync(currentDir, { withFileTypes: true });
      } catch {
        return;
      }
      entries.sort((a, b) => a.name.localeCompare(b.name));
      for (const entry of entries) {
        if (collected.length >= MAX_ROUTE_FILES) break;
        if (IGNORED_DIRS.has(entry.name)) continue;
        const fullPath = path.join(currentDir, entry.name);
        const contained = resolveContainedPath(rootDir, fullPath);
        if (!contained) continue;
        let stat;
        try {
          stat = fs.statSync(contained);
        } catch {
          continue;
        }
        if (stat.isDirectory()) {
          visit(contained, depth + 1);
          continue;
        }
        if (!stat.isFile()) continue;
        const relPath = path.relative(rootDir, contained).replace(/\\/g, '/');
        if (seen.has(relPath) || isSkippedRoutePath(relPath)) continue;
        let content = '';
        try {
          content = fs.readFileSync(contained, 'utf8');
        } catch {
          continue;
        }
        seen.add(relPath);
        collected.push({ path: relPath, content });
      }
    };

    visit(containedDir, 0);
  }

  return collected;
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
  routeFiles = [],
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
  const signatureCandidates = [];

  for (const item of Array.isArray(componentFiles) ? componentFiles : []) {
    if (!item || typeof item !== 'object') continue;
    const normPath = normalizeComponentFilePath(item.path);
    if (!normPath || isIgnoredComponentPath(normPath)) continue;
    if (normPath.split('/').some((seg) => seg.startsWith('.env'))) continue;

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
      if (source) {
        const defaultName = toPascalCaseFromFilename(stem);
        const primaryComponent =
          exportsList.find((e) => e.toLowerCase() === defaultName.toLowerCase()) ||
          exportsList[0] ||
          defaultName;
        signatureCandidates.push({
          source: source.slice(0, MAX_SIGNATURE_FILE_BYTES),
          component: primaryComponent,
          path: normPath,
        });
      }
    } else if (isCustomWrapperPath(normPath, uniqueUiPrefixes)) {
      wrapperFileInfos.push(fileInfo);
    }
  }

  const componentSignatures = signatureCandidates
    .map((c) => extractComponentSignature(c.source, c.component, c.path))
    .filter((sig) => Object.keys(sig.variants).length > 0 || sig.props.length > 0)
    .sort((a, b) => a.component.localeCompare(b.component) || a.path.localeCompare(b.path))
    .slice(0, MAX_COMPONENT_SIGNATURES);

  const customWrappers = formatCustomWrappers(wrapperFileInfos);
  const effectiveRouteFiles =
    Array.isArray(routeFiles) && routeFiles.length > 0
      ? routeFiles
      : (Array.isArray(componentFiles) ? componentFiles : []).filter((item) => {
          const norm = normalizeComponentFilePath(item?.path);
          return Boolean(norm && matchRouteDir(norm));
        });
  const routeShell = analyzeRouteShell(effectiveRouteFiles, customWrappers);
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
    componentSignatures,
    routeShell,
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
    const contained = resolveContainedPath(rootDir, candidate);
    if (!contained) continue;
    try {
      const content = fs.readFileSync(contained, 'utf8');
      if (!content.trim()) continue;
      cssContent = content;
      cssFile = path.relative(rootDir, contained).replace(/\\/g, '/');
      break;
    } catch {
      // Try next candidate
    }
  }

  let tailwindConfig = null;
  let tailwindConfigFile = null;
  let hasTailwindConfigFile = false;
  for (const candidate of twCandidates) {
    const contained = resolveContainedPath(rootDir, candidate);
    if (!contained) continue;
    hasTailwindConfigFile = true;
    try {
      const content = fs.readFileSync(contained, 'utf8');
      tailwindConfig = content;
      tailwindConfigFile = path.relative(rootDir, contained).replace(/\\/g, '/');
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

  const routeFiles = collectRouteFilesFromDisk(rootDir, maxDepth + 1);
  const tokenAssets = readFirstTokenAssets(rootDir, rawComponentsJson);
  const payloadScan = scanProjectPayloads({
    packageJson: pkg,
    componentsJson: rawComponentsJson,
    cssContent: tokenAssets.cssContent,
    tailwindConfig: tokenAssets.tailwindConfig,
    componentFiles,
    routeFiles,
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

  const shellWrappers = Array.isArray(scanResult?.routeShell?.shellWrappers)
    ? scanResult.routeShell.shellWrappers
    : [];
  const dominantMaxWidth = scanResult?.routeShell?.dominantMaxWidth || null;
  const canonicalRouteExample = scanResult?.routeShell?.canonicalRouteExample || null;
  const componentSignatures = Array.isArray(scanResult?.componentSignatures)
    ? scanResult.componentSignatures
    : [];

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
    ...(componentSignatures.length > 0
      ? [
          ``,
          `### Owned Component Variants & Props (Do Not Invent Props)`,
          ...componentSignatures.map((sig) => {
            const parts = [];
            const variantEntries = Object.entries(sig.variants || {});
            if (variantEntries.length > 0) {
              parts.push(
                variantEntries
                  .map(([axis, opts]) => `${axis}=[${Array.isArray(opts) ? opts.join('|') : ''}]`)
                  .join(', ')
              );
            }
            if (Array.isArray(sig.props) && sig.props.length > 0) {
              parts.push(`props: ${sig.props.join(', ')}`);
            }
            return `- \`${sig.component}\` (\`${sig.path}\`): ${parts.join(' | ')}`;
          }),
        ]
      : []),
    ``,
    `### Token & Styling Discipline`,
    `- Source of truth: \`${tokenSource}\`${scanResult?.tokens?.polarity ? ` (polarity: \`${scanResult.tokens.polarity}\`)` : ''}${scanResult?.tokens?.primaryHex ? ` — primary \`${scanResult.tokens.primaryHex}\`` : ''}.`,
    tailwindRule,
    `- Never hardcode raw hex or RGB colors in feature components when semantic tokens (\`--primary\`, \`--background\`, \`--foreground\`, \`--border\`) exist.`,
    `- Preserve existing layout routes, state hooks, and accessibility attributes; verify with \`audit-ui.mjs --ux --strict\`.`,
    ``,
    `### Page Composition & Async State Contract`,
    ...(shellWrappers.length > 0
      ? [
          `- Reuse detected page shell wrapper(s) (${shellWrappers.map((w) => `\`${w}\``).join(', ')}) instead of inventing ad-hoc page layouts.`,
        ]
      : [
          `- Reuse existing page shell/layout wrappers when present instead of duplicating top-level navigation or chrome.`,
        ]),
    ...(dominantMaxWidth
      ? [`- Page Max-Width: \`${dominantMaxWidth}\` — keep top-level route containers aligned to this width.`]
      : []),
    ...(canonicalRouteExample
      ? [
          `- Canonical Route Reference: model new pages after \`${canonicalRouteExample}\` to preserve layout structure and spacing.`,
        ]
      : []),
    `- Always write mobile-first grids (\`grid-cols-1\` base before \`md:grid-cols-*\` or \`lg:grid-cols-*\`) so multi-column layouts collapse cleanly on narrow viewports.`,
    `- Implement all 3 async states on data-fetching views: \`loading\` skeleton (\`aria-busy="true"\`), \`empty\` CTA state, and \`error\` alert (\`role="alert"\`) with retry.`,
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

function safeReadContainedText(rootDir, relPath) {
  const contained = resolveContainedPath(rootDir, path.join(rootDir, relPath));
  if (!contained) return null;
  try {
    const stat = fs.statSync(contained);
    if (!stat.isFile()) return null;
    return fs.readFileSync(contained, 'utf8');
  } catch {
    return null;
  }
}

function hasContainedCursorRules(rootDir) {
  const cursorRulesPath = resolveContainedPath(rootDir, path.join(rootDir, '.cursor', 'rules'));
  if (cursorRulesPath) {
    try {
      const stat = fs.statSync(cursorRulesPath);
      if (stat.isFile()) return true;
      if (stat.isDirectory()) {
        const entries = fs.readdirSync(cursorRulesPath);
        if (entries.length > 0) return true;
      }
    } catch {
      // ignore
    }
  }
  const legacyCursorRules = resolveContainedPath(rootDir, path.join(rootDir, '.cursorrules'));
  if (legacyCursorRules) {
    try {
      return fs.statSync(legacyCursorRules).isFile();
    } catch {
      return false;
    }
  }
  return false;
}

function readDoctorContextFromDisk(rootDir, scanResult) {
  const designMdContent = safeReadContainedText(rootDir, 'DESIGN.md');
  const claudeMdPresent = Boolean(resolveContainedPath(rootDir, path.join(rootDir, 'CLAUDE.md')));
  const agentsMdPresent = Boolean(resolveContainedPath(rootDir, path.join(rootDir, 'AGENTS.md')));
  const cursorRulesPresent = hasContainedCursorRules(rootDir);

  const guardrailFiles = [];
  if (claudeMdPresent) guardrailFiles.push('CLAUDE.md');
  if (agentsMdPresent) guardrailFiles.push('AGENTS.md');
  if (cursorRulesPresent) {
    guardrailFiles.push(
      resolveContainedPath(rootDir, path.join(rootDir, '.cursor', 'rules')) ? '.cursor/rules' : '.cursorrules'
    );
  }

  const claudeSettingsContent =
    safeReadContainedText(rootDir, '.claude/settings.json') ??
    safeReadContainedText(rootDir, '.claude/settings.local.json');
  const cursorHooksContent = safeReadContainedText(rootDir, '.cursor/hooks.json');
  const preCommitHookContent = safeReadContainedText(rootDir, '.git/hooks/pre-commit');
  const rawComponentsText = safeReadContainedText(rootDir, 'components.json');
  let rawComponentsJson = null;
  if (rawComponentsText) {
    try {
      const parsed = JSON.parse(rawComponentsText);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        rawComponentsJson = parsed;
      }
    } catch {
      rawComponentsJson = null;
    }
  }

  let cssContent = null;
  if (scanResult?.tokens?.cssFile) {
    cssContent = safeReadContainedText(rootDir, scanResult.tokens.cssFile);
  }
  let tailwindConfig = null;
  if (scanResult?.tokens?.tailwindConfigFile) {
    tailwindConfig = safeReadContainedText(rootDir, scanResult.tokens.tailwindConfigFile);
  }
  if (cssContent === null || tailwindConfig === null) {
    const tokenAssets = readFirstTokenAssets(rootDir, scanResult?.componentsJson);
    if (cssContent === null) cssContent = tokenAssets.cssContent;
    if (tailwindConfig === null) tailwindConfig = tokenAssets.tailwindConfig;
  }

  return {
    projectDir: rootDir,
    designMdPresent: designMdContent !== null,
    designMdContent,
    claudeMdPresent,
    agentsMdPresent,
    cursorRulesPresent,
    guardrailFiles,
    claudeSettingsContent,
    cursorHooksContent,
    preCommitHookContent,
    rawComponentsJson,
    cssContent,
    tailwindConfig,
  };
}

function computeDoctorGrade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 65) return 'C';
  if (score >= 50) return 'D';
  return 'F';
}

function evaluateDesignContract(designMdPresent, designMdContent) {
  const maxScore = 25;
  const content = typeof designMdContent === 'string' ? designMdContent : '';
  const present = Boolean(designMdPresent || content.trim().length > 0);
  if (!present) {
    return {
      id: 'design-contract',
      label: 'Design Contract (DESIGN.md)',
      status: 'fail',
      score: 0,
      maxScore,
      summary: 'DESIGN.md is missing; AI agents lack an authoritative polarity and token contract.',
      evidence: [],
    };
  }

  const hasPolarity = /\b(light|dark|dual|polarity|color-scheme)\b/i.test(content);
  const hasTokens =
    /#[0-9a-fA-F]{3,8}\b|--[a-z0-9-]+|\b(?:oklch|hsl|rgb)\s*\(|\b(?:tokens?|surface|foreground|primary|accent)\b/i.test(
      content
    );
  const evidence = ['DESIGN.md'];
  if (hasPolarity) evidence.push('polarity specified');
  if (hasTokens) evidence.push('tokens specified');

  if (hasPolarity && hasTokens) {
    return {
      id: 'design-contract',
      label: 'Design Contract (DESIGN.md)',
      status: 'pass',
      score: maxScore,
      maxScore,
      summary: 'DESIGN.md is present and defines polarity and color/design tokens.',
      evidence,
    };
  }

  return {
    id: 'design-contract',
    label: 'Design Contract (DESIGN.md)',
    status: 'warn',
    score: 12,
    maxScore,
    summary: `DESIGN.md is present but incomplete (missing ${!hasPolarity && !hasTokens ? 'polarity and tokens' : !hasPolarity ? 'polarity' : 'tokens'}).`,
    evidence,
  };
}

function evaluateAgentGuardrails(ctx) {
  const maxScore = 20;
  const files = Array.isArray(ctx.guardrailFiles) ? [...ctx.guardrailFiles] : [];
  if (ctx.claudeMdPresent && !files.includes('CLAUDE.md')) files.push('CLAUDE.md');
  if (ctx.agentsMdPresent && !files.includes('AGENTS.md')) files.push('AGENTS.md');
  if (ctx.cursorRulesPresent && !files.includes('.cursor/rules')) files.push('.cursor/rules');

  if (files.length > 0) {
    return {
      id: 'agent-guardrails',
      label: 'Agent Guardrails (CLAUDE.md / AGENTS.md / .cursor/rules)',
      status: 'pass',
      score: maxScore,
      maxScore,
      summary: `Agent guardrail file(s) present: ${files.join(', ')}.`,
      evidence: files,
    };
  }

  return {
    id: 'agent-guardrails',
    label: 'Agent Guardrails (CLAUDE.md / AGENTS.md / .cursor/rules)',
    status: 'fail',
    score: 0,
    maxScore,
    summary: 'No CLAUDE.md, AGENTS.md, or .cursor/rules found to enforce anti-reinvention rules.',
    evidence: [],
  };
}

function evaluateRealtimeHook(ctx) {
  const maxScore = 20;
  const hookSources = [
    { name: '.claude/settings.json', content: ctx.claudeSettingsContent },
    { name: '.cursor/hooks.json', content: ctx.cursorHooksContent },
    { name: '.git/hooks/pre-commit', content: ctx.preCommitHookContent },
  ];

  const wiredFull = [];
  const wiredPartial = [];

  for (const src of hookSources) {
    if (typeof src.content !== 'string' || !src.content.trim()) continue;
    const mentionsAudit = /precision-lab-audit|audit-ui\.mjs/i.test(src.content);
    const hasHookStdin = /--hook-stdin\b/.test(src.content);
    if (mentionsAudit && (hasHookStdin || src.name === '.git/hooks/pre-commit')) {
      wiredFull.push(hasHookStdin ? `${src.name} (--hook-stdin)` : src.name);
    } else if (mentionsAudit) {
      wiredPartial.push(src.name);
    }
  }

  if (wiredFull.length > 0) {
    return {
      id: 'realtime-hook',
      label: 'Realtime Audit Hook (--hook-stdin)',
      status: 'pass',
      score: maxScore,
      maxScore,
      summary: `Realtime precision-lab-audit hook wired in ${wiredFull.join(', ')}.`,
      evidence: wiredFull,
    };
  }

  if (wiredPartial.length > 0) {
    return {
      id: 'realtime-hook',
      label: 'Realtime Audit Hook (--hook-stdin)',
      status: 'warn',
      score: 10,
      maxScore,
      summary: `Audit reference found in ${wiredPartial.join(', ')}, but missing --hook-stdin for realtime PostToolUse enforcement.`,
      evidence: wiredPartial,
    };
  }

  return {
    id: 'realtime-hook',
    label: 'Realtime Audit Hook (--hook-stdin)',
    status: 'fail',
    score: 0,
    maxScore,
    summary: 'No .claude/settings.json, .cursor/hooks.json, or .git/hooks/pre-commit wired to precision-lab-audit (--hook-stdin).',
    evidence: [],
  };
}

function evaluateTokenArchitecture(scanResult, ctx) {
  const maxScore = 20;
  const cssContent = typeof ctx.cssContent === 'string' ? ctx.cssContent : '';
  const tailwindVersion = scanResult?.tailwindVersion ?? 'none';
  const tokens = scanResult?.tokens ?? { found: false, tokenCount: 0, cssFile: null, tailwindConfigFile: null };

  const hasV4ImportOrTheme =
    /@import\s+["']tailwindcss["']/.test(cssContent) || /@theme(?:\s+inline)?\s*\{/.test(cssContent);
  const hasThemeInline = /@theme\s+inline\s*\{/.test(cssContent);
  const hasV3Directives = /@tailwind\s+(?:utilities|base|components)\b/.test(cssContent);
  const hasCssVars =
    Boolean(tokens.cssFile && tokens.tokenCount > 0) ||
    /--(?:background|foreground|primary|surface|accent|border)\s*:/.test(cssContent);

  const hasMixedDrift =
    (hasV4ImportOrTheme && hasV3Directives) ||
    (tailwindVersion === 'v4' &&
      Boolean(tokens.tailwindConfigFile) &&
      !/@config\s+/.test(cssContent));

  const evidence = [];
  if (tailwindVersion !== 'none') evidence.push(`tailwind:${tailwindVersion}`);
  if (hasThemeInline) evidence.push('@theme inline');
  if (tokens.cssFile) evidence.push(tokens.cssFile);
  if (tokens.tailwindConfigFile) evidence.push(tokens.tailwindConfigFile);
  if (tokens.tokenCount > 0) evidence.push(`${tokens.tokenCount} tokens`);

  if (hasMixedDrift) {
    return {
      id: 'token-architecture',
      label: 'Token Architecture',
      status: 'warn',
      score: 10,
      maxScore,
      summary: 'Mixed Tailwind v3/v4 token configuration detected; consolidate on Tailwind v4 @theme inline or clean v3 config.',
      evidence,
    };
  }

  if (hasThemeInline || hasCssVars) {
    return {
      id: 'token-architecture',
      label: 'Token Architecture',
      status: 'pass',
      score: maxScore,
      maxScore,
      summary: hasThemeInline
        ? 'Tailwind v4 @theme inline and semantic CSS variables configured cleanly.'
        : 'Semantic CSS variables configured without mixed v3/v4 drift.',
      evidence,
    };
  }

  if (tokens.found) {
    return {
      id: 'token-architecture',
      label: 'Token Architecture',
      status: 'warn',
      score: 10,
      maxScore,
      summary: 'Token config detected, but no semantic CSS variables or Tailwind v4 @theme inline block found.',
      evidence,
    };
  }

  return {
    id: 'token-architecture',
    label: 'Token Architecture',
    status: 'fail',
    score: 0,
    maxScore,
    summary: 'No Tailwind v4 @theme inline or semantic CSS variables detected.',
    evidence,
  };
}

function evaluatePrimitiveInventory(scanResult, hasGovernanceContract) {
  const maxScore = 15;
  const ownedPrimitives = Array.isArray(scanResult?.inventory?.components)
    ? [...new Set(scanResult.inventory.components)].sort()
    : [];
  const uiDirs = Array.isArray(scanResult?.inventory?.uiDirectories)
    ? scanResult.inventory.uiDirectories
    : [];

  const evidence = [...uiDirs, ...(ownedPrimitives.length ? [`${ownedPrimitives.length} primitives`] : [])];

  if (ownedPrimitives.length === 0) {
    return {
      ownedPrimitives,
      check: {
        id: 'primitive-inventory',
        label: 'Primitive Inventory (components/ui/*)',
        status: 'fail',
        score: 0,
        maxScore,
        summary: 'No UI primitives discovered in components/ui/*; agents may invent ad-hoc components.',
        evidence,
      },
    };
  }

  if (hasGovernanceContract) {
    return {
      ownedPrimitives,
      check: {
        id: 'primitive-inventory',
        label: 'Primitive Inventory (components/ui/*)',
        status: 'pass',
        score: maxScore,
        maxScore,
        summary: `${ownedPrimitives.length} UI primitive(s) inventoried and protected against AI reinvention.`,
        evidence,
      },
    };
  }

  return {
    ownedPrimitives,
    check: {
      id: 'primitive-inventory',
      label: 'Primitive Inventory (components/ui/*)',
      status: 'warn',
      score: 8,
      maxScore,
      summary: `${ownedPrimitives.length} UI primitive(s) discovered, but no DESIGN.md or agent guardrails protect them from reinvention.`,
      evidence,
    },
  };
}

function buildDoctorActionPlan(checks, scanResult) {
  const actions = [];
  const targetDir = scanResult?.projectDir ? '.' : '.';
  const checkMap = Object.fromEntries(checks.map((c) => [c.id, c]));

  if (checkMap['design-contract']?.status !== 'pass') {
    actions.push({
      checkId: 'design-contract',
      title:
        checkMap['design-contract']?.status === 'fail'
          ? 'Create DESIGN.md polarity and token contract'
          : 'Complete DESIGN.md with explicit polarity and tokens',
      reason: checkMap['design-contract'].summary,
      command: `precision-lab-scan ${targetDir} --bootstrap --dry-run`,
    });
  }

  if (checkMap['agent-guardrails']?.status !== 'pass') {
    actions.push({
      checkId: 'agent-guardrails',
      title: 'Add agent anti-reinvention guardrails (CLAUDE.md / AGENTS.md / .cursor/rules)',
      reason: checkMap['agent-guardrails'].summary,
      command: `precision-lab-scan ${targetDir} --bootstrap --dry-run`,
    });
  }

  if (checkMap['realtime-hook']?.status !== 'pass') {
    actions.push({
      checkId: 'realtime-hook',
      title: 'Wire realtime precision-lab-audit --hook-stdin enforcement',
      reason: checkMap['realtime-hook'].summary,
      command: `precision-lab-scan ${targetDir} --bootstrap --dry-run`,
    });
  }

  if (checkMap['token-architecture']?.status !== 'pass') {
    actions.push({
      checkId: 'token-architecture',
      title: 'Inspect and align CSS token architecture (Tailwind v4 @theme inline / semantic CSS vars)',
      reason: checkMap['token-architecture'].summary,
      command: `node skills/precision-lab-ui/scripts/scan-project.mjs ${targetDir} --format json`,
    });
  }

  if (checkMap['primitive-inventory']?.status !== 'pass') {
    actions.push({
      checkId: 'primitive-inventory',
      title: 'Inventory and protect components/ui/* primitives against AI reinvention',
      reason: checkMap['primitive-inventory'].summary,
      command: `node skills/precision-lab-ui/scripts/scan-project.mjs ${targetDir} --emit-rules agents`,
    });
  }

  return actions.map((item, idx) => ({
    priority: idx + 1,
    ...item,
  }));
}

/**
 * Diagnose brownfield UI governance readiness from a scanProjectUi/scanProjectPayloads result
 * and optional context (read from disk automatically when projectDir is available and context omits fields).
 */
export function diagnoseProjectUiReadiness(scanResult, context = {}) {
  const safeScan = scanResult || {};
  const projectDir = context?.projectDir ?? safeScan.projectDir ?? null;
  let diskCtx = null;

  if (projectDir && typeof projectDir === 'string') {
    try {
      if (fs.existsSync(projectDir) && fs.statSync(projectDir).isDirectory()) {
        diskCtx = readDoctorContextFromDisk(projectDir, safeScan);
      }
    } catch {
      diskCtx = null;
    }
  }

  const mergedCtx = {
    ...(diskCtx || {}),
    ...(context || {}),
  };

  const designCheck = evaluateDesignContract(mergedCtx.designMdPresent, mergedCtx.designMdContent);
  const guardrailsCheck = evaluateAgentGuardrails(mergedCtx);
  const hookCheck = evaluateRealtimeHook(mergedCtx);
  const tokenCheck = evaluateTokenArchitecture(safeScan, mergedCtx);
  const hasGovernanceContract =
    designCheck.status !== 'fail' || guardrailsCheck.status === 'pass';
  const { ownedPrimitives, check: primitiveCheck } = evaluatePrimitiveInventory(
    safeScan,
    hasGovernanceContract
  );

  const checks = [designCheck, guardrailsCheck, hookCheck, tokenCheck, primitiveCheck];
  const readinessScore = checks.reduce((sum, c) => sum + c.score, 0);
  const maxScore = checks.reduce((sum, c) => sum + c.maxScore, 0);
  const grade = computeDoctorGrade(readinessScore);
  const actionPlan = buildDoctorActionPlan(checks, safeScan);

  return {
    projectDir,
    readinessScore,
    maxScore,
    grade,
    framework: safeScan.framework ?? 'unknown',
    tailwindVersion: safeScan.tailwindVersion ?? 'none',
    checks,
    ownedPrimitives,
    customWrappers: Array.isArray(safeScan.customWrappers) ? safeScan.customWrappers : [],
    actionPlan,
  };
}

export function formatDoctorTextReport(report) {
  const lines = [
    `Precision Lab UI Doctor: ${report.projectDir ?? 'in-memory'}`,
    `Readiness Score: ${report.readinessScore}/${report.maxScore} (Grade ${report.grade})`,
    `Stack: ${report.framework} | Tailwind: ${report.tailwindVersion}`,
    '',
    'Checks:',
    ...report.checks.map(
      (c) => `  [${c.status.toUpperCase()}] ${c.id} (${c.score}/${c.maxScore}): ${c.summary}`
    ),
    '',
    `Owned Primitives (${report.ownedPrimitives.length}): ${report.ownedPrimitives.length ? report.ownedPrimitives.join(', ') : 'none'}`,
  ];

  if (report.actionPlan.length > 0) {
    lines.push('', 'Action Plan:');
    for (const step of report.actionPlan) {
      lines.push(`  ${step.priority}. ${step.title}`);
      lines.push(`     Command: ${step.command}`);
    }
  } else {
    lines.push('', 'Action Plan: None — project UI governance is fully configured.');
  }

  return `${lines.join('\n')}\n`;
}

export function formatDoctorMarkdownReport(report) {
  const lines = [
    `# Precision Lab UI Doctor`,
    ``,
    `- **Project:** \`${report.projectDir ?? 'in-memory'}\``,
    `- **Readiness Score:** \`${report.readinessScore}/${report.maxScore}\` (Grade **${report.grade}**)`,
    `- **Stack:** \`${report.framework}\` | **Tailwind:** \`${report.tailwindVersion}\``,
    ``,
    `## Governance Checks`,
    ``,
    `| Check | Status | Score | Summary |`,
    `| --- | --- | --- | --- |`,
    ...report.checks.map(
      (c) => `| \`${c.id}\` | ${c.status.toUpperCase()} | ${c.score}/${c.maxScore} | ${c.summary} |`
    ),
    ``,
    `## Owned Primitives (${report.ownedPrimitives.length})`,
    ``,
    report.ownedPrimitives.length
      ? report.ownedPrimitives.map((p) => `- \`${p}\``).join('\n')
      : `- None detected`,
    ``,
    `## Action Plan`,
    ``,
  ];

  if (report.actionPlan.length > 0) {
    for (const step of report.actionPlan) {
      lines.push(`${step.priority}. **${step.title}** — ${step.reason}`);
      lines.push(`   \`\`\`sh\n   ${step.command}\n   \`\`\``);
    }
  } else {
    lines.push(`All governance checks pass. No actions required.`);
  }

  return `${lines.join('\n')}\n`;
}

function synthesizeDesignMd(scanResult) {
  const brand = scanResult?.packageName || 'Project';
  const polarity = scanResult?.tokens?.polarity || 'dual';
  const primaryHex = scanResult?.tokens?.primaryHex || '#0F62FE';
  const secondaryHex = scanResult?.tokens?.secondaryHex || null;
  const tokenSource =
    scanResult?.tokens?.cssFile || scanResult?.tokens?.tailwindConfigFile || 'semantic CSS variables';

  const headerLines = [
    `# ${brand} — Design Contract`,
    ``,
    `## Brand & Polarity`,
    `- Polarity: \`${polarity}\``,
    `- Primary Token: \`${primaryHex}\` (\`--primary\`)`,
    ...(secondaryHex ? [`- Secondary Token: \`${secondaryHex}\` (\`--secondary\`)`] : []),
    `- Token Source: \`${tokenSource}\``,
    `- Framework: \`${scanResult?.framework || 'unknown'}\``,
    ``,
  ];

  return `${headerLines.join('\n')}${formatAntiReinventionRules(scanResult, 'design-md')}`;
}

function buildClaudeHookSettingsJson() {
  return `${JSON.stringify(
    {
      hooks: {
        PostToolUse: [
          {
            matcher: 'Write|Edit|MultiEdit',
            hooks: [
              {
                type: 'command',
                command: 'node skills/precision-lab-ui/scripts/audit-ui.mjs --hook-stdin --ux --strict',
              },
            ],
          },
        ],
      },
    },
    null,
    2
  )}\n`;
}

function buildCursorHooksJson() {
  return `${JSON.stringify(
    {
      version: 1,
      hooks: {
        afterFileEdit: [
          {
            command: 'node skills/precision-lab-ui/scripts/audit-ui.mjs --hook-stdin --ux --strict',
          },
        ],
      },
    },
    null,
    2
  )}\n`;
}

function isPlainObject(value) {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function resolveComponentsJsonForBootstrap(scanResult, doctorContext) {
  const raw = doctorContext?.rawComponentsJson;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (isPlainObject(parsed)) return parsed;
    } catch {
      return null;
    }
  }
  if (isPlainObject(raw)) {
    return raw;
  }
  const cj = scanResult?.componentsJson;
  if (cj?.present) {
    const base = {};
    if (cj.style !== null && cj.style !== undefined) base.style = cj.style;
    if (cj.rsc !== null && cj.rsc !== undefined) base.rsc = cj.rsc;
    if (cj.tsx !== null && cj.tsx !== undefined) base.tsx = cj.tsx;
    if (cj.tailwind !== null && cj.tailwind !== undefined) base.tailwind = cj.tailwind;
    if (cj.aliases !== null && cj.aliases !== undefined) base.aliases = cj.aliases;
    if (cj.iconLibrary !== null && cj.iconLibrary !== undefined) base.iconLibrary = cj.iconLibrary;
    if (isPlainObject(cj.registries)) base.registries = cj.registries;
    return base;
  }
  return null;
}

/**
 * Pure bootstrap planner: computes which governance artefacts to create, overwrite, or skip.
 */
export function planProjectUiBootstrap(scanResult, doctorContext = {}, options = {}) {
  const agent = options?.agent || 'all';
  if (!VALID_BOOTSTRAP_AGENTS.includes(agent)) {
    throw new Error(
      `Invalid --agent "${agent}". Expected one of: ${VALID_BOOTSTRAP_AGENTS.join(', ')}`
    );
  }
  const force = Boolean(options?.force);
  const dryRun = Boolean(options?.dryRun);
  const ctx = doctorContext || {};
  const claudeSettingsPresent = Boolean(
    ctx.claudeSettingsPresent ??
      (typeof ctx.claudeSettingsContent === 'string' && ctx.claudeSettingsContent.trim().length > 0)
  );
  const cursorHooksPresent = Boolean(
    ctx.cursorHooksPresent ??
      (typeof ctx.cursorHooksContent === 'string' && ctx.cursorHooksContent.trim().length > 0)
  );

  const candidates = [
    {
      path: 'DESIGN.md',
      kind: 'design-contract',
      exists: Boolean(ctx.designMdPresent),
      content: synthesizeDesignMd(scanResult),
    },
  ];

  if (agent === 'agents' || agent === 'all') {
    candidates.push({
      path: 'AGENTS.md',
      kind: 'guardrail',
      exists: Boolean(ctx.agentsMdPresent),
      content: formatAntiReinventionRules(scanResult, 'agents'),
    });
  }

  if (agent === 'claude' || agent === 'all') {
    candidates.push({
      path: 'CLAUDE.md',
      kind: 'guardrail',
      exists: Boolean(ctx.claudeMdPresent),
      content: formatAntiReinventionRules(scanResult, 'claude'),
    });
    candidates.push({
      path: '.claude/settings.json',
      kind: 'realtime-hook',
      exists: claudeSettingsPresent,
      content: buildClaudeHookSettingsJson(),
    });
  }

  if (agent === 'cursor' || agent === 'all') {
    candidates.push({
      path: '.cursor/rules/precision-lab-ui.mdc',
      kind: 'guardrail',
      exists: Boolean(ctx.cursorRulesPresent),
      content: formatAntiReinventionRules(scanResult, 'cursor'),
    });
    candidates.push({
      path: '.cursor/hooks.json',
      kind: 'realtime-hook',
      exists: cursorHooksPresent,
      content: buildCursorHooksJson(),
    });
  }

  const files = candidates.map((item) => ({
    path: item.path,
    kind: item.kind,
    exists: item.exists,
    action: item.exists ? (force ? 'overwrite' : 'skip-existing') : 'create',
    content: item.content,
  }));

  const rawComponentsJson = resolveComponentsJsonForBootstrap(scanResult, ctx);
  if (rawComponentsJson) {
    const existingRegistries = isPlainObject(rawComponentsJson.registries)
      ? rawComponentsJson.registries
      : {};
    const hasPrecisionLab = Object.prototype.hasOwnProperty.call(
      existingRegistries,
      '@precision-lab'
    );
    const updatedComponentsJson = {
      ...rawComponentsJson,
      registries: {
        ...existingRegistries,
        '@precision-lab': PRECISION_REGISTRY_NAMESPACE_URL,
      },
    };
    const action =
      hasPrecisionLab && !force
        ? 'skip-existing'
        : dryRun
          ? 'would-update-json'
          : 'update-json';
    files.push({
      path: 'components.json',
      kind: 'registry-config',
      exists: true,
      action,
      content: `${JSON.stringify(
        action === 'skip-existing' ? rawComponentsJson : updatedComponentsJson,
        null,
        2
      )}\n`,
    });
  }

  return {
    agent,
    force,
    files,
  };
}

function resolveContainedWriteTarget(rootDir, relPath) {
  if (!relPath || typeof relPath !== 'string' || path.isAbsolute(relPath)) return null;
  const segments = relPath.replace(/\\/g, '/').split('/');
  if (segments.some((seg) => seg === '..' || seg === '')) return null;

  const realRoot = fs.realpathSync(path.resolve(rootDir));
  const absTarget = path.resolve(realRoot, relPath);
  const rel = path.relative(realRoot, absTarget);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;

  // Verify the deepest existing ancestor resolves inside realRoot (blocks symlink escapes).
  let ancestor = path.dirname(absTarget);
  while (!fs.existsSync(ancestor)) {
    const parent = path.dirname(ancestor);
    if (parent === ancestor) return null;
    ancestor = parent;
  }
  const realAncestor = fs.realpathSync(ancestor);
  const relAncestor = path.relative(realRoot, realAncestor);
  if (relAncestor !== '' && (relAncestor.startsWith('..') || path.isAbsolute(relAncestor))) {
    return null;
  }

  if (fs.existsSync(absTarget)) {
    const containedExisting = resolveContainedPath(realRoot, absTarget);
    if (!containedExisting) return null;
  }

  return absTarget;
}

/**
 * Bootstrap missing UI governance artefacts (DESIGN.md, guardrails, realtime hooks) inside rootDir.
 */
export function bootstrapProjectUiGovernance(
  rootDir = '.',
  options = { agent: 'all', dryRun: false, force: false }
) {
  const resolvedRoot = path.resolve(rootDir || '.');
  if (!fs.existsSync(resolvedRoot) || !fs.statSync(resolvedRoot).isDirectory()) {
    throw new Error(`Project directory does not exist: ${resolvedRoot}`);
  }
  const realRoot = fs.realpathSync(resolvedRoot);
  const agent = options?.agent || 'all';
  const dryRun = Boolean(options?.dryRun);
  const force = Boolean(options?.force);

  const scan = scanProjectUi(realRoot);
  const diskCtx = readDoctorContextFromDisk(realRoot, scan);
  const claudeSettingsPresent = safeReadContainedText(realRoot, '.claude/settings.json') !== null;
  const cursorHooksPresent = safeReadContainedText(realRoot, '.cursor/hooks.json') !== null;
  const cursorRuleFilePresent =
    safeReadContainedText(realRoot, '.cursor/rules/precision-lab-ui.mdc') !== null ||
    Boolean(diskCtx.cursorRulesPresent);

  const plan = planProjectUiBootstrap(
    scan,
    {
      ...diskCtx,
      claudeSettingsPresent,
      cursorHooksPresent,
      cursorRulesPresent: cursorRuleFilePresent,
    },
    { agent, force, dryRun }
  );

  const written = [];
  const skipped = [];

  for (const item of plan.files) {
    const safeTarget = resolveContainedWriteTarget(realRoot, item.path);
    if (!safeTarget) {
      throw new Error(`Refusing to write outside project root: ${item.path}`);
    }
    if (item.action === 'skip-existing') {
      skipped.push(item.path);
      continue;
    }
    if (!dryRun) {
      fs.mkdirSync(path.dirname(safeTarget), { recursive: true });
      fs.writeFileSync(safeTarget, item.content, 'utf8');
    }
    written.push(item.path);
  }

  return {
    projectDir: realRoot,
    agent,
    dryRun,
    force,
    scan,
    files: plan.files.map(({ path: filePath, kind, exists, action }) => ({
      path: filePath,
      kind,
      exists,
      action,
    })),
    written,
    skipped,
  };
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
    path.join(rootDir, '.cursor', 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(rootDir, '.claude', 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(rootDir, 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(rootDir, 'node_modules', 'precision-lab-ui', 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(homeDir, '.agents', 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(homeDir, '.cursor', 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(homeDir, '.gemini', 'config', 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(homeDir, '.gemini', 'config', 'plugins', 'precision-lab-ui', 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(homeDir, '.gemini', 'extensions', 'precision-lab-ui', 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(homeDir, '.claude', 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(homeDir, '.claude', 'plugins', 'precision-lab-ui', 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(homeDir, '.codex', 'skills', 'precision-lab-ui', 'SKILL.md'),
    path.join(homeDir, '.codex', 'plugins', 'precision-lab-ui', 'skills', 'precision-lab-ui', 'SKILL.md'),
  ];

  const seenRealPaths = new Set();
  const copies = [];

  for (const candidate of candidates) {
    try {
      if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) continue;
      const realPath = fs.realpathSync(candidate);
      if (seenRealPaths.has(realPath)) continue;
      seenRealPaths.add(realPath);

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
      copies.push({
        path: displayPath,
        sha256,
        version,
      });
    } catch {
      // Try next candidate
    }
  }

  const primary = copies[0] || null;
  const installedSkill = primary
    ? {
        found: true,
        path: primary.path,
        sha256: primary.sha256,
        version: primary.version,
      }
    : {
        found: false,
        path: null,
        sha256: null,
        version: null,
      };

  const distinctShas = new Set(copies.map((c) => c.sha256));
  const skillShadowWarning =
    distinctShas.size >= 2
      ? `Multiple distinct precision-lab-ui SKILL.md copies detected (${distinctShas.size} distinct sha256 hashes across ${copies.length} locations); shadow copy may override expected skill behavior.`
      : null;

  return {
    installedSkill,
    installedSkillCopies: copies,
    skillShadowWarning,
  };
}

function countUiComponentsMetadataOnly(dirPath, rootDir, maxDepth = 3, seenFiles = new Set()) {
  const visitedDirs = new Set();

  function visit(currentDir, depth) {
    if (depth > maxDepth) return;
    const containedDir = resolveContainedPath(rootDir, currentDir);
    if (!containedDir || visitedDirs.has(containedDir)) return;
    visitedDirs.add(containedDir);

    let entries;
    try {
      entries = fs.readdirSync(containedDir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(containedDir, entry.name);
      let lstat;
      try {
        lstat = fs.lstatSync(fullPath);
      } catch {
        continue;
      }
      const containedEntry = resolveContainedPath(rootDir, fullPath);
      if (!containedEntry) continue;

      let targetStat = lstat;
      if (lstat.isSymbolicLink()) {
        try {
          targetStat = fs.statSync(containedEntry);
        } catch {
          continue;
        }
      }

      if (targetStat.isDirectory()) {
        if (IGNORED_DIRS.has(entry.name)) continue;
        visit(containedEntry, depth + 1);
      } else if (targetStat.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (!COMPONENT_EXTENSIONS.has(ext)) continue;
        if (entry.name.endsWith('.d.ts')) continue;
        if (/\.(test|spec|stories)\.[^.]+$/i.test(entry.name)) continue;
        const stem = path.basename(entry.name, ext);
        if (stem === 'index') continue;
        seenFiles.add(containedEntry);
      }
    }
  }

  visit(dirPath, 0);
  return seenFiles.size;
}

/**
 * Metadata-only project stack inspection for pilot evidence.
 * Reads ONLY contained package.json and components.json; never reads source, CSS, tailwind.config.*, or .env* contents.
 */
export function inspectProjectStackMetadata(resolvedRoot, options = {}) {
  const pkgPath = resolveContainedPath(resolvedRoot, path.join(resolvedRoot, 'package.json'));
  const pkg = pkgPath ? safeReadJson(pkgPath) : null;
  const cjPath = resolveContainedPath(resolvedRoot, path.join(resolvedRoot, 'components.json'));
  const rawComponentsJson = cjPath ? safeReadJson(cjPath) : null;

  const allDeps = {
    ...(pkg?.dependencies || {}),
    ...(pkg?.devDependencies || {}),
    ...(pkg?.peerDependencies || {}),
  };

  const framework = detectFramework(allDeps);
  const primitiveBase = detectPrimitiveBase(allDeps, rawComponentsJson);
  const iconLibrary = detectIconLibrary(allDeps, rawComponentsJson);

  const twCandidates = [];
  if (typeof rawComponentsJson?.tailwind?.config === 'string' && rawComponentsJson.tailwind.config.trim()) {
    twCandidates.push(path.join(resolvedRoot, rawComponentsJson.tailwind.config.replace(/^\.\//, '')));
  }
  twCandidates.push(
    path.join(resolvedRoot, 'tailwind.config.ts'),
    path.join(resolvedRoot, 'tailwind.config.js'),
    path.join(resolvedRoot, 'tailwind.config.mjs'),
    path.join(resolvedRoot, 'tailwind.config.cjs')
  );

  let hasTailwindConfigFile = false;
  for (const candidate of twCandidates) {
    const contained = resolveContainedPath(resolvedRoot, candidate);
    if (!contained) continue;
    try {
      if (fs.statSync(contained).isFile()) {
        hasTailwindConfigFile = true;
        break;
      }
    } catch {
      // Ignore unreadable candidate
    }
  }

  const tailwindVersion = detectTailwindVersion(allDeps, null, null, hasTailwindConfigFile);

  const maxDepth = typeof options.maxDepth === 'number' ? options.maxDepth : 3;
  const uiDirPaths = collectUiDirectories(resolvedRoot, rawComponentsJson);
  const seenFiles = new Set();
  for (const uiDir of uiDirPaths) {
    countUiComponentsMetadataOnly(uiDir, resolvedRoot, maxDepth, seenFiles);
  }

  return {
    framework,
    tailwindVersion,
    primitiveBase,
    iconLibrary,
    uiComponentCount: seenFiles.size,
  };
}

function runGit(rootDir, args) {
  return execFileSync('git', args, {
    cwd: rootDir,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function inspectSnapshotContext(resolvedRoot, workingTree, pilotSession = null, generatedAt = new Date().toISOString()) {
  const normalizedSessionId =
    typeof pilotSession === 'string' && pilotSession.trim() ? pilotSession.trim() : null;

  if (!workingTree.isGitRepo) {
    return {
      schemaVersion: 1,
      isGitRepo: false,
      repoFingerprint: null,
      headOid: null,
      sessionId: normalizedSessionId,
      capturedAt: generatedAt,
    };
  }

  let repoFingerprint = null;
  try {
    const rawTopLevel = runGit(resolvedRoot, ['rev-parse', '--show-toplevel']);
    const rawCommonDir = runGit(resolvedRoot, ['rev-parse', '--git-common-dir']);
    const realTopLevel = fs.realpathSync(path.resolve(resolvedRoot, rawTopLevel));
    const realCommonDir = fs.realpathSync(path.resolve(resolvedRoot, rawCommonDir));
    const realRoot = fs.realpathSync(resolvedRoot);
    repoFingerprint = createHash('sha256')
      .update(`${realCommonDir}\0${realTopLevel}\0${realRoot}`)
      .digest('hex');
  } catch {
    repoFingerprint = null;
  }

  let headOid = null;
  try {
    const oid = runGit(resolvedRoot, ['rev-parse', '--verify', 'HEAD']);
    headOid = oid || null;
  } catch {
    try {
      const count = runGit(resolvedRoot, ['rev-list', '--all', '--count']);
      headOid = `UNBORN:${count.trim()}`;
    } catch {
      headOid = 'UNBORN';
    }
  }

  return {
    schemaVersion: 1,
    isGitRepo: true,
    repoFingerprint,
    headOid,
    sessionId: normalizedSessionId,
    capturedAt: generatedAt,
  };
}

function evaluatePreApprovalWrites(stage, workingTree, snapshotContext, preApprovalSnapshotPath = null) {
  const sessionId = snapshotContext?.sessionId ?? null;

  if (stage === 'pre-approval') {
    if (!workingTree.isGitRepo) {
      return {
        status: 'UNKNOWN',
        count: null,
        gitTreeStatus: 'UNKNOWN',
        dirtyFilesAtCheckpoint: null,
        stage,
        snapshotPath: null,
        sessionId,
        reason: 'Not a git repository; pre-approval writes cannot be observed.',
      };
    }
    if (workingTree.clean) {
      return {
        status: 'POINT_IN_TIME_GIT_CLEAN',
        count: null,
        gitTreeStatus: 'CLEAN_AT_CHECKPOINT',
        dirtyFilesAtCheckpoint: 0,
        stage,
        snapshotPath: null,
        sessionId,
        reason: 'Point-in-time git working tree was clean at pre-approval; git status alone cannot prove zero prior writes.',
      };
    }
    const dirty = workingTree.modifiedCount + workingTree.untrackedCount;
    return {
      status: 'DIRTY_AT_APPROVAL',
      count: dirty,
      gitTreeStatus: 'DIRTY_AT_CHECKPOINT',
      dirtyFilesAtCheckpoint: dirty,
      stage,
      snapshotPath: null,
      sessionId,
      reason: 'Git working tree was already dirty at pre-approval.',
    };
  }

  if (!preApprovalSnapshotPath) {
    return {
      status: 'UNKNOWN',
      count: null,
      gitTreeStatus: 'UNOBSERVED',
      dirtyFilesAtCheckpoint: null,
      stage,
      snapshotPath: null,
      sessionId,
      reason: 'No pre-approval snapshot provided; post-session alone cannot prove pre-approval state.',
    };
  }

  const unknownResult = (reason) => ({
    status: 'UNKNOWN',
    count: null,
    gitTreeStatus: 'UNKNOWN',
    dirtyFilesAtCheckpoint: null,
    stage,
    snapshotPath: preApprovalSnapshotPath,
    sessionId,
    reason,
  });

  if (!workingTree.isGitRepo) {
    return unknownResult('Current directory is not a git repository; pre-approval snapshot cannot be verified.');
  }

  if (/^\.env(\.|$)/i.test(path.basename(preApprovalSnapshotPath))) {
    return unknownResult('Refused to read .env* path as pre-approval snapshot.');
  }

  const resolvedSnap = path.resolve(preApprovalSnapshotPath);
  let realSnap = resolvedSnap;
  try {
    realSnap = fs.realpathSync(resolvedSnap);
  } catch {
    return unknownResult('Pre-approval snapshot was missing or unreadable.');
  }
  if (/^\.env(\.|$)/i.test(path.basename(realSnap))) {
    return unknownResult('Refused to read symlink targeting .env* as pre-approval snapshot.');
  }
  const snapshot = safeReadJson(realSnap);
  if (!snapshot) {
    return unknownResult('Pre-approval snapshot was missing or contained invalid JSON.');
  }

  const snapStage = snapshot.pilotStage ?? snapshot.preApprovalWrites?.stage;
  const snapWt = snapshot.workingTree;
  const validSchema =
    snapStage === 'pre-approval' &&
    snapWt?.isGitRepo === true &&
    typeof snapWt.clean === 'boolean' &&
    Number.isInteger(snapWt.modifiedCount) &&
    snapWt.modifiedCount >= 0 &&
    Number.isInteger(snapWt.untrackedCount) &&
    snapWt.untrackedCount >= 0 &&
    (snapWt.modifiedCount + snapWt.untrackedCount === 0) === snapWt.clean;

  if (!validSchema) {
    return unknownResult('Pre-approval snapshot failed schema or workingTree consistency validation.');
  }

  const snapCtx = snapshot.snapshotContext;
  const snapFp = snapCtx?.repoFingerprint;
  const curFp = snapshotContext?.repoFingerprint;
  if (
    typeof snapFp !== 'string' ||
    !/^[0-9a-f]{64}$/i.test(snapFp) ||
    typeof curFp !== 'string' ||
    !/^[0-9a-f]{64}$/i.test(curFp) ||
    snapFp.toLowerCase() !== curFp.toLowerCase()
  ) {
    return unknownResult('Pre-approval snapshot repository fingerprint does not match current repository.');
  }

  const snapSession = snapCtx?.sessionId;
  if (
    typeof snapSession !== 'string' ||
    !snapSession.trim() ||
    typeof sessionId !== 'string' ||
    !sessionId.trim() ||
    snapSession.trim() !== sessionId.trim()
  ) {
    return unknownResult('Pre-approval snapshot sessionId is missing or does not match current --pilot-session.');
  }

  const snapTs = Date.parse(snapshot.generatedAt);
  const curTs = Date.parse(snapshotContext.capturedAt);
  if (!Number.isFinite(snapTs) || !Number.isFinite(curTs) || snapTs > curTs) {
    return unknownResult('Pre-approval snapshot timestamp is invalid or in the future relative to post-session.');
  }

  const snapOid = snapCtx?.headOid;
  const curOid = snapshotContext?.headOid;
  if (
    typeof snapOid !== 'string' ||
    !snapOid.trim() ||
    typeof curOid !== 'string' ||
    !curOid.trim() ||
    snapOid !== curOid
  ) {
    return unknownResult('Pre-approval snapshot HEAD revision does not match current HEAD.');
  }

  if (snapWt.clean === true) {
    return {
      status: 'POINT_IN_TIME_GIT_CLEAN',
      count: null,
      gitTreeStatus: 'CLEAN_AT_CHECKPOINT',
      dirtyFilesAtCheckpoint: 0,
      stage,
      snapshotPath: preApprovalSnapshotPath,
      sessionId,
      reason: 'Verified clean pre-approval snapshot for matching repo, session, and HEAD; git status alone cannot prove zero prior writes.',
    };
  }

  const dirtyCount = snapWt.modifiedCount + snapWt.untrackedCount;
  return {
    status: 'DIRTY_AT_APPROVAL',
    count: dirtyCount,
    gitTreeStatus: 'DIRTY_AT_CHECKPOINT',
    dirtyFilesAtCheckpoint: dirtyCount,
    stage,
    snapshotPath: preApprovalSnapshotPath,
    sessionId,
    reason: 'Pre-approval snapshot recorded a dirty git working tree.',
  };
}

/**
 * Generate a non-sensitive pilot evidence report for a project directory.
 * Never reads .env* files, credentials, git remotes, CSS, tailwind.config.*, or source file contents.
 */
export function generatePilotEvidenceReport(rootDir = '.', options = {}) {
  const resolvedRoot = path.resolve(rootDir || '.');
  if (!fs.existsSync(resolvedRoot) || !fs.statSync(resolvedRoot).isDirectory()) {
    throw new Error(`Project directory does not exist: ${resolvedRoot}`);
  }

  const pilotStage = options.pilotStage || 'post-session';
  if (!VALID_PILOT_STAGES.includes(pilotStage)) {
    throw new Error(`Invalid pilotStage "${pilotStage}". Expected: ${VALID_PILOT_STAGES.join(', ')}`);
  }

  const generatedAt = new Date().toISOString();
  const homeDir = options.homeDir || os.homedir();
  const projectStack = inspectProjectStackMetadata(resolvedRoot, options);
  const workingTree = inspectWorkingTree(resolvedRoot);
  const snapshotContext = inspectSnapshotContext(
    resolvedRoot,
    workingTree,
    options.pilotSession ?? null,
    generatedAt
  );
  const { installedSkill, installedSkillCopies, skillShadowWarning } = inspectInstalledSkill(
    resolvedRoot,
    homeDir
  );
  const preApprovalWrites = evaluatePreApprovalWrites(
    pilotStage,
    workingTree,
    snapshotContext,
    options.preApprovalSnapshot || null
  );

  return {
    generatedAt,
    pilotStage,
    nodeVersion: process.version,
    platform: `${process.platform}-${process.arch}`,
    workingTree,
    snapshotContext,
    preApprovalWrites,
    installedSkill,
    installedSkillCopies,
    skillShadowWarning,
    projectStack,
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
  const paw = report.preApprovalWrites;
  const pawCountLabel = paw?.count === null || paw?.count === undefined ? 'UNKNOWN' : String(paw.count);
  const dirtyAtCheckpointLabel =
    paw?.dirtyFilesAtCheckpoint === null || paw?.dirtyFilesAtCheckpoint === undefined
      ? 'UNKNOWN'
      : String(paw.dirtyFilesAtCheckpoint);

  const lines = [
    '### Precision Lab UI — Pilot Evidence',
    '',
    `- **Generated:** ${report.generatedAt}`,
    `- **Pilot Stage:** \`${report.pilotStage ?? 'post-session'}\``,
    ...(report.snapshotContext?.sessionId ? [`- **Pilot Session:** \`${report.snapshotContext.sessionId}\``] : []),
    `- **Node / Platform:** \`${report.nodeVersion}\` / \`${report.platform}\``,
    `- **Working Tree:** ${wtSummary}`,
    `- **Pre-Approval Writes:** ${paw?.status ?? 'UNKNOWN'} (observed write count: ${pawCountLabel}, git dirty files at checkpoint: ${dirtyAtCheckpointLabel}) — ${paw?.reason ?? 'unobserved'}`,
    `- **Installed Skill:** ${skillSummary}`,
    ...(report.skillShadowWarning ? [`- **Skill Shadow Warning:** ${report.skillShadowWarning}`] : []),
    `- **Project Stack:** framework=\`${stack.framework}\`, tailwind=\`${stack.tailwindVersion}\`, primitiveBase=\`${stack.primitiveBase}\`, iconLibrary=\`${stack.iconLibrary}\`, uiComponentCount=\`${stack.uiComponentCount}\``,
    '- **Assistant Host / Version:** <ASSISTANT_NAME> <ASSISTANT_VERSION>',
    '- **Mobile (375px) & Desktop (1440px) Preview:** <PASS_OR_FAIL>',
    '',
  ];
  return lines.join('\n');
}

export function printHelp() {
  process.stdout.write(`Usage: scan-project.mjs [dir] [options]

Scan a brownfield project for UI framework, components.json, UI primitives, and tokens.

Options:
  --format <text|json|markdown>         Output format (default: text)
  --emit-rules <design-md|claude|cursor|agents>  Emit anti-reinvention rules for target
  --doctor                              Diagnose brownfield UI governance readiness
  --bootstrap                           Synthesize missing DESIGN.md, guardrails, and realtime hooks
  --agent <claude|cursor|agents|all>    Target agent(s) for --bootstrap (default: all)
  --dry-run                             Preview --bootstrap plan without writing files
  --force                               Overwrite existing governance files during --bootstrap
  --pilot-report                        Emit non-sensitive pilot evidence report (metadata-only)
  --pilot-stage <pre-approval|post-session>  Pilot checkpoint stage (default: post-session)
  --pilot-session <id>                  Pilot session ID bound to pre-approval/post-session snapshots
  --pre-approval-snapshot <path>        Path to pre-approval JSON snapshot for post-session verification
  --out <path>                          Write output to file path instead of stdout
  -h, --help                            Show this help message
`);
}

export function parseArgs(argv) {
  const opts = {
    dir: '.',
    format: 'text',
    emitRules: null,
    doctor: false,
    bootstrap: false,
    agent: 'all',
    dryRun: false,
    force: false,
    pilotReport: false,
    pilotStage: 'post-session',
    pilotSession: null,
    preApprovalSnapshot: null,
    out: null,
    help: false,
  };

  let positionalSet = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--doctor') {
      opts.doctor = true;
    } else if (arg === '--bootstrap') {
      opts.bootstrap = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--force') {
      opts.force = true;
    } else if (arg === '--pilot-report') {
      opts.pilotReport = true;
    } else if (
      arg === '--format' ||
      arg === '--emit-rules' ||
      arg === '--agent' ||
      arg === '--out' ||
      arg === '--pilot-stage' ||
      arg === '--pilot-session' ||
      arg === '--pre-approval-snapshot'
    ) {
      const val = argv[i + 1];
      if (!val || val.startsWith('--') || !val.trim()) {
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
      } else if (arg === '--agent') {
        if (!VALID_BOOTSTRAP_AGENTS.includes(val)) {
          throw new Error(
            `Invalid --agent "${val}". Expected: ${VALID_BOOTSTRAP_AGENTS.join(', ')}`
          );
        }
        opts.agent = val;
      } else if (arg === '--pilot-stage') {
        if (!VALID_PILOT_STAGES.includes(val)) {
          throw new Error(
            `Invalid --pilot-stage "${val}". Expected: ${VALID_PILOT_STAGES.join(', ')}`
          );
        }
        opts.pilotStage = val;
      } else if (arg === '--pilot-session') {
        opts.pilotSession = val.trim();
      } else if (arg === '--pre-approval-snapshot') {
        opts.preApprovalSnapshot = val;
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
  const sigCount = scan.componentSignatures?.length ?? 0;
  const sigSummary = sigCount
    ? scan.componentSignatures.map((s) => s.component).join(', ')
    : 'none';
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
    `Component Signatures (${sigCount}): ${sigSummary}`,
    `Canonical Route: ${scan.routeShell?.canonicalRouteExample ?? 'none'}`,
    `Tokens: ${scan.tokens.found ? `${scan.tokens.sourceFile} (polarity=${scan.tokens.polarity ?? 'unknown'}, primary=${scan.tokens.primaryHex ?? 'n/a'})` : 'none'}`,
  ];
  return `${lines.join('\n')}\n`;
}

function formatBootstrapTextReport(result) {
  const lines = [
    `Precision Lab UI Bootstrap (${result.dryRun ? 'dry-run' : 'applied'}): ${result.projectDir}`,
    `Agent: ${result.agent} | Force: ${result.force ? 'yes' : 'no'}`,
    ...result.files.map((f) => `  - [${f.action}] ${f.path} (${f.kind})`),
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

  if (opts.bootstrap) {
    let bootstrap;
    try {
      bootstrap = bootstrapProjectUiGovernance(opts.dir, {
        agent: opts.agent,
        dryRun: opts.dryRun,
        force: opts.force,
      });
    } catch (err) {
      process.stderr.write(`Error: ${err.message}\n`);
      return { exitCode: 1 };
    }

    const output =
      opts.format === 'json'
        ? `${JSON.stringify(bootstrap, null, 2)}\n`
        : formatBootstrapTextReport(bootstrap);

    if (opts.out) {
      const outPath = path.resolve(process.cwd(), opts.out);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, output, 'utf8');
    } else {
      process.stdout.write(output);
    }

    return { exitCode: 0, bootstrap, output };
  }

  if (opts.pilotReport) {
    let report;
    try {
      report = generatePilotEvidenceReport(opts.dir, {
        pilotStage: opts.pilotStage,
        pilotSession: opts.pilotSession,
        preApprovalSnapshot: opts.preApprovalSnapshot,
      });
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
  if (opts.doctor) {
    const doctor = diagnoseProjectUiReadiness(scan);
    if (opts.format === 'json') {
      output = `${JSON.stringify(doctor, null, 2)}\n`;
    } else if (opts.format === 'markdown') {
      output = formatDoctorMarkdownReport(doctor);
    } else {
      output = formatDoctorTextReport(doctor);
    }

    if (opts.out) {
      const outPath = path.resolve(process.cwd(), opts.out);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, output, 'utf8');
    } else {
      process.stdout.write(output);
    }

    return { exitCode: 0, scan, doctor, output };
  }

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
