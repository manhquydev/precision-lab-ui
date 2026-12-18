#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { isMainModule } from './is-main-module.mjs';
import {
  normalizeHex,
  rgbToHex,
  contrastRatio,
  apcaContrast,
  resolveTokens,
  pickReadableForeground,
  pickGradientForeground,
} from './init-tokens.mjs';
import { oklchToHex } from './creative-engine.mjs';
import { extractBrandTokensFromWebSource } from './brand-extractor.mjs';

export const DTCG_SCHEMA_URL = 'https://tr.designtokens.org/format/';
export const DTCG_RESOLVER_VERSION = '2025.10';
export const DTCG_INPUT_FORMATS = ['dtcg', 'css', 'design-md', 'resolver', 'tailwind-config', 'web-source'];
export const DTCG_OUTPUT_FORMATS = ['css', 'dtcg', 'design-md'];

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const DEFAULT_SURFACE_LIGHT = {
  canvas: '#FFFFFF',
  elevated: '#F4F4F5',
  muted: '#E4E4E7',
  text: '#09090B',
  border: '#E4E4E7',
};

const DEFAULT_SURFACE_DARK = {
  canvas: '#09090B',
  elevated: '#111114',
  muted: '#18181B',
  text: '#FAFAFA',
  border: '#27272A',
};

const COLOR_KEYS = [
  'canvas',
  'elevated',
  'muted',
  'text',
  'border',
  'brandPrimary',
  'brandSecondary',
  'brandForeground',
  'onBrandGradient',
];

const NESTED_COLOR_PATHS = {
  canvas: ['surface', 'canvas'],
  elevated: ['surface', 'elevated'],
  muted: ['surface', 'muted'],
  text: ['text', 'primary'],
  border: ['border', 'hairline'],
  brandPrimary: ['brand', 'primary'],
  brandSecondary: ['brand', 'secondary'],
  brandForeground: ['brand', 'foreground'],
  onBrandGradient: ['brand', 'onGradient'],
};

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isDtcgToken(node) {
  return isPlainObject(node) && Object.hasOwn(node, '$value');
}

function deepClone(value) {
  return structuredClone(value);
}

function parseJsonInput(input, label = 'JSON') {
  if (typeof input === 'string') {
    if (!input.trim()) {
      throw new Error(`${label} input must be a non-empty JSON string.`);
    }
    try {
      return JSON.parse(input);
    } catch (err) {
      throw new Error(`Invalid ${label}: ${err.message}`);
    }
  }
  return input;
}

function hslToHex(h, sPercent, lPercent) {
  const hue = ((h % 360) + 360) % 360;
  const s = Math.max(0, Math.min(100, sPercent)) / 100;
  const l = Math.max(0, Math.min(100, lPercent)) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) {
    r = c;
    g = x;
  } else if (hue < 120) {
    r = x;
    g = c;
  } else if (hue < 180) {
    g = c;
    b = x;
  } else if (hue < 240) {
    g = x;
    b = c;
  } else if (hue < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function parseColorValue(raw) {
  if (isPlainObject(raw)) {
    if (typeof raw.hex === 'string') {
      const cleanedHex = raw.hex.trim();
      if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(cleanedHex)) {
        return normalizeHex(cleanedHex);
      }
    }
    if (raw.colorSpace === 'srgb' && Array.isArray(raw.components) && raw.components.length >= 3) {
      const [r, g, b] = raw.components;
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        return rgbToHex(r * 255, g * 255, b * 255);
      }
    }
    if (raw.colorSpace === 'oklch' && Array.isArray(raw.components) && raw.components.length >= 3) {
      const [L, C, H] = raw.components;
      if (Number.isFinite(L) && Number.isFinite(C) && Number.isFinite(H)) {
        return oklchToHex(L, C, H);
      }
    }
    return null;
  }

  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/!important/gi, '').replace(/[`'"]/g, '').trim();
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(cleaned)) {
    return normalizeHex(cleaned);
  }
  const oklchMatch = cleaned.match(
    /^oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?(?:\s*\/\s*[\d.]+%?)?\s*\)$/i
  );
  if (oklchMatch) {
    const rawL = oklchMatch[1];
    const L = rawL.endsWith('%') ? parseFloat(rawL) / 100 : parseFloat(rawL);
    const C = parseFloat(oklchMatch[2]);
    const H = parseFloat(oklchMatch[3]);
    if (Number.isFinite(L) && Number.isFinite(C) && Number.isFinite(H)) {
      return oklchToHex(L, C, H);
    }
  }
  const rgbMatch = cleaned.match(
    /^rgba?\(\s*(\d+(?:\.\d+)?)\s*[,\s]\s*(\d+(?:\.\d+)?)\s*[,\s]\s*(\d+(?:\.\d+)?)(?:\s*[,/]\s*[\d.]+%?)?\s*\)$/i
  );
  if (rgbMatch) {
    const r = Number(rgbMatch[1]);
    const g = Number(rgbMatch[2]);
    const b = Number(rgbMatch[3]);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return rgbToHex(r, g, b);
    }
  }
  const hslMatch = cleaned.match(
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
  const bareHslMatch = cleaned.match(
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

function splitLightDarkArgs(rawVal) {
  if (typeof rawVal !== 'string') return null;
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

function normalizeDimensionValue(val) {
  if (typeof val === 'string' && val.trim()) return val.trim();
  if (isPlainObject(val) && Number.isFinite(val.value) && typeof val.unit === 'string' && val.unit.trim()) {
    return `${val.value}${val.unit.trim()}`;
  }
  return null;
}

function normalizeFontFamilyValue(val) {
  if (typeof val === 'string' && val.trim()) return val.trim();
  if (Array.isArray(val) && val.length > 0) {
    const parts = val
      .filter((item) => typeof item === 'string' && item.trim())
      .map((item) => {
        const trimmed = item.trim();
        if (/\s/.test(trimmed) && !/^['"].*['"]$/.test(trimmed)) {
          return `'${trimmed}'`;
        }
        return trimmed;
      });
    if (parts.length > 0) return parts.join(', ');
  }
  return null;
}

/**
 * Resolve transitive `{token.path}` aliases across a W3C DTCG token tree
 * with deterministic cycle detection (throws an Error naming the cycle path).
 */
export function resolveDtcgAliases(tokenTree) {
  if (!isPlainObject(tokenTree)) {
    throw new Error('DTCG token tree must be a JSON object.');
  }
  const cloned = deepClone(tokenTree);
  const tokenEntries = new Map();

  function collectTokens(node, prefix, inheritedType) {
    if (!isPlainObject(node)) return;
    const currentType = typeof node.$type === 'string' ? node.$type : inheritedType;
    if (isDtcgToken(node)) {
      if (prefix.length > 0) {
        tokenEntries.set(prefix.join('.'), { node, inheritedType: currentType });
      }
      return;
    }

    const keys = Object.keys(node).sort();
    for (const key of keys) {
      if (FORBIDDEN_KEYS.has(key)) continue;
      if (key.startsWith('$') && key !== '$root') continue;
      const child = node[key];
      if (!isPlainObject(child)) continue;
      collectTokens(child, [...prefix, key], currentType);
    }
  }

  collectTokens(cloned, [], undefined);

  function lookupTokenPath(rawPath) {
    const parts = rawPath.trim().split('.');
    if (parts.some((p) => !p || FORBIDDEN_KEYS.has(p))) return null;
    const directKey = parts.join('.');
    if (tokenEntries.has(directKey)) {
      return { path: directKey, ...tokenEntries.get(directKey) };
    }
    const rootKey = `${directKey}.$root`;
    if (tokenEntries.has(rootKey)) {
      return { path: rootKey, ...tokenEntries.get(rootKey) };
    }
    return null;
  }

  const resolvedCache = new Map();
  const visitingSet = new Set();

  function resolveValue(val, ownerPath, visitingStack) {
    if (typeof val === 'string') {
      const trimmed = val.trim();
      const exactAlias = /^\{([^{}\s]+)\}$/.exec(trimmed);
      if (exactAlias) {
        const targetRaw = exactAlias[1];
        const target = lookupTokenPath(targetRaw);
        if (!target) {
          throw new Error(`Unresolved token alias "{${targetRaw}}" referenced by "${ownerPath}".`);
        }
        const resolvedTarget = resolvePath(target.path, visitingStack);
        return {
          value: deepClone(resolvedTarget.$value),
          targetType: resolvedTarget.$type,
        };
      }

      if (/\{[^{}\s]+\}/.test(val)) {
        const interpolated = val.replace(/\{([^{}\s]+)\}/g, (_, targetRaw) => {
          const target = lookupTokenPath(targetRaw);
          if (!target) {
            throw new Error(`Unresolved token alias "{${targetRaw}}" referenced by "${ownerPath}".`);
          }
          const resolvedTarget = resolvePath(target.path, visitingStack);
          if (
            typeof resolvedTarget.$value !== 'string' &&
            typeof resolvedTarget.$value !== 'number' &&
            typeof resolvedTarget.$value !== 'boolean'
          ) {
            throw new Error(
              `Token alias "{${targetRaw}}" in "${ownerPath}" cannot be interpolated into a string.`
            );
          }
          return String(resolvedTarget.$value);
        });
        return { value: interpolated, targetType: undefined };
      }

      return { value: val, targetType: undefined };
    }

    if (Array.isArray(val)) {
      return {
        value: val.map((item) => resolveValue(item, ownerPath, visitingStack).value),
        targetType: undefined,
      };
    }

    if (isPlainObject(val)) {
      const nextObj = {};
      for (const k of Object.keys(val).sort()) {
        if (FORBIDDEN_KEYS.has(k)) continue;
        nextObj[k] = resolveValue(val[k], ownerPath, visitingStack).value;
      }
      return { value: nextObj, targetType: undefined };
    }

    return { value: val, targetType: undefined };
  }

  function resolvePath(tokenPath, visitingStack) {
    if (resolvedCache.has(tokenPath)) {
      return resolvedCache.get(tokenPath);
    }
    if (visitingSet.has(tokenPath)) {
      const idx = visitingStack.indexOf(tokenPath);
      const cycle = [...(idx >= 0 ? visitingStack.slice(idx) : visitingStack), tokenPath];
      throw new Error(`Circular token alias detected: ${cycle.join(' -> ')}`);
    }

    const entry = tokenEntries.get(tokenPath);
    if (!entry) {
      throw new Error(`Unresolved token alias "${tokenPath}".`);
    }

    visitingSet.add(tokenPath);
    visitingStack.push(tokenPath);
    try {
      const { value, targetType } = resolveValue(entry.node.$value, tokenPath, visitingStack);
      const effectiveType =
        typeof entry.node.$type === 'string'
          ? entry.node.$type
          : targetType ?? entry.inheritedType;
      entry.node.$value = value;
      if (effectiveType && entry.node.$type === undefined) {
        entry.node.$type = effectiveType;
      }
      const result = { $value: value, $type: effectiveType };
      resolvedCache.set(tokenPath, result);
      return result;
    } finally {
      visitingStack.pop();
      visitingSet.delete(tokenPath);
    }
  }

  for (const tokenPath of [...tokenEntries.keys()].sort()) {
    resolvePath(tokenPath, []);
  }

  return cloned;
}

function validateResolverRefs(node, scope, contextLabel) {
  if (Array.isArray(node)) {
    for (const item of node) {
      validateResolverRefs(item, scope, contextLabel);
    }
    return;
  }
  if (!isPlainObject(node)) return;

  if (Object.hasOwn(node, '$ref')) {
    if (typeof node.$ref !== 'string' || !node.$ref.trim()) {
      throw new Error(`Invalid $ref in ${contextLabel}: expected non-empty string.`);
    }
    const ref = node.$ref.trim();
    const hashIdx = ref.indexOf('#');
    const fragment = hashIdx >= 0 ? ref.slice(hashIdx + 1) : '';
    if (fragment === '/resolutionOrder' || fragment.startsWith('/resolutionOrder/')) {
      throw new Error(
        `Invalid $ref "${ref}" in ${contextLabel}: referencing #/resolutionOrder is forbidden by W3C DTCG 2025.10.`
      );
    }
    if (scope === 'modifier' && (fragment === '/modifiers' || fragment.startsWith('/modifiers/'))) {
      throw new Error(
        `Invalid $ref "${ref}" in ${contextLabel}: modifier-to-modifier references are forbidden by W3C DTCG 2025.10.`
      );
    }
    if (scope === 'set' && (fragment === '/modifiers' || fragment.startsWith('/modifiers/'))) {
      throw new Error(
        `Invalid $ref "${ref}" in ${contextLabel}: sets cannot reference modifiers in W3C DTCG 2025.10.`
      );
    }
  }

  for (const [key, val] of Object.entries(node)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    validateResolverRefs(val, scope, contextLabel);
  }
}

