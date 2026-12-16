export type BrandPolarity = 'dual' | 'dark-only' | 'light-only';

export interface ContrastRepair {
  token: string;
  background: string;
  before: string;
  after: string;
  beforeRatio: number;
  afterRatio: number;
  apcaBefore: number;
  apcaAfter: number;
}

export interface BrandFontScale {
  display: string;
  sans: string;
  mono: string;
}

export interface BrandRadiusScale {
  sm: string;
  md: string;
  lg: string;
}

export interface ExtractedBrandTokens {
  brand: string;
  polarity: BrandPolarity;
  primary: string;
  secondary: string;
  primaryDark: string;
  secondaryDark: string;
  surfaceCanvas: string;
  surfaceElevated: string;
  textPrimary: string;
  textMuted: string;
  borderHairline: string;
  fonts: BrandFontScale;
  radius: BrandRadiusScale;
  contrastRepairs: ContrastRepair[];
  tokens: Record<string, unknown>;
  dtcgTokens: Record<string, unknown>;
}

export interface ComputedStylesPayload {
  brand?: string;
  title?: string;
  body?: { backgroundColor?: string; background?: string; color?: string; fontFamily?: string };
  h1?: { fontFamily?: string; color?: string };
  button?: { backgroundColor?: string; background?: string; borderRadius?: string };
  card?: { backgroundColor?: string; background?: string; borderColor?: string; borderRadius?: string };
  nav?: { color?: string };
  cssVars?: Record<string, string>;
}

export interface FetchWebSourceResult {
  url: string;
  html: string;
  stylesheets: string[];
  source: string;
}

const DTCG_SCHEMA_URL = 'https://tr.designtokens.org/format/';
const PRIVATE_OR_LOCAL_HOSTNAMES = new Set(['localhost', '0.0.0.0', '::1', '[::1]', '::', '[::]']);

function normalizeHex(input: string): string {
  const trimmed = input.trim();
  const match = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(trimmed);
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
  const toByte = (v: number): string =>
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

  const hue2rgb = (p: number, q: number, t: number): number => {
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

function computeRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLin = (c: number): number => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function contrastRatio(hexA: string, hexB: string): number {
  const lA = computeRelativeLuminance(hexA);
  const lB = computeRelativeLuminance(hexB);
  return (Math.max(lA, lB) + 0.05) / (Math.min(lA, lB) + 0.05);
}

function apcaContrast(textHex: string, bgHex: string): number {
  const sRco = 0.2126729;
  const sGco = 0.7151522;
  const sBco = 0.0721750;
  const blkThrs = 0.022;
  const blkClmp = 1.414;
  const normBG = 0.56;
  const normTXT = 0.57;
  const revTXT = 0.62;
  const revBG = 0.65;
  const scaleBoW = 1.14;
  const scaleWoB = 1.14;
  const loBoWoffset = 0.027;
  const loWoBoffset = 0.027;
  const loClip = 0.1;
  const deltaYmin = 0.0005;

  const toY = (hex: string): number => {
    const { r, g, b } = hexToRgb(hex);
    const y = (r / 255) ** 2.4 * sRco + (g / 255) ** 2.4 * sGco + (b / 255) ** 2.4 * sBco;
    return y > blkThrs ? y : y + (blkThrs - y) ** blkClmp;
  };

  const yTxt = toY(textHex);
  const yBg = toY(bgHex);
  if (Math.abs(yBg - yTxt) < deltaYmin) return 0;

  let outputContrast = 0;
  if (yBg > yTxt) {
    const sapc = (yBg ** normBG - yTxt ** normTXT) * scaleBoW;
    outputContrast = sapc < loClip ? 0 : sapc - loBoWoffset;
  } else {
    const sapc = (yBg ** revBG - yTxt ** revTXT) * scaleWoB;
    outputContrast = sapc > -loClip ? 0 : sapc + loWoBoffset;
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

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  const nums = parts.map((p) => Number.parseInt(p, 10));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  const [a, b] = nums;
  return a === 127 || a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254) || a === 0;
}

function isPrivateIpv6(rawHost: string): boolean {
  const host = rawHost.replace(/^\[|\]$/g, '').toLowerCase();
  if (!host.includes(':')) return false;
  if (host === '::1' || host === '::' || host === '0:0:0:0:0:0:0:1' || host === '0:0:0:0:0:0:0:0') return true;
  const mappedMatch = host.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mappedMatch && isPrivateIpv4(mappedMatch[1])) return true;
  const mappedHexMatch = host.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/i);
  if (mappedHexMatch) {
    const hi = Number.parseInt(mappedHexMatch[1], 16);
    const lo = Number.parseInt(mappedHexMatch[2], 16);
    const ipv4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
    if (isPrivateIpv4(ipv4)) return true;
  }
  const firstSegment = host.split(':')[0];
  if (firstSegment) {
    const val = Number.parseInt(firstSegment, 16);
    if (Number.isFinite(val) && ((val & 0xfe00) === 0xfc00 || (val & 0xffc0) === 0xfe80)) return true;
  }
  return false;
}

