import fs from 'node:fs';
import path from 'node:path';
import { isMainModule } from './is-main-module.mjs';
import { compileDtcgTokens } from './dtcg-compiler.mjs';
import {
  normalizeHex,
  hexToRgb,
  rgbToHex,
  hexToHsl,
  hslToHex,
  contrastRatio,
  apcaContrast,
  pickReadableForeground,
  pickGradientForeground,
  liftForDarkMode,
} from './init-tokens.mjs';

const DTCG_SCHEMA_URL = 'https://tr.designtokens.org/format/';

const PRIVATE_OR_LOCAL_HOSTNAMES = new Set(['localhost', '0.0.0.0', '::1', '[::1]', '::', '[::]']);

function isPrivateIpv4(ip) {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  const nums = parts.map((p) => Number.parseInt(p, 10));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  const [a, b] = nums;
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 10) return true; // 10.0.0.0/8 private
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 private
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 private
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local
  if (a === 0) return true; // 0.0.0.0/8
  return false;
}

function isPrivateIpv6(rawHost) {
  const host = rawHost.replace(/^\[|\]$/g, '').toLowerCase();
  if (!host.includes(':')) return false;
  if (host === '::1' || host === '::' || host === '0:0:0:0:0:0:0:1' || host === '0:0:0:0:0:0:0:0') {
    return true;
  }
  const mappedMatch = host.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mappedMatch && isPrivateIpv4(mappedMatch[1])) {
    return true;
  }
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
    if (Number.isFinite(val)) {
      // fc00::/7 (unique local: fc00..fdff)
      if ((val & 0xfe00) === 0xfc00) return true;
      // fe80::/10 (link-local: fe80..febf)
      if ((val & 0xffc0) === 0xfe80) return true;
    }
  }
  return false;
}

/**
 * Validate that a URL uses http:/https: and does not target localhost, .local,
 * or private/loopback/link-local IPv4/IPv6 ranges unless `allowLocal` is true.
 */
export function validatePublicHttpUrl(rawUrl, { allowLocal = false } = {}) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new Error('URL must be a non-empty string.');
  }
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch (err) {
    throw new Error(`Invalid URL "${rawUrl}": ${err.message}`);
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsupported URL protocol "${parsed.protocol}". Only http: and https: are allowed.`);
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname) {
    throw new Error(`URL "${rawUrl}" is missing a hostname.`);
  }

  if (!allowLocal) {
    if (
      PRIVATE_OR_LOCAL_HOSTNAMES.has(hostname) ||
      hostname.endsWith('.localhost') ||
      hostname.endsWith('.local')
    ) {
      throw new Error(`Blocked local/private hostname "${hostname}" (pass allowLocal: true to override).`);
    }
    if (isPrivateIpv4(hostname) || isPrivateIpv6(hostname)) {
      throw new Error(`Blocked private/loopback IP "${hostname}" (pass allowLocal: true to override).`);
    }
  }

  return parsed;
}

async function readResponseTextWithLimit(response, maxBytes) {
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
  if (bytes > maxBytes) {
    throw new Error(`Response exceeded maxBytes limit (${maxBytes} bytes).`);
  }
  return { text, bytes };
}

async function fetchWithRedirectGuard(rawUrl, { allowLocal, fetchImpl, timeoutMs, maxRedirects = 5 }) {
  let currentUrl = validatePublicHttpUrl(rawUrl, { allowLocal }).toString();

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response;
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
      if (!location) {
        throw new Error(`Redirect response (${response.status}) missing Location header.`);
      }
      const nextUrl = new URL(location, currentUrl).toString();
      currentUrl = validatePublicHttpUrl(nextUrl, { allowLocal }).toString();
      continue;
    }

    return { response, finalUrl: currentUrl };
  }

  throw new Error(`Too many redirects (>${maxRedirects}) while fetching "${rawUrl}".`);
}

function extractStylesheetLinks(html, baseUrl) {
  const links = [];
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
      if (!links.includes(resolved)) {
        links.push(resolved);
      }
    } catch {
      // Ignore malformed stylesheet URL
    }
  }
  return links;
}

/**
 * Fetch a public HTML/CSS web source with SSRF validation, redirect checks,
 * timeout, and byte budget across the HTML document and up to 3 linked stylesheets.
 */
export async function fetchPublicWebSource(
  rawUrl,
  { allowLocal = false, fetchImpl = globalThis.fetch, timeoutMs = 8000, maxBytes = 1_000_000 } = {}
) {
  if (typeof fetchImpl !== 'function') {
    throw new Error('A valid fetch implementation is required.');
  }

  const { response, finalUrl } = await fetchWithRedirectGuard(rawUrl, {
    allowLocal,
    fetchImpl,
    timeoutMs,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch "${finalUrl}": HTTP ${response.status}`);
  }

  const { text: html, bytes: htmlBytes } = await readResponseTextWithLimit(response, maxBytes);
  let remainingBytes = Math.max(0, maxBytes - htmlBytes);
  const stylesheetUrls = extractStylesheetLinks(html, finalUrl).slice(0, 3);
  const stylesheets = [];

  for (const cssUrl of stylesheetUrls) {
    if (remainingBytes <= 0) break;
    try {
      validatePublicHttpUrl(cssUrl, { allowLocal });
      const { response: cssRes } = await fetchWithRedirectGuard(cssUrl, {
        allowLocal,
        fetchImpl,
        timeoutMs,
      });
      if (!cssRes.ok) continue;
      const { text: cssText, bytes: cssBytes } = await readResponseTextWithLimit(
        cssRes,
        remainingBytes
      );
      remainingBytes = Math.max(0, remainingBytes - cssBytes);
      stylesheets.push(cssText);
    } catch {
      // Skip blocked or oversized linked stylesheets without failing the whole extraction
    }
  }

  const combinedSource =
    stylesheets.length > 0 ? `${html}\n<style>\n${stylesheets.join('\n')}\n</style>` : html;

  return {
    url: finalUrl,
    html,
    stylesheets,
    source: combinedSource,
  };
}

