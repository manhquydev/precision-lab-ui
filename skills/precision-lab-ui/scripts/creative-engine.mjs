#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { isMainModule } from './is-main-module.mjs';
import {
  normalizeHex,
  hexToRgb,
  rgbToHex,
  contrastRatio,
  apcaContrast,
  pickReadableForeground,
  pickGradientForeground,
  formatHslTriplet,
  formatRgbTriplet,
} from './init-tokens.mjs';

export const AESTHETIC_ARCHETYPES = {
  'swiss-editorial': {
    id: 'swiss-editorial',
    label: 'Swiss Editorial',
    defaultLayout: 'editorial-monograph',
    defaultMotion: 'calm-zero-motion',
    defaultHue: 215,
    defaultSecondaryHue: 160,
    chromaScale: 0.9,
    typography: {
      display: "'Space Grotesk', 'Be Vietnam Pro', 'Inter', system-ui, sans-serif",
      body: "'Inter', system-ui, -apple-system, sans-serif",
      mono: "'JetBrains Mono', 'Consolas', monospace",
      scaleRatio: 1.25,
      trackingDisplay: '-0.03em',
    },
    radii: { sm: '2px', md: '6px', lg: '10px', pill: '9999px' },
    borders: { hairlineWidth: '1px', style: 'solid', emphasis: '1px crisp structural grid' },
    shadowPhilosophy: 'Zero-blur hairline separation; elevation expressed via surface contrast.',
    antiCookieCutterNotes: [
      'Avoid generic SaaS rounded-2xl cards with drop shadows; rely on 1px hairline rules and generous asymmetric whitespace.',
      'Pair tight-tracked display headings with tabular-nums metadata and left-aligned editorial prose.',
      'Use brand accent sparingly on primary CTAs, active indicators, and key data callouts.',
    ],
  },
  'neo-brutalist': {
    id: 'neo-brutalist',
    label: 'Neo-Brutalist',
    defaultLayout: 'asymmetric-split',
    defaultMotion: 'tactical-canvas-2d',
    defaultHue: 38,
    defaultSecondaryHue: 348,
    chromaScale: 1.15,
    typography: {
      display: "'Space Grotesk', 'Archivo Black', system-ui, sans-serif",
      body: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', monospace",
      scaleRatio: 1.333,
      trackingDisplay: '-0.04em',
    },
    radii: { sm: '0px', md: '2px', lg: '4px', pill: '2px' },
    borders: { hairlineWidth: '2px', style: 'solid', emphasis: '2px hard ink border' },
    shadowPhilosophy: 'Hard-edged 4px 4px 0px offset ink shadows; zero Gaussian blur.',
    antiCookieCutterNotes: [
      'Reject soft glassmorphism and pastel gradients; use sharp 0-4px corners and 2px solid borders.',
      'Anchor every card or CTA with a hard offset shadow or high-contrast ink block.',
      'Keep typography bold, unapologetic, and tightly cropped.',
    ],
  },
  'warm-organic': {
    id: 'warm-organic',
    label: 'Warm Organic',
    defaultLayout: 'narrative-scroll',
    defaultMotion: 'parallax-depth-2_5d',
    defaultHue: 28,
    defaultSecondaryHue: 145,
    chromaScale: 0.78,
    typography: {
      display: "'Instrument Serif', 'Newsreader', Georgia, serif",
      body: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', monospace",
      scaleRatio: 1.25,
      trackingDisplay: '-0.02em',
    },
    radii: { sm: '8px', md: '14px', lg: '22px', pill: '9999px' },
    borders: { hairlineWidth: '1px', style: 'solid', emphasis: '1px warm stone hairline' },
    shadowPhilosophy: 'Diffuse ambient shadows tinted toward warm umber rather than pure black.',
    antiCookieCutterNotes: [
      'Avoid cold pure-black (#000) or sterile neon cyan; warm the neutral ramp slightly while preserving AA/AAA contrast.',
      'Combine editorial serif display headlines with humanist sans body copy.',
      'Use organic cadence and staggered reveal pacing instead of rigid dashboard grids.',
    ],
  },
  'spatial-bento': {
    id: 'spatial-bento',
    label: 'Spatial Bento',
    defaultLayout: 'bento-modular',
    defaultMotion: 'css-3d-micro-tilt',
    defaultHue: 235,
    defaultSecondaryHue: 185,
    chromaScale: 0.95,
    typography: {
      display: "'Space Grotesk', 'Inter', system-ui, sans-serif",
      body: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', monospace",
      scaleRatio: 1.2,
      trackingDisplay: '-0.025em',
    },
    radii: { sm: '8px', md: '12px', lg: '18px', pill: '9999px' },
    borders: { hairlineWidth: '1px', style: 'solid', emphasis: '1px luminous rim' },
    shadowPhilosophy: 'Subtle top-edge specular highlight paired with restrained depth layering.',
    antiCookieCutterNotes: [
      'Vary bento cell aspect ratios (2x1, 1x2, 2x2) rather than uniform 3-column card grids.',
      'Ensure every bento tile has a single clear focal metric or visual anchor—no cluttered multi-CTA tiles.',
      'Keep CSS 3D micro-tilt strictly opt-in under hover-capable pointers and prefers-reduced-motion: no-preference.',
    ],
  },
  'high-craft-monochrome': {
    id: 'high-craft-monochrome',
    label: 'High-Craft Monochrome',
    defaultLayout: 'dashboard-workbench',
    defaultMotion: 'calm-zero-motion',
    defaultHue: 240,
    defaultSecondaryHue: 240,
    chromaScale: 0.08,
    typography: {
      display: "'Space Grotesk', 'Inter', system-ui, sans-serif",
      body: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', monospace",
      scaleRatio: 1.2,
      trackingDisplay: '-0.03em',
    },
    radii: { sm: '4px', md: '8px', lg: '12px', pill: '9999px' },
    borders: { hairlineWidth: '1px', style: 'solid', emphasis: '1px precision ink hairline' },
    shadowPhilosophy: 'No drop shadows; hierarchy relies on luminance steps and typographic weight.',
    antiCookieCutterNotes: [
      'Never pair a light monochrome accent (#FAFAFA) with white text; always bind --brand-foreground / --on-brand-gradient.',
      'Use micro-contrast luminance steps (#09090B -> #111115 -> #18181B) instead of colored backgrounds.',
      'Reserve saturated color strictly for semantic status (pass/fail/warning).',
    ],
  },
  'kinetic-typographic': {
    id: 'kinetic-typographic',
    label: 'Kinetic Typographic',
    defaultLayout: 'narrative-scroll',
    defaultMotion: 'kinetic-type-choreography',
    defaultHue: 265,
    defaultSecondaryHue: 155,
    chromaScale: 1.05,
    typography: {
      display: "'Syne', 'Space Grotesk', system-ui, sans-serif",
      body: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', monospace",
      scaleRatio: 1.333,
      trackingDisplay: '-0.04em',
    },
    radii: { sm: '4px', md: '8px', lg: '14px', pill: '9999px' },
    borders: { hairlineWidth: '1px', style: 'solid', emphasis: '1px rule divider' },
    shadowPhilosophy: 'Flat graphic contrast with crisp typographic layering.',
    antiCookieCutterNotes: [
      'Let oversized display typography carry the hero composition instead of generic stock illustrations.',
      'Keep kinetic transforms compositor-only (transform, opacity) and respect prefers-reduced-motion: reduce.',
      'Maintain strict 4.5:1 / 3:1 contrast even during animated state transitions.',
    ],
  },
};