export function validatePublicHttpUrl(rawUrl: string, { allowLocal = false }: { allowLocal?: boolean } = {}): URL {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new Error('URL must be a non-empty string.');
  }
  const parsed = new URL(rawUrl.trim());
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsupported URL protocol "${parsed.protocol}". Only http: and https: are allowed.`);
  }
  const hostname = parsed.hostname.toLowerCase();
  if (!hostname) throw new Error(`URL "${rawUrl}" is missing a hostname.`);

  if (!allowLocal) {
    if (PRIVATE_OR_LOCAL_HOSTNAMES.has(hostname) || hostname.endsWith('.localhost') || hostname.endsWith('.local')) {
      throw new Error(`Blocked local/private hostname "${hostname}" (pass allowLocal: true to override).`);
    }
    if (isPrivateIpv4(hostname) || isPrivateIpv6(hostname)) {
      throw new Error(`Blocked private/loopback IP "${hostname}" (pass allowLocal: true to override).`);
    }
  }
  return parsed;
}

async function readResponseTextWithLimit(response: Response, maxBytes: number): Promise<{ text: string; bytes: number }> {
  if (response.body && typeof response.body.getReader === 'function') {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let totalBytes = 0;
    let text = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          try {
            await reader.cancel();
          } catch {
            // Ignore cancel errors
          }
          throw new Error(`Response exceeded maxBytes limit (${maxBytes} bytes).`);
        }
        text += decoder.decode(value, { stream: true });
      }
    }
    text += decoder.decode();
    return { text, bytes: totalBytes };
  }
  const text = await response.text();
  const bytes = new TextEncoder().encode(text).byteLength;
  if (bytes > maxBytes) throw new Error(`Response exceeded maxBytes limit (${maxBytes} bytes).`);
  return { text, bytes };
}

async function fetchWithRedirectGuard(
  rawUrl: string,
  {
    allowLocal,
    fetchImpl,
    timeoutMs,
    maxRedirects = 5,
  }: { allowLocal: boolean; fetchImpl: typeof fetch; timeoutMs: number; maxRedirects?: number }
): Promise<{ response: Response; finalUrl: string }> {
  let currentUrl = validatePublicHttpUrl(rawUrl, { allowLocal }).toString();

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response: Response;
    try {
      response = await fetchImpl(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'user-agent': 'PrecisionLabUI-BrandExtractor/1.0',
          accept: 'text/html,text/css,application/xhtml+xml;q=0.9,*/*;q=0.8',
        },
      });
    } finally {
      clearTimeout(timer);
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers?.get?.('location');
      if (!location) throw new Error(`Redirect response (${response.status}) missing Location header.`);
      const nextUrl = new URL(location, currentUrl).toString();
      currentUrl = validatePublicHttpUrl(nextUrl, { allowLocal }).toString();
      continue;
    }

    return { response, finalUrl: currentUrl };
  }

  throw new Error(`Too many redirects (>${maxRedirects}) while fetching "${rawUrl}".`);
}

function extractStylesheetLinks(html: string, baseUrl: string): string[] {
  const links: string[] = [];
  const linkRegex = /<link\b([^>]*?)>/gi;
  for (const match of html.matchAll(linkRegex)) {
    const attrs = match[1];
    const relMatch = /\brel\s*=\s*["']([^"']+)["']/i.exec(attrs);
    const hrefMatch = /\bhref\s*=\s*["']([^"']+)["']/i.exec(attrs);
    if (!relMatch || !hrefMatch) continue;
    const relTokens = relMatch[1].toLowerCase().split(/\s+/);
    if (!relTokens.includes('stylesheet')) continue;
    try {
      const resolved = new URL(hrefMatch[1].trim(), baseUrl).toString();
      if (!links.includes(resolved)) links.push(resolved);
    } catch {
      // Ignore malformed stylesheet URL
    }
  }
  return links;
}

export async function fetchPublicWebSource(
  rawUrl: string,
  {
    allowLocal = false,
    fetchImpl = globalThis.fetch,
    timeoutMs = 8000,
    maxBytes = 1_000_000,
  }: { allowLocal?: boolean; fetchImpl?: typeof fetch; timeoutMs?: number; maxBytes?: number } = {}
): Promise<FetchWebSourceResult> {
  if (typeof fetchImpl !== 'function') {
    throw new Error('A valid fetch implementation is required.');
  }

  const { response, finalUrl } = await fetchWithRedirectGuard(rawUrl, { allowLocal, fetchImpl, timeoutMs });
  if (!response.ok) {
    throw new Error(`Failed to fetch "${finalUrl}": HTTP ${response.status}`);
  }

  const { text: html, bytes: htmlBytes } = await readResponseTextWithLimit(response, maxBytes);
  let remainingBytes = Math.max(0, maxBytes - htmlBytes);
  const stylesheetUrls = extractStylesheetLinks(html, finalUrl).slice(0, 3);
  const stylesheets: string[] = [];

  for (const cssUrl of stylesheetUrls) {
    if (remainingBytes <= 0) break;
    try {
      validatePublicHttpUrl(cssUrl, { allowLocal });
      const { response: cssRes } = await fetchWithRedirectGuard(cssUrl, { allowLocal, fetchImpl, timeoutMs });
      if (!cssRes.ok) continue;
      const { text: cssText, bytes: cssBytes } = await readResponseTextWithLimit(cssRes, remainingBytes);
      remainingBytes = Math.max(0, remainingBytes - cssBytes);
      stylesheets.push(cssText);
    } catch {
      // Skip blocked or oversized linked stylesheets
    }
  }

  const combinedSource =
    stylesheets.length > 0 ? `${html}\n<style>\n${stylesheets.join('\n')}\n</style>` : html;

  return { url: finalUrl, html, stylesheets, source: combinedSource };
}

interface ColorBucket {
  primary?: string;
  secondary?: string;
  surfaceCanvas?: string;
  surfaceElevated?: string;
  textPrimary?: string;
  textMuted?: string;
  borderHairline?: string;
}

function parseColor(raw?: string | null): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/!important/gi, '').trim();
  if (!cleaned || cleaned === 'transparent' || cleaned === 'inherit' || cleaned === 'initial' || cleaned === 'none') {
    return null;
  }
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(cleaned)) return normalizeHex(cleaned);

  const rgbMatch = cleaned.match(
    /^rgba?\(\s*(\d+(?:\.\d+)?)\s*[,\s]\s*(\d+(?:\.\d+)?)\s*[,\s]\s*(\d+(?:\.\d+)?)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
  );
  if (rgbMatch) {
    if (rgbMatch[4] !== undefined) {
      const alpha = rgbMatch[4].endsWith('%') ? Number.parseFloat(rgbMatch[4]) / 100 : Number.parseFloat(rgbMatch[4]);
      if (Number.isFinite(alpha) && alpha === 0) return null;
    }
    return rgbToHex(Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3]));
  }

  const hslMatch = cleaned.match(
    /^hsla?\(\s*(-?\d+(?:\.\d+)?)(?:deg)?\s*[,\s]\s*(\d+(?:\.\d+)?)%\s*[,\s]\s*(\d+(?:\.\d+)?)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
  );
  if (hslMatch) {
    return hslToHex(Number.parseFloat(hslMatch[1]), Number.parseFloat(hslMatch[2]), Number.parseFloat(hslMatch[3]));
  }

  const bareHsl = cleaned.match(/^(-?\d+(?:\.\d+)?)(?:deg)?\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%(?:\s*\/\s*[\d.]+%?)?$/i);
  if (bareHsl) {
    return hslToHex(Number.parseFloat(bareHsl[1]), Number.parseFloat(bareHsl[2]), Number.parseFloat(bareHsl[3]));
  }
  return null;
}

function splitLightDark(rawVal: string): { light: string; dark: string } | null {
  const match = /^light-dark\(\s*([\s\S]+)\s*\)$/i.exec(rawVal.trim());
  if (!match) return null;
  const inner = match[1];
  let depth = 0;
  let splitIdx = -1;
  for (let i = 0; i < inner.length; i += 1) {
    if (inner[i] === '(') depth += 1;
    else if (inner[i] === ')') depth = Math.max(0, depth - 1);
    else if (inner[i] === ',' && depth === 0) {
      splitIdx = i;
      break;
    }
  }
  if (splitIdx === -1) return null;
  return { light: inner.slice(0, splitIdx).trim(), dark: inner.slice(splitIdx + 1).trim() };
}

function parseDeclarations(blockBody: string): Record<string, string> {
  const decls: Record<string, string> = {};
  const cleaned = blockBody.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const part of cleaned.split(';')) {
    const colonIdx = part.indexOf(':');
    if (colonIdx === -1) continue;
    const prop = part.slice(0, colonIdx).trim().toLowerCase();
    const val = part.slice(colonIdx + 1).trim();
    if (prop && val) decls[prop] = val;
  }
  return decls;
}

function extractCssBlocks(cssText: string): Array<{ selector: string; decls: Record<string, string> }> {
  const blocks: Array<{ selector: string; decls: Record<string, string> }> = [];
  const cleaned = cssText.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of cleaned.matchAll(/([^{}@]+)\{([^{}]+)\}/g)) {
    blocks.push({ selector: match[1].trim(), decls: parseDeclarations(match[2]) });
  }
  return blocks;
}

function classifyFontFamily(fontValue: string, bucket: { display: string | null; sans: string | null; mono: string | null }): void {
  if (!fontValue) return;
  const lower = fontValue.toLowerCase();
  if (lower.includes('mono') || lower.includes('code') || lower.includes('consolas') || lower.includes('menlo') || lower.includes('courier')) {
    if (!bucket.mono) bucket.mono = fontValue.trim();
    return;
  }
  if (!bucket.sans) bucket.sans = fontValue.trim();
}

function parseGoogleFontFamilies(text: string, fonts: { display: string | null; sans: string | null; mono: string | null }): void {
  for (const match of text.matchAll(/fonts\.googleapis\.com\/css2?\?([^"'\s)>]+)/gi)) {
    const query = match[1].replace(/&amp;/g, '&');
    for (const famMatch of query.matchAll(/(?:^|&)family=([^&:]+)/gi)) {
      const familyName = decodeURIComponent(famMatch[1].replace(/\+/g, ' ')).trim();
      if (!familyName) continue;
      const formatted = /\s/.test(familyName) ? `'${familyName}'` : familyName;
      if (/mono|code/i.test(familyName)) {
        if (!fonts.mono) fonts.mono = `${formatted}, ui-monospace, monospace`;
      } else if (!fonts.display) {
        fonts.display = `${formatted}, system-ui, sans-serif`;
      } else if (!fonts.sans) {
        fonts.sans = `${formatted}, system-ui, sans-serif`;
      }
    }
  }
}

function parseRadiusToScale(rawRadius?: string): BrandRadiusScale | null {
  if (!rawRadius || !rawRadius.trim()) return null;
  const first = rawRadius.trim().split(/\s+/)[0];
  const pxMatch = first.match(/^(\d+(?:\.\d+)?)px$/i);
  if (pxMatch) {
    const px = Number.parseFloat(pxMatch[1]);
    return {
      sm: `${Math.max(2, Math.round(px * 0.65))}px`,
      md: `${Math.round(px)}px`,
      lg: `${Math.round(px * 1.5)}px`,
    };
  }
  const remMatch = first.match(/^(\d+(?:\.\d+)?)rem$/i);
  if (remMatch) {
    const rem = Number.parseFloat(remMatch[1]);
    return {
      sm: `${Number((rem * 0.75).toFixed(3))}rem`,
      md: `${Number(rem.toFixed(3))}rem`,
      lg: `${Number((rem * 1.5).toFixed(3))}rem`,
    };
  }
  return null;
}

function ensureWcagContrast(
  fgHex: string,
  bgHex: string,
  tokenName: string,
  repairs: ContrastRepair[],
  minRatio = 4.5
): string {
  const before = normalizeHex(fgHex);
  const bg = normalizeHex(bgHex);
  const beforeRatio = contrastRatio(before, bg);
  if (beforeRatio >= minRatio) return before;

  const isDarkBg = computeRelativeLuminance(bg) < 0.2;
  const { h, s, l } = hexToHsl(before);
  let candidate = before;
  let bestRatio = beforeRatio;

  for (let step = 1; step <= 20; step += 1) {
    const nextL = isDarkBg ? Math.min(96, l + step * 4) : Math.max(8, l - step * 4);
    const nextHex = hslToHex(h, s, nextL);
    const nextRatio = contrastRatio(nextHex, bg);
    if (nextRatio > bestRatio) {
      bestRatio = nextRatio;
      candidate = nextHex;
    }
    if (nextRatio >= minRatio) break;
  }

  if (bestRatio < minRatio) {
    candidate = isDarkBg ? '#FAFAFA' : '#09090B';
    bestRatio = contrastRatio(candidate, bg);
  }

  repairs.push({
    token: tokenName,
    background: bg,
    before,
    after: candidate,
    beforeRatio: Number(beforeRatio.toFixed(2)),
    afterRatio: Number(bestRatio.toFixed(2)),
    apcaBefore: apcaContrast(before, bg),
    apcaAfter: apcaContrast(candidate, bg),
  });

  return candidate;
}

function applyCssVarToBucket(
  varName: string,
  rawVal: string,
  lightBucket: ColorBucket,
  darkBucket: ColorBucket,
  targetMode: 'light' | 'dark'
): void {
  const ld = splitLightDark(rawVal);
  if (ld) {
    applyCssVarToBucket(varName, ld.light, lightBucket, darkBucket, 'light');
    applyCssVarToBucket(varName, ld.dark, lightBucket, darkBucket, 'dark');
    return;
  }

  const hex = parseColor(rawVal);
  if (!hex) return;
  const bucket = targetMode === 'dark' ? darkBucket : lightBucket;
  const key = varName.toLowerCase();

  if (key === '--brand-primary' || key === '--primary' || key === '--color-primary' || key === '--color-brand-primary' || key === '--accent-primary') {
    bucket.primary = hex;
  } else if (key === '--brand-secondary' || key === '--secondary' || key === '--color-secondary' || key === '--color-brand-secondary' || key === '--accent') {
    bucket.secondary = hex;
  } else if (key === '--surface-canvas' || key === '--background' || key === '--bg' || key === '--color-background') {
    bucket.surfaceCanvas = hex;
  } else if (key === '--surface-elevated' || key === '--card' || key === '--surface' || key === '--popover') {
    bucket.surfaceElevated = hex;
  } else if (key === '--text-primary' || key === '--foreground' || key === '--text' || key === '--color-foreground') {
    bucket.textPrimary = hex;
  } else if (key === '--text-muted' || key === '--muted-foreground') {
    bucket.textMuted = hex;
  } else if (key === '--border-hairline' || key === '--border') {
    bucket.borderHairline = hex;
  }
}

function isComputedStyleJson(source: unknown): source is ComputedStylesPayload | string {
  if (source && typeof source === 'object' && !Array.isArray(source)) {
    return 'body' in source || 'h1' in source || 'button' in source || 'card' in source || 'nav' in source || 'cssVars' in source;
  }
  if (typeof source === 'string' && source.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(source) as Record<string, unknown>;
      return Boolean(parsed && typeof parsed === 'object' && ('body' in parsed || 'h1' in parsed || 'button' in parsed || 'card' in parsed || 'nav' in parsed || 'cssVars' in parsed));
    } catch {
      return false;
    }
  }
  return false;
}

export function extractBrandTokensFromWebSource(
  source: string | ComputedStylesPayload | FetchWebSourceResult | { html?: string; css?: string },
  options: { brand?: string } = {}
): ExtractedBrandTokens {
  const unwrapped =
    source && typeof source === 'object' && 'source' in source && typeof source.source === 'string'
      ? source.source
      : source && typeof source === 'object' && ('html' in source || 'css' in source)
        ? `${(source as { html?: string }).html || ''}\n<style>\n${(source as { css?: string }).css || ''}\n</style>`
        : source;

  let brand = typeof options.brand === 'string' && options.brand.trim() ? options.brand.trim() : null;
  const lightVars: ColorBucket = {};
  const darkVars: ColorBucket = {};
  const fonts: { display: string | null; sans: string | null; mono: string | null } = { display: null, sans: null, mono: null };
  let radius: BrandRadiusScale | null = null;
  let hasExplicitDark = false;
  let hasExplicitLight = false;

  if (isComputedStyleJson(unwrapped)) {
    const obj: ComputedStylesPayload = typeof unwrapped === 'string' ? JSON.parse(unwrapped) : unwrapped;
    if (!brand && typeof obj.brand === 'string' && obj.brand.trim()) brand = obj.brand.trim();
    if (!brand && typeof obj.title === 'string' && obj.title.trim()) brand = obj.title.trim();

    if (obj.cssVars && typeof obj.cssVars === 'object') {
      for (const [k, v] of Object.entries(obj.cssVars)) {
        if (typeof v === 'string') {
          applyCssVarToBucket(k.startsWith('--') ? k : `--${k}`, v, lightVars, darkVars, 'light');
        }
      }
    }

    const bodyBg = parseColor(obj.body?.backgroundColor || obj.body?.background);
    const bodyColor = parseColor(obj.body?.color);
    const isDarkBody = bodyBg ? computeRelativeLuminance(bodyBg) < 0.2 : false;
    const targetBucket = isDarkBody ? darkVars : lightVars;
    if (isDarkBody) hasExplicitDark = true;
    else if (bodyBg) hasExplicitLight = true;

    if (bodyBg && !targetBucket.surfaceCanvas) targetBucket.surfaceCanvas = bodyBg;
    if (bodyColor && !targetBucket.textPrimary) targetBucket.textPrimary = bodyColor;

    const cardBg = parseColor(obj.card?.backgroundColor || obj.card?.background);
    const cardBorder = parseColor(obj.card?.borderColor);
    if (cardBg && !targetBucket.surfaceElevated) targetBucket.surfaceElevated = cardBg;
    if (cardBorder && !targetBucket.borderHairline) targetBucket.borderHairline = cardBorder;

    const btnBg = parseColor(obj.button?.backgroundColor || obj.button?.background);
    if (btnBg && !targetBucket.primary) targetBucket.primary = btnBg;

    const navAccent = parseColor(obj.nav?.color || obj.h1?.color);
    if (navAccent && !targetBucket.secondary && navAccent !== targetBucket.primary) {
      targetBucket.secondary = navAccent;
    }

    if (obj.h1?.fontFamily) fonts.display = String(obj.h1.fontFamily).trim();
    if (obj.body?.fontFamily) classifyFontFamily(String(obj.body.fontFamily), fonts);
    radius = parseRadiusToScale(obj.button?.borderRadius) || parseRadiusToScale(obj.card?.borderRadius) || radius;
  } else {
    const rawText = typeof unwrapped === 'string' ? unwrapped : '';
    if (!rawText.trim()) {
      throw new Error('Web source must be a non-empty HTML, CSS, or computed-styles JSON input.');
    }

    if (!brand) {
      const ogMatch =
        rawText.match(/<meta\b[^>]*property\s*=\s*["']og:site_name["'][^>]*content\s*=\s*["']([^"']+)["']/i) ||
        rawText.match(/<meta\b[^>]*content\s*=\s*["']([^"']+)["'][^>]*property\s*=\s*["']og:site_name["']/i);
      const titleMatch = rawText.match(/<title[^>]*>([^<]+)<\/title>/i);
      const rawTitle = ogMatch?.[1] || titleMatch?.[1] || '';
      if (rawTitle.trim()) brand = rawTitle.trim().split(/\s+[|\-–—]\s+/)[0].trim();
    }

    const themeColorMatch =
      rawText.match(/<meta\b[^>]*name\s*=\s*["']theme-color["'][^>]*content\s*=\s*["']([^"']+)["']/i) ||
      rawText.match(/<meta\b[^>]*content\s*=\s*["']([^"']+)["'][^>]*name\s*=\s*["']theme-color["']/i);
    if (themeColorMatch) {
      const themeHex = parseColor(themeColorMatch[1]);
      if (themeHex) lightVars.primary = lightVars.primary || themeHex;
    }

    parseGoogleFontFamilies(rawText, fonts);

    const styleChunks: string[] = [];
    for (const m of rawText.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
      styleChunks.push(m[1]);
    }
    const cssText = styleChunks.length > 0 ? styleChunks.join('\n') : rawText;

    for (const { selector, decls } of extractCssBlocks(cssText)) {
      const darkSel = /(?:^|[\s,])(?:\.dark|\[data-theme=["']?dark["']?\]|:root\.dark)\b/i.test(selector);
      const lightSel = /(?:^|[\s,])(?:\.light|\[data-theme=["']?light["']?\]|:root\.light)\b/i.test(selector);
      if (darkSel) hasExplicitDark = true;
      if (lightSel) hasExplicitLight = true;

      for (const [prop, val] of Object.entries(decls)) {
        if (prop.startsWith('--')) {
          if (val.toLowerCase().includes('light-dark(')) {
            hasExplicitLight = true;
            hasExplicitDark = true;
          }
          applyCssVarToBucket(prop, val, lightVars, darkVars, darkSel ? 'dark' : 'light');
          if ((prop === '--radius' || prop === '--radius-md') && !radius) {
            radius = parseRadiusToScale(val);
          }
        }
      }

      const selLower = selector.toLowerCase();
      const targetBucket = darkSel ? darkVars : lightVars;

      if (/(?:^|[\s,])(?::root|html|body)\b/i.test(selector) || /\bmain\b/.test(selLower)) {
        const bg = parseColor(decls['background-color'] || decls.background);
        const fg = parseColor(decls.color);
        if (bg) {
          if (!darkSel && !lightSel && computeRelativeLuminance(bg) < 0.2) {
            hasExplicitDark = true;
            darkVars.surfaceCanvas = darkVars.surfaceCanvas || bg;
            if (fg) darkVars.textPrimary = darkVars.textPrimary || fg;
          } else {
            if (!darkSel && !lightSel) hasExplicitLight = true;
            targetBucket.surfaceCanvas = targetBucket.surfaceCanvas || bg;
            if (fg) targetBucket.textPrimary = targetBucket.textPrimary || fg;
          }
        } else if (fg && !targetBucket.textPrimary) {
          targetBucket.textPrimary = fg;
        }
        if (decls['font-family']) classifyFontFamily(decls['font-family'], fonts);
      }

      if (/\bh1\b/.test(selLower) && decls['font-family'] && !fonts.display) {
        fonts.display = decls['font-family'].trim();
      }
      if (/(?:button|\.btn|\[class\*=["']?btn["']?\])/.test(selLower)) {
        const btnBg = parseColor(decls['background-color'] || decls.background);
        if (btnBg && !targetBucket.primary) targetBucket.primary = btnBg;
        if (!radius && decls['border-radius']) radius = parseRadiusToScale(decls['border-radius']);
      }
      if (/\ba\b/.test(selLower)) {
        const linkColor = parseColor(decls.color);
        if (linkColor && !targetBucket.secondary && linkColor !== targetBucket.primary) {
          targetBucket.secondary = linkColor;
        }
      }
      if (/\.card\b/.test(selLower)) {
        const cardBg = parseColor(decls['background-color'] || decls.background);
        const cardBorder = parseColor(decls['border-color'] || decls.border);
        if (cardBg && !targetBucket.surfaceElevated) targetBucket.surfaceElevated = cardBg;
        if (cardBorder && !targetBucket.borderHairline) targetBucket.borderHairline = cardBorder;
        if (!radius && decls['border-radius']) radius = parseRadiusToScale(decls['border-radius']);
      }
    }
  }

  const hasLightCanvas = Boolean(lightVars.surfaceCanvas && computeRelativeLuminance(lightVars.surfaceCanvas) >= 0.2);
  const hasLightTokens = hasExplicitLight || hasLightCanvas;
  const hasDarkTokens = hasExplicitDark || Object.keys(darkVars).length > 0;

  let polarity: BrandPolarity = 'light-only';
  if (hasDarkTokens && hasLightTokens) polarity = 'dual';
  else if (hasDarkTokens) polarity = 'dark-only';

  const contrastRepairs: ContrastRepair[] = [];
  let surfaceCanvas = lightVars.surfaceCanvas || '#FFFFFF';
  let surfaceElevated = lightVars.surfaceElevated || '#F4F4F5';
  let textPrimary = lightVars.textPrimary || '#09090B';
  let textMuted = lightVars.textMuted || '#52525B';
  let borderHairline = lightVars.borderHairline || '#E4E4E7';

  const primary = lightVars.primary || darkVars.primary || '#0069FF';
  const secondary = lightVars.secondary || darkVars.secondary || '#047857';

  const darkCanvas = darkVars.surfaceCanvas || '#09090B';
  const darkElevated = darkVars.surfaceElevated || (polarity === 'dark-only' ? lightVars.surfaceElevated : undefined) || '#111114';
  let darkTextPrimary = darkVars.textPrimary || '#FAFAFA';
  let darkTextMuted = darkVars.textMuted || (polarity === 'dark-only' ? lightVars.textMuted : undefined) || '#A1A1AA';
  const darkBorder = darkVars.borderHairline || (polarity === 'dark-only' ? lightVars.borderHairline : undefined) || '#27272A';

  let primaryDark = darkVars.primary || (polarity === 'dark-only' ? lightVars.primary : undefined) || liftForDarkMode(primary);
  const secondaryDark = darkVars.secondary || (polarity === 'dark-only' ? lightVars.secondary : undefined) || liftForDarkMode(secondary);

  if (polarity === 'dark-only') {
    surfaceCanvas = darkCanvas;
    surfaceElevated = darkElevated;
    textPrimary = darkTextPrimary;
    textMuted = darkTextMuted;
    borderHairline = darkBorder;
  }

  if (polarity !== 'dark-only') {
    textPrimary = ensureWcagContrast(textPrimary, surfaceCanvas, 'light.textPrimary', contrastRepairs);
    textMuted = ensureWcagContrast(textMuted, surfaceCanvas, 'light.textMuted', contrastRepairs);
  }
  if (polarity !== 'light-only') {
    darkTextPrimary = ensureWcagContrast(darkTextPrimary, darkCanvas, 'dark.textPrimary', contrastRepairs);
    darkTextMuted = ensureWcagContrast(darkTextMuted, darkCanvas, 'dark.textMuted', contrastRepairs);
    primaryDark = ensureWcagContrast(primaryDark, darkCanvas, 'dark.primary', contrastRepairs);
    if (polarity === 'dark-only') {
      textPrimary = darkTextPrimary;
      textMuted = darkTextMuted;
    }
  }

  const resolvedFonts: BrandFontScale = {
    display: fonts.display || fonts.sans || "'Inter', system-ui, sans-serif",
    sans: fonts.sans || fonts.display || "'Inter', system-ui, sans-serif",
    mono: fonts.mono || "'JetBrains Mono', ui-monospace, monospace",
  };
  const resolvedRadius: BrandRadiusScale = radius || { sm: '0.375rem', md: '0.5rem', lg: '0.75rem' };

  const primaryForeground = pickReadableForeground(primary);
  const secondaryForeground = pickReadableForeground(secondary);
  const primaryDarkForeground = pickReadableForeground(primaryDark);
  const secondaryDarkForeground = pickReadableForeground(secondaryDark);
  const onBrandGradient = pickGradientForeground(primary, secondary);
  const onBrandGradientDark = pickGradientForeground(primaryDark, secondaryDark);

  const activeBg = polarity === 'dark-only' ? darkCanvas : surfaceCanvas;
  const activeFg = polarity === 'dark-only' ? darkTextPrimary : textPrimary;
  const activePrimary = polarity === 'dark-only' ? primaryDark : primary;
  const activePrimaryFg = polarity === 'dark-only' ? primaryDarkForeground : primaryForeground;

  const tokens = {
    brand: brand || 'Extracted Brand',
    polarity,
    primary,
    secondary,
    primaryDark,
    secondaryDark,
    primaryForeground,
    secondaryForeground,
    primaryDarkForeground,
    secondaryDarkForeground,
    onBrandGradient,
    onBrandGradientDark,
    contrast: {
      textOnCanvas: {
        wcag: Number(contrastRatio(activeFg, activeBg).toFixed(2)),
        apca: apcaContrast(activeFg, activeBg),
      },
      foregroundOnPrimary: {
        wcag: Number(contrastRatio(activePrimaryFg, activePrimary).toFixed(2)),
        apca: apcaContrast(activePrimaryFg, activePrimary),
      },
    },
    light: {
      canvas: lightVars.surfaceCanvas || '#FFFFFF',
      elevated: lightVars.surfaceElevated || '#F4F4F5',
      muted: '#E4E4E7',
      text: polarity === 'dark-only' ? '#09090B' : textPrimary,
      textMuted: polarity === 'dark-only' ? '#52525B' : textMuted,
      border: lightVars.borderHairline || '#E4E4E7',
      brandPrimary: primary,
      brandSecondary: secondary,
      brandForeground: primaryForeground,
      onBrandGradient,
    },
    dark: {
      canvas: darkCanvas,
      elevated: darkElevated,
      muted: '#18181B',
      text: darkTextPrimary,
      textMuted: darkTextMuted,
      border: darkBorder,
      brandPrimary: primaryDark,
      brandSecondary: secondaryDark,
      brandForeground: primaryDarkForeground,
      onBrandGradient: onBrandGradientDark,
    },
  };

  const dtcgTokens = {
    $schema: DTCG_SCHEMA_URL,
    $description: `${tokens.brand} — Extracted W3C DTCG 2025.10 Design Tokens`,
    color: {
      ...(polarity !== 'dark-only'
        ? {
            light: {
              canvas: { $value: tokens.light.canvas, $type: 'color' },
              elevated: { $value: tokens.light.elevated, $type: 'color' },
              muted: { $value: tokens.light.muted, $type: 'color' },
              text: { $value: tokens.light.text, $type: 'color' },
              border: { $value: tokens.light.border, $type: 'color' },
              brandPrimary: { $value: primary, $type: 'color' },
              brandSecondary: { $value: secondary, $type: 'color' },
              brandForeground: { $value: primaryForeground, $type: 'color' },
              onBrandGradient: { $value: onBrandGradient, $type: 'color' },
            },
          }
        : {}),
      ...(polarity !== 'light-only'
        ? {
            dark: {
              canvas: { $value: tokens.dark.canvas, $type: 'color' },
              elevated: { $value: tokens.dark.elevated, $type: 'color' },
              muted: { $value: tokens.dark.muted, $type: 'color' },
              text: { $value: tokens.dark.text, $type: 'color' },
              border: { $value: tokens.dark.border, $type: 'color' },
              brandPrimary: { $value: primaryDark, $type: 'color' },
              brandSecondary: { $value: secondaryDark, $type: 'color' },
              brandForeground: { $value: primaryDarkForeground, $type: 'color' },
              onBrandGradient: { $value: onBrandGradientDark, $type: 'color' },
            },
          }
        : {}),
    },
    radius: {
      sm: { $value: resolvedRadius.sm, $type: 'dimension' },
      md: { $value: resolvedRadius.md, $type: 'dimension' },
      lg: { $value: resolvedRadius.lg, $type: 'dimension' },
    },
    typography: {
      display: { $value: resolvedFonts.display, $type: 'fontFamily' },
      body: { $value: resolvedFonts.sans, $type: 'fontFamily' },
      mono: { $value: resolvedFonts.mono, $type: 'fontFamily' },
    },
  };

  return {
    brand: tokens.brand,
    polarity,
    primary,
    secondary,
    primaryDark,
    secondaryDark,
    surfaceCanvas,
    surfaceElevated,
    textPrimary,
    textMuted,
    borderHairline,
    fonts: resolvedFonts,
    radius: resolvedRadius,
    contrastRepairs,
    tokens,
    dtcgTokens,
  };
}
