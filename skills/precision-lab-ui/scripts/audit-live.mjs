#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { isMainModule } from './is-main-module.mjs';
import { PRESETS, resolveTokens } from './init-tokens.mjs';
import { REPAIR_AGENT_HEADERS } from './ux-heuristics.mjs';

export const LIVE_RULE_SEVERITY = {
  'horizontal-overflow': 'error',
  'ios-input-zoom': 'error',
  'touch-target-40': 'error',
  'touch-target-44': 'warn',
  'theme-polarity': 'error',
  'reduced-motion-guard': 'warn',
  'page-error': 'error',
  'hydration-error': 'error',
  'broken-image': 'error',
  'fixed-overlap': 'error',
  'accent-contrast-aa': 'error',
  'cls-threshold': 'warn',
  'visual-regression': 'warn',
};

export const LIVE_REMEDIATION = {
  'horizontal-overflow':
    'Remove fixed pixel widths or add overflow-x-hidden / max-w-full on the overflowing container so scrollWidth <= innerWidth on 375px viewports.',
  'ios-input-zoom':
    'Set computed font-size to at least 16px (e.g. text-base md:text-sm) on <input>, <textarea>, and <select> elements to prevent iOS Safari focus zoom.',
  'touch-target-40':
    'Increase interactive button or link hit area to at least 40px height (e.g. min-h-10 / h-10) on mobile viewports.',
  'touch-target-44':
    'Expand primary mobile touch targets to at least 44px x 44px (min-h-11 min-w-11) for comfortable tap ergonomics.',
  'theme-polarity':
    'Ensure dark mode sets dark background luminance (<= 0.15) and light mode sets light background luminance (>= 0.70) with matching color-scheme.',
  'reduced-motion-guard':
    'Respect prefers-reduced-motion: reduce (e.g. motion-reduce:transition-none motion-reduce:animate-none) so animated elements settle immediately.',
  'page-error':
    'Resolve the uncaught runtime pageerror exception thrown during page load or interaction.',
  'hydration-error':
    'Align SSR and client initial DOM output or defer client-only state into useEffect to eliminate React hydration mismatches.',
  'broken-image':
    'Ensure every visible <img> loads with complete === true and naturalWidth > 0 (check asset path, format, or fallback).',
  'fixed-overlap':
    'Add scroll-padding-top or main content top offset so fixed/sticky headers do not occlude interactive controls or headings.',
  'accent-contrast-aa':
    'Adjust foreground or accent background tokens so contrast ratio meets WCAG AA (>= 4.5:1 normal text, >= 3:1 large text).',
  'cls-threshold':
    'Reserve explicit width/height or aspect-ratio boxes for media and async slots so Cumulative Layout Shift (CLS) stays <= 0.1.',
  'visual-regression':
    'Inspect the visual diff against the baseline screenshot and fix unintended layout/style drift (or pass --update-baselines if intentional).',
};