function resolveJsonPointer(rootObj, pointer) {
  if (pointer === '' || pointer === '/') return rootObj;
  const rawSegments = pointer.startsWith('/') ? pointer.slice(1).split('/') : pointer.split('/');
  let curr = rootObj;
  for (const rawSeg of rawSegments) {
    const seg = rawSeg.replace(/~1/g, '/').replace(/~0/g, '~');
    if (FORBIDDEN_KEYS.has(seg) || !curr || typeof curr !== 'object' || !Object.hasOwn(curr, seg)) {
      throw new Error(`Unresolved JSON Pointer "#${pointer}".`);
    }
    curr = curr[seg];
  }
  return curr;
}

function mergeTokenTrees(target, source) {
  if (isDtcgToken(source)) {
    const clonedSource = deepClone(source);
    if (isDtcgToken(target) && target.$type !== undefined && clonedSource.$type === undefined) {
      clonedSource.$type = target.$type;
    }
    return clonedSource;
  }
  if (!isPlainObject(source)) {
    return deepClone(source);
  }
  const out = isPlainObject(target) && !isDtcgToken(target) ? deepClone(target) : {};
  for (const [key, val] of Object.entries(source)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    if (key.startsWith('$') && key !== '$root') {
      out[key] = deepClone(val);
    } else {
      out[key] = mergeTokenTrees(out[key], val);
    }
  }
  return out;
}

/**
 * Resolve a W3C DTCG `2025.10` Resolver Module document (`*.resolver.json`)
 * with `sets`, `modifiers`, and `resolutionOrder`, validating against forbidden
 * modifier-to-modifier and `#/resolutionOrder` `$ref`s and resolving `{token.path}` aliases.
 */
export function resolveDtcgResolver(resolverDoc, selection = {}, options = {}) {
  const doc = parseJsonInput(resolverDoc, 'DTCG resolver');
  if (!isPlainObject(doc)) {
    throw new Error('DTCG resolver document must be a JSON object.');
  }
  if (doc.version !== DTCG_RESOLVER_VERSION) {
    throw new Error(
      `Unsupported or missing DTCG resolver version "${String(doc.version ?? '')}". Expected "${DTCG_RESOLVER_VERSION}".`
    );
  }
  if (!Array.isArray(doc.resolutionOrder)) {
    throw new Error('DTCG resolver document must include a "resolutionOrder" array.');
  }
  if (doc.sets !== undefined && !isPlainObject(doc.sets)) {
    throw new Error('DTCG resolver "sets" must be an object when provided.');
  }
  if (doc.modifiers !== undefined && !isPlainObject(doc.modifiers)) {
    throw new Error('DTCG resolver "modifiers" must be an object when provided.');
  }
  if (selection !== undefined && selection !== null && !isPlainObject(selection)) {
    throw new Error('DTCG resolver selection must be a plain object.');
  }

  const sets = doc.sets ?? {};
  const modifiers = doc.modifiers ?? {};
  const activeSelection = selection ?? {};
  const baseDir = options.baseDir ? path.resolve(options.baseDir) : null;

  for (const [setName, setDef] of Object.entries(sets)) {
    if (FORBIDDEN_KEYS.has(setName)) continue;
    if (!isPlainObject(setDef) || !Array.isArray(setDef.sources)) {
      throw new Error(`Invalid set "${setName}": expected an object with a "sources" array.`);
    }
    validateResolverRefs(setDef, 'set', `set "${setName}"`);
  }

  for (const [modName, modDef] of Object.entries(modifiers)) {
    if (FORBIDDEN_KEYS.has(modName)) continue;
    if (!isPlainObject(modDef) || !isPlainObject(modDef.contexts)) {
      throw new Error(`Invalid modifier "${modName}": expected an object with a "contexts" map.`);
    }
    for (const [ctxName, ctxSources] of Object.entries(modDef.contexts)) {
      if (FORBIDDEN_KEYS.has(ctxName)) continue;
      if (!Array.isArray(ctxSources)) {
        throw new Error(`Invalid context "${ctxName}" in modifier "${modName}": expected a sources array.`);
      }
    }
    if (modDef.default !== undefined) {
      if (typeof modDef.default !== 'string' || !Object.hasOwn(modDef.contexts, modDef.default)) {
        throw new Error(
          `Invalid default "${String(modDef.default)}" for modifier "${modName}": must match a key in contexts.`
        );
      }
    }
    validateResolverRefs(modDef, 'modifier', `modifier "${modName}"`);
  }

  for (let i = 0; i < doc.resolutionOrder.length; i += 1) {
    const item = doc.resolutionOrder[i];
    const itemScope = isPlainObject(item) && isPlainObject(item.contexts) ? 'modifier' : 'resolutionOrder';
    validateResolverRefs(item, itemScope, `resolutionOrder[${i}]`);
  }

  for (const [modName, ctxName] of Object.entries(activeSelection)) {
    if (FORBIDDEN_KEYS.has(modName)) continue;
    if (typeof ctxName !== 'string') {
      throw new Error(`Invalid selection for modifier "${modName}": expected a string context name.`);
    }
    if (Object.hasOwn(modifiers, modName) && !Object.hasOwn(modifiers[modName].contexts, ctxName)) {
      throw new Error(
        `Unknown context "${ctxName}" for modifier "${modName}". Available contexts: ${Object.keys(modifiers[modName].contexts).join(', ')}.`
      );
    }
  }

  const fileCache = new Map();

  function loadExternalJson(filePart, ref) {
    if (!baseDir) {
      throw new Error(`External $ref "${ref}" requires options.baseDir.`);
    }
    const resolvedPath = path.resolve(baseDir, filePart);
    if (!fileCache.has(resolvedPath)) {
      if (!fs.existsSync(resolvedPath)) {
        throw new Error(`External $ref file not found: "${ref}" (${resolvedPath}).`);
      }
      const raw = fs.readFileSync(resolvedPath, 'utf8');
      fileCache.set(resolvedPath, parseJsonInput(raw, `external $ref "${ref}"`));
    }
    return { data: fileCache.get(resolvedPath), dir: path.dirname(resolvedPath) };
  }

  function evaluateSources(sources, refStack) {
    let acc = {};
    for (const src of sources) {
      if (!isPlainObject(src)) {
        throw new Error('Resolver source entry must be a JSON object.');
      }
      if (Object.hasOwn(src, '$ref')) {
        const resolved = resolveRef(src.$ref.trim(), refStack, false);
        acc = mergeTokenTrees(acc, resolved);
      } else {
        acc = mergeTokenTrees(acc, src);
      }
    }
    return acc;
  }

  function resolveRef(ref, refStack, fromResolutionOrder) {
    if (refStack.includes(ref)) {
      throw new Error(`Circular $ref detected in DTCG resolver: ${[...refStack, ref].join(' -> ')}`);
    }
    const nextStack = [...refStack, ref];
    const hashIdx = ref.indexOf('#');
    const filePart = hashIdx >= 0 ? ref.slice(0, hashIdx) : ref;
    const pointer = hashIdx >= 0 ? ref.slice(hashIdx + 1) : '';

    if (filePart) {
      const ext = loadExternalJson(filePart, ref);
      const target = pointer ? resolveJsonPointer(ext.data, pointer) : ext.data;
      if (isPlainObject(target) && target.version === DTCG_RESOLVER_VERSION && Array.isArray(target.resolutionOrder)) {
        return resolveDtcgResolver(target, activeSelection, { baseDir: ext.dir });
      }
      if (Array.isArray(target)) {
        return evaluateSources(target, nextStack);
      }
      if (!isPlainObject(target)) {
        throw new Error(`External $ref "${ref}" must resolve to a token object or sources array.`);
      }
      return target;
    }

    if (pointer.startsWith('/sets/')) {
      const parts = pointer.slice('/sets/'.length).split('/');
      const setName = parts[0];
      if (!setName || !Object.hasOwn(sets, setName)) {
        throw new Error(`Unresolved $ref "${ref}": set "${setName}" not found.`);
      }
      if (parts.length === 1) {
        return evaluateSources(sets[setName].sources, nextStack);
      }
      const sub = resolveJsonPointer(doc, pointer);
      return Array.isArray(sub) ? evaluateSources(sub, nextStack) : sub;
    }

    if (pointer.startsWith('/modifiers/')) {
      const modName = pointer.slice('/modifiers/'.length).split('/')[0];
      if (!modName || !Object.hasOwn(modifiers, modName)) {
        throw new Error(`Unresolved $ref "${ref}": modifier "${modName}" not found.`);
      }
      const modDef = modifiers[modName];
      const chosen = Object.hasOwn(activeSelection, modName) ? activeSelection[modName] : modDef.default;
      if (chosen === undefined) {
        throw new Error(`Missing selection for modifier "${modName}" which has no default context.`);
      }
      if (!Object.hasOwn(modDef.contexts, chosen)) {
        throw new Error(
          `Unknown context "${chosen}" for modifier "${modName}". Available contexts: ${Object.keys(modDef.contexts).join(', ')}.`
        );
      }
      return evaluateSources(modDef.contexts[chosen], nextStack);
    }

    if (fromResolutionOrder) {
      throw new Error(
        `Invalid $ref "${ref}" in resolutionOrder: must target #/sets/<name> or #/modifiers/<name>.`
      );
    }

    const internal = resolveJsonPointer(doc, pointer);
    if (Array.isArray(internal)) {
      return evaluateSources(internal, nextStack);
    }
    if (!isPlainObject(internal)) {
      throw new Error(`Invalid $ref "${ref}": target must be a token object.`);
    }
    return internal;
  }

  let mergedTree = {};
  for (let i = 0; i < doc.resolutionOrder.length; i += 1) {
    const item = doc.resolutionOrder[i];
    if (!isPlainObject(item)) {
      throw new Error(`Invalid resolutionOrder[${i}]: expected an object.`);
    }

    if (Object.hasOwn(item, '$ref')) {
      const resolved = resolveRef(item.$ref.trim(), [], true);
      mergedTree = mergeTokenTrees(mergedTree, resolved);
    } else if (Array.isArray(item.sources)) {
      mergedTree = mergeTokenTrees(mergedTree, evaluateSources(item.sources, []));
    } else if (isPlainObject(item.contexts)) {
      const modName = typeof item.name === 'string' ? item.name : null;
      const chosen =
        modName && Object.hasOwn(activeSelection, modName) ? activeSelection[modName] : item.default;
      if (chosen === undefined) {
        throw new Error(
          `Missing selection for inline modifier at resolutionOrder[${i}] which has no default context.`
        );
      }
      if (!Object.hasOwn(item.contexts, chosen)) {
        throw new Error(
          `Unknown context "${chosen}" for inline modifier at resolutionOrder[${i}].`
        );
      }
      mergedTree = mergeTokenTrees(mergedTree, evaluateSources(item.contexts[chosen], []));
    } else {
      throw new Error(
        `Invalid resolutionOrder[${i}]: expected $ref, inline set ("sources"), or inline modifier ("contexts").`
      );
    }
  }

  return resolveDtcgAliases(mergedTree);
}

