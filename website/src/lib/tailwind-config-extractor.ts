/**
 * Zero-eval static tailwind.config.{js,ts,mjs,cjs} token extractor.
 * Pure TypeScript — zero node:fs, zero eval, zero new Function, zero vm, zero dynamic import().
 * Mirrors parseTailwindConfigTokens in skills/precision-lab-ui/scripts/dtcg-compiler.mjs.
 */

export type TailwindPolarity = 'light-only' | 'dark-only' | 'dual';

export interface TailwindColorBucket {
  canvas?: string;
  elevated?: string;
  muted?: string;
  text?: string;
  border?: string;
  brandPrimary?: string;
  brandSecondary?: string;
  brandForeground?: string;
  onBrandGradient?: string;
}

export interface ExtractedTailwindTokens {
  polarity: TailwindPolarity;
  light: TailwindColorBucket;
  dark: TailwindColorBucket;
  extractedColors: Record<string, string>;
  tokenCount: number;
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const SHADE_PRIORITY = [
  'DEFAULT',
  'default',
  '500',
  '600',
  '400',
  '700',
  '300',
  '800',
  '200',
  '900',
  '100',
  '50',
  '950',
] as const;

type ColorTree = { [key: string]: string | ColorTree };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function normalizeHex(hex: string): string {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(clean)) {
    return `#${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`.toUpperCase();
  }
  return `#${clean.slice(0, 6)}`.toUpperCase();
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function hslToHex(h: number, sPercent: number, lPercent: number): string {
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

  return rgbToHex(
    linearToSrgbByte(rgb.r),
    linearToSrgbByte(rgb.g),
    linearToSrgbByte(rgb.b)
  );
}

function hexRelativeLuminance(hex: string): number {
  const clean = normalizeHex(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function contrastRatio(hexA: string, hexB: string): number {
  const lumA = hexRelativeLuminance(hexA);
  const lumB = hexRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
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
  const darkWorst = Math.min(contrastRatio(primaryHex, normDark), contrastRatio(secondaryHex, normDark));
  const lightWorst = Math.min(contrastRatio(primaryHex, normLight), contrastRatio(secondaryHex, normLight));
  return darkWorst >= lightWorst ? normDark : normLight;
}

export function normalizeTailwindColorValue(raw: unknown): string | null {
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

function stripJsCommentsOutsideStrings(source: string): string {
  let out = '';
  let i = 0;
  const len = source.length;
  let quote: string | null = null;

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

function skipWhitespace(src: string, idx: number): number {
  let i = idx;
  while (i < src.length && /\s/.test(src[i])) {
    i += 1;
  }
  return i;
}

function readQuotedString(src: string, startIdx: number): { value: string | null; endIndex: number } {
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

function skipBalancedExpression(src: string, startIdx: number): number {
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

function parseObjectLiteralAt(src: string, openBraceIdx: number): { value: ColorTree; endIndex: number } {
  const obj: ColorTree = {};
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

    let key: string | null = null;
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

function findPropertyObjectBlocks(stripped: string, propName: string): ColorTree[] {
  const blocks: ColorTree[] = [];
  let i = 0;

  while (i < stripped.length) {
    const ch = stripped[i];
    if (ch === "'" || ch === '"' || ch === '`') {
      if (
        (ch === "'" || ch === '"') &&
        stripped.startsWith(propName, i + 1) &&
        stripped[i + 1 + propName.length] === ch
      ) {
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

function mergeColorTrees(baseTree: ColorTree, overrideTree: ColorTree): ColorTree {
  const out: ColorTree = {};
  const applyTree = (tree: ColorTree) => {
    if (!isPlainObject(tree)) return;
    for (const [k, v] of Object.entries(tree)) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      if (isPlainObject(v) && isPlainObject(out[k])) {
        Object.defineProperty(out, k, {
          value: mergeColorTrees(out[k] as ColorTree, v as ColorTree),
          enumerable: true,
          configurable: true,
          writable: true,
        });
      } else {
        Object.defineProperty(out, k, {
          value: isPlainObject(v) ? mergeColorTrees({}, v as ColorTree) : v,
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

function resolveShadeColor(entry: string | ColorTree | undefined): string | null {
  if (typeof entry === 'string') {
    return normalizeTailwindColorValue(entry);
  }
  if (!isPlainObject(entry)) return null;
  for (const key of SHADE_PRIORITY) {
    if (Object.hasOwn(entry, key) && typeof entry[key] === 'string') {
      const hex = normalizeTailwindColorValue(entry[key]);
      if (hex) return hex;
    }
  }
  for (const val of Object.values(entry)) {
    if (typeof val === 'string') {
      const hex = normalizeTailwindColorValue(val);
      if (hex) return hex;
    }
  }
  return null;
}

function flattenTailwindColors(
  tree: ColorTree,
  prefix = '',
  out: Record<string, string> = {}
): Record<string, string> {
  if (!isPlainObject(tree)) return out;
  for (const [key, val] of Object.entries(tree)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    const pathKey = prefix ? `${prefix}.${key}` : key;
    if (typeof val === 'string') {
      const hex = normalizeTailwindColorValue(val);
      if (hex) out[pathKey] = hex;
    } else if (isPlainObject(val)) {
      const resolved = resolveShadeColor(val as ColorTree);
      if (resolved) out[pathKey] = resolved;
      flattenTailwindColors(val as ColorTree, pathKey, out);
    }
  }
  return out;
}

type SemanticRole =
  | 'canvas'
  | 'elevated'
  | 'muted'
  | 'text'
  | 'border'
  | 'brandPrimary'
  | 'brandSecondary';

function mapSemanticRoleFromKey(rawKey: string): { role: SemanticRole; priority: number } | null {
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

function extractRoleBucket(colorObj: ColorTree): TailwindColorBucket {
  const bucket: TailwindColorBucket = {};
  const priorities: Partial<Record<SemanticRole, number>> = {};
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

export function isTailwindConfigSource(source: string, filename = ''): boolean {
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

export function parseTailwindConfigTokens(content: string): ExtractedTailwindTokens {
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('tailwind.config input must be a non-empty string.');
  }
  const stripped = stripJsCommentsOutsideStrings(content);
  const themeBlocks = findPropertyObjectBlocks(stripped, 'theme');

  let mergedColors: ColorTree = {};
  for (const themeObj of themeBlocks) {
    if (isPlainObject(themeObj.colors)) {
      mergedColors = mergeColorTrees(mergedColors, themeObj.colors as ColorTree);
    }
    if (isPlainObject(themeObj.extend) && isPlainObject((themeObj.extend as ColorTree).colors)) {
      mergedColors = mergeColorTrees(mergedColors, (themeObj.extend as ColorTree).colors as ColorTree);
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
  const explicitLightBucket = isPlainObject(mergedColors.light)
    ? extractRoleBucket(mergedColors.light as ColorTree)
    : {};
  const explicitDarkBucket = isPlainObject(mergedColors.dark)
    ? extractRoleBucket(mergedColors.dark as ColorTree)
    : {};

  for (const [key, val] of Object.entries(mergedColors)) {
    if (FORBIDDEN_KEYS.has(key) || key === 'dark' || key === 'light') continue;
    let darkBaseKey: string | null = null;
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

  const combinedLight: TailwindColorBucket = { ...baseLightBucket, ...explicitLightBucket };
  const hasLightKeys = Object.keys(combinedLight).length > 0;
  const hasDarkKeys = Object.keys(explicitDarkBucket).length > 0;

  let polarity: TailwindPolarity = 'light-only';
  let light: TailwindColorBucket = {};
  let dark: TailwindColorBucket = {};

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

  const finalizeBucket = (bucket: TailwindColorBucket) => {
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

export function extractTailwindConfigColors(content: string): ExtractedTailwindTokens {
  return parseTailwindConfigTokens(content);
}