export const DEVICE_PRESETS = {
  'iphone-se': {
    name: 'iphone-se',
    width: 375,
    height: 667,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
  'iphone-15': {
    name: 'iphone-15',
    width: 390,
    height: 844,
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  },
  'iphone-15-pro-max': {
    name: 'iphone-15-pro-max',
    width: 430,
    height: 932,
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  },
  'pixel-7': {
    name: 'pixel-7',
    width: 412,
    height: 915,
    deviceScaleFactor: 2.625,
    isMobile: true,
    hasTouch: true,
  },
  mobile: {
    name: 'mobile',
    width: 375,
    height: 812,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
  desktop: {
    name: 'desktop',
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    isMobile: false,
    hasTouch: false,
  },
  'desktop-compact': {
    name: 'desktop-compact',
    width: 1153,
    height: 773,
    deviceScaleFactor: 1,
    isMobile: false,
    hasTouch: false,
  },
  'desktop-narrow': {
    name: 'desktop-narrow',
    width: 440,
    height: 720,
    deviceScaleFactor: 1,
    isMobile: false,
    hasTouch: false,
  },
};

const VIEWPORT_PRESETS = {
  mobile: DEVICE_PRESETS.mobile,
  desktop: DEVICE_PRESETS.desktop,
};

const NON_TEXT_INPUT_TYPES = new Set([
  'hidden',
  'checkbox',
  'radio',
  'range',
  'file',
  'submit',
  'button',
  'reset',
  'image',
  'color',
]);

function parseAlphaToken(raw) {
  if (raw === undefined || raw === null) return 1;
  const trimmed = String(raw).trim().toLowerCase();
  if (!trimmed || trimmed === 'none') return 0;
  if (trimmed.endsWith('%')) {
    const val = Number(trimmed.slice(0, -1));
    return Number.isFinite(val) ? Math.max(0, Math.min(1, val / 100)) : null;
  }
  const val = Number(trimmed);
  return Number.isFinite(val) ? Math.max(0, Math.min(1, val)) : null;
}

function parseNumberOrPercent(raw, percentScale = 1, noneValue = 0) {
  const trimmed = String(raw).trim().toLowerCase();
  if (trimmed === 'none') return noneValue;
  if (trimmed.endsWith('%')) {
    const val = Number(trimmed.slice(0, -1));
    return Number.isFinite(val) ? (val / 100) * percentScale : null;
  }
  const val = Number(trimmed);
  return Number.isFinite(val) ? val : null;
}

function parseHueDegrees(raw) {
  const trimmed = String(raw).trim().toLowerCase();
  if (trimmed === 'none') return 0;
  let deg;
  if (trimmed.endsWith('deg')) deg = Number(trimmed.slice(0, -3));
  else if (trimmed.endsWith('rad')) deg = (Number(trimmed.slice(0, -3)) * 180) / Math.PI;
  else if (trimmed.endsWith('grad')) deg = Number(trimmed.slice(0, -4)) * 0.9;
  else if (trimmed.endsWith('turn')) deg = Number(trimmed.slice(0, -4)) * 360;
  else deg = Number(trimmed);
  if (!Number.isFinite(deg)) return null;
  return ((deg % 360) + 360) % 360;
}

function oklchToLinearSrgb(L, C, H) {
  const hRad = (H * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  return {
    r: +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  };
}

function inLinearGamut({ r, g, b }) {
  const eps = 1e-6;
  return r >= -eps && r <= 1 + eps && g >= -eps && g <= 1 + eps && b >= -eps && b <= 1 + eps;
}

function srgbToLinearLuminance(r, g, b) {
  const toLinear = (c) => {
    const clamped = Math.max(0, Math.min(1, c));
    return clamped <= 0.04045 ? clamped / 12.92 : ((clamped + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function parseCssColorRgba(cssColor) {
  if (!cssColor || typeof cssColor !== 'string') return null;
  const trimmed = cssColor.trim();
  if (!trimmed) return null;

  if (trimmed.toLowerCase() === 'transparent') {
    return { r: 0, g: 0, b: 0, a: 0 };
  }

  // Hex (#RGB, #RGBA, #RRGGBB, #RRGGBBAA)
  const hexMatch = trimmed.match(/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hexMatch) {
    let h = hexMatch[1];
    if (h.length === 3 || h.length === 4) {
      h = h.split('').map((c) => c + c).join('');
    }
    const r = Number.parseInt(h.slice(0, 2), 16);
    const g = Number.parseInt(h.slice(2, 4), 16);
    const b = Number.parseInt(h.slice(4, 6), 16);
    const a = h.length === 8 ? Number.parseInt(h.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }

  // Legacy comma-separated rgb(...) / rgba(...)
  const commaRgbMatch = trimmed.match(
    /^rgba?\(\s*([\d.]+%?)\s*,\s*([\d.]+%?)\s*,\s*([\d.]+%?)(?:\s*,\s*([\d.]+%?))?\s*\)$/i
  );
  if (commaRgbMatch) {
    const r = parseNumberOrPercent(commaRgbMatch[1], 255);
    const g = parseNumberOrPercent(commaRgbMatch[2], 255);
    const b = parseNumberOrPercent(commaRgbMatch[3], 255);
    const a = parseAlphaToken(commaRgbMatch[4]);
    if (r === null || g === null || b === null || a === null) return null;
    return {
      r: Math.max(0, Math.min(255, r)),
      g: Math.max(0, Math.min(255, g)),
      b: Math.max(0, Math.min(255, b)),
      a,
    };
  }

  // CSS Color 4 space-separated rgb(r g b [/ a])
  const spaceRgbMatch = trimmed.match(
    /^rgba?\(\s*([^\s/,]+)\s+([^\s/,]+)\s+([^\s/,]+)(?:\s*\/\s*([^\s)]+))?\s*\)$/i
  );
  if (spaceRgbMatch) {
    const r = parseNumberOrPercent(spaceRgbMatch[1], 255);
    const g = parseNumberOrPercent(spaceRgbMatch[2], 255);
    const b = parseNumberOrPercent(spaceRgbMatch[3], 255);
    const a = parseAlphaToken(spaceRgbMatch[4]);
    if (r === null || g === null || b === null || a === null) return null;
    return {
      r: Math.max(0, Math.min(255, r)),
      g: Math.max(0, Math.min(255, g)),
      b: Math.max(0, Math.min(255, b)),
      a,
    };
  }

  return null;
}

export function compositeRgbaLayers(layers) {
  if (!Array.isArray(layers) || layers.length === 0) return null;
  const parsed = [];
  for (const layer of layers) {
    if (!layer) continue;
    if (typeof layer === 'string') {
      const rgba = parseCssColorRgba(layer);
      if (rgba) parsed.push(rgba);
    } else if (
      typeof layer === 'object' &&
      typeof layer.r === 'number' &&
      typeof layer.g === 'number' &&
      typeof layer.b === 'number'
    ) {
      parsed.push({
        r: Math.max(0, Math.min(255, layer.r)),
        g: Math.max(0, Math.min(255, layer.g)),
        b: Math.max(0, Math.min(255, layer.b)),
        a: typeof layer.a === 'number' ? Math.max(0, Math.min(1, layer.a)) : 1,
      });
    }
  }
  if (parsed.length === 0) return null;

  // Composite bottom-to-top (layers[0] is topmost, layers[length - 1] is bottommost)
  let r = 0;
  let g = 0;
  let b = 0;
  let a = 0;
  for (let i = parsed.length - 1; i >= 0; i -= 1) {
    const src = parsed[i];
    const outA = src.a + a * (1 - src.a);
    if (outA <= 0) {
      r = 0;
      g = 0;
      b = 0;
      a = 0;
    } else {
      r = (src.r * src.a + r * a * (1 - src.a)) / outA;
      g = (src.g * src.a + g * a * (1 - src.a)) / outA;
      b = (src.b * src.a + b * a * (1 - src.a)) / outA;
      a = outA;
    }
  }

  return {
    r,
    g,
    b,
    a,
    luminance: srgbToLinearLuminance(r / 255, g / 255, b / 255),
  };
}

export function parseCssColorLuminance(cssColor) {
  if (!cssColor || typeof cssColor !== 'string') return null;
  const trimmed = cssColor.trim();

  // Hex (#RGB, #RRGGBB, #RGBA, #RRGGBBAA)
  const hexMatch = trimmed.match(/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hexMatch) {
    let h = hexMatch[1];
    if (h.length === 3 || h.length === 4) {
      h = h.split('').map((c) => c + c).join('');
    }
    const r = Number.parseInt(h.slice(0, 2), 16) / 255;
    const g = Number.parseInt(h.slice(2, 4), 16) / 255;
    const b = Number.parseInt(h.slice(4, 6), 16) / 255;
    const a = h.length === 8 ? Number.parseInt(h.slice(6, 8), 16) / 255 : 1;
    if (a === 0) return null;
    return srgbToLinearLuminance(r, g, b);
  }

  // Legacy comma-separated rgb(...) / rgba(...)
  const commaRgbMatch = trimmed.match(
    /^rgba?\(\s*([\d.]+%?)\s*,\s*([\d.]+%?)\s*,\s*([\d.]+%?)(?:\s*,\s*([\d.]+%?))?\s*\)$/i
  );
  if (commaRgbMatch) {
    const r = parseNumberOrPercent(commaRgbMatch[1], 255);
    const g = parseNumberOrPercent(commaRgbMatch[2], 255);
    const b = parseNumberOrPercent(commaRgbMatch[3], 255);
    const a = parseAlphaToken(commaRgbMatch[4]);
    if (r === null || g === null || b === null || a === null || a === 0) return null;
    return srgbToLinearLuminance(r / 255, g / 255, b / 255);
  }

  // CSS Color 4 space-separated rgb(r g b [/ a])
  const spaceRgbMatch = trimmed.match(
    /^rgba?\(\s*([^\s/,]+)\s+([^\s/,]+)\s+([^\s/,]+)(?:\s*\/\s*([^\s)]+))?\s*\)$/i
  );
  if (spaceRgbMatch) {
    const r = parseNumberOrPercent(spaceRgbMatch[1], 255);
    const g = parseNumberOrPercent(spaceRgbMatch[2], 255);
    const b = parseNumberOrPercent(spaceRgbMatch[3], 255);
    const a = parseAlphaToken(spaceRgbMatch[4]);
    if (r === null || g === null || b === null || a === null || a === 0) return null;
    return srgbToLinearLuminance(r / 255, g / 255, b / 255);
  }

  // CSS Color 4 color(srgb r g b [/ a]) and color(srgb-linear r g b [/ a])
  const colorFnMatch = trimmed.match(
    /^color\(\s*(srgb-linear|srgb)\s+([^\s/)]+)\s+([^\s/)]+)\s+([^\s/)]+)(?:\s*\/\s*([^\s)]+))?\s*\)$/i
  );
  if (colorFnMatch) {
    const space = colorFnMatch[1].toLowerCase();
    const r = parseNumberOrPercent(colorFnMatch[2], 1);
    const g = parseNumberOrPercent(colorFnMatch[3], 1);
    const b = parseNumberOrPercent(colorFnMatch[4], 1);
    const a = parseAlphaToken(colorFnMatch[5]);
    if (r === null || g === null || b === null || a === null || a === 0) return null;
    if (space === 'srgb-linear') {
      const clamp01 = (c) => Math.max(0, Math.min(1, c));
      return 0.2126 * clamp01(r) + 0.7152 * clamp01(g) + 0.0722 * clamp01(b);
    }
    return srgbToLinearLuminance(r, g, b);
  }

  // CSS Color 4 oklch(L C H [/ a])
  const oklchMatch = trimmed.match(
    /^oklch\(\s*([^\s/)]+)\s+([^\s/)]+)\s+([^\s/)]+)(?:\s*\/\s*([^\s)]+))?\s*\)$/i
  );
  if (oklchMatch) {
    const L = parseNumberOrPercent(oklchMatch[1], 1);
    const C = parseNumberOrPercent(oklchMatch[2], 0.4);
    const H = parseHueDegrees(oklchMatch[3]);
    const a = parseAlphaToken(oklchMatch[4]);
    if (L === null || C === null || H === null || a === null || a === 0) return null;
    const clampedL = Math.max(0, Math.min(1, L));
    const normC = Math.max(0, C);
    let rgb = oklchToLinearSrgb(clampedL, normC, H);
    if (!inLinearGamut(rgb) && normC > 0) {
      let lo = 0;
      let hi = normC;
      for (let i = 0; i < 24; i += 1) {
        const mid = (lo + hi) / 2;
        const candidate = oklchToLinearSrgb(clampedL, mid, H);
        if (inLinearGamut(candidate)) {
          lo = mid;
          rgb = candidate;
        } else {
          hi = mid;
        }
      }
      rgb = oklchToLinearSrgb(clampedL, lo, H);
    }
    const clamp01 = (c) => Math.max(0, Math.min(1, c));
    return 0.2126 * clamp01(rgb.r) + 0.7152 * clamp01(rgb.g) + 0.0722 * clamp01(rgb.b);
  }

  return null;
}

export function parseGradientStops(backgroundImage) {
  if (!backgroundImage || typeof backgroundImage !== 'string') return [];
  if (!/(?:linear|radial|conic)-gradient\s*\(/i.test(backgroundImage)) return [];
  const matches = backgroundImage.match(
    /rgba?\([^)]+\)|oklch\([^)]+\)|color\(\s*srgb(?:-linear)?\s+[^)]+\)|#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})\b/gi
  );
  return matches || [];
}