function parseColor(raw) {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/!important/gi, '').trim();
  if (!cleaned || cleaned === 'transparent' || cleaned === 'inherit' || cleaned === 'initial' || cleaned === 'none') {
    return null;
  }

  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(cleaned)) {
    return normalizeHex(cleaned);
  }

  const rgbMatch = cleaned.match(
    /^rgba?\(\s*(\d+(?:\.\d+)?)\s*[,\s]\s*(\d+(?:\.\d+)?)\s*[,\s]\s*(\d+(?:\.\d+)?)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
  );
  if (rgbMatch) {
    if (rgbMatch[4] !== undefined) {
      const alpha = rgbMatch[4].endsWith('%')
        ? Number.parseFloat(rgbMatch[4]) / 100
        : Number.parseFloat(rgbMatch[4]);
      if (Number.isFinite(alpha) && alpha === 0) return null;
    }
    return rgbToHex(Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3]));
  }

  const hslMatch = cleaned.match(
    /^hsla?\(\s*(-?\d+(?:\.\d+)?)(?:deg)?\s*[,\s]\s*(\d+(?:\.\d+)?)%\s*[,\s]\s*(\d+(?:\.\d+)?)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
  );
  if (hslMatch) {
    return hslToHex(
      Number.parseFloat(hslMatch[1]),
      Number.parseFloat(hslMatch[2]),
      Number.parseFloat(hslMatch[3])
    );
  }

  const bareHsl = cleaned.match(
    /^(-?\d+(?:\.\d+)?)(?:deg)?\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%(?:\s*\/\s*[\d.]+%?)?$/i
  );
  if (bareHsl) {
    return hslToHex(
      Number.parseFloat(bareHsl[1]),
      Number.parseFloat(bareHsl[2]),
      Number.parseFloat(bareHsl[3])
    );
  }

  return null;
}

function splitLightDark(rawVal) {
  if (typeof rawVal !== 'string') return null;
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
  return {
    light: inner.slice(0, splitIdx).trim(),
    dark: inner.slice(splitIdx + 1).trim(),
  };
}

function parseDeclarations(blockBody) {
  const decls = {};
  const cleaned = blockBody.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const part of cleaned.split(';')) {
    const colonIdx = part.indexOf(':');
    if (colonIdx === -1) continue;
    const prop = part.slice(0, colonIdx).trim().toLowerCase();
    const val = part.slice(colonIdx + 1).trim();
    if (prop && val) {
      decls[prop] = val;
    }
  }
  return decls;
}