export const LAYOUT_GRAMMARS = {
  'editorial-monograph': {
    id: 'editorial-monograph',
    label: 'Editorial Monograph',
    structure: 'Single-column narrative spine with asymmetric 12-col pull-quotes and sticky index rail.',
    maxMeasureCh: 68,
    gridColumns: 12,
  },
  'bento-modular': {
    id: 'bento-modular',
    label: 'Bento Modular',
    structure: 'Mixed-span CSS Grid (2x2 hero, 2x1 telemetry, 1x1 metric tiles) with uniform 16px-20px gutters.',
    maxMeasureCh: 60,
    gridColumns: 4,
  },
  'asymmetric-split': {
    id: 'asymmetric-split',
    label: 'Asymmetric Split',
    structure: '42/58 sticky thesis column paired with scrolling visual proof or interactive workbench.',
    maxMeasureCh: 58,
    gridColumns: 12,
  },
  'dashboard-workbench': {
    id: 'dashboard-workbench',
    label: 'Dashboard Workbench',
    structure: 'Compact top command bar, collapsible left rail, high-density tabular/inspector main canvas.',
    maxMeasureCh: 72,
    gridColumns: 12,
  },
  'narrative-scroll': {
    id: 'narrative-scroll',
    label: 'Narrative Scroll',
    structure: 'Full-bleed chapter bands alternating typographic statements with interactive focal stages.',
    maxMeasureCh: 64,
    gridColumns: 12,
  },
};

export const MOTION_ARCHETYPES = {
  'calm-zero-motion': {
    id: 'calm-zero-motion',
    label: 'Calm Zero-Motion',
    tier: 'static-first',
    properties: ['opacity', 'color', 'border-color'],
    durationMs: 140,
    reducedMotionFallback: 'Immediate state switch (0ms) with zero spatial displacement.',
  },
  'tactical-canvas-2d': {
    id: 'tactical-canvas-2d',
    label: 'Tactical Canvas 2D',
    tier: '2d-canvas',
    properties: ['transform', 'opacity'],
    durationMs: 180,
    reducedMotionFallback: 'Static rendered grid/diagram frame without requestAnimationFrame loop.',
  },
  'css-3d-micro-tilt': {
    id: 'css-3d-micro-tilt',
    label: 'CSS 3D Micro-Tilt',
    tier: 'css-3d',
    properties: ['transform', 'opacity'],
    durationMs: 220,
    reducedMotionFallback: 'Flat 2D card with crisp border highlight on hover/focus.',
  },
  'parallax-depth-2_5d': {
    id: 'parallax-depth-2_5d',
    label: 'Parallax Depth 2.5D',
    tier: 'scroll-depth',
    properties: ['transform', 'opacity'],
    durationMs: 320,
    reducedMotionFallback: 'Stacked static sections with zero scroll-linked translation.',
  },
  'kinetic-type-choreography': {
    id: 'kinetic-type-choreography',
    label: 'Kinetic Type Choreography',
    tier: 'typographic-motion',
    properties: ['transform', 'opacity'],
    durationMs: 260,
    reducedMotionFallback: 'Full-opacity static display headline with instant reveal.',
  },
};

export const INVARIANT_LAWS = [
  'Zero UI emojis anywhere in product chrome; use crisp 1.6-2px stroke icons.',
  'Enforce >= 44px touch targets on coarse pointers and >= 16px input font-size on mobile.',
  'Every interactive solid or gradient surface must use auto-contrast foreground tokens (--brand-foreground / --on-brand-gradient) meeting WCAG AA (>= 4.5:1 normal, >= 3.0:1 large).',
  'All motion primitives must honor prefers-reduced-motion: reduce and animate compositor-only properties (transform, opacity).',
  'Never render unverified fake telemetry, personal contact leaks, or unguarded innerHTML/dangerouslySetInnerHTML.',
];