function contrastFromLuminances(l1, l2) {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function addLiveFinding(findings, rule, message, meta = {}) {
  findings.push({
    rule,
    severity: LIVE_RULE_SEVERITY[rule],
    message,
    ...meta,
  });
}

function isMobileViewport(snapshot, viewport) {
  if (snapshot.isMobile === true || snapshot.hasTouch === true) return true;
  if (Object.hasOwn(DEVICE_PRESETS, viewport)) return DEVICE_PRESETS[viewport].isMobile;
  if (viewport === 'mobile') return true;
  return typeof snapshot.innerWidth === 'number' && snapshot.innerWidth <= 480;
}

/**
 * Evaluate a single page snapshot (for one theme + viewport/device + optional route) against runtime Precision Lab UI rules.
 * Pure function so tests and MCP tools can evaluate snapshots deterministically.
 */
export function evaluatePageSnapshot(snapshot = {}) {
  const findings = [];
  const theme = snapshot.theme || 'dark';
  const viewport = snapshot.viewport || 'desktop';
  const meta = {
    theme,
    viewport,
    ...(snapshot.route ? { route: snapshot.route } : {}),
    ...(snapshot.preset ? { preset: snapshot.preset } : {}),
  };

  // 1. Horizontal overflow (375px / 1440px / mobile devices)
  if (
    typeof snapshot.scrollWidth === 'number' &&
    typeof snapshot.innerWidth === 'number' &&
    snapshot.scrollWidth > snapshot.innerWidth
  ) {
    addLiveFinding(
      findings,
      'horizontal-overflow',
      `Horizontal overflow detected: scrollWidth (${snapshot.scrollWidth}px) > innerWidth (${snapshot.innerWidth}px).`,
      meta
    );
  }

  // 2. Mobile iOS input auto-zoom (<16px computed font-size)
  const isMobile = isMobileViewport(snapshot, viewport);
  if (isMobile && Array.isArray(snapshot.formControls)) {
    for (const ctrl of snapshot.formControls) {
      const tag = (ctrl.tag || 'input').toLowerCase();
      const inputType = (ctrl.type || '').toLowerCase();
      if (tag === 'input' && NON_TEXT_INPUT_TYPES.has(inputType)) continue;
      if (typeof ctrl.fontSize === 'number' && ctrl.fontSize < 16) {
        addLiveFinding(
          findings,
          'ios-input-zoom',
          `<${tag}> computed font-size is ${ctrl.fontSize}px (<16px) on mobile, triggering iOS Safari auto-zoom.`,
          { ...meta, selector: ctrl.selector || tag }
        );
      }
    }
  }

  // 3. Touch targets (<40px error on mobile/touch, 40-43px warn; skip inline <a> inside <p>/<li>)
  if (Array.isArray(snapshot.interactiveControls)) {
    for (const ctrl of snapshot.interactiveControls) {
      if (typeof ctrl.width !== 'number' || typeof ctrl.height !== 'number') continue;
      if (ctrl.width <= 0 || ctrl.height <= 0) continue;
      if (ctrl.inInlineText === true) continue;
      const label = ctrl.label ? ` "${ctrl.label}"` : '';
      const w = Math.round(ctrl.width);
      const h = Math.round(ctrl.height);
      if (ctrl.width < 40 || ctrl.height < 40) {
        const rule = isMobile ? 'touch-target-40' : 'touch-target-44';
        const threshold = isMobile ? '<40x40px' : '<44x44px';
        addLiveFinding(
          findings,
          rule,
          `Interactive <${ctrl.tag || 'button'}>${label} is ${w}x${h}px (${threshold}).`,
          { ...meta, selector: ctrl.selector || ctrl.tag }
        );
      } else if (ctrl.width < 44 || ctrl.height < 44) {
        addLiveFinding(
          findings,
          'touch-target-44',
          `Interactive <${ctrl.tag || 'button'}>${label} is ${w}x${h}px (<44x44px).`,
          { ...meta, selector: ctrl.selector || ctrl.tag }
        );
      }
    }
  }

  // 4. Dark/light polarity check
  if (snapshot.polarity) {
    const lum =
      typeof snapshot.polarity.luminance === 'number'
        ? snapshot.polarity.luminance
        : parseCssColorLuminance(snapshot.polarity.backgroundColor);

    if (typeof lum === 'number') {
      if (theme === 'dark' && lum > 0.25) {
        addLiveFinding(
          findings,
          'theme-polarity',
          `Dark theme polarity failed: background luminance ${lum.toFixed(2)} is too bright (${snapshot.polarity.backgroundColor || 'unknown'}).`,
          meta
        );
      } else if (theme === 'light' && lum < 0.5) {
        addLiveFinding(
          findings,
          'theme-polarity',
          `Light theme polarity failed: background luminance ${lum.toFixed(2)} is too dark (${snapshot.polarity.backgroundColor || 'unknown'}).`,
          meta
        );
      }
    }
  }

  // 5. prefers-reduced-motion collapse
  if (snapshot.reducedMotion && snapshot.reducedMotion.hasAnimations) {
    const collapsed =
      snapshot.reducedMotion.reducedMotionCollapses !== false &&
      (snapshot.reducedMotion.activeAnimationsAfterReduce ?? 0) === 0;
    if (!collapsed) {
      addLiveFinding(
        findings,
        'reduced-motion-guard',
        'Animations/transitions did not collapse under `prefers-reduced-motion: reduce`.',
        meta
      );
    }
  }

  // 6. Uncaught runtime page errors
  if (Array.isArray(snapshot.pageErrors)) {
    for (const errMsg of snapshot.pageErrors) {
      addLiveFinding(
        findings,
        'page-error',
        `Uncaught pageerror: ${String(errMsg)}`,
        meta
      );
    }
  }

  // 7. React hydration mismatches
  if (Array.isArray(snapshot.hydrationErrors)) {
    for (const hydMsg of snapshot.hydrationErrors) {
      addLiveFinding(
        findings,
        'hydration-error',
        `React hydration error: ${String(hydMsg)}`,
        meta
      );
    }
  }

  // 8. Broken visible images
  if (Array.isArray(snapshot.brokenImages)) {
    for (const img of snapshot.brokenImages) {
      addLiveFinding(
        findings,
        'broken-image',
        `Broken visible image: ${img.src || '(no src)'}${img.alt ? ` (alt="${img.alt}")` : ''}`,
        { ...meta, selector: img.selector || 'img' }
      );
    }
  }

  // 9. Fixed-position overlays intersecting primary interactive controls
  if (Array.isArray(snapshot.fixedOverlaps)) {
    for (const ov of snapshot.fixedOverlaps) {
      addLiveFinding(
        findings,
        'fixed-overlap',
        `Fixed element "${ov.fixedSelector}" overlaps primary control "${ov.targetSelector}" (${ov.intersectionArea}px^2).`,
        { ...meta, selector: ov.targetSelector }
      );
    }
  }

  // 10. Accent/gradient foreground contrast (WCAG AA)
  if (Array.isArray(snapshot.accentContrastTargets)) {
    for (const target of snapshot.accentContrastTargets) {
      const fgLum = parseCssColorLuminance(target.color);
      if (fgLum === null) continue;

      const gradientStops = parseGradientStops(target.backgroundImage);
      const stopLuminances = gradientStops
        .map((stop) => parseCssColorLuminance(stop))
        .filter((lum) => lum !== null);

      if (stopLuminances.length === 0) {
        const bgLum = parseCssColorLuminance(target.backgroundColor);
        if (bgLum !== null) stopLuminances.push(bgLum);
      }
      if (stopLuminances.length === 0) continue;

      const minRatio = Math.min(
        ...stopLuminances.map((bgLum) => contrastFromLuminances(fgLum, bgLum))
      );
      const fontSize = Number(target.fontSize) || 14;
      const fontWeight = Number(target.fontWeight) || 400;
      const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const threshold = isLarge ? 3.0 : 4.5;

      if (minRatio < threshold) {
        const label = target.label ? ` "${target.label}"` : '';
        addLiveFinding(
          findings,
          'accent-contrast-aa',
          `Interactive <${target.tag || 'button'}>${label} has contrast ${minRatio.toFixed(2)}:1 (<${threshold.toFixed(1)}:1 WCAG AA) between ${target.color} and ${gradientStops.length > 0 ? target.backgroundImage : target.backgroundColor}.`,
          { ...meta, selector: target.selector || target.tag || 'button' }
        );
      }
    }
  }

  // 11. Open dialog surface polarity and control contrast
  if (Array.isArray(snapshot.openDialogs)) {
    const defaultPageBg =
      snapshot.polarity?.backgroundColor || (theme === 'light' ? '#ffffff' : '#09090b');
    for (const dlg of snapshot.openDialogs) {
      const effectiveSurface = compositeRgbaLayers([
        dlg.backgroundColor,
        dlg.backdropColor,
        dlg.pageBackgroundColor || defaultPageBg,
      ]);
      const dlgSelector = dlg.selector || 'dialog';

      if (!dlg.isFullBleedWrapper && effectiveSurface) {
        if (theme === 'dark' && effectiveSurface.luminance > 0.25) {
          addLiveFinding(
            findings,
            'theme-polarity',
            `Open dialog "${dlgSelector}" dark theme polarity failed: effective surface luminance ${effectiveSurface.luminance.toFixed(2)} is too bright (${dlg.backgroundColor || 'transparent'}).`,
            { ...meta, selector: dlgSelector }
          );
        } else if (theme === 'light' && effectiveSurface.luminance < 0.5) {
          addLiveFinding(
            findings,
            'theme-polarity',
            `Open dialog "${dlgSelector}" light theme polarity failed: effective surface luminance ${effectiveSurface.luminance.toFixed(2)} is too dark (${dlg.backgroundColor || 'transparent'}).`,
            { ...meta, selector: dlgSelector }
          );
        }
      }

      for (const ctrl of dlg.controls || []) {
        const ctrlBg = effectiveSurface
          ? compositeRgbaLayers([
              ctrl.backgroundColor,
              { r: effectiveSurface.r, g: effectiveSurface.g, b: effectiveSurface.b, a: 1 },
            ])
          : compositeRgbaLayers([ctrl.backgroundColor]);
        if (!ctrlBg) continue;

        const fgRgba = parseCssColorRgba(ctrl.color);
        let fgLum = null;
        if (fgRgba) {
          const compositedFg =
            fgRgba.a < 1
              ? compositeRgbaLayers([fgRgba, { r: ctrlBg.r, g: ctrlBg.g, b: ctrlBg.b, a: 1 }])
              : { luminance: srgbToLinearLuminance(fgRgba.r / 255, fgRgba.g / 255, fgRgba.b / 255) };
          fgLum = compositedFg ? compositedFg.luminance : null;
        } else {
          fgLum = parseCssColorLuminance(ctrl.color);
        }
        if (fgLum === null) continue;

        const ratio = contrastFromLuminances(fgLum, ctrlBg.luminance);
        const fontSize = Number(ctrl.fontSize) || 14;
        const fontWeight = Number(ctrl.fontWeight) || 400;
        const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
        const threshold = isLarge ? 3.0 : 4.5;

        if (ratio < threshold) {
          const label = ctrl.label ? ` "${ctrl.label}"` : '';
          addLiveFinding(
            findings,
            'accent-contrast-aa',
            `Dialog control <${ctrl.tag || 'button'}>${label} in "${dlgSelector}" has contrast ${ratio.toFixed(2)}:1 (<${threshold.toFixed(1)}:1 WCAG AA) against effective dialog surface.`,
            { ...meta, selector: ctrl.selector || dlgSelector }
          );
        }
      }
    }
  }

  // 12. Cumulative Layout Shift (CLS > 0.1)
  if (typeof snapshot.cls === 'number' && snapshot.cls > 0.1) {
    addLiveFinding(
      findings,
      'cls-threshold',
      `Cumulative Layout Shift (CLS) is ${snapshot.cls.toFixed(3)} (> 0.1).`,
      { ...meta, cls: snapshot.cls }
    );
  }

  return findings;
}

export function printHelp() {
  process.stdout.write(`Usage: audit-live.mjs <url> [options]

Runtime Playwright DOM & computed-style auditor for Precision Lab UI.
Requires optional \`playwright\` package; exits with code 2 if unavailable.

Options:
  --theme <dark|light|both>         Color scheme(s) to audit (default: both)
  --viewports <mobile|desktop|both> Viewports to audit: 375px / 1440px (default: both)
  --devices <csv>                   Device presets: ${Object.keys(DEVICE_PRESETS).join(',')}
  --routes <csv>                    Comma-separated routes to audit relative to <url> (e.g. /,/about,/contact)
  --presets <csv>                   Token presets to sweep (e.g. a4-duo,monochrome-ink)
  --playwright-from <dir>           Directory containing package.json/node_modules with playwright
  --screenshot-dir <dir>            Save viewport/theme PNG screenshots to directory
  --baseline-dir <dir>              Compare screenshots against baseline PNGs in directory
  --update-baselines                Write/overwrite baseline PNGs in --baseline-dir
  --diff-threshold <0..1>           Visual regression pixel diff ratio threshold (default: 0.02)
  --mask-selectors <csv>            CSS selectors to mask during visual regression screenshots
  --timeout <ms>                    Navigation timeout in ms (default: 15000)
  --format <text|json|markdown>     Output format (default: text)
  --repair-prompt                   Emit a paste-ready AI repair prompt when findings exist
  --agent <generic|claude|cursor|codex|antigravity>
                                    Target AI agent header for --repair-prompt (default: generic)
  --strict                          Treat warnings as failures (exit code 1)
  -h, --help                        Show this help message
`);
}

function parseCsvList(raw, flagName) {
  if (!raw || raw.startsWith('--')) {
    throw new Error(`Missing value for ${flagName}`);
  }
  const items = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (items.length === 0) {
    throw new Error(`Empty list for ${flagName}`);
  }
  return items;
}

export function parseArgs(argv = []) {
  const opts = {
    url: null,
    theme: 'both',
    viewports: 'both',
    devices: null,
    routes: null,
    presets: null,
    playwrightFrom: null,
    screenshotDir: null,
    baselineDir: null,
    updateBaselines: false,
    diffThreshold: 0.02,
    maskSelectors: null,
    timeout: 15000,
    format: 'text',
    repairPrompt: false,
    agent: 'generic',
    strict: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--strict') {
      opts.strict = true;
    } else if (arg === '--theme') {
      const val = argv[i + 1];
      if (!val || !['dark', 'light', 'both'].includes(val)) {
        throw new Error(`Invalid --theme "${val}". Expected "dark", "light", or "both".`);
      }
      opts.theme = val;
      i += 1;
    } else if (arg === '--viewports') {
      const val = argv[i + 1];
      if (!val || !['mobile', 'desktop', 'both'].includes(val)) {
        throw new Error(`Invalid --viewports "${val}". Expected "mobile", "desktop", or "both".`);
      }
      opts.viewports = val;
      i += 1;
    } else if (arg === '--devices') {
      const list = parseCsvList(argv[i + 1], '--devices');
      for (const dev of list) {
        if (!Object.hasOwn(DEVICE_PRESETS, dev)) {
          throw new Error(
            `Unknown device "${dev}". Valid devices: ${Object.keys(DEVICE_PRESETS).join(', ')}`
          );
        }
      }
      opts.devices = list;
      i += 1;
    } else if (arg === '--routes') {
      opts.routes = parseCsvList(argv[i + 1], '--routes');
      i += 1;
    } else if (arg === '--presets') {
      const list = parseCsvList(argv[i + 1], '--presets');
      for (const preset of list) {
        if (!PRESETS[preset]) {
          throw new Error(
            `Unknown preset "${preset}". Valid presets: ${Object.keys(PRESETS).join(', ')}`
          );
        }
      }
      opts.presets = list;
      i += 1;
    } else if (arg === '--playwright-from') {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error('Missing value for --playwright-from');
      }
      opts.playwrightFrom = val;
      i += 1;
    } else if (arg === '--screenshot-dir') {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error('Missing value for --screenshot-dir');
      }
      opts.screenshotDir = val;
      i += 1;
    } else if (arg === '--baseline-dir') {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error('Missing value for --baseline-dir');
      }
      opts.baselineDir = val;
      i += 1;
    } else if (arg === '--update-baselines') {
      opts.updateBaselines = true;
    } else if (arg === '--diff-threshold') {
      const val = Number(argv[i + 1]);
      if (!Number.isFinite(val) || val < 0 || val > 1) {
        throw new Error(`Invalid --diff-threshold "${argv[i + 1]}". Expected number between 0 and 1.`);
      }
      opts.diffThreshold = val;
      i += 1;
    } else if (arg === '--mask-selectors') {
      const list = parseCsvList(argv[i + 1], '--mask-selectors');
      opts.maskSelectors = opts.maskSelectors ? [...opts.maskSelectors, ...list] : list;
      i += 1;
    } else if (arg === '--timeout') {
      const val = Number(argv[i + 1]);
      if (!Number.isFinite(val) || val <= 0) {
        throw new Error(`Invalid --timeout "${argv[i + 1]}". Expected positive number in ms.`);
      }
      opts.timeout = Math.floor(val);
      i += 1;
    } else if (arg === '--repair-prompt') {
      opts.repairPrompt = true;
    } else if (arg === '--agent') {
      const val = argv[i + 1];
      const validAgents = Object.keys(REPAIR_AGENT_HEADERS);
      if (!val || !validAgents.includes(val)) {
        throw new Error(`Invalid --agent "${val}". Expected one of: ${validAgents.join(', ')}.`);
      }
      opts.agent = val;
      i += 1;
    } else if (arg === '--format') {
      const val = argv[i + 1];
      if (!val || !['text', 'json', 'markdown'].includes(val)) {
        throw new Error(`Invalid --format "${val}". Expected "text", "json", or "markdown".`);
      }
      opts.format = val;
      i += 1;
    } else if (arg.startsWith('--')) {
      throw new Error(`Unknown option: ${arg}`);
    } else if (!opts.url) {
      opts.url = arg;
    } else {
      throw new Error(`Unexpected positional argument: ${arg}`);
    }
  }

  return opts;
}