function extractCssBlocks(cssText) {
  const blocks = [];
  const cleaned = cssText.replace(/\/\*[\s\S]*?\*\//g, '');
  const ruleRegex = /([^{}@]+)\{([^{}]+)\}/g;
  for (const match of cleaned.matchAll(ruleRegex)) {
    const selector = match[1].trim();
    const decls = parseDeclarations(match[2]);
    blocks.push({ selector, decls });
  }
  return blocks;
}

function classifyFontFamily(fontValue, bucket) {
  if (!fontValue || typeof fontValue !== 'string') return;
  const lower = fontValue.toLowerCase();
  if (
    lower.includes('mono') ||
    lower.includes('code') ||
    lower.includes('consolas') ||
    lower.includes('menlo') ||
    lower.includes('courier')
  ) {
    if (!bucket.mono) bucket.mono = fontValue.trim();
    return;
  }
  if (!bucket.sans) bucket.sans = fontValue.trim();
}

function parseGoogleFontFamilies(text, fonts) {
  const gfRegex = /fonts\.googleapis\.com\/css2?\?([^"'\s)>]+)/gi;
  for (const match of text.matchAll(gfRegex)) {
    const query = match[1].replace(/&amp;/g, '&');
    const famRegex = /(?:^|&)family=([^&:]+)/gi;
    for (const famMatch of query.matchAll(famRegex)) {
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

function parseRadiusToScale(rawRadius) {
  if (typeof rawRadius !== 'string' || !rawRadius.trim()) return null;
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

function computeRelativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const toLin = (c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function ensureWcagContrast(fgHex, bgHex, tokenName, repairs, minRatio = 4.5) {
  const before = normalizeHex(fgHex);
  const bg = normalizeHex(bgHex);
  const beforeRatio = contrastRatio(before, bg);
  if (beforeRatio >= minRatio) {
    return before;
  }

  const bgLum = computeRelativeLuminance(bg);
  const isDarkBg = bgLum < 0.2;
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
    if (nextRatio >= minRatio) {
      break;
    }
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

function isDarkSelector(selector) {
  return /(?:^|[\s,])(?:\.dark|\[data-theme=["']?dark["']?\]|:root\.dark)\b/i.test(selector);
}

function isLightSelector(selector) {
  return /(?:^|[\s,])(?:\.light|\[data-theme=["']?light["']?\]|:root\.light)\b/i.test(selector);
}

function isRootSelector(selector) {
  return /(?:^|[\s,])(?::root|html|body)\b/i.test(selector);
}

function applyCssVarToBucket(varName, rawVal, lightBucket, darkBucket, targetMode) {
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

function isComputedStyleJson(source) {
  if (source && typeof source === 'object' && !Array.isArray(source)) {
    return (
      'body' in source ||
      'h1' in source ||
      'button' in source ||
      'card' in source ||
      'nav' in source ||
      'cssVars' in source
    );
  }
  if (typeof source === 'string' && source.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(source);
      return Boolean(
        parsed &&
          typeof parsed === 'object' &&
          ('body' in parsed || 'h1' in parsed || 'button' in parsed || 'card' in parsed || 'nav' in parsed || 'cssVars' in parsed)
      );
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Extract brand tokens from an HTML string, CSS string, or DevTools computed-styles JSON,
 * infer polarity, verify WCAG AA + APCA contrast, and auto-repair < 4.5:1 pairs.
 */
export function extractBrandTokensFromWebSource(source, options = {}) {
  const unwrapped =
    source && typeof source === 'object' && typeof source.source === 'string'
      ? source.source
      : source && typeof source === 'object' && (typeof source.html === 'string' || typeof source.css === 'string')
        ? `${source.html || ''}\n<style>\n${source.css || ''}\n</style>`
        : source;

  let brand = typeof options.brand === 'string' && options.brand.trim() ? options.brand.trim() : null;
  const lightVars = {};
  const darkVars = {};
  const fonts = { display: null, sans: null, mono: null };
  let radius = null;
  let hasExplicitDark = false;
  let hasExplicitLight = false;

  if (isComputedStyleJson(unwrapped)) {
    const obj = typeof unwrapped === 'string' ? JSON.parse(unwrapped) : unwrapped;
    if (!brand && typeof obj.brand === 'string' && obj.brand.trim()) {
      brand = obj.brand.trim();
    }
    if (!brand && typeof obj.title === 'string' && obj.title.trim()) {
      brand = obj.title.trim();
    }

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
    radius =
      parseRadiusToScale(obj.button?.borderRadius) ||
      parseRadiusToScale(obj.card?.borderRadius) ||
      radius;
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
      if (rawTitle.trim()) {
        brand = rawTitle.trim().split(/\s+[|\-–—]\s+/)[0].trim();
      }
    }

    const themeColorMatch =
      rawText.match(/<meta\b[^>]*name\s*=\s*["']theme-color["'][^>]*content\s*=\s*["']([^"']+)["']/i) ||
      rawText.match(/<meta\b[^>]*content\s*=\s*["']([^"']+)["'][^>]*name\s*=\s*["']theme-color["']/i);
    if (themeColorMatch) {
      const themeHex = parseColor(themeColorMatch[1]);
      if (themeHex) {
        lightVars.primary = lightVars.primary || themeHex;
      }
    }

    parseGoogleFontFamilies(rawText, fonts);

    const styleChunks = [];
    const styleTagRegex = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
    for (const m of rawText.matchAll(styleTagRegex)) {
      styleChunks.push(m[1]);
    }
    const cssText = styleChunks.length > 0 ? styleChunks.join('\n') : rawText;

    const blocks = extractCssBlocks(cssText);
    for (const { selector, decls } of blocks) {
      const darkSel = isDarkSelector(selector);
      const lightSel = isLightSelector(selector);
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

      if (isRootSelector(selector) || /\bmain\b/.test(selLower)) {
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
        if (decls['font-family']) {
          classifyFontFamily(decls['font-family'], fonts);
        }
      }

      if (/\bh1\b/.test(selLower) && decls['font-family'] && !fonts.display) {
        fonts.display = decls['font-family'].trim();
      }

      if (/(?:button|\.btn|\[class\*=["']?btn["']?\])/.test(selLower)) {
        const btnBg = parseColor(decls['background-color'] || decls.background);
        if (btnBg && !targetBucket.primary) targetBucket.primary = btnBg;
        if (!radius && decls['border-radius']) {
          radius = parseRadiusToScale(decls['border-radius']);
        }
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
        if (!radius && decls['border-radius']) {
          radius = parseRadiusToScale(decls['border-radius']);
        }
      }
    }
  }

  const hasLightCanvas = Boolean(lightVars.surfaceCanvas && computeRelativeLuminance(lightVars.surfaceCanvas) >= 0.2);
  const hasLightTokens = hasExplicitLight || hasLightCanvas;
  const hasDarkTokens = hasExplicitDark || Object.keys(darkVars).length > 0;

  let polarity = 'light-only';
  if (hasDarkTokens && hasLightTokens) {
    polarity = 'dual';
  } else if (hasDarkTokens) {
    polarity = 'dark-only';
  }

  const contrastRepairs = [];

  let surfaceCanvas = lightVars.surfaceCanvas || '#FFFFFF';
  let surfaceElevated = lightVars.surfaceElevated || '#F4F4F5';
  let textPrimary = lightVars.textPrimary || '#09090B';
  let textMuted = lightVars.textMuted || '#52525B';
  let borderHairline = lightVars.borderHairline || '#E4E4E7';

  let primary = lightVars.primary || darkVars.primary || '#0069FF';
  let secondary = lightVars.secondary || darkVars.secondary || '#047857';

  let darkCanvas = darkVars.surfaceCanvas || '#09090B';
  let darkElevated =
    darkVars.surfaceElevated || (polarity === 'dark-only' ? lightVars.surfaceElevated : null) || '#111114';
  let darkTextPrimary = darkVars.textPrimary || '#FAFAFA';
  let darkTextMuted = darkVars.textMuted || (polarity === 'dark-only' ? lightVars.textMuted : null) || '#A1A1AA';
  let darkBorder =
    darkVars.borderHairline || (polarity === 'dark-only' ? lightVars.borderHairline : null) || '#27272A';

  let primaryDark = darkVars.primary || (polarity === 'dark-only' ? lightVars.primary : null) || liftForDarkMode(primary);
  let secondaryDark =
    darkVars.secondary || (polarity === 'dark-only' ? lightVars.secondary : null) || liftForDarkMode(secondary);

  if (polarity === 'dark-only') {
    surfaceCanvas = darkCanvas;
    surfaceElevated = darkElevated;
    textPrimary = darkTextPrimary;
    textMuted = darkTextMuted;
    borderHairline = darkBorder;
  }

  // Verify and auto-repair WCAG AA contrast (< 4.5:1)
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

  const resolvedFonts = {
    display: fonts.display || fonts.sans || "'Inter', system-ui, sans-serif",
    sans: fonts.sans || fonts.display || "'Inter', system-ui, sans-serif",
    mono: fonts.mono || "'JetBrains Mono', ui-monospace, monospace",
  };
  const resolvedRadius = radius || { sm: '0.375rem', md: '0.5rem', lg: '0.75rem' };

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

export const VALID_BRAND_OUTPUT_FORMATS = ['json', 'dtcg', 'css', 'design-md'];

export function printBrandExtractorHelp() {
  process.stdout.write(`Usage: brand-extractor.mjs (--from-url <url> | --file <path>) [options]

Extract brand design tokens from a public website URL or local HTML/CSS/computed-styles JSON file.

Options:
  --from-url <url>                      Fetch public http(s) URL (SSRF-guarded)
  --file <path>                         Read local HTML, CSS, or computed-styles JSON file
  --brand <name>                        Override detected brand name
  --format <json|dtcg|css|design-md>    Output format (default: json)
  --allow-local                         Allow localhost / private IP URLs with --from-url
  --out <path>                          Write output to file path instead of stdout
  -h, --help                            Show this help message
`);
}

export function parseBrandExtractorArgs(argv = []) {
  const opts = {
    fromUrl: null,
    file: null,
    brand: undefined,
    format: 'json',
    allowLocal: false,
    out: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--allow-local') {
      opts.allowLocal = true;
    } else if (
      arg === '--from-url' ||
      arg === '--file' ||
      arg === '--brand' ||
      arg === '--format' ||
      arg === '--out'
    ) {
      const val = argv[i + 1];
      if (!val || val.startsWith('--') || !val.trim()) {
        throw new Error(`Missing value for ${arg}`);
      }
      if (arg === '--from-url') {
        opts.fromUrl = val.trim();
      } else if (arg === '--file') {
        opts.file = val;
      } else if (arg === '--brand') {
        opts.brand = val.trim();
      } else if (arg === '--format') {
        if (!VALID_BRAND_OUTPUT_FORMATS.includes(val)) {
          throw new Error(
            `Invalid --format "${val}". Expected: ${VALID_BRAND_OUTPUT_FORMATS.join(', ')}`
          );
        }
        opts.format = val;
      } else if (arg === '--out') {
        opts.out = val;
      }
      i += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return opts;
}

export async function runBrandExtractorCli(argv = process.argv.slice(2), deps = {}) {
  let opts;
  try {
    opts = parseBrandExtractorArgs(argv);
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    return { exitCode: 1 };
  }

  if (opts.help) {
    printBrandExtractorHelp();
    return { exitCode: 0, help: true };
  }

  if (!opts.fromUrl && !opts.file) {
    process.stderr.write('Error: Specify either --from-url <url> or --file <path>.\n');
    return { exitCode: 1 };
  }
  if (opts.fromUrl && opts.file) {
    process.stderr.write('Error: Specify only one of --from-url or --file.\n');
    return { exitCode: 1 };
  }

  let extracted;
  try {
    let source;
    if (opts.fromUrl) {
      source = await fetchPublicWebSource(opts.fromUrl, {
        allowLocal: opts.allowLocal,
        fetchImpl: deps.fetchImpl,
      });
    } else {
      const resolvedFile = path.resolve(process.cwd(), opts.file);
      source = fs.readFileSync(resolvedFile, 'utf8');
    }
    extracted = extractBrandTokensFromWebSource(source, {
      brand: opts.brand,
    });
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    return { exitCode: 1 };
  }

  let output;
  if (opts.format === 'dtcg') {
    output = `${JSON.stringify(extracted.dtcgTokens, null, 2)}\n`;
  } else if (opts.format === 'css' || opts.format === 'design-md') {
    const compiled = compileDtcgTokens({
      inputFormat: 'dtcg',
      content: extracted.dtcgTokens,
      brand: extracted.brand,
      outputFormats: [opts.format],
    });
    const compiledText = opts.format === 'css' ? compiled.outputs.css : compiled.outputs.designMd;
    output = `${compiledText}\n`;
  } else {
    output = `${JSON.stringify(extracted, null, 2)}\n`;
  }

  if (opts.out) {
    const outPath = path.resolve(process.cwd(), opts.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, output, 'utf8');
  } else {
    process.stdout.write(output);
  }

  return { exitCode: 0, extracted, output };
}

if (isMainModule(import.meta.url)) {
  const res = await runBrandExtractorCli();
  if (res.exitCode !== 0) {
    process.exitCode = res.exitCode;
  }
}