function createBaseModel(brand = 'Precision Lab') {
  const base = resolveTokens({ preset: 'a4-duo', brand });
  return {
    brand,
    polarity: 'dual',
    light: {
      ...DEFAULT_SURFACE_LIGHT,
      brandPrimary: base.primary,
      brandSecondary: base.secondary,
      brandForeground: base.primaryForeground,
      onBrandGradient: base.onBrandGradient,
    },
    dark: {
      ...DEFAULT_SURFACE_DARK,
      brandPrimary: base.primaryDark,
      brandSecondary: base.secondaryDark,
      brandForeground: base.primaryDarkForeground,
      onBrandGradient: base.onBrandGradientDark,
    },
    radius: { sm: '0.375rem', md: '0.5rem', lg: '0.75rem' },
    typography: {
      display: "'Inter', system-ui, sans-serif",
      body: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
    },
  };
}

function mapColorGroup(group, target) {
  if (!isPlainObject(group)) return;
  for (const k of COLOR_KEYS) {
    let entry = group[k];
    if (entry === undefined && NESTED_COLOR_PATHS[k]) {
      const [g1, g2] = NESTED_COLOR_PATHS[k];
      entry = isPlainObject(group[g1]) ? group[g1][g2] : undefined;
    }
    const rawVal = isPlainObject(entry) && Object.hasOwn(entry, '$value') ? entry.$value : entry;
    const hex = parseColorValue(rawVal);
    if (hex) target[k] = hex;
  }
}

function applyDtcgTreeToModel(resolvedDoc, model, defaultPolarity = 'light') {
  if (isPlainObject(resolvedDoc.color)) {
    const hasLight = isPlainObject(resolvedDoc.color.light);
    const hasDark = isPlainObject(resolvedDoc.color.dark);
    if (hasLight) mapColorGroup(resolvedDoc.color.light, model.light);
    if (hasDark) mapColorGroup(resolvedDoc.color.dark, model.dark);
    if (!hasLight && !hasDark) {
      mapColorGroup(resolvedDoc.color, defaultPolarity === 'dark' ? model.dark : model.light);
    }
  }

  if (isPlainObject(resolvedDoc.radius)) {
    for (const k of ['sm', 'md', 'lg']) {
      const entry = resolvedDoc.radius[k];
      const rawVal = isPlainObject(entry) && Object.hasOwn(entry, '$value') ? entry.$value : entry;
      const val = normalizeDimensionValue(rawVal);
      if (val) model.radius[k] = val;
    }
  }

  if (isPlainObject(resolvedDoc.typography)) {
    for (const k of ['display', 'body', 'mono']) {
      const entry = resolvedDoc.typography[k];
      const rawVal = isPlainObject(entry) && Object.hasOwn(entry, '$value') ? entry.$value : entry;
      const val = normalizeFontFamilyValue(rawVal);
      if (val) model.typography[k] = val;
    }
  }
}

function parseDtcgInput(content, model) {
  const doc = parseJsonInput(content, 'DTCG');
  if (!isPlainObject(doc)) {
    throw new Error('DTCG input must be a JSON object.');
  }
  const resolved = resolveDtcgAliases(doc);
  if (isPlainObject(resolved.color)) {
    const hasLight = isPlainObject(resolved.color.light);
    const hasDark = isPlainObject(resolved.color.dark);
    if (hasLight && !hasDark) {
      model.polarity = 'light-only';
    } else if (hasDark && !hasLight) {
      model.polarity = 'dark-only';
    }
  }
  applyDtcgTreeToModel(resolved, model);
}

function findPolarityModifier(resolverDoc) {
  if (!isPlainObject(resolverDoc.modifiers)) return null;
  const referencedMods = new Set();
  for (const item of resolverDoc.resolutionOrder ?? []) {
    if (isPlainObject(item) && typeof item.$ref === 'string') {
      const m = /^#\/modifiers\/([^/]+)$/.exec(item.$ref.trim());
      if (m) referencedMods.add(m[1]);
    }
  }
  for (const modName of referencedMods) {
    const modDef = resolverDoc.modifiers[modName];
    if (
      isPlainObject(modDef) &&
      isPlainObject(modDef.contexts) &&
      Object.hasOwn(modDef.contexts, 'light') &&
      Object.hasOwn(modDef.contexts, 'dark')
    ) {
      return modName;
    }
  }
  return null;
}

function inferSelectedPolarity(resolverDoc, selection = {}) {
  for (const [modName, ctx] of Object.entries(selection)) {
    if (typeof ctx === 'string' && /(?:dark|obsidian|night)/i.test(ctx)) {
      return 'dark';
    }
    if (typeof ctx === 'string' && /(?:light|crisp|day)/i.test(ctx)) {
      return 'light';
    }
    if (modName && isPlainObject(resolverDoc.modifiers?.[modName])) {
      const def = resolverDoc.modifiers[modName].default;
      if (typeof def === 'string' && /(?:dark|obsidian|night)/i.test(def)) return 'dark';
    }
  }
  return 'light';
}

function parseResolverIntoModel(content, model, selection = {}, baseDir) {
  const doc = parseJsonInput(content, 'DTCG resolver');
  if (!isPlainObject(doc)) {
    throw new Error('DTCG resolver input must be a JSON object.');
  }
  const polarityMod = findPolarityModifier(doc);
  if (polarityMod && !Object.hasOwn(selection, polarityMod)) {
    const lightTree = resolveDtcgResolver(doc, { ...selection, [polarityMod]: 'light' }, { baseDir });
    const darkTree = resolveDtcgResolver(doc, { ...selection, [polarityMod]: 'dark' }, { baseDir });
    applyDtcgTreeToModel(lightTree, model, 'light');
    applyDtcgTreeToModel(darkTree, model, 'dark');
    return resolveDtcgResolver(doc, selection, { baseDir });
  }

  const resolvedTree = resolveDtcgResolver(doc, selection, { baseDir });
  applyDtcgTreeToModel(resolvedTree, model, inferSelectedPolarity(doc, selection));
  return resolvedTree;
}

const CSS_VAR_TO_KEY = {
  '--surface-canvas': 'canvas',
  '--color-surface-canvas': 'canvas',
  '--surface-elevated': 'elevated',
  '--color-surface-elevated': 'elevated',
  '--surface-muted': 'muted',
  '--color-surface-muted': 'muted',
  '--text-primary': 'text',
  '--color-text-primary': 'text',
  '--border-hairline': 'border',
  '--color-border-hairline': 'border',
  '--brand-primary': 'brandPrimary',
  '--color-brand-primary': 'brandPrimary',
  '--brand-secondary': 'brandSecondary',
  '--color-brand-secondary': 'brandSecondary',
  '--brand-foreground': 'brandForeground',
  '--color-brand-foreground': 'brandForeground',
  '--on-brand-gradient': 'onBrandGradient',
  '--color-on-brand-gradient': 'onBrandGradient',
};

const SHADCN_CSS_VAR_TO_KEY = {
  '--background': 'canvas',
  '--color-background': 'canvas',
  '--card': 'elevated',
  '--color-card': 'elevated',
  '--popover': 'elevated',
  '--muted': 'muted',
  '--color-muted': 'muted',
  '--foreground': 'text',
  '--color-foreground': 'text',
  '--border': 'border',
  '--color-border': 'border',
  '--input': 'border',
  '--primary': 'brandPrimary',
  '--color-primary': 'brandPrimary',
  '--primary-foreground': 'brandForeground',
  '--color-primary-foreground': 'brandForeground',
  '--chart-2': 'brandSecondary',
};

const BULLET_ROLE_TO_KEY = {
  canvas: 'canvas',
  'surface-canvas': 'canvas',
  surface_canvas: 'canvas',
  bg: 'canvas',
  background: 'canvas',
  elevated: 'elevated',
  'surface-elevated': 'elevated',
  muted: 'muted',
  'surface-muted': 'muted',
  text: 'text',
  'text-primary': 'text',
  foreground: 'text',
  fg: 'text',
  ink: 'text',
  border: 'border',
  'border-hairline': 'border',
  primary: 'brandPrimary',
  brandprimary: 'brandPrimary',
  'brand-primary': 'brandPrimary',
  accent: 'brandPrimary',
  secondary: 'brandSecondary',
  brandsecondary: 'brandSecondary',
  'brand-secondary': 'brandSecondary',
  brandforeground: 'brandForeground',
  'brand-foreground': 'brandForeground',
  primaryforeground: 'brandForeground',
  'primary-foreground': 'brandForeground',
  onbrandgradient: 'onBrandGradient',
  'on-brand-gradient': 'onBrandGradient',
};