export async function resolvePlaywright(playwrightFrom = null) {
  try {
    const mod = await import('playwright');
    if (mod?.chromium) return mod;
  } catch {
    // Fall through to createRequire resolution across search directories
  }

  const searchDirs = [playwrightFrom, process.cwd(), path.join(process.cwd(), 'website')]
    .filter((d) => typeof d === 'string' && d.trim());

  for (const dir of searchDirs) {
    const pkgJson = path.join(path.resolve(dir), 'package.json');
    if (!fs.existsSync(pkgJson)) continue;
    try {
      const req = createRequire(pkgJson);
      const mod = req('playwright');
      if (mod?.chromium) return mod;
    } catch {
      // Try next search directory
    }
  }

  throw new Error("Cannot find package 'playwright'.");
}

async function collectDomSnapshot(page, theme, viewportPreset, runtimeEvents = {}, route = null, preset = null) {
  const viewportName = typeof viewportPreset === 'string' ? viewportPreset : viewportPreset.name;
  const baseSnapshot = await page.evaluate(() => {
    const docEl = document.documentElement;
    const body = document.body;

    const buildSelector = (el) => {
      if (el.id) return `#${el.id}`;
      const tag = el.tagName.toLowerCase();
      const aria = el.getAttribute('aria-label');
      if (aria) return `${tag}[aria-label="${aria.slice(0, 40)}"]`;
      const name = el.getAttribute('name');
      if (name) return `${tag}[name="${name}"]`;
      const testId = el.getAttribute('data-testid');
      if (testId) return `${tag}[data-testid="${testId}"]`;
      const cls =
        typeof el.className === 'string'
          ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.')
          : '';
      return cls ? `${tag}.${cls}` : tag;
    };

    const isVisible = (el) => {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
        return false;
      }
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };

    const formControls = Array.from(document.querySelectorAll('input, textarea, select'))
      .filter(isVisible)
      .map((el) => {
        const style = window.getComputedStyle(el);
        return {
          tag: el.tagName.toLowerCase(),
          type: el.getAttribute('type') || '',
          fontSize: parseFloat(style.fontSize) || 0,
          selector: buildSelector(el),
        };
      });

    const interactiveControls = Array.from(
      document.querySelectorAll('button, a, [role="button"], [role="tab"]')
    )
      .filter(isVisible)
      .map((el) => {
        const rect = el.getBoundingClientRect();
        const label = (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40);
        const inInlineText = el.tagName === 'A' && Boolean(el.closest('p, li'));
        return {
          tag: el.tagName.toLowerCase(),
          width: rect.width,
          height: rect.height,
          label,
          inInlineText,
          selector: buildSelector(el),
        };
      });

    const accentContrastTargets = Array.from(
      document.querySelectorAll('button, a[href], [role="tab"]')
    )
      .filter(isVisible)
      .map((el) => {
        const style = window.getComputedStyle(el);
        const bgColor = style.backgroundColor || '';
        const bgImage = style.backgroundImage || '';
        const hasGradient = /(?:linear|radial|conic)-gradient\s*\(/i.test(bgImage);
        const hasSolidBg =
          bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent';
        if (!hasGradient && !hasSolidBg) return null;
        return {
          tag: el.tagName.toLowerCase(),
          label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40),
          selector: buildSelector(el),
          color: style.color,
          backgroundColor: bgColor,
          backgroundImage: bgImage,
          fontSize: parseFloat(style.fontSize) || 14,
          fontWeight: Number(style.fontWeight) || 400,
        };
      })
      .filter(Boolean);

    const brokenImages = Array.from(document.querySelectorAll('img'))
      .filter(isVisible)
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => ({
        src: img.currentSrc || img.getAttribute('src') || '(no src)',
        alt: img.getAttribute('alt') || '',
        selector: buildSelector(img),
      }));

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isInViewport = (rect) =>
      rect.width > 0 &&
      rect.height > 0 &&
      rect.right > 0 &&
      rect.left < vw &&
      rect.bottom > 0 &&
      rect.top < vh;

    const fixedOverlaps = [];
    const fixedElements = Array.from(document.querySelectorAll('*')).filter((el) => {
      if (!isVisible(el)) return false;
      const style = window.getComputedStyle(el);
      if (style.pointerEvents === 'none') return false;
      if (style.position !== 'fixed' && style.position !== 'sticky') return false;
      return isInViewport(el.getBoundingClientRect());
    });
    const primaryControls = Array.from(
      document.querySelectorAll(
        'input:not([type="hidden"]), textarea, select, button, a, [role="tab"]'
      )
    ).filter((el) => isVisible(el) && isInViewport(el.getBoundingClientRect()));

    for (const fixedEl of fixedElements) {
      const fRect = fixedEl.getBoundingClientRect();
      for (const target of primaryControls) {
        if (fixedEl === target || fixedEl.contains(target) || target.contains(fixedEl)) continue;
        const tRect = target.getBoundingClientRect();
        const overlapX = Math.max(
          0,
          Math.min(vw, fRect.right, tRect.right) - Math.max(0, fRect.left, tRect.left)
        );
        const overlapY = Math.max(
          0,
          Math.min(vh, fRect.bottom, tRect.bottom) - Math.max(0, fRect.top, tRect.top)
        );
        const area = overlapX * overlapY;
        if (area > 0) {
          fixedOverlaps.push({
            fixedSelector: buildSelector(fixedEl),
            targetSelector: buildSelector(target),
            intersectionArea: Math.round(area),
          });
        }
      }
    }

    const bodyBg = body ? window.getComputedStyle(body).backgroundColor : '';
    const htmlBg = window.getComputedStyle(docEl).backgroundColor;
    const backgroundColor =
      bodyBg && bodyBg !== 'rgba(0, 0, 0, 0)' && bodyBg !== 'transparent' ? bodyBg : htmlBg;

    const isTransparentColor = (c) =>
      !c || c === 'transparent' || c === 'rgba(0, 0, 0, 0)';

    const collectOpenDialogsInDom = () =>
      Array.from(document.querySelectorAll('dialog[open]'))
        .filter(isVisible)
        .map((dlg) => {
          const dlgStyle = window.getComputedStyle(dlg);
          const dlgRect = dlg.getBoundingClientRect();
          const dlgBg = dlgStyle.backgroundColor || 'transparent';
          let backdropColor = '';
          try {
            backdropColor = window.getComputedStyle(dlg, '::backdrop').backgroundColor || '';
          } catch {
            backdropColor = '';
          }
          const coversViewport = dlgRect.width >= vw * 0.95 && dlgRect.height >= vh * 0.95;
          const hasOpaqueChild =
            isTransparentColor(dlgBg) &&
            coversViewport &&
            Array.from(dlg.querySelectorAll('*')).some((child) => {
              if (!isVisible(child)) return false;
              const childBg = window.getComputedStyle(child).backgroundColor;
              return !isTransparentColor(childBg);
            });
          const controls = Array.from(dlg.querySelectorAll('a, button'))
            .filter(isVisible)
            .slice(0, 30)
            .map((el) => {
              const cStyle = window.getComputedStyle(el);
              return {
                tag: el.tagName.toLowerCase(),
                label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40),
                selector: buildSelector(el),
                color: cStyle.color,
                backgroundColor: cStyle.backgroundColor || 'transparent',
                fontSize: parseFloat(cStyle.fontSize) || 14,
                fontWeight: Number(cStyle.fontWeight) || 400,
              };
            });
          return {
            selector: buildSelector(dlg),
            backgroundColor: dlgBg,
            backdropColor,
            pageBackgroundColor: backgroundColor,
            isFullBleedWrapper: isTransparentColor(dlgBg) && coversViewport && hasOpaqueChild,
            controls,
          };
        });

    const openDialogs = collectOpenDialogsInDom();

    const runningBefore =
      typeof document.getAnimations === 'function' ? document.getAnimations().length : 0;

    const cls = typeof window.__precisionCls === 'number' ? window.__precisionCls : 0;

    return {
      innerWidth: window.innerWidth,
      scrollWidth: docEl.scrollWidth,
      formControls,
      interactiveControls,
      accentContrastTargets,
      brokenImages,
      fixedOverlaps,
      openDialogs,
      polarity: {
        backgroundColor,
        color: window.getComputedStyle(body || docEl).color,
        colorScheme: window.getComputedStyle(docEl).colorScheme,
      },
      runningBefore,
      cls,
    };
  });

  const openDialogs = Array.isArray(baseSnapshot.openDialogs) ? [...baseSnapshot.openDialogs] : [];
  const isMobile = isMobileViewport(
    {
      isMobile: typeof viewportPreset === 'object' ? Boolean(viewportPreset.isMobile) : undefined,
      hasTouch: typeof viewportPreset === 'object' ? Boolean(viewportPreset.hasTouch) : undefined,
      innerWidth: baseSnapshot.innerWidth,
    },
    viewportName
  );

  if (isMobile && openDialogs.length === 0 && typeof page.locator === 'function') {
    try {
      const toggleLoc = page.locator('header button[aria-expanded="false"]');
      const drawerLoc = page.locator(
        'dialog.mobile-nav-drawer, dialog[aria-label*="menu" i], dialog[aria-label*="navigation" i]'
      );
      if (
        toggleLoc &&
        typeof toggleLoc.first === 'function' &&
        drawerLoc &&
        typeof drawerLoc.count === 'function'
      ) {
        const toggle = toggleLoc.first();
        if (
          typeof toggle.count === 'function' &&
          (await toggle.count()) > 0 &&
          (await drawerLoc.count()) > 0
        ) {
          const toggleVisible = typeof toggle.isVisible === 'function' ? await toggle.isVisible() : true;
          if (toggleVisible) {
            try {
              await toggle.click({ timeout: 2000 });
              const probedDialogs = await page.evaluate(() => {
                const docEl = document.documentElement;
                const body = document.body;
                const vw = window.innerWidth;
                const vh = window.innerHeight;
                const buildSelector = (el) => {
                  if (el.id) return `#${el.id}`;
                  const tag = el.tagName.toLowerCase();
                  const aria = el.getAttribute('aria-label');
                  if (aria) return `${tag}[aria-label="${aria.slice(0, 40)}"]`;
                  const cls =
                    typeof el.className === 'string'
                      ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.')
                      : '';
                  return cls ? `${tag}.${cls}` : tag;
                };
                const isVisible = (el) => {
                  const style = window.getComputedStyle(el);
                  if (
                    style.display === 'none' ||
                    style.visibility === 'hidden' ||
                    Number(style.opacity) === 0
                  ) {
                    return false;
                  }
                  const rect = el.getBoundingClientRect();
                  return rect.width > 0 && rect.height > 0;
                };
                const isTransparentColor = (c) =>
                  !c || c === 'transparent' || c === 'rgba(0, 0, 0, 0)';
                const bodyBg = body ? window.getComputedStyle(body).backgroundColor : '';
                const htmlBg = window.getComputedStyle(docEl).backgroundColor;
                const pageBg = !isTransparentColor(bodyBg) ? bodyBg : htmlBg;

                return Array.from(document.querySelectorAll('dialog[open]'))
                  .filter(isVisible)
                  .map((dlg) => {
                    const dlgStyle = window.getComputedStyle(dlg);
                    const dlgRect = dlg.getBoundingClientRect();
                    const dlgBg = dlgStyle.backgroundColor || 'transparent';
                    let backdropColor = '';
                    try {
                      backdropColor = window.getComputedStyle(dlg, '::backdrop').backgroundColor || '';
                    } catch {
                      backdropColor = '';
                    }
                    const coversViewport = dlgRect.width >= vw * 0.95 && dlgRect.height >= vh * 0.95;
                    const hasOpaqueChild =
                      isTransparentColor(dlgBg) &&
                      coversViewport &&
                      Array.from(dlg.querySelectorAll('*')).some((child) => {
                        if (!isVisible(child)) return false;
                        return !isTransparentColor(window.getComputedStyle(child).backgroundColor);
                      });
                    const controls = Array.from(dlg.querySelectorAll('a, button'))
                      .filter(isVisible)
                      .slice(0, 30)
                      .map((el) => {
                        const cStyle = window.getComputedStyle(el);
                        return {
                          tag: el.tagName.toLowerCase(),
                          label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40),
                          selector: buildSelector(el),
                          color: cStyle.color,
                          backgroundColor: cStyle.backgroundColor || 'transparent',
                          fontSize: parseFloat(cStyle.fontSize) || 14,
                          fontWeight: Number(cStyle.fontWeight) || 400,
                        };
                      });
                    return {
                      selector: buildSelector(dlg),
                      backgroundColor: dlgBg,
                      backdropColor,
                      pageBackgroundColor: pageBg,
                      isFullBleedWrapper: isTransparentColor(dlgBg) && coversViewport && hasOpaqueChild,
                      controls,
                    };
                  });
              });
              if (Array.isArray(probedDialogs) && probedDialogs.length > 0) {
                openDialogs.push(...probedDialogs);
              }
            } finally {
              try {
                if (page.keyboard && typeof page.keyboard.press === 'function') {
                  await page.keyboard.press('Escape');
                }
                await page.evaluate(() => {
                  for (const d of document.querySelectorAll('dialog[open]')) {
                    if (typeof d.close === 'function') d.close();
                  }
                });
              } catch {
                // Ignore close cleanup errors
              }
            }
          }
        }
      }
    } catch {
      // Ignore mobile drawer probe failures on non-standard pages/mocks
    }
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  const runningAfter = await page.evaluate(() => {
    if (typeof document.getAnimations !== 'function') return 0;
    return document.getAnimations().filter((a) => a.playState === 'running').length;
  });

  return {
    theme,
    viewport: viewportName,
    route: route || undefined,
    preset: preset || undefined,
    isMobile: typeof viewportPreset === 'object' ? Boolean(viewportPreset.isMobile) : undefined,
    hasTouch: typeof viewportPreset === 'object' ? Boolean(viewportPreset.hasTouch) : undefined,
    innerWidth: baseSnapshot.innerWidth,
    scrollWidth: baseSnapshot.scrollWidth,
    formControls: baseSnapshot.formControls,
    interactiveControls: baseSnapshot.interactiveControls,
    accentContrastTargets: baseSnapshot.accentContrastTargets || [],
    brokenImages: baseSnapshot.brokenImages || [],
    fixedOverlaps: baseSnapshot.fixedOverlaps || [],
    openDialogs,
    pageErrors: runtimeEvents.pageErrors || [],
    hydrationErrors: runtimeEvents.hydrationErrors || [],
    polarity: baseSnapshot.polarity,
    cls: typeof baseSnapshot.cls === 'number' ? baseSnapshot.cls : 0,
    reducedMotion: {
      hasAnimations: baseSnapshot.runningBefore > 0,
      reducedMotionCollapses: runningAfter === 0,
      activeAnimationsAfterReduce: runningAfter,
    },
  };
}