function oklchToLinearSrgb(L, C, H) {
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

function inSrgbGamut({ r, g, b }) {
  const eps = 1e-6;
  return r >= -eps && r <= 1 + eps && g >= -eps && g <= 1 + eps && b >= -eps && b <= 1 + eps;
}

function linearToSrgbByte(c) {
  const clamped = Math.max(0, Math.min(1, c));
  const encoded = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
  return Math.round(encoded * 255);
}

/**
 * Convert OKLCH (L in 0..1, C >= 0, H in 0..360) to sRGB hex with chroma gamut clamping.
 * @param {number} L
 * @param {number} C
 * @param {number} H
 * @returns {string}
 */
export function oklchToHex(L, C, H) {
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

/**
 * Convert an sRGB hex color to OKLCH { L, C, H }.
 * @param {string} hex
 * @returns {{ L: number, C: number, H: number }}
 */
export function hexToOklch(hex) {
  const { r, g, b } = hexToRgb(normalizeHex(hex));
  const toLinear = (v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const rl = toLinear(r);
  const gl = toLinear(g);
  const bl = toLinear(b);

  const l = 0.4122214708 * rl + 0.5363325363 * gl + 0.0514459929 * bl;
  const m = 0.2119034982 * rl + 0.6806995451 * gl + 0.1073969566 * bl;
  const s = 0.0883024619 * rl + 0.2817188376 * gl + 0.6299787005 * bl;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  const L = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_;
  const bLab = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_;

  const C = Math.sqrt(a * a + bLab * bLab);
  const H = C < 1e-5 ? 0 : ((Math.atan2(bLab, a) * 180) / Math.PI + 360) % 360;

  return {
    L: Number(L.toFixed(4)),
    C: Number(C.toFixed(4)),
    H: Number(H.toFixed(2)),
  };
}

function measureContrast(fgHex, bgHex, largeText = false) {
  const wcagRatio = Number(contrastRatio(fgHex, bgHex).toFixed(2));
  const apcaLc = apcaContrast(fgHex, bgHex);
  const threshold = largeText ? 3.0 : 4.5;
  return {
    foreground: fgHex,
    background: bgHex,
    wcagRatio,
    apcaLc,
    aaPass: wcagRatio >= threshold,
  };
}

function tuneAccentForContrast(L, C, H, darkInk = '#09090B', lightInk = '#FFFFFF') {
  let hex = oklchToHex(L, C, H);
  let fg = pickReadableForeground(hex, darkInk, lightInk);
  let ratio = contrastRatio(fg, hex);
  if (ratio >= 4.5) {
    return { hex, fg };
  }
  // Nudge lightness away from midpoint until >= 4.5:1 is guaranteed
  const dir = fg === normalizeHex(lightInk) ? -0.04 : 0.04;
  let candidateL = L;
  for (let i = 0; i < 12; i += 1) {
    candidateL = Math.max(0.15, Math.min(0.95, candidateL + dir));
    hex = oklchToHex(candidateL, C, H);
    fg = pickReadableForeground(hex, darkInk, lightInk);
    ratio = contrastRatio(fg, hex);
    if (ratio >= 4.5) break;
  }
  return { hex, fg };
}

/**
 * Synthesize a complete, contrast-verified creative design direction from brand, domain, and aesthetic axes.
 * @param {object} [options]
 */
export const VALID_POLARITIES = [
  'dark-first',
  'light-first',
  'dual-polarity',
  'dark-only',
  'light-only',
];

export const INTENT_ARCHETYPES = [
  {
    scenarioId: 'admin-ops',
    domain: 'enterprise-operations',
    aesthetic: 'high-craft-monochrome',
    layoutGrammar: 'dashboard-workbench',
    motionArchetype: 'calm-zero-motion',
    polarity: 'dark-only',
    suggestedHue: 240,
    primaryArtifact:
      'Split-pane operational triage queue with keyboard navigation and inline detail inspector',
    recommendedRecipes: [
      'admin-data-table',
      'admin-surface-patterns',
      'accessible-combobox',
      'command-palette',
      'async-lifecycle-data-view',
    ],
    keywords: [
      'linear',
      'vercel',
      'ops',
      'triage',
      'admin',
      'queue',
      'backlog',
      'incident',
      'workbench',
      'high-density',
      'quản trị',
      'vận hành',
      'hàng đợi',
      'xử lý sự cố',
      'bảng điều khiển',
    ],
  },
  {
    scenarioId: 'saas-pricing',
    domain: 'saas-platform',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'asymmetric-split',
    motionArchetype: 'calm-zero-motion',
    polarity: 'dual-polarity',
    suggestedHue: 215,
    primaryArtifact:
      'Interactive billing tier comparator with annual/monthly toggle and live seat calculator',
    recommendedRecipes: [
      'billing-and-quota-plans',
      'pricing-and-booking-trust',
      'adaptive-bento-grid',
      'navigation-chrome',
    ],
    keywords: [
      'stripe',
      'saas',
      'billing',
      'pricing',
      'subscription',
      'checkout',
      'invoice',
      'plan',
      'tier',
      'quota',
      'thanh toán',
      'bảng giá',
      'gói cước',
      'hóa đơn',
      'đăng ký',
    ],
  },
  {
    scenarioId: 'local-booking',
    domain: 'hospitality-booking',
    aesthetic: 'warm-organic',
    layoutGrammar: 'narrative-scroll',
    motionArchetype: 'parallax-depth-2_5d',
    polarity: 'light-only',
    suggestedHue: 28,
    primaryArtifact:
      'Live availability slot picker with instant appointment summary and transparent pricing',
    recommendedRecipes: [
      'pricing-and-booking-trust',
      'form-validation-kit',
      'bottom-sheet',
      'footer-architectures',
    ],
    keywords: [
      'clinic',
      'bookshop',
      'bookstore',
      'hospitality',
      'booking',
      'reservation',
      'appointment',
      'salon',
      'spa',
      'cafe',
      'restaurant',
      'hotel',
      'warm',
      'phòng khám',
      'nhà sách',
      'đặt lịch',
      'đặt bàn',
      'khách sạn',
      'lịch hẹn',
      'ấm áp',
    ],
  },
  {
    scenarioId: 'ai-workspace',
    domain: 'ai-workbench',
    aesthetic: 'spatial-bento',
    layoutGrammar: 'bento-modular',
    motionArchetype: 'tactical-canvas-2d',
    polarity: 'dark-only',
    suggestedHue: 235,
    primaryArtifact:
      'Multi-step agent prompt composer with streaming diff review and approval controls',
    recommendedRecipes: [
      'ai-agent-surface',
      'ai-prompt-composer',
      'ai-approval-and-diff-review',
      'command-palette',
    ],
    keywords: [
      'ai',
      'chat',
      'agent',
      'copilot',
      'llm',
      'prompt',
      'diff',
      'stream',
      'assistant',
      'trí tuệ nhân tạo',
      'trợ lý',
      'trò chuyện',
      'so sánh mã',
      'tác nhân',
    ],
  },
  {
    scenarioId: 'docs-editorial',
    domain: 'developer-documentation',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'editorial-monograph',
    motionArchetype: 'calm-zero-motion',
    polarity: 'dual-polarity',
    suggestedHue: 215,
    primaryArtifact:
      'Sticky section-indexed specification reader with runnable code tabs and keyboard search',
    recommendedRecipes: [
      'navigation-chrome',
      'tabs-and-accordion',
      'command-palette',
      'footer-architectures',
    ],
    keywords: [
      'docs',
      'documentation',
      'api',
      'spec',
      'reference',
      'sdk',
      'changelog',
      'developer',
      'tài liệu',
      'đặc tả',
      'hướng dẫn',
      'lập trình viên',
    ],
  },
  {
    scenarioId: 'auth-settings',
    domain: 'identity-security',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'editorial-monograph',
    motionArchetype: 'calm-zero-motion',
    polarity: 'dual-polarity',
    suggestedHue: 220,
    primaryArtifact:
      'Two-column security and session management ledger with instant key revocation',
    recommendedRecipes: [
      'auth-and-settings-flow',
      'form-validation-kit',
      'tabs-and-accordion',
      'feedback-primitives',
    ],
    keywords: [
      'auth',
      'login',
      'security',
      'settings',
      'password',
      'sso',
      'mfa',
      '2fa',
      'rbac',
      'session',
      'đăng nhập',
      'bảo mật',
      'cài đặt',
      'mật khẩu',
      'phân quyền',
      'xác thực',
    ],
  },
  {
    scenarioId: 'analytics-telemetry',
    domain: 'telemetry-analytics',
    aesthetic: 'spatial-bento',
    layoutGrammar: 'dashboard-workbench',
    motionArchetype: 'tactical-canvas-2d',
    polarity: 'dark-only',
    suggestedHue: 200,
    primaryArtifact:
      'Async telemetry KPI strip with sparkline trends and filterable deployment lifecycle table',
    recommendedRecipes: [
      'async-lifecycle-data-view',
      'kpi-and-sparkline-telemetry',
      'responsive-app-shell',
      'faceted-filter-and-wizard',
    ],
    keywords: [
      'analytics',
      'telemetry',
      'metrics',
      'kpi',
      'chart',
      'sparkline',
      'dashboard',
      'observability',
      'latency',
      'throughput',
      'phân tích',
      'thống kê',
      'biểu đồ',
      'chỉ số',
      'đo lường',
      'giám sát',
    ],
  },
  {
    scenarioId: 'creative-launch',
    domain: 'creative-studio',
    aesthetic: 'neo-brutalist',
    layoutGrammar: 'asymmetric-split',
    motionArchetype: 'kinetic-type-choreography',
    polarity: 'light-only',
    suggestedHue: 38,
    primaryArtifact:
      'High-contrast asymmetric launch showcase with hard ink borders and kinetic headline grid',
    recommendedRecipes: [
      'cinematic-wordmark',
      'adaptive-bento-grid',
      'motion-primitives',
      'footer-architectures',
    ],
    keywords: [
      'neo-brutalist',
      'brutalist',
      'launch',
      'creative',
      'studio',
      'portfolio',
      'agency',
      'manifesto',
      'campaign',
      'poster',
      'sáng tạo',
      'ra mắt',
      'chiến dịch',
      'cá tính',
      'phá cách',
    ],
  },
];

function normalizeIntentText(input) {
  return String(input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export function recommendDesignIntent(queryText = '') {
  const rawLower = String(queryText || '').toLowerCase().trim();
  const normalized = normalizeIntentText(queryText);

  let best = null;
  let bestScore = 0;
  let bestMatched = [];

  if (normalized) {
    for (const arch of INTENT_ARCHETYPES) {
      const matched = [];
      let score = 0;
      for (const kw of arch.keywords) {
        const normKw = normalizeIntentText(kw);
        const isShortAscii = /^[a-z0-9]{1,3}$/.test(normKw);
        let hit = false;
        if (isShortAscii) {
          const re = new RegExp(`(?:^|[^a-z0-9])${normKw}(?:$|[^a-z0-9])`);
          hit = re.test(normalized);
        } else {
          hit = rawLower.includes(kw.toLowerCase()) || normalized.includes(normKw);
        }
        if (hit) {
          matched.push(kw);
          score += kw.includes(' ') || kw.includes('-') ? 2 : 1;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        best = arch;
        bestMatched = matched;
      }
    }
  }

  const chosen = best || INTENT_ARCHETYPES[1]; // default: saas-pricing
  const confidence =
    bestScore > 0 ? Math.min(0.98, Number((0.46 + bestScore * 0.13).toFixed(2))) : 0.35;

  return {
    scenarioId: chosen.scenarioId,
    domain: chosen.domain,
    aesthetic: chosen.aesthetic,
    layoutGrammar: chosen.layoutGrammar,
    motionArchetype: chosen.motionArchetype,
    polarity: chosen.polarity,
    suggestedHue: chosen.suggestedHue,
    primaryArtifact: chosen.primaryArtifact,
    confidence,
    matchedKeywords: bestMatched,
    recommendedRecipes: [...chosen.recommendedRecipes],
  };
}

function buildContrastEntry(surface) {
  const minGrad = Math.min(
    contrastRatio(surface.onBrandGradient, surface.primary),
    contrastRatio(surface.onBrandGradient, surface.secondary)
  );
  return {
    bodyOnCanvas: measureContrast(surface.text, surface.canvas),
    mutedOnCanvas: measureContrast(surface.textMuted, surface.canvas),
    foregroundOnPrimary: measureContrast(surface.primaryForeground, surface.primary),
    foregroundOnSecondary: measureContrast(surface.secondaryForeground, surface.secondary),
    gradientWorstCase: {
      foreground: surface.onBrandGradient,
      minWcagRatio: Number(minGrad.toFixed(2)),
      aaPass: minGrad >= 3.0,
    },
  };
}

function buildCssBlock(selector, colorScheme, surface) {
  const lines = [`${selector} {`];
  if (colorScheme) {
    lines.push(`  color-scheme: ${colorScheme};`);
  }
  lines.push(
    `  --surface-canvas: ${surface.canvas.toLowerCase()};`,
    `  --surface-elevated: ${surface.elevated.toLowerCase()};`,
    `  --surface-muted: ${surface.muted.toLowerCase()};`,
    `  --text-primary: ${surface.text.toLowerCase()};`,
    `  --text-muted: ${surface.textMuted.toLowerCase()};`,
    `  --border-hairline: ${surface.border.toLowerCase()};`,
    `  --brand-primary: ${surface.primary.toLowerCase()};`,
    `  --brand-secondary: ${surface.secondary.toLowerCase()};`,
    `  --brand-primary-hsl: ${formatHslTriplet(surface.primary)};`,
    `  --brand-secondary-hsl: ${formatHslTriplet(surface.secondary)};`,
    `  --brand-foreground: ${surface.primaryForeground.toLowerCase()};`,
    `  --brand-secondary-foreground: ${surface.secondaryForeground.toLowerCase()};`,
    `  --on-brand-gradient: ${surface.onBrandGradient.toLowerCase()};`,
    `  --spot-rgb: ${formatRgbTriplet(surface.primary)};`,
    `}`
  );
  return lines.join('\n');
}

function buildDtcgColorMode(modeLabel, surface) {
  const cap = modeLabel === 'light' ? 'Light' : 'Dark';
  return {
    canvas: { $value: surface.canvas, $type: 'color', $description: `${cap} mode page canvas` },
    elevated: { $value: surface.elevated, $type: 'color', $description: `${cap} mode elevated surface` },
    muted: { $value: surface.muted, $type: 'color', $description: `${cap} mode muted surface` },
    text: { $value: surface.text, $type: 'color', $description: `${cap} mode primary text` },
    border: { $value: surface.border, $type: 'color', $description: `${cap} mode hairline border` },
    brandPrimary: { $value: surface.primary, $type: 'color', $description: `${cap} mode brand primary` },
    brandSecondary: { $value: surface.secondary, $type: 'color', $description: `${cap} mode brand secondary` },
    brandForeground: { $value: surface.primaryForeground, $type: 'color', $description: `Auto-contrast ink on ${modeLabel} primary` },
    onBrandGradient: { $value: surface.onBrandGradient, $type: 'color', $description: `Auto-contrast ink on ${modeLabel} brand gradient` },
  };
}

function resolveBrandAccent({
  customHex,
  customOklch,
  polarity,
  lightCanvas,
  darkCanvas,
  lightL,
  lightC,
  darkL,
  darkC,
  hue,
}) {
  const tunedLight = tuneAccentForContrast(lightL, lightC, hue);
  const tunedDark = tuneAccentForContrast(darkL, darkC, hue);
  if (!customHex || !customOklch) {
    return { light: tunedLight, dark: tunedDark };
  }

  const fg = pickReadableForeground(customHex, '#09090B', '#FFFFFF');
  const passesFg = contrastRatio(fg, customHex) >= 4.5;
  if (!passesFg) {
    return { light: tunedLight, dark: tunedDark };
  }

  const primaryMode = polarity === 'light-only' || polarity === 'light-first' ? 'light' : 'dark';
  const primaryCanvas = primaryMode === 'light' ? lightCanvas : darkCanvas;
  if (contrastRatio(customHex, primaryCanvas) >= 3.0) {
    return primaryMode === 'light'
      ? { light: { hex: customHex, fg }, dark: tunedDark }
      : { light: tunedLight, dark: { hex: customHex, fg } };
  }

  if (polarity === 'dual-polarity' && contrastRatio(customHex, lightCanvas) >= 3.0) {
    return { light: { hex: customHex, fg }, dark: tunedDark };
  }

  return { light: tunedLight, dark: tunedDark };
}

export function synthesizeDesignDirection(options = {}) {
  const intentQuery = typeof options.intent === 'string' ? options.intent.trim() : '';
  const intentRec = intentQuery ? recommendDesignIntent(intentQuery) : null;

  const brand = (options.brand || 'Precision Lab').trim() || 'Precision Lab';
  const domain =
    (options.domain || intentRec?.domain || 'developer-platform').trim() || 'developer-platform';
  const aestheticKey = options.aesthetic || intentRec?.aesthetic || 'swiss-editorial';
  const archetype = AESTHETIC_ARCHETYPES[aestheticKey];
  if (!archetype) {
    throw new Error(
      `Unknown aesthetic "${aestheticKey}". Valid aesthetics: ${Object.keys(AESTHETIC_ARCHETYPES).join(', ')}`
    );
  }

  const layoutKey =
    options.layoutGrammar ||
    (options.aesthetic ? archetype.defaultLayout : intentRec?.layoutGrammar || archetype.defaultLayout);
  const layout = LAYOUT_GRAMMARS[layoutKey];
  if (!layout) {
    throw new Error(
      `Unknown layoutGrammar "${layoutKey}". Valid grammars: ${Object.keys(LAYOUT_GRAMMARS).join(', ')}`
    );
  }

  const motionKey =
    options.motionArchetype ||
    (options.aesthetic ? archetype.defaultMotion : intentRec?.motionArchetype || archetype.defaultMotion);
  const motion = MOTION_ARCHETYPES[motionKey];
  if (!motion) {
    throw new Error(
      `Unknown motionArchetype "${motionKey}". Valid motion archetypes: ${Object.keys(MOTION_ARCHETYPES).join(', ')}`
    );
  }

  const polarity = options.polarity || intentRec?.polarity || 'dark-first';
  if (!VALID_POLARITIES.includes(polarity)) {
    throw new Error(`Unknown polarity "${polarity}". Expected ${VALID_POLARITIES.join(', ')}.`);
  }

  const rawPrimaryHex =
    options.primaryHex !== undefined && options.primaryHex !== null && String(options.primaryHex).trim() !== ''
      ? String(options.primaryHex).trim()
      : null;
  const rawSecondaryHex =
    options.secondaryHex !== undefined && options.secondaryHex !== null && String(options.secondaryHex).trim() !== ''
      ? String(options.secondaryHex).trim()
      : null;

  const normalizedPrimaryHex = rawPrimaryHex ? normalizeHex(rawPrimaryHex) : null;
  const normalizedSecondaryHex = rawSecondaryHex ? normalizeHex(rawSecondaryHex) : null;
  const primaryOklch = normalizedPrimaryHex ? hexToOklch(normalizedPrimaryHex) : null;
  const secondaryOklch = normalizedSecondaryHex ? hexToOklch(normalizedSecondaryHex) : null;

  const baseHue =
    options.hue !== undefined && options.hue !== null
      ? Number(options.hue)
      : primaryOklch
        ? primaryOklch.H
        : intentRec
          ? intentRec.suggestedHue
          : archetype.defaultHue;
  const secondaryHue =
    options.secondaryHue !== undefined && options.secondaryHue !== null
      ? Number(options.secondaryHue)
      : secondaryOklch
        ? secondaryOklch.H
        : (baseHue + (archetype.defaultSecondaryHue - archetype.defaultHue) + 360) % 360;

  if (!Number.isFinite(baseHue) || !Number.isFinite(secondaryHue)) {
    throw new Error('hue and secondaryHue must be finite numbers.');
  }

  const chromaBase = primaryOklch
    ? Math.max(0.02, Math.min(0.26, primaryOklch.C))
    : 0.17 * archetype.chromaScale;
  const secondaryChromaBase = secondaryOklch
    ? Math.max(0.02, Math.min(0.26, secondaryOklch.C))
    : chromaBase * 0.9;

  const isWarm = aestheticKey === 'warm-organic';
  const lightCanvas = isWarm ? '#FAF8F5' : '#FFFFFF';
  const darkCanvas = isWarm ? '#0E0C0A' : '#09090B';

  const primaryPair = resolveBrandAccent({
    customHex: normalizedPrimaryHex,
    customOklch: primaryOklch,
    polarity,
    lightCanvas,
    darkCanvas,
    lightL: 0.54,
    lightC: chromaBase,
    darkL: 0.70,
    darkC: chromaBase * 0.95,
    hue: baseHue,
  });
  const secondaryPair = resolveBrandAccent({
    customHex: normalizedSecondaryHex,
    customOklch: secondaryOklch,
    polarity,
    lightCanvas,
    darkCanvas,
    lightL: 0.64,
    lightC: secondaryChromaBase,
    darkL: 0.76,
    darkC: secondaryChromaBase * 0.94,
    hue: secondaryHue,
  });

  const lightPrimary = primaryPair.light;
  const lightSecondary = secondaryPair.light;
  const darkPrimary = primaryPair.dark;
  const darkSecondary = secondaryPair.dark;

  const lightSurface = {
    canvas: lightCanvas,
    elevated: isWarm ? '#F3EFE9' : '#FAFAFA',
    muted: isWarm ? '#EAE4DC' : '#F4F4F5',
    text: '#09090B',
    textMuted: '#52525B',
    border: isWarm ? '#DDD5CA' : '#E4E4E7',
    primary: lightPrimary.hex,
    secondary: lightSecondary.hex,
    primaryForeground: lightPrimary.fg,
    secondaryForeground: lightSecondary.fg,
    onBrandGradient: pickGradientForeground(lightPrimary.hex, lightSecondary.hex),
  };

  const darkSurface = {
    canvas: darkCanvas,
    elevated: isWarm ? '#161310' : '#111115',
    muted: isWarm ? '#211C17' : '#1C1C22',
    text: '#FAFAFA',
    textMuted: '#A1A1AA',
    border: isWarm ? '#2E2720' : '#27272A',
    primary: darkPrimary.hex,
    secondary: darkSecondary.hex,
    primaryForeground: darkPrimary.fg,
    secondaryForeground: darkSecondary.fg,
    onBrandGradient: pickGradientForeground(darkPrimary.hex, darkSecondary.hex),
  };

  const isDarkOnly = polarity === 'dark-only';
  const isLightOnly = polarity === 'light-only';

  const contrastReport = isDarkOnly
    ? { dark: buildContrastEntry(darkSurface) }
    : isLightOnly
      ? { light: buildContrastEntry(lightSurface) }
      : {
          light: buildContrastEntry(lightSurface),
          dark: buildContrastEntry(darkSurface),
        };

  const cssTokens = isDarkOnly
    ? buildCssBlock(':root', 'dark', darkSurface)
    : isLightOnly
      ? buildCssBlock(':root', 'light', lightSurface)
      : [
          buildCssBlock(`:root, .dark, [data-theme='dark']`, null, darkSurface),
          '',
          buildCssBlock(`:root.light, .light, [data-theme='light']`, null, lightSurface),
        ].join('\n');

  const dtcgColor = isDarkOnly
    ? { dark: buildDtcgColorMode('dark', darkSurface) }
    : isLightOnly
      ? { light: buildDtcgColorMode('light', lightSurface) }
      : {
          light: buildDtcgColorMode('light', lightSurface),
          dark: buildDtcgColorMode('dark', darkSurface),
        };

  const dtcgTokens = {
    $description: `${brand} (${domain}) — ${archetype.label} W3C DTCG Design Tokens`,
    color: dtcgColor,
    radius: {
      sm: { $value: archetype.radii.sm, $type: 'dimension', $description: 'Small interactive radius' },
      md: { $value: archetype.radii.md, $type: 'dimension', $description: 'Default card/input radius' },
      lg: { $value: archetype.radii.lg, $type: 'dimension', $description: 'Hero/container radius' },
    },
    typography: {
      display: { $value: archetype.typography.display, $type: 'fontFamily', $description: 'Display heading font stack' },
      body: { $value: archetype.typography.body, $type: 'fontFamily', $description: 'Body copy font stack' },
      mono: { $value: archetype.typography.mono, $type: 'fontFamily', $description: 'Monospace/telemetry font stack' },
    },
  };

  const paletteSection = isDarkOnly
    ? [
        `## 2. Dark-Only OKLCH Palette`,
        ``,
        `| Token | Obsidian Dark |`,
        `| :--- | :--- |`,
        `| \`--surface-canvas\` | \`${darkSurface.canvas}\` |`,
        `| \`--surface-elevated\` | \`${darkSurface.elevated}\` |`,
        `| \`--surface-muted\` | \`${darkSurface.muted}\` |`,
        `| \`--text-primary\` | \`${darkSurface.text}\` |`,
        `| \`--text-muted\` | \`${darkSurface.textMuted}\` |`,
        `| \`--border-hairline\` | \`${darkSurface.border}\` |`,
        `| \`--brand-primary\` | \`${darkSurface.primary}\` |`,
        `| \`--brand-secondary\` | \`${darkSurface.secondary}\` |`,
        `| \`--brand-foreground\` | \`${darkSurface.primaryForeground}\` |`,
        `| \`--on-brand-gradient\` | \`${darkSurface.onBrandGradient}\` |`,
      ]
    : isLightOnly
      ? [
          `## 2. Light-Only OKLCH Palette`,
          ``,
          `| Token | Crisp Light |`,
          `| :--- | :--- |`,
          `| \`--surface-canvas\` | \`${lightSurface.canvas}\` |`,
          `| \`--surface-elevated\` | \`${lightSurface.elevated}\` |`,
          `| \`--surface-muted\` | \`${lightSurface.muted}\` |`,
          `| \`--text-primary\` | \`${lightSurface.text}\` |`,
          `| \`--text-muted\` | \`${lightSurface.textMuted}\` |`,
          `| \`--border-hairline\` | \`${lightSurface.border}\` |`,
          `| \`--brand-primary\` | \`${lightSurface.primary}\` |`,
          `| \`--brand-secondary\` | \`${lightSurface.secondary}\` |`,
          `| \`--brand-foreground\` | \`${lightSurface.primaryForeground}\` |`,
          `| \`--on-brand-gradient\` | \`${lightSurface.onBrandGradient}\` |`,
        ]
      : [
          `## 2. Dual-Polarity OKLCH Palette`,
          ``,
          `| Token | Crisp Light | Obsidian Dark |`,
          `| :--- | :--- | :--- |`,
          `| \`--surface-canvas\` | \`${lightSurface.canvas}\` | \`${darkSurface.canvas}\` |`,
          `| \`--surface-elevated\` | \`${lightSurface.elevated}\` | \`${darkSurface.elevated}\` |`,
          `| \`--surface-muted\` | \`${lightSurface.muted}\` | \`${darkSurface.muted}\` |`,
          `| \`--text-primary\` | \`${lightSurface.text}\` | \`${darkSurface.text}\` |`,
          `| \`--text-muted\` | \`${lightSurface.textMuted}\` | \`${darkSurface.textMuted}\` |`,
          `| \`--border-hairline\` | \`${lightSurface.border}\` | \`${darkSurface.border}\` |`,
          `| \`--brand-primary\` | \`${lightSurface.primary}\` | \`${darkSurface.primary}\` |`,
          `| \`--brand-secondary\` | \`${lightSurface.secondary}\` | \`${darkSurface.secondary}\` |`,
          `| \`--brand-foreground\` | \`${lightSurface.primaryForeground}\` | \`${darkSurface.primaryForeground}\` |`,
          `| \`--on-brand-gradient\` | \`${lightSurface.onBrandGradient}\` | \`${darkSurface.onBrandGradient}\` |`,
        ];

  const singleContrastRows = (label, report) => [
    `| Pair | ${label} WCAG / APCA | Status |`,
    `| :--- | :--- | :--- |`,
    `| Body on Canvas | ${report.bodyOnCanvas.wcagRatio}:1 (Lc ${report.bodyOnCanvas.apcaLc}) | ${report.bodyOnCanvas.aaPass ? 'PASS' : 'WARN'} |`,
    `| Muted on Canvas | ${report.mutedOnCanvas.wcagRatio}:1 (Lc ${report.mutedOnCanvas.apcaLc}) | ${report.mutedOnCanvas.aaPass ? 'PASS' : 'WARN'} |`,
    `| Foreground on Primary | ${report.foregroundOnPrimary.wcagRatio}:1 (Lc ${report.foregroundOnPrimary.apcaLc}) | ${report.foregroundOnPrimary.aaPass ? 'PASS' : 'WARN'} |`,
    `| Foreground on Secondary | ${report.foregroundOnSecondary.wcagRatio}:1 (Lc ${report.foregroundOnSecondary.apcaLc}) | ${report.foregroundOnSecondary.aaPass ? 'PASS' : 'WARN'} |`,
    `| Brand Gradient Worst-Case | ${report.gradientWorstCase.minWcagRatio}:1 | ${report.gradientWorstCase.aaPass ? 'PASS' : 'WARN'} |`,
  ];

  const contrastSection = isDarkOnly
    ? singleContrastRows('Dark', contrastReport.dark)
    : isLightOnly
      ? singleContrastRows('Light', contrastReport.light)
      : [
          `| Pair | Light WCAG / APCA | Dark WCAG / APCA | Status |`,
          `| :--- | :--- | :--- | :--- |`,
          `| Body on Canvas | ${contrastReport.light.bodyOnCanvas.wcagRatio}:1 (Lc ${contrastReport.light.bodyOnCanvas.apcaLc}) | ${contrastReport.dark.bodyOnCanvas.wcagRatio}:1 (Lc ${contrastReport.dark.bodyOnCanvas.apcaLc}) | ${contrastReport.light.bodyOnCanvas.aaPass && contrastReport.dark.bodyOnCanvas.aaPass ? 'PASS' : 'WARN'} |`,
          `| Muted on Canvas | ${contrastReport.light.mutedOnCanvas.wcagRatio}:1 (Lc ${contrastReport.light.mutedOnCanvas.apcaLc}) | ${contrastReport.dark.mutedOnCanvas.wcagRatio}:1 (Lc ${contrastReport.dark.mutedOnCanvas.apcaLc}) | ${contrastReport.light.mutedOnCanvas.aaPass && contrastReport.dark.mutedOnCanvas.aaPass ? 'PASS' : 'WARN'} |`,
          `| Foreground on Primary | ${contrastReport.light.foregroundOnPrimary.wcagRatio}:1 (Lc ${contrastReport.light.foregroundOnPrimary.apcaLc}) | ${contrastReport.dark.foregroundOnPrimary.wcagRatio}:1 (Lc ${contrastReport.dark.foregroundOnPrimary.apcaLc}) | ${contrastReport.light.foregroundOnPrimary.aaPass && contrastReport.dark.foregroundOnPrimary.aaPass ? 'PASS' : 'WARN'} |`,
          `| Foreground on Secondary | ${contrastReport.light.foregroundOnSecondary.wcagRatio}:1 (Lc ${contrastReport.light.foregroundOnSecondary.apcaLc}) | ${contrastReport.dark.foregroundOnSecondary.wcagRatio}:1 (Lc ${contrastReport.dark.foregroundOnSecondary.apcaLc}) | ${contrastReport.light.foregroundOnSecondary.aaPass && contrastReport.dark.foregroundOnSecondary.aaPass ? 'PASS' : 'WARN'} |`,
          `| Brand Gradient Worst-Case | ${contrastReport.light.gradientWorstCase.minWcagRatio}:1 | ${contrastReport.dark.gradientWorstCase.minWcagRatio}:1 | ${contrastReport.light.gradientWorstCase.aaPass && contrastReport.dark.gradientWorstCase.aaPass ? 'PASS' : 'WARN'} |`,
        ];

  const designMd = [
    `# ${brand} — DESIGN.md`,
    ``,
    `> Synthesized by Precision Lab UI Creative Engine (\`v6.6.0\`)`,
    `> Domain: \`${domain}\` | Polarity: \`${polarity}\` | OKLCH Hues: \`${baseHue}° / ${secondaryHue}°\``,
    ``,
    `---`,
    ``,
    `## 1. Creative Direction`,
    ``,
    `- **Aesthetic Archetype:** ${archetype.label} (\`${archetype.id}\`)`,
    `- **Layout Grammar:** ${layout.label} (\`${layout.id}\`) — ${layout.structure}`,
    `- **Motion Archetype:** ${motion.label} (\`${motion.id}\`, tier: \`${motion.tier}\`, duration: \`${motion.durationMs}ms\`)`,
    `- **Shadow Philosophy:** ${archetype.shadowPhilosophy}`,
    `- **Reduced-Motion Fallback:** ${motion.reducedMotionFallback}`,
    ``,
    `---`,
    ``,
    ...paletteSection,
    ``,
    `---`,
    ``,
    `## 3. WCAG 2.2 AA & APCA Contrast Verification`,
    ``,
    ...contrastSection,
    ``,
    `---`,
    ``,
    `## 4. Typography, Radii & Borders`,
    ``,
    `- **Display Stack:** ${archetype.typography.display} (tracking \`${archetype.typography.trackingDisplay}\`, scale ratio \`${archetype.typography.scaleRatio}\`)`,
    `- **Body Stack:** ${archetype.typography.body} (max measure \`${layout.maxMeasureCh}ch\`)`,
    `- **Mono Stack:** ${archetype.typography.mono} (\`tabular-nums\` for metrics, IDs, timestamps)`,
    `- **Radii:** \`sm: ${archetype.radii.sm}\`, \`md: ${archetype.radii.md}\`, \`lg: ${archetype.radii.lg}\`, \`pill: ${archetype.radii.pill}\``,
    `- **Borders:** ${archetype.borders.hairlineWidth} ${archetype.borders.style} (${archetype.borders.emphasis})`,
    ``,
    `---`,
    ``,
    `## 5. Anti-Cookie-Cutter Notes`,
    ``,
    ...archetype.antiCookieCutterNotes.map((note) => `- ${note}`),
    ``,
    `---`,
    ``,
    `## 6. Layer 1 Invariant Laws (Non-Negotiable)`,
    ``,
    ...INVARIANT_LAWS.map((law, idx) => `${idx + 1}. ${law}`),
    ``,
  ].join('\n');

  return {
    direction: {
      brand,
      domain,
      aesthetic: archetype.id,
      aestheticLabel: archetype.label,
      layoutGrammar: layout.id,
      layoutLabel: layout.label,
      layoutStructure: layout.structure,
      motionArchetype: motion.id,
      motionLabel: motion.label,
      polarity,
      hue: baseHue,
      secondaryHue,
      primaryHex: normalizedPrimaryHex,
      secondaryHex: normalizedSecondaryHex,
      typography: archetype.typography,
      radii: archetype.radii,
      borders: archetype.borders,
      shadowPhilosophy: archetype.shadowPhilosophy,
      motionSpec: motion,
    },
    palette: isDarkOnly
      ? { dark: darkSurface }
      : isLightOnly
        ? { light: lightSurface }
        : {
            light: lightSurface,
            dark: darkSurface,
          },
    contrastReport,
    cssTokens,
    dtcgTokens,
    designMd,
    invariantLaws: [...INVARIANT_LAWS],
    antiCookieCutterNotes: [...archetype.antiCookieCutterNotes],
  };
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderDualViewportPreviewHtml(directionResult, options = {}) {
  const dir = directionResult?.direction ?? {};
  const palette = directionResult?.palette ?? {};
  const contrastReport = directionResult?.contrastReport ?? {};
  const cssTokens = String(directionResult?.cssTokens ?? '');

  const brand = escapeHtml(dir.brand || 'Precision Lab App');
  const domain = escapeHtml(dir.domain || 'product');
  const archetype = escapeHtml(dir.aestheticLabel || dir.aesthetic || 'swiss-editorial');
  const layout = escapeHtml(dir.layoutLabel || dir.layoutGrammar || 'bento-modular');
  const motion = escapeHtml(dir.motionLabel || dir.motionArchetype || 'calm-zero-motion');
  const polarity = escapeHtml(dir.polarity || 'dual-polarity');
  const isDualPolarity = dir.polarity === 'dual-polarity' || Boolean(palette.light && palette.dark);
  const initialTheme = dir.polarity === 'light-only' || dir.polarity === 'light-first' ? 'light' : 'dark';

  const primaryArtifact = escapeHtml(
    options.primaryArtifact || `${dir.brand || 'Workspace'} interactive ${dir.layoutLabel || 'modular'} stage`
  );
  const visitorAction = escapeHtml(options.visitorAction || 'Approve Direction & Continue');

  const activeModeKey = initialTheme === 'light' && contrastReport.light ? 'light' : contrastReport.dark ? 'dark' : 'light';
  const activeContrast = contrastReport[activeModeKey] ?? {};
  const activeSurface = palette[activeModeKey] ?? palette.dark ?? palette.light ?? {};

  const bodyWcag = activeContrast.bodyOnCanvas?.wcagRatio ?? activeContrast.bodyOnCanvas?.ratio ?? '4.5+';
  const bodyApca = activeContrast.bodyOnCanvas?.apcaLc ?? activeContrast.bodyOnCanvas?.apca ?? '90+';
  const aaPass = activeContrast.bodyOnCanvas?.aaPass !== false;

  const displayFont = escapeHtml(dir.typography?.display || 'system-ui, -apple-system, sans-serif');
  const bodyFont = escapeHtml(dir.typography?.body || 'system-ui, -apple-system, sans-serif');
  const monoFont = escapeHtml(dir.typography?.mono || 'ui-monospace, SFMono-Regular, monospace');
  const radiusMd = escapeHtml(dir.radii?.md || '12px');
  const radiusLg = escapeHtml(dir.radii?.lg || '16px');

  const swatches = [
    { label: 'Canvas', value: activeSurface.canvas || '#09090B' },
    { label: 'Elevated', value: activeSurface.elevated || '#111115' },
    { label: 'Primary', value: activeSurface.primary || '#3B82F6' },
    { label: 'Secondary', value: activeSurface.secondary || '#6366F1' },
    { label: 'Text', value: activeSurface.text || '#FAFAFA' },
  ];

  const swatchHtml = swatches
    .map(
      (sw) =>
        `<div class="plui-swatch"><span class="plui-swatch-chip" style="background:${escapeHtml(sw.value)}"></span><span class="plui-swatch-meta">${escapeHtml(sw.label)} <code>${escapeHtml(sw.value)}</code></span></div>`
    )
    .join('');

  const renderStageBody = (mode) => `
    <div class="plui-stage-shell plui-stage-${mode}">
      <header class="plui-stage-header">
        <div class="plui-brand-mark">
          <span class="plui-brand-dot" aria-hidden="true"></span>
          <span>${brand}</span>
        </div>
        <span class="plui-domain-pill">${domain}</span>
      </header>
      <main class="plui-stage-main">
        <div class="plui-hero-copy">
          <p class="plui-eyebrow">${archetype} / ${layout}</p>
          <h2 class="plui-hero-title">${brand} Design Contract</h2>
          <p class="plui-hero-desc">Pre-approval visual stage for <strong>${domain}</strong> with ${motion} motion grammar and verified contrast tokens.</p>
          <div class="plui-cta-row">
            <button type="button" class="plui-cta-primary">${visitorAction}</button>
            <button type="button" class="plui-cta-secondary">Inspect Tokens</button>
          </div>
        </div>
        <section class="plui-artifact-card" aria-label="Primary artifact preview">
          <div class="plui-artifact-head">
            <span class="plui-artifact-label">Primary Artifact</span>
            <span class="plui-artifact-badge">${mode === 'mobile' ? '375px' : '1440px'}</span>
          </div>
          <p class="plui-artifact-title">${primaryArtifact}</p>
          <div class="plui-wireframe-grid">
            <div class="plui-wireframe-tile">
              <span class="plui-tile-kicker">Typography</span>
              <span class="plui-tile-val">${displayFont.split(',')[0]}</span>
            </div>
            <div class="plui-wireframe-tile">
              <span class="plui-tile-kicker">Body / Mono</span>
              <span class="plui-tile-val">${bodyFont.split(',')[0]} / ${monoFont.split(',')[0]}</span>
            </div>
          </div>
          <div class="plui-swatch-row">${swatchHtml}</div>
        </section>
      </main>
    </div>
  `;

  return `<!doctype html>
<html lang="en" class="${initialTheme}" data-theme="${initialTheme}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${brand} — Pre-Approval Dual-Viewport Preview (375px + 1440px)</title>
  <style>
${cssTokens}

    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--surface-canvas);
      color: var(--text-primary);
      font-family: ${bodyFont};
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }
    .plui-recap-bar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 20px;
      background: var(--surface-elevated);
      border-bottom: 1px solid var(--border-hairline);
    }
    .plui-recap-title {
      font-family: ${monoFont};
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: var(--brand-primary);
    }
    .plui-recap-badges {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .plui-badge {
      display: inline-flex;
      align-items: center;
      min-height: 28px;
      padding: 2px 10px;
      border-radius: 999px;
      border: 1px solid var(--border-hairline);
      background: var(--surface-muted);
      color: var(--text-primary);
      font-family: ${monoFont};
      font-size: 12px;
    }
    .plui-badge-pass {
      border-color: var(--brand-primary);
      color: var(--brand-primary);
    }
    .plui-polarity-btn {
      min-height: 44px;
      padding: 8px 16px;
      border-radius: ${radiusMd};
      border: 1px solid var(--border-hairline);
      background: var(--brand-primary);
      color: var(--brand-foreground);
      font-family: ${bodyFont};
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .plui-stages {
      display: grid;
      grid-template-columns: 375px minmax(0, 1fr);
      gap: 24px;
      padding: 24px;
      align-items: start;
    }
    @media (max-width: 1100px) {
      .plui-stages {
        grid-template-columns: 1fr;
      }
    }
    .plui-viewport-col {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }
    .plui-viewport-label {
      font-family: ${monoFont};
      font-size: 12px;
      color: var(--text-muted);
    }
    .plui-frame-mobile {
      width: 375px;
      max-width: 100%;
      border: 1px solid var(--border-hairline);
      border-radius: ${radiusLg};
      background: var(--surface-canvas);
      overflow: hidden;
    }
    .plui-frame-desktop-scroll {
      width: 100%;
      overflow-x: auto;
      border: 1px solid var(--border-hairline);
      border-radius: ${radiusLg};
      background: var(--surface-canvas);
    }
    .plui-frame-desktop {
      width: 1440px;
    }
    .plui-stage-shell {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .plui-stage-desktop {
      padding: 36px 48px;
      gap: 32px;
    }
    .plui-stage-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--border-hairline);
    }
    .plui-brand-mark {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-family: ${displayFont};
      font-weight: 700;
      font-size: 16px;
    }
    .plui-brand-dot {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      background: var(--brand-primary);
    }
    .plui-domain-pill {
      font-family: ${monoFont};
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--border-hairline);
      background: var(--surface-elevated);
      color: var(--text-muted);
    }
    .plui-stage-main {
      display: grid;
      gap: 20px;
    }
    .plui-stage-desktop .plui-stage-main {
      grid-template-columns: 1.1fr 0.9fr;
      gap: 36px;
      align-items: center;
    }
    .plui-eyebrow {
      margin: 0 0 8px;
      font-family: ${monoFont};
      font-size: 12px;
      color: var(--brand-primary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .plui-hero-title {
      margin: 0 0 10px;
      font-family: ${displayFont};
      font-size: 28px;
      line-height: 1.15;
    }
    .plui-stage-desktop .plui-hero-title {
      font-size: 44px;
    }
    .plui-hero-desc {
      margin: 0 0 18px;
      color: var(--text-muted);
      font-size: 15px;
    }
    .plui-cta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .plui-cta-primary, .plui-cta-secondary {
      min-height: 44px;
      padding: 10px 18px;
      border-radius: ${radiusMd};
      font-family: ${bodyFont};
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    .plui-cta-primary {
      border: 1px solid var(--brand-primary);
      background: var(--brand-primary);
      color: var(--brand-foreground);
    }
    .plui-cta-secondary {
      border: 1px solid var(--border-hairline);
      background: var(--surface-elevated);
      color: var(--text-primary);
    }
    .plui-artifact-card {
      padding: 18px;
      border-radius: ${radiusLg};
      border: 1px solid var(--border-hairline);
      background: var(--surface-elevated);
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .plui-artifact-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .plui-artifact-label {
      font-family: ${monoFont};
      font-size: 11px;
      text-transform: uppercase;
      color: var(--text-muted);
    }
    .plui-artifact-badge {
      font-family: ${monoFont};
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--surface-muted);
      color: var(--text-primary);
    }
    .plui-artifact-title {
      margin: 0;
      font-family: ${displayFont};
      font-size: 18px;
      font-weight: 600;
    }
    .plui-wireframe-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .plui-wireframe-tile {
      padding: 10px;
      border-radius: ${radiusMd};
      border: 1px solid var(--border-hairline);
      background: var(--surface-canvas);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .plui-tile-kicker {
      font-family: ${monoFont};
      font-size: 11px;
      color: var(--text-muted);
    }
    .plui-tile-val {
      font-size: 12px;
      font-weight: 600;
      word-break: break-word;
    }
    .plui-swatch-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .plui-swatch {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 8px;
      border-radius: 999px;
      border: 1px solid var(--border-hairline);
      background: var(--surface-canvas);
      font-size: 11px;
    }
    .plui-swatch-chip {
      width: 12px;
      height: 12px;
      border-radius: 999px;
      border: 1px solid var(--border-hairline);
    }
  </style>
</head>
<body>
  <header class="plui-recap-bar">
    <div class="plui-recap-title">PRE-APPROVAL PREVIEW — 0 repository files modified</div>
    <div class="plui-recap-badges">
      <span class="plui-badge">Archetype: ${archetype}</span>
      <span class="plui-badge">Layout: ${layout}</span>
      <span class="plui-badge">Motion: ${motion}</span>
      <span class="plui-badge">Polarity: ${polarity}</span>
      <span class="plui-badge plui-badge-pass">WCAG AA ${aaPass ? 'PASS' : 'CHECK'} (${escapeHtml(bodyWcag)}:1)</span>
      <span class="plui-badge plui-badge-pass">APCA Lc ${escapeHtml(bodyApca)}</span>
      ${isDualPolarity ? '<button type="button" id="plui-polarity-toggle" class="plui-polarity-btn">Switch Polarity</button>' : ''}
    </div>
  </header>
  <section class="plui-stages" aria-label="Dual-viewport stages">
    <div class="plui-viewport-col">
      <div class="plui-viewport-label">Mobile Stage (375px)</div>
      <div class="plui-frame-mobile">${renderStageBody('mobile')}</div>
    </div>
    <div class="plui-viewport-col">
      <div class="plui-viewport-label">Desktop Stage (1440px)</div>
      <div class="plui-frame-desktop-scroll">
        <div class="plui-frame-desktop">${renderStageBody('desktop')}</div>
      </div>
    </div>
  </section>
  ${
    isDualPolarity
      ? `<script>
    (function () {
      var btn = document.getElementById('plui-polarity-toggle');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var root = document.documentElement;
        var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        root.setAttribute('data-theme', next);
        root.classList.remove('light', 'dark');
        root.classList.add(next);
      });
    })();
  </script>`
      : ''
  }
</body>
</html>
`;
}

export function parseCreativeEngineArgs(argv = process.argv.slice(2)) {
  const opts = {
    help: false,
    out: undefined,
    emitPreview: undefined,
    artifact: undefined,
  };
  const valueFlags = new Map([
    ['--brand', 'brand'],
    ['--domain', 'domain'],
    ['--intent', 'intent'],
    ['--aesthetic', 'aesthetic'],
    ['--hue', 'hue'],
    ['--secondary-hue', 'secondaryHue'],
    ['--primary-hex', 'primaryHex'],
    ['--secondary-hex', 'secondaryHex'],
    ['--polarity', 'polarity'],
    ['--layout', 'layoutGrammar'],
    ['--motion', 'motionArchetype'],
    ['--out', 'out'],
    ['--emit-preview', 'emitPreview'],
    ['--artifact', 'artifact'],
  ]);

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (valueFlags.has(arg)) {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error(`Missing value for ${arg}`);
      }
      const key = valueFlags.get(arg);
      opts[key] = key === 'hue' || key === 'secondaryHue' ? Number(val) : val;
      i += 1;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

if (isMainModule(import.meta.url)) {
  try {
    const opts = parseCreativeEngineArgs(process.argv.slice(2));
    if (opts.help) {
      process.stdout.write(
        `Usage: creative-engine.mjs [--brand <name>] [--domain <domain>] [--intent <text>] [--aesthetic <id>] [--hue <0-360>] [--secondary-hue <0-360>] [--primary-hex <#RRGGBB>] [--secondary-hex <#RRGGBB>] [--polarity dark-first|light-first|dual-polarity|dark-only|light-only] [--layout <id>] [--motion <id>] [--out <file>] [--emit-preview <file>] [--artifact <text>]\n`
      );
      process.exit(0);
    }
    const { help: _help, out, emitPreview, artifact, ...synthOpts } = opts;
    const result = synthesizeDesignDirection(synthOpts);
    if (emitPreview) {
      const previewPath = path.resolve(process.cwd(), emitPreview);
      fs.mkdirSync(path.dirname(previewPath), { recursive: true });
      fs.writeFileSync(
        previewPath,
        renderDualViewportPreviewHtml(result, { primaryArtifact: artifact }),
        'utf8'
      );
    }
    const payload = JSON.stringify(result, null, 2) + '\n';
    if (out) {
      const outPath = path.resolve(process.cwd(), out);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, payload, 'utf8');
    } else if (!emitPreview) {
      process.stdout.write(payload);
    }
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    process.exit(1);
  }
}