function parseCssInput(content, model) {
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('CSS input must be a non-empty string.');
  }
  const stripped = content.replace(/\/\*[\s\S]*?\*\//g, '');
  const blockRe = /([^{}]+)\{([^{}]*)\}/g;
  let sawLight = false;
  let sawDark = false;
  const ingestedViaPrimaryAlias = { light: false, dark: false };
  const hasExplicitSecondary = { light: false, dark: false };
  let match;
  while ((match = blockRe.exec(stripped)) !== null) {
    const selector = match[1].trim().toLowerCase();
    const body = match[2];
    const hasDualScheme = /color-scheme\s*:\s*(?:light\s+dark|dark\s+light)\b/i.test(body);
    const hasDarkScheme = /color-scheme\s*:\s*dark\b/i.test(body) && !hasDualScheme;
    const hasLightScheme = /color-scheme\s*:\s*light\b/i.test(body) && !hasDualScheme;

    let isDarkBlock =
      selector.includes('.dark') ||
      selector.includes('data-theme="dark"') ||
      selector.includes("data-theme='dark'");
    let isLightBlock =
      selector.includes('.light') ||
      selector.includes('data-theme="light"') ||
      selector.includes("data-theme='light'") ||
      selector.includes(':root');
    if (selector.includes(':root')) {
      if (hasDarkScheme) {
        isDarkBlock = true;
        isLightBlock = false;
      } else if (hasLightScheme) {
        isLightBlock = true;
        isDarkBlock = false;
      }
    }
    const isTheme = selector.startsWith('@theme');
    const explicitInBlock = new Set();

    const applyColor = (polarity, key, hex, prop, isExplicit) => {
      const marker = `${polarity}:${key}`;
      if (isExplicit) {
        explicitInBlock.add(marker);
        model[polarity][key] = hex;
        if (key === 'brandSecondary') hasExplicitSecondary[polarity] = true;
        if (key === 'brandPrimary') ingestedViaPrimaryAlias[polarity] = false;
      } else {
        if (explicitInBlock.has(marker)) return;
        model[polarity][key] = hex;
        if (prop === '--primary' || prop === '--color-primary') {
          ingestedViaPrimaryAlias[polarity] = true;
        }
        if (prop === '--chart-2') {
          hasExplicitSecondary[polarity] = true;
        }
      }
      if (polarity === 'light') sawLight = true;
      else sawDark = true;
    };

    for (const decl of body.split(';')) {
      const colonIdx = decl.indexOf(':');
      if (colonIdx === -1) continue;
      const prop = decl.slice(0, colonIdx).trim();
      const val = decl.slice(colonIdx + 1).trim();
      if (!prop.startsWith('--') || !val) continue;

      if (prop === '--radius') {
        model.radius.md = val;
        continue;
      }
      if (prop === '--radius-sm' || prop === '--radius-md' || prop === '--radius-lg') {
        model.radius[prop.slice('--radius-'.length)] = val;
        continue;
      }
      if (prop === '--font-display' || prop === '--font-body' || prop === '--font-mono') {
        model.typography[prop.slice('--font-'.length)] = val;
        continue;
      }

      const explicitKey = CSS_VAR_TO_KEY[prop];
      const aliasKey = SHADCN_CSS_VAR_TO_KEY[prop];
      const key = explicitKey ?? aliasKey;
      if (!key) continue;
      const isExplicit = Boolean(explicitKey);

      const lightDark = splitLightDarkArgs(val);
      if (lightDark) {
        const lightHex = parseColorValue(lightDark.lightRaw);
        const darkHex = parseColorValue(lightDark.darkRaw);
        if (lightHex) applyColor('light', key, lightHex, prop, isExplicit);
        if (darkHex) applyColor('dark', key, darkHex, prop, isExplicit);
        continue;
      }

      const hex = parseColorValue(val);
      if (!hex) continue;

      if (isDarkBlock && !isLightBlock) {
        applyColor('dark', key, hex, prop, isExplicit);
      } else if (isLightBlock || isTheme) {
        applyColor('light', key, hex, prop, isExplicit);
      }
    }
  }

  for (const polarity of ['light', 'dark']) {
    if (ingestedViaPrimaryAlias[polarity] && !hasExplicitSecondary[polarity]) {
      model[polarity].brandSecondary = model[polarity].brandPrimary;
    }
  }

  if (sawLight && !sawDark) {
    model.polarity = 'light-only';
  } else if (sawDark && !sawLight) {
    model.polarity = 'dark-only';
  }
}

function parseDesignMdInput(content, model) {
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('DESIGN.md input must be a non-empty string.');
  }
  const lines = content.split(/\r?\n/);
  let sawLight = false;
  let sawDark = false;
  let sectionMode = 'dual';
  let tableMode = 'dual';

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith('#')) {
      const headingLower = trimmed.toLowerCase();
      const mentionsDark = /\b(?:dark|obsidian)\b/.test(headingLower);
      const mentionsLight = /\b(?:light|crisp)\b/.test(headingLower);
      const mentionsDual = /\bdual\b/.test(headingLower);
      if (mentionsDual || (mentionsDark && mentionsLight)) {
        sectionMode = 'dual';
        tableMode = 'dual';
      } else if (mentionsDark) {
        sectionMode = 'dark';
        tableMode = 'dark';
      } else if (mentionsLight) {
        sectionMode = 'light';
        tableMode = 'light';
      }
      continue;
    }

    if (trimmed.startsWith('|')) {
      const cells = trimmed
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);
      if (cells.length < 2) continue;
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;

      const tokenName = cells[0].replace(/[`*]/g, '').trim();
      const key = CSS_VAR_TO_KEY[tokenName];
      if (!key) {
        const headerText = cells.slice(1).join(' ').toLowerCase();
        if (cells.length >= 3) {
          tableMode = 'dual';
        } else if (/\b(?:dark|obsidian)\b/.test(headerText)) {
          tableMode = 'dark';
        } else if (/\b(?:light|crisp)\b/.test(headerText)) {
          tableMode = 'light';
        } else {
          tableMode = sectionMode === 'dark' ? 'dark' : 'light';
        }
        continue;
      }

      if (cells.length >= 3) {
        const lightHex = parseColorValue(cells[1]);
        const darkHex = parseColorValue(cells[2]);
        if (lightHex) {
          model.light[key] = lightHex;
          sawLight = true;
        }
        if (darkHex) {
          model.dark[key] = darkHex;
          sawDark = true;
        }
      } else {
        const hex = parseColorValue(cells[1]);
        if (!hex) continue;
        const activeMode = tableMode === 'dual' ? (sectionMode === 'dark' ? 'dark' : 'light') : tableMode;
        if (activeMode === 'dark') {
          model.dark[key] = hex;
          sawDark = true;
        } else {
          model.light[key] = hex;
          sawLight = true;
        }
      }
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const prefixMatch = /^\s*[-*]\s+(?:\*\*)?(dark|light)\b/i.exec(line);
      const linePolarity = prefixMatch
        ? prefixMatch[1].toLowerCase()
        : sectionMode === 'dark'
          ? 'dark'
          : 'light';
      const pairRe = /([a-zA-Z0-9_-]+)\s*:\s*(#[0-9a-fA-F]{3,6}|oklch\([^)]+\)|rgb\([^)]+\)|hsla?\([^)]+\))/gi;
      let pairMatch;
      while ((pairMatch = pairRe.exec(line)) !== null) {
        const roleKey = BULLET_ROLE_TO_KEY[pairMatch[1].toLowerCase()];
        if (!roleKey) continue;
        const hex = parseColorValue(pairMatch[2]);
        if (!hex) continue;
        if (linePolarity === 'dark') {
          model.dark[roleKey] = hex;
          sawDark = true;
        } else {
          model.light[roleKey] = hex;
          sawLight = true;
        }
      }
    }
  }

  if (sawLight && !sawDark) {
    model.polarity = 'light-only';
  } else if (sawDark && !sawLight) {
    model.polarity = 'dark-only';
  }
}

function stripJsCommentsOutsideStrings(source) {
  let out = '';
  let i = 0;
  const len = source.length;
  let quote = null;

  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < len) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      i += 1;
      continue;
    }

    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }

    if (ch === '/' && next === '/') {
      i += 2;
      while (i < len && source[i] !== '\n') {
        i += 1;
      }
      out += ' ';
      continue;
    }

    if (ch === '/' && next === '*') {
      i += 2;
      while (i < len && !(source[i] === '*' && source[i + 1] === '/')) {
        i += 1;
      }
      i = Math.min(len, i + 2);
      out += ' ';
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

function skipWhitespace(src, idx) {
  let i = idx;
  while (i < src.length && /\s/.test(src[i])) {
    i += 1;
  }
  return i;
}

function readQuotedString(src, startIdx) {
  const quote = src[startIdx];
  let i = startIdx + 1;
  let value = '';
  let hasInterpolation = false;

  while (i < src.length) {
    const ch = src[i];
    if (ch === '\\' && i + 1 < src.length) {
      const esc = src[i + 1];
      if (esc === 'n') value += '\n';
      else if (esc === 't') value += '\t';
      else if (esc === 'r') value += '\r';
      else value += esc;
      i += 2;
      continue;
    }
    if (quote === '`' && ch === '$' && src[i + 1] === '{') {
      hasInterpolation = true;
    }
    if (ch === quote) {
      return { value: hasInterpolation ? null : value, endIndex: i + 1 };
    }
    value += ch;
    i += 1;
  }
  return { value: null, endIndex: src.length };
}

function skipBalancedExpression(src, startIdx) {
  let i = startIdx;
  let braceDepth = 0;
  let bracketDepth = 0;
  let parenDepth = 0;

  while (i < src.length) {
    const ch = src[i];
    if (ch === "'" || ch === '"' || ch === '`') {
      const strRes = readQuotedString(src, i);
      i = strRes.endIndex;
      continue;
    }
    if (ch === '{') braceDepth += 1;
    else if (ch === '}') {
      if (braceDepth === 0 && bracketDepth === 0 && parenDepth === 0) {
        return i;
      }
      braceDepth = Math.max(0, braceDepth - 1);
    } else if (ch === '[') bracketDepth += 1;
    else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1);
    else if (ch === '(') parenDepth += 1;
    else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1);
    else if (ch === ',' && braceDepth === 0 && bracketDepth === 0 && parenDepth === 0) {
      return i;
    }
    i += 1;
  }
  return i;
}