function resolveViewportList(devices, viewports) {
  if (Array.isArray(devices) && devices.length > 0) {
    return devices.map((name) => {
      if (!Object.hasOwn(DEVICE_PRESETS, name)) {
        throw new Error(`Unknown device "${name}". Valid devices: ${Object.keys(DEVICE_PRESETS).join(', ')}`);
      }
      return DEVICE_PRESETS[name];
    });
  }
  if (typeof devices === 'string' && devices.trim()) {
    return resolveViewportList(
      devices.split(',').map((s) => s.trim()).filter(Boolean),
      viewports
    );
  }
  return viewports === 'both'
    ? [VIEWPORT_PRESETS.mobile, VIEWPORT_PRESETS.desktop]
    : [VIEWPORT_PRESETS[viewports]];
}

function resolveRouteList(routes) {
  if (Array.isArray(routes) && routes.length > 0) {
    return routes;
  }
  if (typeof routes === 'string' && routes.trim()) {
    const list = routes.split(',').map((s) => s.trim()).filter(Boolean);
    if (list.length > 0) return list;
  }
  return [null];
}

function resolvePresetList(presets) {
  let list = [];
  if (Array.isArray(presets) && presets.length > 0) {
    list = presets;
  } else if (typeof presets === 'string' && presets.trim()) {
    list = presets.split(',').map((s) => s.trim()).filter(Boolean);
  }
  if (list.length === 0) return [null];
  for (const p of list) {
    if (!PRESETS[p]) {
      throw new Error(`Unknown preset "${p}". Valid presets: ${Object.keys(PRESETS).join(', ')}`);
    }
  }
  return list;
}