function parseObjectLiteralAt(src, openBraceIdx) {
  const obj = {};
  let i = openBraceIdx + 1;

  while (i < src.length) {
    i = skipWhitespace(src, i);
    if (i >= src.length) break;

    if (src[i] === '}') {
      return { value: obj, endIndex: i + 1 };
    }
    if (src[i] === ',') {
      i += 1;
      continue;
    }

    let key = null;
    if (src[i] === "'" || src[i] === '"') {
      const keyRes = readQuotedString(src, i);
      key = keyRes.value;
      i = keyRes.endIndex;
    } else if (/[a-zA-Z0-9_$]/.test(src[i])) {
      const start = i;
      while (i < src.length && /[a-zA-Z0-9_$-]/.test(src[i])) {
        i += 1;
      }
      key = src.slice(start, i);
    } else {
      i = skipBalancedExpression(src, i);
      if (src[i] === ',') i += 1;
      continue;
    }

    i = skipWhitespace(src, i);
    if (src[i] !== ':') {
      i = skipBalancedExpression(src, i);
      if (src[i] === ',') i += 1;
      continue;
    }
    i = skipWhitespace(src, i + 1);

    if (key === null || FORBIDDEN_KEYS.has(key)) {
      i = skipBalancedExpression(src, i);
      if (src[i] === ',') i += 1;
      continue;
    }

    if (src[i] === '{') {
      const nested = parseObjectLiteralAt(src, i);
      Object.defineProperty(obj, key, {
        value: nested.value,
        enumerable: true,
        configurable: true,
        writable: true,
      });
      i = nested.endIndex;
    } else if (src[i] === "'" || src[i] === '"' || src[i] === '`') {
      const strVal = readQuotedString(src, i);
      if (strVal.value !== null) {
        Object.defineProperty(obj, key, {
          value: strVal.value,
          enumerable: true,
          configurable: true,
          writable: true,
        });
      }
      i = strVal.endIndex;
    } else {
      i = skipBalancedExpression(src, i);
    }

    i = skipWhitespace(src, i);
    if (src[i] === ',') {
      i += 1;
    }
  }

  return { value: obj, endIndex: i };
}

function findPropertyObjectBlocks(stripped, propName) {
  const blocks = [];
  let i = 0;

  while (i < stripped.length) {
    const ch = stripped[i];
    if (ch === "'" || ch === '"' || ch === '`') {
      if ((ch === "'" || ch === '"') && stripped.startsWith(propName, i + 1) && stripped[i + 1 + propName.length] === ch) {
        let j = skipWhitespace(stripped, i + 2 + propName.length);
        if (stripped[j] === ':') {
          j = skipWhitespace(stripped, j + 1);
          if (stripped[j] === '{') {
            const parsed = parseObjectLiteralAt(stripped, j);
            blocks.push(parsed.value);
            i = parsed.endIndex;
            continue;
          }
        }
      }
      const strRes = readQuotedString(stripped, i);
      i = strRes.endIndex;
      continue;
    }

    const prev = i === 0 ? '' : stripped[i - 1];
    if (!/[a-zA-Z0-9_$]/.test(prev) && stripped.startsWith(propName, i)) {
      const afterProp = i + propName.length;
      if (!/[a-zA-Z0-9_$]/.test(stripped[afterProp] || '')) {
        let j = skipWhitespace(stripped, afterProp);
        if (stripped[j] === ':') {
          j = skipWhitespace(stripped, j + 1);
          if (stripped[j] === '{') {
            const parsed = parseObjectLiteralAt(stripped, j);
            blocks.push(parsed.value);
            i = parsed.endIndex;
            continue;
          }
        }
      }
    }

    i += 1;
  }

  return blocks;
}

function mergeColorTrees(baseTree, overrideTree) {
  const out = {};
  const applyTree = (tree) => {
    if (!isPlainObject(tree)) return;
    for (const [k, v] of Object.entries(tree)) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      if (isPlainObject(v) && isPlainObject(out[k])) {
        Object.defineProperty(out, k, {
          value: mergeColorTrees(out[k], v),
          enumerable: true,
          configurable: true,
          writable: true,
        });
      } else {
        Object.defineProperty(out, k, {
          value: isPlainObject(v) ? mergeColorTrees({}, v) : v,
          enumerable: true,
          configurable: true,
          writable: true,
        });
      }
    }
  };
  applyTree(baseTree);
  applyTree(overrideTree);
  return out;
}

const SHADE_PRIORITY = ['DEFAULT', 'default', '500', '600', '400', '700', '300', '800', '200', '900', '100', '50', '950'];

function resolveShadeColor(entry) {
  if (typeof entry === 'string') {
    return parseColorValue(entry);
  }
  if (!isPlainObject(entry)) return null;
  for (const key of SHADE_PRIORITY) {
    if (Object.hasOwn(entry, key) && typeof entry[key] === 'string') {
      const hex = parseColorValue(entry[key]);
      if (hex) return hex;
    }
  }
  for (const val of Object.values(entry)) {
    if (typeof val === 'string') {
      const hex = parseColorValue(val);
      if (hex) return hex;
    }
  }
  return null;
}

function flattenTailwindColors(tree, prefix = '', out = {}) {
  if (!isPlainObject(tree)) return out;
  for (const [key, val] of Object.entries(tree)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    const pathKey = prefix ? `${prefix}.${key}` : key;
    if (typeof val === 'string') {
      const hex = parseColorValue(val);
      if (hex) out[pathKey] = hex;
    } else if (isPlainObject(val)) {
      const resolved = resolveShadeColor(val);
      if (resolved) out[pathKey] = resolved;
      flattenTailwindColors(val, pathKey, out);
    }
  }
  return out;
}

function hexRelativeLuminance(hex) {
  const clean = normalizeHex(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function mapSemanticRoleFromKey(rawKey) {
  const norm = rawKey.toLowerCase().replace(/[-_]/g, '');
  if (norm === 'primary' || norm === 'brand' || norm === 'brandprimary') {
    return { role: 'brandPrimary', priority: 2 };
  }
  if (norm === 'accent') {
    return { role: 'brandPrimary', priority: 1 };
  }
  if (norm === 'secondary' || norm === 'brandsecondary') {
    return { role: 'brandSecondary', priority: 2 };
  }
  if (norm === 'background' || norm === 'canvas' || norm === 'surfacecanvas') {
    return { role: 'canvas', priority: 2 };
  }
  if (norm === 'card' || norm === 'surface' || norm === 'elevated' || norm === 'surfaceelevated') {
    return { role: 'elevated', priority: 2 };
  }
  if (norm === 'muted' || norm === 'surfacemuted') {
    return { role: 'muted', priority: 2 };
  }
  if (norm === 'foreground' || norm === 'text' || norm === 'ink' || norm === 'textprimary') {
    return { role: 'text', priority: 2 };
  }
  if (norm === 'border' || norm === 'borderhairline') {
    return { role: 'border', priority: 2 };
  }
  return null;
}

function extractRoleBucket(colorObj) {
  const bucket = {};
  const priorities = {};
  if (!isPlainObject(colorObj)) return bucket;

  for (const [key, val] of Object.entries(colorObj)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    const mapped = mapSemanticRoleFromKey(key);
    if (!mapped) continue;
    const hex = resolveShadeColor(val);
    if (!hex) continue;
    const prevPriority = priorities[mapped.role] ?? 0;
    if (mapped.priority >= prevPriority) {
      bucket[mapped.role] = hex;
      priorities[mapped.role] = mapped.priority;
    }
  }
  return bucket;
}

export function isTailwindConfigSource(source, filename = '') {
  if (typeof filename === 'string' && /tailwind\.config\.(?:js|ts|mjs|cjs|mts|cts)$/i.test(filename.trim())) {
    return true;
  }
  if (typeof source !== 'string' || !source.trim()) return false;
  const trimmed = source.trim();
  if (trimmed.startsWith('{')) {
    try {
      JSON.parse(trimmed);
      return false;
    } catch {
      // Not valid JSON
    }
  }
  const stripped = stripJsCommentsOutsideStrings(source);
  const hasJsConfigSyntax =
    /\bmodule\.exports\b/.test(stripped) ||
    /\bexport\s+default\b/.test(stripped) ||
    /\bdefineConfig\b/.test(stripped);
  const hasThemeColorsSyntax = /\btheme\s*:/.test(stripped) && /\bcolors\s*:/.test(stripped);
  const looksLikeCss =
    /^\s*(?::root|@theme|\.dark|\.light|\[data-theme)\b/m.test(stripped) ||
    (/--[a-z0-9-]+\s*:/i.test(stripped) && !hasJsConfigSyntax && !hasThemeColorsSyntax);

  if (looksLikeCss) return false;
  return hasJsConfigSyntax || hasThemeColorsSyntax;
}

export function parseTailwindConfigTokens(content) {
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('tailwind.config input must be a non-empty string.');
  }
  const stripped = stripJsCommentsOutsideStrings(content);
  const themeBlocks = findPropertyObjectBlocks(stripped, 'theme');

  let mergedColors = {};
  for (const themeObj of themeBlocks) {
    if (isPlainObject(themeObj.colors)) {
      mergedColors = mergeColorTrees(mergedColors, themeObj.colors);
    }
    if (isPlainObject(themeObj.extend) && isPlainObject(themeObj.extend.colors)) {
      mergedColors = mergeColorTrees(mergedColors, themeObj.extend.colors);
    }
  }

  if (Object.keys(mergedColors).length === 0) {
    const directColorBlocks = findPropertyObjectBlocks(stripped, 'colors');
    for (const colorBlock of directColorBlocks) {
      mergedColors = mergeColorTrees(mergedColors, colorBlock);
    }
  }

  const extractedColors = flattenTailwindColors(mergedColors);
  const baseLightBucket = extractRoleBucket(mergedColors);
  const explicitLightBucket = isPlainObject(mergedColors.light) ? extractRoleBucket(mergedColors.light) : {};
  const explicitDarkBucket = isPlainObject(mergedColors.dark) ? extractRoleBucket(mergedColors.dark) : {};

  for (const [key, val] of Object.entries(mergedColors)) {
    if (FORBIDDEN_KEYS.has(key) || key === 'dark' || key === 'light') continue;
    let darkBaseKey = null;
    if (/^dark[-_]?([a-z]+)$/i.test(key)) {
      darkBaseKey = key.replace(/^dark[-_]?/i, '');
    } else if (/^([a-z]+)[-_]?dark$/i.test(key)) {
      darkBaseKey = key.replace(/[-_]?dark$/i, '');
    }
    if (darkBaseKey) {
      const mapped = mapSemanticRoleFromKey(darkBaseKey);
      const hex = resolveShadeColor(val);
      if (mapped && hex) {
        explicitDarkBucket[mapped.role] = hex;
      }
    }
  }

  const combinedLight = { ...baseLightBucket, ...explicitLightBucket };
  const hasLightKeys = Object.keys(combinedLight).length > 0;
  const hasDarkKeys = Object.keys(explicitDarkBucket).length > 0;

  let polarity = 'light-only';
  let light = {};
  let dark = {};

  if (hasDarkKeys && hasLightKeys) {
    polarity = 'dual';
    light = combinedLight;
    dark = explicitDarkBucket;
  } else if (hasDarkKeys && !hasLightKeys) {
    polarity = 'dark-only';
    dark = explicitDarkBucket;
  } else if (combinedLight.canvas && hexRelativeLuminance(combinedLight.canvas) < 0.5) {
    polarity = 'dark-only';
    dark = combinedLight;
  } else {
    polarity = 'light-only';
    light = combinedLight;
  }

  const finalizeBucket = (bucket) => {
    if (bucket.brandPrimary && !bucket.brandForeground) {
      bucket.brandForeground = pickReadableForeground(bucket.brandPrimary);
    }
    if (bucket.brandPrimary) {
      const sec = bucket.brandSecondary ?? bucket.brandPrimary;
      if (!bucket.onBrandGradient) {
        bucket.onBrandGradient = pickGradientForeground(bucket.brandPrimary, sec);
      }
    }
  };
  finalizeBucket(light);
  finalizeBucket(dark);

  return {
    polarity,
    light,
    dark,
    extractedColors,
    tokenCount: Object.keys(extractedColors).length,
  };
}

function parseTailwindConfigInput(content, model) {
  const parsed = parseTailwindConfigTokens(content);
  model.polarity = parsed.polarity;

  for (const [k, v] of Object.entries(parsed.light)) {
    if (v) model.light[k] = v;
  }
  for (const [k, v] of Object.entries(parsed.dark)) {
    if (v) model.dark[k] = v;
  }

  if (parsed.light.brandPrimary && !parsed.light.brandSecondary) {
    model.light.brandSecondary = parsed.light.brandPrimary;
  }
  if (parsed.dark.brandPrimary && !parsed.dark.brandSecondary) {
    model.dark.brandSecondary = parsed.dark.brandPrimary;
  }
}

function evaluateContrast(model) {
  const checks = [];
  const polarities =
    model.polarity === 'light-only'
      ? [['light', model.light]]
      : model.polarity === 'dark-only'
        ? [['dark', model.dark]]
        : [
            ['light', model.light],
            ['dark', model.dark],
          ];
  for (const [polarity, palette] of polarities) {
    const pairs = [
      ['text on canvas', palette.text, palette.canvas],
      ['text on elevated', palette.text, palette.elevated],
      ['brandForeground on brandPrimary', palette.brandForeground, palette.brandPrimary],
      ['onBrandGradient on brandPrimary', palette.onBrandGradient, palette.brandPrimary],
    ];
    for (const [pair, fg, bg] of pairs) {
      const wcagRatio = Number(contrastRatio(fg, bg).toFixed(2));
      const apcaLc = Math.round(Math.abs(apcaContrast(fg, bg)));
      checks.push({
        polarity,
        pair,
        fg,
        bg,
        wcagRatio,
        wcagAA: wcagRatio >= 4.5,
        apcaLc,
      });
    }
  }
  return {
    passed: checks.every((c) => c.wcagAA),
    checks,
  };
}

function buildThemeTokenLines(model, { shadcnCompat = false } = {}) {
  const lines = [
    `  --color-surface-canvas: var(--surface-canvas);`,
    `  --color-surface-elevated: var(--surface-elevated);`,
    `  --color-surface-muted: var(--surface-muted);`,
    `  --color-text-primary: var(--text-primary);`,
    `  --color-border-hairline: var(--border-hairline);`,
    `  --color-brand-primary: var(--brand-primary);`,
    `  --color-brand-secondary: var(--brand-secondary);`,
    `  --color-brand-foreground: var(--brand-foreground);`,
    `  --color-on-brand-gradient: var(--on-brand-gradient);`,
    `  --radius-sm: ${model.radius.sm};`,
    `  --radius-md: ${model.radius.md};`,
    `  --radius-lg: ${model.radius.lg};`,
    `  --font-display: ${model.typography.display};`,
    `  --font-body: ${model.typography.body};`,
    `  --font-mono: ${model.typography.mono};`,
  ];
  if (shadcnCompat) {
    lines.push(
      `  --color-background: var(--background);`,
      `  --color-foreground: var(--foreground);`,
      `  --color-card: var(--card);`,
      `  --color-muted: var(--muted);`,
      `  --color-border: var(--border);`,
      `  --color-primary: var(--primary);`,
      `  --color-primary-foreground: var(--primary-foreground);`
    );
  }
  return lines;
}

function buildShadcnCompatBridgeLines(model) {
  return [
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
    `  --radius: ${model.radius.md};`,
    `}`,
  ];
}

function emitTailwindCss(model, { legacyThemeSyntax = false, shadcnCompat = false } = {}) {
  const themeLines = buildThemeTokenLines(model, { shadcnCompat });
  const compatLines = shadcnCompat ? buildShadcnCompatBridgeLines(model) : [];

  if (model.polarity === 'light-only' || model.polarity === 'dark-only') {
    const isDark = model.polarity === 'dark-only';
    const palette = isDark ? model.dark : model.light;
    const scheme = isDark ? 'dark' : 'light';
    const label = isDark ? 'Dark-Only' : 'Light-Only';
    const themeHeader = legacyThemeSyntax ? '@theme {' : '@theme inline {';
    return [
      `/* Precision Lab UI — Tailwind v4 ${legacyThemeSyntax ? '@theme' : '@theme inline'} & ${label} Tokens (${model.brand}) */`,
      `:root {`,
      `  color-scheme: ${scheme};`,
      `  --surface-canvas: ${palette.canvas};`,
      `  --surface-elevated: ${palette.elevated};`,
      `  --surface-muted: ${palette.muted};`,
      `  --text-primary: ${palette.text};`,
      `  --border-hairline: ${palette.border};`,
      `  --brand-primary: ${palette.brandPrimary};`,
      `  --brand-secondary: ${palette.brandSecondary};`,
      `  --brand-foreground: ${palette.brandForeground};`,
      `  --on-brand-gradient: ${palette.onBrandGradient};`,
      `}`,
      ``,
      themeHeader,
      ...themeLines,
      `}`,
      ...compatLines,
    ].join('\n');
  }

  if (legacyThemeSyntax) {
    return [
      `/* Precision Lab UI — Tailwind v4 @theme & Dual-Polarity Tokens (${model.brand}) */`,
      `@theme {`,
      ...themeLines,
      `}`,
      ``,
      `:root, [data-theme="light"] {`,
      `  --surface-canvas: ${model.light.canvas};`,
      `  --surface-elevated: ${model.light.elevated};`,
      `  --surface-muted: ${model.light.muted};`,
      `  --text-primary: ${model.light.text};`,
      `  --border-hairline: ${model.light.border};`,
      `  --brand-primary: ${model.light.brandPrimary};`,
      `  --brand-secondary: ${model.light.brandSecondary};`,
      `  --brand-foreground: ${model.light.brandForeground};`,
      `  --on-brand-gradient: ${model.light.onBrandGradient};`,
      `}`,
      ``,
      `.dark, [data-theme="dark"] {`,
      `  --surface-canvas: ${model.dark.canvas};`,
      `  --surface-elevated: ${model.dark.elevated};`,
      `  --surface-muted: ${model.dark.muted};`,
      `  --text-primary: ${model.dark.text};`,
      `  --border-hairline: ${model.dark.border};`,
      `  --brand-primary: ${model.dark.brandPrimary};`,
      `  --brand-secondary: ${model.dark.brandSecondary};`,
      `  --brand-foreground: ${model.dark.brandForeground};`,
      `  --on-brand-gradient: ${model.dark.onBrandGradient};`,
      `}`,
      ...compatLines,
    ].join('\n');
  }

  return [
    `/* Precision Lab UI — Tailwind v4 @theme inline & light-dark() Tokens (${model.brand}) */`,
    `:root {`,
    `  color-scheme: light dark;`,
    `  --surface-canvas: light-dark(${model.light.canvas}, ${model.dark.canvas});`,
    `  --surface-elevated: light-dark(${model.light.elevated}, ${model.dark.elevated});`,
    `  --surface-muted: light-dark(${model.light.muted}, ${model.dark.muted});`,
    `  --text-primary: light-dark(${model.light.text}, ${model.dark.text});`,
    `  --border-hairline: light-dark(${model.light.border}, ${model.dark.border});`,
    `  --brand-primary: light-dark(${model.light.brandPrimary}, ${model.dark.brandPrimary});`,
    `  --brand-secondary: light-dark(${model.light.brandSecondary}, ${model.dark.brandSecondary});`,
    `  --brand-foreground: light-dark(${model.light.brandForeground}, ${model.dark.brandForeground});`,
    `  --on-brand-gradient: light-dark(${model.light.onBrandGradient}, ${model.dark.onBrandGradient});`,
    `}`,
    ``,
    `@theme inline {`,
    ...themeLines,
    `}`,
    ...compatLines,
  ].join('\n');
}

function buildDtcgColorGroup(palette, modeLabel) {
  return {
    canvas: { $value: palette.canvas, $type: 'color', $description: `${modeLabel} mode page canvas` },
    elevated: { $value: palette.elevated, $type: 'color', $description: `${modeLabel} mode elevated surface` },
    muted: { $value: palette.muted, $type: 'color', $description: `${modeLabel} mode muted surface` },
    text: { $value: palette.text, $type: 'color', $description: `${modeLabel} mode primary text` },
    border: { $value: palette.border, $type: 'color', $description: `${modeLabel} mode hairline border` },
    brandPrimary: { $value: palette.brandPrimary, $type: 'color', $description: `${modeLabel} mode brand primary` },
    brandSecondary: { $value: palette.brandSecondary, $type: 'color', $description: `${modeLabel} mode brand secondary` },
    brandForeground: { $value: palette.brandForeground, $type: 'color', $description: `Ink on ${modeLabel.toLowerCase()} primary` },
    onBrandGradient: { $value: palette.onBrandGradient, $type: 'color', $description: `Ink on ${modeLabel.toLowerCase()} gradient` },
  };
}

function emitDtcgJson(model) {
  const polarityLabel =
    model.polarity === 'light-only'
      ? 'Light-Only'
      : model.polarity === 'dark-only'
        ? 'Dark-Only'
        : 'Dual-Polarity';
  const color = {};
  if (model.polarity !== 'dark-only') {
    color.light = buildDtcgColorGroup(model.light, 'Light');
  }
  if (model.polarity !== 'light-only') {
    color.dark = buildDtcgColorGroup(model.dark, 'Dark');
  }

  return {
    $schema: DTCG_SCHEMA_URL,
    $description: `${model.brand} — W3C DTCG 2025.10 ${polarityLabel} Design Tokens`,
    color,
    radius: {
      sm: { $value: model.radius.sm, $type: 'dimension' },
      md: { $value: model.radius.md, $type: 'dimension' },
      lg: { $value: model.radius.lg, $type: 'dimension' },
    },
    typography: {
      display: { $value: model.typography.display, $type: 'fontFamily' },
      body: { $value: model.typography.body, $type: 'fontFamily' },
      mono: { $value: model.typography.mono, $type: 'fontFamily' },
    },
  };
}

function emitDesignMd(model, contrastReport) {
  const contrastLines = contrastReport.checks.map(
    (c) =>
      `- **${c.polarity}** \`${c.pair}\` (\`${c.fg}\` on \`${c.bg}\`): **${c.wcagRatio}:1** (${c.wcagAA ? 'AA Pass' : 'AA Fail'}), APCA **Lc ${c.apcaLc}**`
  );

  if (model.polarity === 'light-only' || model.polarity === 'dark-only') {
    const isDark = model.polarity === 'dark-only';
    const palette = isDark ? model.dark : model.light;
    const colLabel = isDark ? 'Obsidian Dark' : 'Crisp Light';
    const rows = [
      ['--surface-canvas', palette.canvas],
      ['--surface-elevated', palette.elevated],
      ['--surface-muted', palette.muted],
      ['--text-primary', palette.text],
      ['--border-hairline', palette.border],
      ['--brand-primary', palette.brandPrimary],
      ['--brand-secondary', palette.brandSecondary],
      ['--brand-foreground', palette.brandForeground],
      ['--on-brand-gradient', palette.onBrandGradient],
    ];
    return [
      `# ${model.brand} — DESIGN.md`,
      ``,
      `> Compiled by Precision Lab UI W3C DTCG 2025.10 Compiler (\`v6.7.0\`)`,
      ``,
      `## Single-Polarity Token Matrix (${colLabel})`,
      ``,
      `| Token | ${colLabel} |`,
      `| :--- | :--- |`,
      ...rows.map(([tok, val]) => `| \`${tok}\` | \`${val}\` |`),
      ``,
      `## Contrast Verification (WCAG AA + APCA)`,
      ``,
      `- **Overall Status:** ${contrastReport.passed ? 'PASS (all pairs >= 4.5:1)' : 'WARN (one or more pairs < 4.5:1)'}`,
      ...contrastLines,
    ].join('\n');
  }

  const rows = [
    ['--surface-canvas', model.light.canvas, model.dark.canvas],
    ['--surface-elevated', model.light.elevated, model.dark.elevated],
    ['--surface-muted', model.light.muted, model.dark.muted],
    ['--text-primary', model.light.text, model.dark.text],
    ['--border-hairline', model.light.border, model.dark.border],
    ['--brand-primary', model.light.brandPrimary, model.dark.brandPrimary],
    ['--brand-secondary', model.light.brandSecondary, model.dark.brandSecondary],
    ['--brand-foreground', model.light.brandForeground, model.dark.brandForeground],
    ['--on-brand-gradient', model.light.onBrandGradient, model.dark.onBrandGradient],
  ];

  return [
    `# ${model.brand} — DESIGN.md`,
    ``,
    `> Compiled by Precision Lab UI W3C DTCG 2025.10 Compiler (\`v6.7.0\`)`,
    ``,
    `## Dual-Polarity Token Matrix`,
    ``,
    `| Token | Crisp Light | Obsidian Dark |`,
    `| :--- | :--- | :--- |`,
    ...rows.map(([tok, l, d]) => `| \`${tok}\` | \`${l}\` | \`${d}\` |`),
    ``,
    `## Contrast Verification (WCAG AA + APCA)`,
    ``,
    `- **Overall Status:** ${contrastReport.passed ? 'PASS (all pairs >= 4.5:1)' : 'WARN (one or more pairs < 4.5:1)'}`,
    ...contrastLines,
  ].join('\n');
}

/**
 * Compile design tokens bidirectionally between W3C DTCG 2025.10 JSON,
 * W3C DTCG 2025.10 Resolver Modules, Tailwind v4 `@theme inline` CSS, and `DESIGN.md`.
 */
export function compileDtcgTokens({
  inputFormat,
  content,
  resolverDoc,
  selection = {},
  brand = 'Precision Lab',
  outputFormats = DTCG_OUTPUT_FORMATS,
  legacyThemeSyntax = false,
  shadcnCompat = false,
  baseDir,
} = {}) {
  const effectiveFormat = inputFormat === undefined && resolverDoc !== undefined ? 'resolver' : inputFormat;

  if (!DTCG_INPUT_FORMATS.includes(effectiveFormat)) {
    throw new Error(
      `Unsupported inputFormat "${effectiveFormat}". Expected one of: ${DTCG_INPUT_FORMATS.join(', ')}.`
    );
  }
  const requested =
    Array.isArray(outputFormats) && outputFormats.length > 0 ? outputFormats : DTCG_OUTPUT_FORMATS;
  for (const fmt of requested) {
    if (!DTCG_OUTPUT_FORMATS.includes(fmt)) {
      throw new Error(
        `Unsupported outputFormat "${fmt}". Expected one of: ${DTCG_OUTPUT_FORMATS.join(', ')}.`
      );
    }
  }

  const model = createBaseModel(brand);
  const initial = {
    lightPrimary: model.light.brandPrimary,
    lightSecondary: model.light.brandSecondary,
    lightFg: model.light.brandForeground,
    lightGradFg: model.light.onBrandGradient,
    darkPrimary: model.dark.brandPrimary,
    darkSecondary: model.dark.brandSecondary,
    darkFg: model.dark.brandForeground,
    darkGradFg: model.dark.onBrandGradient,
  };
  let resolvedTokens;

  if (effectiveFormat === 'dtcg') {
    parseDtcgInput(content, model);
  } else if (effectiveFormat === 'css') {
    parseCssInput(content, model);
  } else if (effectiveFormat === 'design-md') {
    parseDesignMdInput(content, model);
  } else if (effectiveFormat === 'tailwind-config') {
    parseTailwindConfigInput(content, model);
  } else if (effectiveFormat === 'web-source') {
    const extracted = extractBrandTokensFromWebSource(content, {
      brand: brand && brand !== 'Precision Lab' ? brand : undefined,
    });
    model.brand = extracted.brand || model.brand;
    model.polarity = extracted.polarity || model.polarity;
    model.radius = extracted.radius || model.radius;
    model.typography = {
      display: extracted.fonts?.display || model.typography.display,
      body: extracted.fonts?.sans || model.typography.body,
      mono: extracted.fonts?.mono || model.typography.mono,
    };
    if (extracted.tokens?.light) {
      Object.assign(model.light, {
        canvas: extracted.tokens.light.canvas,
        elevated: extracted.tokens.light.elevated,
        muted: extracted.tokens.light.muted,
        text: extracted.tokens.light.text,
        border: extracted.tokens.light.border,
        brandPrimary: extracted.tokens.light.brandPrimary,
        brandSecondary: extracted.tokens.light.brandSecondary,
        brandForeground: extracted.tokens.light.brandForeground,
        onBrandGradient: extracted.tokens.light.onBrandGradient,
      });
    }
    if (extracted.tokens?.dark) {
      Object.assign(model.dark, {
        canvas: extracted.tokens.dark.canvas,
        elevated: extracted.tokens.dark.elevated,
        muted: extracted.tokens.dark.muted,
        text: extracted.tokens.dark.text,
        border: extracted.tokens.dark.border,
        brandPrimary: extracted.tokens.dark.brandPrimary,
        brandSecondary: extracted.tokens.dark.brandSecondary,
        brandForeground: extracted.tokens.dark.brandForeground,
        onBrandGradient: extracted.tokens.dark.onBrandGradient,
      });
    }
  } else if (effectiveFormat === 'resolver') {
    const rawResolver = resolverDoc ?? content;
    resolvedTokens = parseResolverIntoModel(rawResolver, model, selection, baseDir);
  }

  if (
    !model.light.brandForeground ||
    ((model.light.brandPrimary !== initial.lightPrimary) && model.light.brandForeground === initial.lightFg)
  ) {
    model.light.brandForeground = pickReadableForeground(model.light.brandPrimary);
  }
  if (
    !model.dark.brandForeground ||
    ((model.dark.brandPrimary !== initial.darkPrimary) && model.dark.brandForeground === initial.darkFg)
  ) {
    model.dark.brandForeground = pickReadableForeground(model.dark.brandPrimary);
  }
  if (
    !model.light.onBrandGradient ||
    ((model.light.brandPrimary !== initial.lightPrimary || model.light.brandSecondary !== initial.lightSecondary) &&
      model.light.onBrandGradient === initial.lightGradFg)
  ) {
    model.light.onBrandGradient = pickGradientForeground(
      model.light.brandPrimary,
      model.light.brandSecondary
    );
  }
  if (
    !model.dark.onBrandGradient ||
    ((model.dark.brandPrimary !== initial.darkPrimary || model.dark.brandSecondary !== initial.darkSecondary) &&
      model.dark.onBrandGradient === initial.darkGradFg)
  ) {
    model.dark.onBrandGradient = pickGradientForeground(
      model.dark.brandPrimary,
      model.dark.brandSecondary
    );
  }

  const contrastReport = evaluateContrast(model);
  const outputs = {};
  if (requested.includes('css')) {
    outputs.css = emitTailwindCss(model, {
      legacyThemeSyntax: Boolean(legacyThemeSyntax),
      shadcnCompat: Boolean(shadcnCompat),
    });
  }
  if (requested.includes('dtcg')) {
    outputs.dtcg = emitDtcgJson(model);
  }
  if (requested.includes('design-md')) {
    outputs.designMd = emitDesignMd(model, contrastReport);
  }

  const result = {
    brand: model.brand,
    inputFormat: effectiveFormat,
    outputFormats: requested,
    contrastReport,
    outputs,
  };
  if (resolvedTokens !== undefined) {
    result.resolvedTokens = resolvedTokens;
  }
  return result;
}

function extractContrastReportFromInput(input, options = {}) {
  const model = createBaseModel(options.brand ?? 'Precision Lab');
  let parsed = input;

  if (typeof parsed === 'string') {
    const trimmed = parsed.trim();
    if (trimmed.startsWith('{')) {
      parsed = parseJsonInput(trimmed, 'tokens');
    } else if (/^\s*(?:\/\*[\s\S]*?\*\/\s*)?(?::root|@theme|\.dark|\.light|\[data-theme)/m.test(trimmed)) {
      parseCssInput(trimmed, model);
      return evaluateContrast(model);
    } else if (isTailwindConfigSource(trimmed)) {
      parseTailwindConfigInput(trimmed, model);
      return evaluateContrast(model);
    } else if (/^\|.*\|/m.test(trimmed) || /(?:^|\n)\s*[-*]\s*(?:light|dark)\b/im.test(trimmed) || /^#\s+/m.test(trimmed)) {
      parseDesignMdInput(trimmed, model);
      return evaluateContrast(model);
    } else {
      throw new Error('Unsupported token input format for contrast diff.');
    }
  }

  if (!isPlainObject(parsed)) {
    throw new Error('Token input for contrast diff must be a JSON object or token document string.');
  }

  if (isPlainObject(parsed.outputs) && isPlainObject(parsed.outputs.dtcg)) {
    parsed = parsed.outputs.dtcg;
  }

  if (parsed.version === DTCG_RESOLVER_VERSION && Array.isArray(parsed.resolutionOrder)) {
    parseResolverIntoModel(parsed, model, options.selection ?? {}, options.baseDir);
  } else {
    const resolved = resolveDtcgAliases(parsed);
    if (isPlainObject(resolved.color)) {
      const hasLight = isPlainObject(resolved.color.light);
      const hasDark = isPlainObject(resolved.color.dark);
      if (hasLight && !hasDark) {
        model.polarity = 'light-only';
      } else if (hasDark && !hasLight) {
        model.polarity = 'dark-only';
      }
    }
    applyDtcgTreeToModel(resolved, model);
  }

  return evaluateContrast(model);
}

/**
 * Compare contrast ratios between two DTCG token sets (or resolver documents)
 * and report contrast delta regressions.
 */
export function diffDtcgContrast(beforeTokens, afterTokens, options = {}) {
  const before = extractContrastReportFromInput(beforeTokens, options);
  const after = extractContrastReportFromInput(afterTokens, options);

  const afterByKey = new Map(after.checks.map((c) => [`${c.polarity}:${c.pair}`, c]));
  const deltas = [];

  for (const b of before.checks) {
    const a = afterByKey.get(`${b.polarity}:${b.pair}`);
    if (!a) continue;
    const wcagDelta = Number((a.wcagRatio - b.wcagRatio).toFixed(2));
    const apcaDelta = a.apcaLc - b.apcaLc;
    const regressed = !a.wcagAA && (b.wcagAA || wcagDelta < 0);

    let status = 'unchanged';
    if (regressed) {
      status = 'regressed';
    } else if ((!b.wcagAA && a.wcagAA) || wcagDelta > 0) {
      status = 'improved';
    } else if (wcagDelta < 0) {
      status = 'decreased';
    }

    deltas.push({
      polarity: b.polarity,
      pair: b.pair,
      beforeFg: b.fg,
      beforeBg: b.bg,
      afterFg: a.fg,
      afterBg: a.bg,
      beforeWcag: b.wcagRatio,
      afterWcag: a.wcagRatio,
      wcagDelta,
      beforeWcagAA: b.wcagAA,
      afterWcagAA: a.wcagAA,
      beforeApca: b.apcaLc,
      afterApca: a.apcaLc,
      apcaDelta,
      status,
      regressed,
    });
  }

  const regressions = deltas.filter((d) => d.regressed);
  const improvements = deltas.filter((d) => d.status === 'improved');
  const decreases = deltas.filter((d) => d.wcagDelta < 0);
  const hasRegressions = regressions.length > 0;
  const summary = hasRegressions
    ? `${regressions.length} contrast regression(s) detected: ${regressions
        .map((r) => `${r.polarity} ${r.pair} (${r.beforeWcag}:1 -> ${r.afterWcag}:1, delta ${r.wcagDelta})`)
        .join('; ')}.`
    : `No contrast regressions detected (${deltas.length} pairs checked).`;

  return {
    hasRegressions,
    passed: !hasRegressions,
    before,
    after,
    deltas,
    regressions,
    improvements,
    decreases,
    summary,
  };
}

function formatContrastDiffText(diff) {
  const lines = [
    `Precision Lab UI — DTCG Contrast Diff`,
    `Status: ${diff.hasRegressions ? 'REGRESSION DETECTED' : 'PASS'}`,
    `Summary: ${diff.summary}`,
    ``,
  ];
  for (const d of diff.deltas) {
    const sign = d.wcagDelta > 0 ? '+' : '';
    const apcaSign = d.apcaDelta > 0 ? '+' : '';
    lines.push(
      `[${d.status.toUpperCase()}] ${d.polarity} ${d.pair}: ${d.beforeWcag}:1 -> ${d.afterWcag}:1 (${sign}${d.wcagDelta}), APCA Lc ${d.beforeApca} -> ${d.afterApca} (${apcaSign}${d.apcaDelta})`
    );
  }
  return lines.join('\n');
}

function printHelp() {
  process.stdout.write(
    [
      `Usage: dtcg-compiler.mjs [options]`,
      ``,
      `Options:`,
      `  --diff <before> <after>        Compare two token files (.json, .resolver.json, .css, .md) for contrast regressions`,
      `  --input <file>                 Input token file to compile`,
      `  --input-format <fmt>           auto | dtcg | css | design-md | resolver | tailwind-config | web-source`,
      `  --output-format <fmt>          css | dtcg | design-md | all (default: css)`,
      `  --brand <name>                 Brand name (default: "Precision Lab")`,
      `  --selection <json>             Modifier selection JSON for resolver inputs`,
      `  --legacy-theme                 Emit classic @theme + :root / .dark CSS instead of @theme inline + light-dark()`,
      `  --shadcn-compat                Append shadcn/ui & Radix CSS variable compatibility bridge`,
      `  --format <text|json>           Output format for --diff (default: text)`,
      `  --out <file>                   Write compiled output to file`,
      `  -h, --help                     Show this help message`,
      ``,
    ].join('\n')
  );
}

export function runDtcgCompilerCli(argv = process.argv.slice(2)) {
  const opts = {
    diff: null,
    input: null,
    inputFormat: null,
    outputFormat: 'css',
    brand: 'Precision Lab',
    selection: {},
    legacyThemeSyntax: false,
    shadcnCompat: false,
    format: 'text',
    out: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--legacy-theme') {
      opts.legacyThemeSyntax = true;
    } else if (arg === '--shadcn-compat') {
      opts.shadcnCompat = true;
    } else if (arg === '--diff') {
      const beforeFile = argv[i + 1];
      const afterFile = argv[i + 2];
      if (!beforeFile || !afterFile || beforeFile.startsWith('--') || afterFile.startsWith('--')) {
        throw new Error('--diff requires two file paths: --diff <beforeFile> <afterFile>');
      }
      opts.diff = [beforeFile, afterFile];
      i += 2;
    } else if (
      arg === '--input' ||
      arg === '--input-format' ||
      arg === '--output-format' ||
      arg === '--brand' ||
      arg === '--selection' ||
      arg === '--format' ||
      arg === '--out'
    ) {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error(`Missing value for ${arg}`);
      }
      if (arg === '--input') opts.input = val;
      if (arg === '--input-format') opts.inputFormat = val;
      if (arg === '--output-format') opts.outputFormat = val;
      if (arg === '--brand') opts.brand = val;
      if (arg === '--selection') opts.selection = JSON.parse(val);
      if (arg === '--format') opts.format = val;
      if (arg === '--out') opts.out = val;
      i += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (opts.help) {
    printHelp();
    return { exitCode: 0 };
  }

  const allowedInputFormats = ['auto', ...DTCG_INPUT_FORMATS];
  if (opts.inputFormat && !allowedInputFormats.includes(opts.inputFormat)) {
    throw new Error(
      `Invalid --input-format "${opts.inputFormat}". Expected one of: ${allowedInputFormats.join(', ')}.`
    );
  }
  const allowedOutputFormats = [...DTCG_OUTPUT_FORMATS, 'all'];
  if (!allowedOutputFormats.includes(opts.outputFormat)) {
    throw new Error(
      `Invalid --output-format "${opts.outputFormat}". Expected one of: ${allowedOutputFormats.join(', ')}.`
    );
  }
  if (opts.format !== 'text' && opts.format !== 'json') {
    throw new Error(
      `Invalid --format "${opts.format}". Expected "text" or "json" (use --input-format or --output-format to specify token formats).`
    );
  }

  if (opts.diff) {
    const [beforePath, afterPath] = opts.diff.map((p) => path.resolve(process.cwd(), p));
    const beforeRaw = fs.readFileSync(beforePath, 'utf8');
    const afterRaw = fs.readFileSync(afterPath, 'utf8');
    const diff = diffDtcgContrast(beforeRaw, afterRaw, {
      brand: opts.brand,
      selection: opts.selection,
      baseDir: path.dirname(afterPath),
    });
    const outText =
      opts.format === 'json' ? JSON.stringify(diff, null, 2) : formatContrastDiffText(diff);
    process.stdout.write(`${outText}\n`);
    return { exitCode: diff.hasRegressions ? 1 : 0, diff };
  }

  if (!opts.input) {
    throw new Error('Provide --input <file> or --diff <beforeFile> <afterFile>. Use --help for usage.');
  }

  const inputPath = path.resolve(process.cwd(), opts.input);
  const raw = fs.readFileSync(inputPath, 'utf8');
  let inputFormat = opts.inputFormat;
  if (!inputFormat || inputFormat === 'auto') {
    if (inputPath.endsWith('.resolver.json')) inputFormat = 'resolver';
    else if (inputPath.endsWith('.json')) {
      const parsed = JSON.parse(raw);
      inputFormat = parsed?.version === DTCG_RESOLVER_VERSION && Array.isArray(parsed?.resolutionOrder)
        ? 'resolver'
        : 'dtcg';
    } else if (inputPath.endsWith('.css')) inputFormat = 'css';
    else if (inputPath.endsWith('.md')) inputFormat = 'design-md';
    else if (
      inputPath.endsWith('.html') ||
      inputPath.endsWith('.htm') ||
      /^\s*(?:<!doctype\s+html|<html[\s>])/i.test(raw)
    ) {
      inputFormat = 'web-source';
    } else if (isTailwindConfigSource(raw, inputPath)) inputFormat = 'tailwind-config';
    else throw new Error('Could not infer --input-format from file extension.');
  }

  const outputFormats = opts.outputFormat === 'all' ? DTCG_OUTPUT_FORMATS : [opts.outputFormat];
  const result = compileDtcgTokens({
    inputFormat,
    content: raw,
    selection: opts.selection,
    brand: opts.brand,
    outputFormats,
    legacyThemeSyntax: opts.legacyThemeSyntax,
    shadcnCompat: opts.shadcnCompat,
    baseDir: path.dirname(inputPath),
  });

  const payload =
    opts.format === 'json' || opts.outputFormat === 'all'
      ? JSON.stringify(result, null, 2)
      : opts.outputFormat === 'dtcg'
        ? JSON.stringify(result.outputs.dtcg, null, 2)
        : opts.outputFormat === 'design-md'
          ? result.outputs.designMd
          : result.outputs.css;

  if (opts.out) {
    const outPath = path.resolve(process.cwd(), opts.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${payload}\n`, 'utf8');
  } else {
    process.stdout.write(`${payload}\n`);
  }

  return { exitCode: 0, result };
}

if (isMainModule(import.meta.url)) {
  try {
    const res = runDtcgCompilerCli();
    process.exit(res.exitCode);
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    process.exit(1);
  }
}