function resolveMaskSelectors(maskSelectors) {
  if (Array.isArray(maskSelectors)) {
    return maskSelectors.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof maskSelectors === 'string' && maskSelectors.trim()) {
    return maskSelectors.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function routeToSlug(route) {
  if (!route) return '';
  const cleaned = route.replace(/^\/+/, '').replace(/\//g, '-');
  return cleaned || 'root';
}

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

/**
 * Pure-Node PNG decoder using `node:zlib` (0 external dependencies).
 * Supports 8-bit Grayscale (0), RGB (2), Grayscale+Alpha (4), and RGBA (6).
 */
export function decodePng(buffer) {
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  if (buf.length < 8 || !buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error('Invalid PNG signature');
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatChunks = [];

  while (offset + 8 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > buf.length) break;

    if (type === 'IHDR') {
      width = buf.readUInt32BE(dataStart);
      height = buf.readUInt32BE(dataStart + 4);
      bitDepth = buf[dataStart + 8];
      colorType = buf[dataStart + 9];
    } else if (type === 'IDAT') {
      idatChunks.push(buf.subarray(dataStart, dataEnd));
    } else if (type === 'IEND') {
      break;
    }
    offset = dataEnd + 4;
  }

  if (!width || !height) {
    throw new Error('Missing PNG IHDR dimensions');
  }
  if (bitDepth !== 8) {
    throw new Error(`Unsupported PNG bit depth: ${bitDepth}`);
  }

  const channelsMap = { 0: 1, 2: 3, 4: 2, 6: 4 };
  const bpp = channelsMap[colorType];
  if (!bpp) {
    throw new Error(`Unsupported PNG color type: ${colorType}`);
  }

  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const stride = width * bpp;
  const rgba = Buffer.alloc(width * height * 4);
  const prevRow = Buffer.alloc(stride);
  const currRow = Buffer.alloc(stride);

  for (let y = 0; y < height; y += 1) {
    const rowOffset = y * (stride + 1);
    const filterType = raw[rowOffset];
    for (let x = 0; x < stride; x += 1) {
      const rawByte = raw[rowOffset + 1 + x];
      const a = x >= bpp ? currRow[x - bpp] : 0;
      const b = prevRow[x];
      const c = x >= bpp ? prevRow[x - bpp] : 0;
      let val = rawByte;
      if (filterType === 1) val = (rawByte + a) & 0xff;
      else if (filterType === 2) val = (rawByte + b) & 0xff;
      else if (filterType === 3) val = (rawByte + ((a + b) >> 1)) & 0xff;
      else if (filterType === 4) val = (rawByte + paethPredictor(a, b, c)) & 0xff;
      currRow[x] = val;
    }

    for (let x = 0; x < width; x += 1) {
      const dst = (y * width + x) * 4;
      const src = x * bpp;
      if (colorType === 6) {
        rgba[dst] = currRow[src];
        rgba[dst + 1] = currRow[src + 1];
        rgba[dst + 2] = currRow[src + 2];
        rgba[dst + 3] = currRow[src + 3];
      } else if (colorType === 2) {
        rgba[dst] = currRow[src];
        rgba[dst + 1] = currRow[src + 1];
        rgba[dst + 2] = currRow[src + 2];
        rgba[dst + 3] = 255;
      } else if (colorType === 4) {
        rgba[dst] = currRow[src];
        rgba[dst + 1] = currRow[src];
        rgba[dst + 2] = currRow[src];
        rgba[dst + 3] = currRow[src + 1];
      } else {
        rgba[dst] = currRow[src];
        rgba[dst + 1] = currRow[src];
        rgba[dst + 2] = currRow[src];
        rgba[dst + 3] = 255;
      }
    }

    currRow.copy(prevRow);
  }

  return { width, height, data: rgba };
}

/**
 * Compare two PNG buffers pixel-by-pixel and return diff metrics.
 */
export function comparePngBuffers(bufA, bufB) {
  const imgA = decodePng(bufA);
  const imgB = decodePng(bufB);
  if (imgA.width !== imgB.width || imgA.height !== imgB.height) {
    const totalPixels = Math.max(imgA.width * imgA.height, imgB.width * imgB.height);
    return {
      width: imgB.width,
      height: imgB.height,
      totalPixels,
      diffPixels: totalPixels,
      diffRatio: 1,
      dimensionMismatch: true,
    };
  }

  const totalPixels = imgA.width * imgA.height;
  let diffPixels = 0;
  for (let i = 0; i < imgA.data.length; i += 4) {
    if (
      imgA.data[i] !== imgB.data[i] ||
      imgA.data[i + 1] !== imgB.data[i + 1] ||
      imgA.data[i + 2] !== imgB.data[i + 2] ||
      imgA.data[i + 3] !== imgB.data[i + 3]
    ) {
      diffPixels += 1;
    }
  }

  return {
    width: imgA.width,
    height: imgA.height,
    totalPixels,
    diffPixels,
    diffRatio: totalPixels > 0 ? diffPixels / totalPixels : 0,
    dimensionMismatch: false,
  };
}

/**
 * Run a live browser audit against a URL using opt-in Playwright.
 * Never throws when Playwright is missing; returns `{ status: 'playwright_unavailable', ... }`.
 */
export async function runLiveAudit(options = {}) {
  const {
    url,
    theme = 'both',
    viewports = 'both',
    devices = null,
    routes = null,
    presets = null,
    playwrightFrom = null,
    screenshotDir = null,
    baselineDir = null,
    updateBaselines = false,
    diffThreshold = 0.02,
    maskSelectors = null,
    timeout = 15000,
    strict = false,
    playwrightLoader = null,
  } = options;

  if (!url || typeof url !== 'string') {
    throw new Error('A target <url> is required.');
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error(`Invalid URL: "${url}". Expected http:// or https:// URL.`);
  }
  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error(`Unsupported URL protocol "${parsedUrl.protocol}". Expected http: or https:.`);
  }

  let playwright;
  try {
    playwright = playwrightLoader ? await playwrightLoader() : await resolvePlaywright(playwrightFrom);
  } catch (err) {
    return {
      status: 'playwright_unavailable',
      exitCode: 2,
      message: `Playwright is not available: ${err.message}`,
      installHint: 'npm install -D playwright && npx playwright install chromium',
    };
  }

  if (!playwright || !playwright.chromium) {
    return {
      status: 'playwright_unavailable',
      exitCode: 2,
      message: 'Playwright chromium launcher is not available.',
      installHint: 'npm install -D playwright && npx playwright install chromium',
    };
  }

  const themes = theme === 'both' ? ['dark', 'light'] : [theme];
  const viewportList = resolveViewportList(devices, viewports);
  const routeList = resolveRouteList(routes);
  const presetList = resolvePresetList(presets);
  const resolvedMasks = resolveMaskSelectors(maskSelectors);

  if (screenshotDir) {
    fs.mkdirSync(screenshotDir, { recursive: true });
  }
  if (baselineDir && updateBaselines) {
    fs.mkdirSync(baselineDir, { recursive: true });
  }

  const findings = [];
  const screenshots = [];
  let checksRun = 0;

  const browser = await playwright.chromium.launch({ headless: true });
  try {
    for (const currentTheme of themes) {
      for (const vp of viewportList) {
        const contextOptions = {
          viewport: { width: vp.width, height: vp.height },
          colorScheme: currentTheme,
        };
        if (vp.deviceScaleFactor) contextOptions.deviceScaleFactor = vp.deviceScaleFactor;
        if (typeof vp.isMobile === 'boolean') contextOptions.isMobile = vp.isMobile;
        if (typeof vp.hasTouch === 'boolean') contextOptions.hasTouch = vp.hasTouch;

        const context = await browser.newContext(contextOptions);
        try {
          for (const currentRoute of routeList) {
            const targetUrl = currentRoute ? new URL(currentRoute, parsedUrl).href : url;
            const page = await context.newPage();
            const pageErrors = [];
            const hydrationErrors = [];

            if (typeof page.on === 'function') {
              page.on('pageerror', (err) => {
                pageErrors.push(err?.message || String(err));
              });
              page.on('console', (msg) => {
                const msgType = typeof msg.type === 'function' ? msg.type() : msg.type;
                if (msgType === 'error' || msgType === 'warning') {
                  const text = typeof msg.text === 'function' ? msg.text() : String(msg.text || '');
                  if (/hydration/i.test(text) || /Minified React error #(418|423|425)/i.test(text)) {
                    hydrationErrors.push(text);
                  }
                }
              });
            }

            page.setDefaultTimeout(timeout);
            if (typeof page.addInitScript === 'function') {
              await page.addInitScript(() => {
                window.__precisionCls = 0;
                if (typeof PerformanceObserver === 'function') {
                  try {
                    const po = new PerformanceObserver((list) => {
                      for (const entry of list.getEntries()) {
                        if (!entry.hadRecentInput) {
                          window.__precisionCls += entry.value || 0;
                        }
                      }
                    });
                    po.observe({ type: 'layout-shift', buffered: true });
                  } catch {
                    // layout-shift unsupported in this engine
                  }
                }
              });
            }
            await page.goto(targetUrl, { waitUntil: 'load', timeout });

            for (const currentPreset of presetList) {
              if (typeof page.emulateMedia === 'function') {
                await page.emulateMedia({ reducedMotion: 'no-preference' });
              }

              if (currentPreset) {
                const tokens = resolveTokens({ preset: currentPreset, brand: 'Audit', primary: null, secondary: null });
                const isDark = currentTheme === 'dark';
                await page.evaluate(
                  (vars) => {
                    const root = document.documentElement;
                    for (const [k, v] of Object.entries(vars)) {
                      root.style.setProperty(k, v);
                    }
                  },
                  {
                    '--brand-primary': (isDark ? tokens.primaryDark : tokens.primary).toLowerCase(),
                    '--brand-secondary': (isDark ? tokens.secondaryDark : tokens.secondary).toLowerCase(),
                    '--brand-foreground': (isDark ? tokens.primaryDarkForeground : tokens.primaryForeground).toLowerCase(),
                    '--brand-secondary-foreground': (isDark ? tokens.secondaryDarkForeground : tokens.secondaryForeground).toLowerCase(),
                    '--on-brand-gradient': (isDark ? tokens.onBrandGradientDark : tokens.onBrandGradient).toLowerCase(),
                  }
                );
              }

              if (typeof page.evaluate === 'function') {
                await page.evaluate(() => document.fonts?.ready);
              }

              if (screenshotDir || baselineDir) {
                const routeSuffix = currentRoute ? `-${routeToSlug(currentRoute)}` : '';
                const presetSuffix = currentPreset ? `-${currentPreset}` : '';
                const filename = `${vp.name}-${currentTheme}${routeSuffix}${presetSuffix}.png`;
                let shotBuffer = null;

                const maskLocators =
                  resolvedMasks.length > 0 && typeof page.locator === 'function'
                    ? resolvedMasks.map((sel) => page.locator(sel))
                    : null;
                const needsCssMaskFallback =
                  resolvedMasks.length > 0 && !maskLocators && typeof page.evaluate === 'function';

                if (needsCssMaskFallback) {
                  await page.evaluate((selectors) => {
                    window.__precisionMaskedEls = [];
                    for (const sel of selectors) {
                      for (const el of document.querySelectorAll(sel)) {
                        window.__precisionMaskedEls.push([el, el.style.visibility]);
                        el.style.visibility = 'hidden';
                      }
                    }
                  }, resolvedMasks);
                }

                try {
                  const shotOpts = {
                    fullPage: false,
                    ...(maskLocators ? { mask: maskLocators } : {}),
                  };
                  if (screenshotDir) {
                    const shotPath = path.join(screenshotDir, filename);
                    const res = await page.screenshot({ ...shotOpts, path: shotPath });
                    screenshots.push(shotPath);
                    if (Buffer.isBuffer(res)) {
                      shotBuffer = res;
                    } else if (fs.existsSync(shotPath)) {
                      shotBuffer = fs.readFileSync(shotPath);
                    }
                  } else {
                    const res = await page.screenshot(shotOpts);
                    if (Buffer.isBuffer(res)) {
                      shotBuffer = res;
                    }
                  }
                } finally {
                  if (needsCssMaskFallback) {
                    await page.evaluate(() => {
                      for (const [el, prev] of window.__precisionMaskedEls || []) {
                        el.style.visibility = prev;
                      }
                      delete window.__precisionMaskedEls;
                    });
                  }
                }

                if (baselineDir && shotBuffer) {
                  const baselinePath = path.join(baselineDir, filename);
                  if (updateBaselines) {
                    fs.writeFileSync(baselinePath, shotBuffer);
                  } else if (fs.existsSync(baselinePath)) {
                    const baselineBuf = fs.readFileSync(baselinePath);
                    const diff = comparePngBuffers(baselineBuf, shotBuffer);
                    if (diff.diffRatio > diffThreshold) {
                      addLiveFinding(
                        findings,
                        'visual-regression',
                        `Visual regression for ${filename}: ${(diff.diffRatio * 100).toFixed(2)}% pixels changed (> ${(diffThreshold * 100).toFixed(2)}% threshold).`,
                        {
                          theme: currentTheme,
                          viewport: vp.name,
                          ...(currentRoute ? { route: currentRoute } : {}),
                          ...(currentPreset ? { preset: currentPreset } : {}),
                          diffRatio: Number(diff.diffRatio.toFixed(4)),
                        }
                      );
                    }
                  }
                }
              }

              const snapshot = await collectDomSnapshot(
                page,
                currentTheme,
                vp,
                { pageErrors, hydrationErrors },
                currentRoute,
                currentPreset
              );
              findings.push(...evaluatePageSnapshot(snapshot));
              checksRun += 1;
            }

            if (typeof page.close === 'function') {
              await page.close();
            }
          }
        } finally {
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }

  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warn').length;
  const passed = errors === 0 && (!strict || warnings === 0);

  return {
    status: passed ? 'pass' : 'fail',
    exitCode: passed ? 0 : 1,
    url,
    checksRun,
    errors,
    warnings,
    passed,
    findings,
    screenshots,
  };
}

export function buildLiveAiRepairPrompt(result, targetAgent = 'generic') {
  const findings = result?.findings;
  if (!Array.isArray(findings) || findings.length === 0) return '';

  const agentKey = Object.prototype.hasOwnProperty.call(REPAIR_AGENT_HEADERS, targetAgent)
    ? targetAgent
    : 'generic';
  const header = REPAIR_AGENT_HEADERS[agentKey];
  const lines = [
    `[${header} — Live Browser Critic]`,
    `Target URL: ${result.url || 'unknown'} (${result.checksRun ?? 0} check(s), ${result.errors ?? 0} error(s), ${result.warnings ?? 0} warning(s))`,
    '',
    'Fix ONLY the live browser audit findings listed below. Preserve existing routes, state, and API contracts—apply minimal, targeted CSS/DOM fixes.',
    '',
    'Findings:',
  ];

  findings.forEach((f, idx) => {
    const routePart = f.route ? ` ${f.route}` : '';
    const presetPart = f.preset ? ` [${f.preset}]` : '';
    const context = `${f.viewport || 'unknown'}/${f.theme || 'unknown'}${routePart}${presetPart}`;
    const fix = LIVE_REMEDIATION[f.rule] || f.message;
    lines.push(`${idx + 1}. [${String(f.severity || 'warn').toUpperCase()}] (${context}) — ${f.rule}`);
    if (f.selector) {
      lines.push(`   Selector: ${f.selector}`);
    }
    lines.push(`   Issue: ${f.message}`);
    lines.push(`   Fix: ${fix}`);
  });

  lines.push('');
  lines.push('After applying fixes, re-run audit-live.mjs and verify 0 errors and 0 warnings.');
  return lines.join('\n');
}

export function formatLiveMarkdownReport(result) {
  const findings = Array.isArray(result?.findings) ? result.findings : [];
  const lines = [
    '## Precision Lab Live UI Audit',
    '',
    `- **URL:** \`${result?.url || 'unknown'}\``,
    `- **Status:** ${result?.status || (result?.passed ? 'pass' : 'fail')}`,
    `- **Checks:** ${result?.checksRun ?? 0} | **Errors:** ${result?.errors ?? 0} | **Warnings:** ${result?.warnings ?? 0}`,
    '',
  ];

  if (findings.length === 0) {
    lines.push('No live DOM or visual findings detected.');
  } else {
    lines.push('### Findings', '');
    lines.push('| Severity | Context | Rule | Message | Remediation |');
    lines.push('| --- | --- | --- | --- | --- |');
    for (const f of findings) {
      const routePart = f.route ? ` ${f.route}` : '';
      const context = `${f.viewport || 'unknown'}/${f.theme || 'unknown'}${routePart}`;
      const remediation = LIVE_REMEDIATION[f.rule] || '';
      const safeMsg = String(f.message || '').replace(/\|/g, '\\|');
      const safeRem = String(remediation).replace(/\|/g, '\\|');
      lines.push(
        `| ${String(f.severity || 'warn').toUpperCase()} | ${context} | \`${f.rule}\` | ${safeMsg} | ${safeRem} |`
      );
    }
  }

  if (result?.repairPrompt) {
    lines.push('', `### AI Repair Prompt (${result.targetAgent || 'generic'})`, '', '```text', result.repairPrompt, '```');
  }

  return `${lines.join('\n')}\n`;
}

export async function runLiveAuditCli(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  if (opts.help) {
    printHelp();
    return { exitCode: 0, help: true };
  }
  if (!opts.url) {
    throw new Error('Missing required <url> argument. Run with --help for usage.');
  }

  const result = await runLiveAudit(opts);

  if (result.status === 'playwright_unavailable') {
    if (opts.format === 'json') {
      process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    } else if (opts.format === 'markdown') {
      process.stdout.write(formatLiveMarkdownReport(result));
    } else {
      process.stderr.write(`${result.message}\nInstall hint: ${result.installHint}\n`);
    }
    return result;
  }

  const outputResult = { ...result };
  if (opts.repairPrompt && Array.isArray(result.findings) && result.findings.length > 0) {
    outputResult.repairPrompt = buildLiveAiRepairPrompt(result, opts.agent);
    outputResult.targetAgent = opts.agent;
  }

  if (opts.format === 'json') {
    process.stdout.write(JSON.stringify(outputResult, null, 2) + '\n');
  } else if (opts.format === 'markdown') {
    process.stdout.write(formatLiveMarkdownReport(outputResult));
  } else {
    process.stdout.write(
      `Precision Lab Live UI Audit: ${outputResult.checksRun} check(s), ${outputResult.errors} error(s), ${outputResult.warnings} warning(s)\n`
    );
    for (const f of outputResult.findings) {
      const routePart = f.route ? ` ${f.route}` : '';
      process.stdout.write(
        `  [${f.severity.toUpperCase()}] (${f.viewport}/${f.theme}${routePart}) ${f.rule}: ${f.message}\n`
      );
    }
    if (outputResult.repairPrompt) {
      process.stdout.write(
        `\n--- AI Repair Prompt (${outputResult.targetAgent}) ---\n${outputResult.repairPrompt}\n`
      );
    }
  }

  return outputResult;
}

if (isMainModule(import.meta.url)) {
  runLiveAuditCli()
    .then((res) => {
      process.exitCode = res.exitCode ?? 0;
    })
    .catch((err) => {
      process.stderr.write(`Error: ${err.message}\n`);
      process.exitCode = 1;
    });
}
