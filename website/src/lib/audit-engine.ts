/**
 * Pure JS/TS Static Audit Engine for Precision Lab UI.
 * Matches skills/precision-lab-ui/scripts/audit-ui.mjs 1-to-1 with zero node:fs imports.
 */

export type AuditRuleId =
  | 'no-ui-emoji'
  | 'ios-input-zoom'
  | 'touch-target-44'
  | 'dvh-viewport'
  | 'reduced-motion-guard'
  | 'forbidden-surface-gradient'
  | 'shadow-stacking'
  | 'no-raw-template-leak'
  | 'ime-safe-enter-submit'
  | 'color-scheme-meta-sync'
  | 'overflow-risk-layout'
  | 'content-visibility-trap'
  | 'missing-touch-action'
  | 'hardcoded-accent-foreground'
  | 'oklch-apca-palette-contrast'
  | 'theme-inline-var'
  | 'img-alt-required'
  | 'focus-visible-ring'
  | 'tailwind-v4-color-wrap'
  | 'tailwind-mixed-v3-v4';

export type UxHeuristicRuleId =
  | 'raf-lifecycle-guard'
  | 'dialog-dismiss-guard'
  | 'icon-button-aria-label'
  | 'flex-overflow-risk'
  | 'sticky-ancestor-overflow'
  | 'non-semantic-click-handler'
  | 'unlabeled-form-control'
  | 'unguarded-mobile-backdrop-blur'
  | 'implicit-button-type'
  | 'dead-interactive-link'
  | 'z-index-arms-race'
  | 'unsized-img-cls'
  | 'arbitrary-color-drift'
  | 'unwrapped-wide-table'
  | 'form-autocomplete-wiring'
  | 'fixed-bottom-safe-area'
  | 'positive-tabindex'
  | 'ambiguous-link-text'
  | 'react-hook-in-callback'
  | 'ai-placeholder-copy-leak'
  | 'decorative-blur-orb-spam'
  | 'gradient-heading-clip'
  | 'design-contract-drift'
  | 'rigid-desktop-grid'
  | 'unhandled-async-triad'
  | 'multi-route-layout-drift'
  | 'unpaired-polarity-surface'
  | 'ssr-hydration-hazard'
  | 'form-submit-hazard'
  | 'touch-hover-only-disclosure'
  | 'destructive-action-unguarded'
  | 'accessible-chart-and-svg';

export type UxRuleId = AuditRuleId | UxHeuristicRuleId;

export type RepairTargetAgent = 'generic' | 'claude' | 'cursor' | 'codex' | 'antigravity';

export type SafeFixRuleId =
  | 'implicit-button-type'
  | 'dvh-viewport'
  | 'ios-input-zoom'
  | 'sticky-ancestor-overflow'
  | 'positive-tabindex'
  | 'tailwind-v4-color-wrap';

export type AgentHookTarget = 'claude' | 'cursor' | 'git-pre-commit';

export interface AppliedSafeFix {
  rule: SafeFixRuleId;
  count: number;
}

export interface SafeFixResult {
  content: string;
  changed: boolean;
  appliedFixes: AppliedSafeFix[];
}

export interface TokenMigrationReplacement {
  from: string;
  to: string;
  count: number;
}

export interface TokenMigrationResult {
  content: string;
  changed: boolean;
  replacements: TokenMigrationReplacement[];
}

export interface BuildAiRepairPromptInput {
  file: string;
  uxScore: number;
  findings: UxAuditFinding[];
  suggestedPatches?: SuggestedPatch[];
  targetAgent?: RepairTargetAgent;
}

export type AuditSeverity = 'error' | 'warn';

export interface AuditFinding {
  file: string;
  line: number;
  rule: AuditRuleId;
  severity: AuditSeverity;
  message: string;
}

export interface UxAuditFinding {
  file: string;
  line: number;
  rule: UxRuleId;
  severity: AuditSeverity;
  message: string;
}

export interface SuggestedPatch {
  file: string;
  line: number;
  rule: UxRuleId;
  severity: AuditSeverity;
  replacementHint: string;
  patchExample: string;
}

export interface AuditResult {
  file: string;
  errors: number;
  warnings: number;
  passed: boolean;
  strictPassed: boolean;
  findings: AuditFinding[];
}

export interface DesignContract {
  hasContract: boolean;
  preset: string | null;
  polarity: 'light-only' | 'dark-only' | 'dual' | null;
  primaryHue: number | null;
  secondaryHue: number | null;
  allowIndigoPalette: boolean;
  allowGradientHeadings: boolean;
  pageMaxWidth: string | null;
  pageShell: string | null;
  ownedPrimitives: string[];
}

export interface CollectUxHeuristicsOptions {
  designContract?: DesignContract | null;
}

export interface IgnoreDirectives {
  fileAll: boolean;
  fileRules: Set<string>;
  lineRules: Map<number, Set<string>>;
}

export interface UxAuditResult {
  file: string;
  errors: number;
  warnings: number;
  passed: boolean;
  strictPassed: boolean;
  effectivePassed: boolean;
  uxScore: number;
  slopStack: number;
  templateSlopRisk: boolean;
  findings: UxAuditFinding[];
  suggestedPatches: SuggestedPatch[];
  repairPrompt: string;
}

export interface BatchFileInput {
  filename: string;
  code: string;
}

export interface BatchFileSummary {
  filename: string;
  errors: number;
  warnings: number;
  passed: boolean;
  strictPassed: boolean;
  effectivePassed: boolean;
  uxScore: number;
  slopStack: number;
  templateSlopRisk: boolean;
  findingCount: number;
}

export interface BatchUxAuditResult {
  file: string;
  scannedFiles: number;
  files: BatchFileSummary[];
  errors: number;
  warnings: number;
  passed: boolean;
  strictPassed: boolean;
  effectivePassed: boolean;
  uxScore: number;
  slopStack: number;
  templateSlopRisk: boolean;
  findings: UxAuditFinding[];
  suggestedPatches: SuggestedPatch[];
  repairPrompt: string;
}

export interface OpeningTag {
  tagName: string;
  startLine: number;
  endLine: number;
  text: string;
}

export const RULE_SEVERITY: Record<AuditRuleId, AuditSeverity> = {
  'no-ui-emoji': 'error',
  'ios-input-zoom': 'error',
  'touch-target-44': 'warn',
  'dvh-viewport': 'warn',
  'reduced-motion-guard': 'warn',
  'forbidden-surface-gradient': 'error',
  'shadow-stacking': 'warn',
  'no-raw-template-leak': 'warn',
  'ime-safe-enter-submit': 'error',
  'color-scheme-meta-sync': 'warn',
  'overflow-risk-layout': 'warn',
  'content-visibility-trap': 'warn',
  'missing-touch-action': 'warn',
  'hardcoded-accent-foreground': 'error',
  'oklch-apca-palette-contrast': 'warn',
  'theme-inline-var': 'warn',
  'img-alt-required': 'error',
  'focus-visible-ring': 'warn',
  'tailwind-v4-color-wrap': 'error',
  'tailwind-mixed-v3-v4': 'warn',
};

const EMOJI_RE = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;

function getExtension(filePath: string): string {
  const clean = filePath.split('?')[0].split('#')[0];
  const lastDot = clean.lastIndexOf('.');
  if (lastDot === -1) return '';
  return clean.slice(lastDot).toLowerCase();
}

function addFinding(
  findings: AuditFinding[],
  file: string,
  line: number,
  rule: AuditRuleId,
  message: string
): void {
  findings.push({
    file,
    line,
    rule,
    severity: RULE_SEVERITY[rule],
    message,
  });
}

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

function normalizeHexColor(raw: string): string {
  const m = raw.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return '#000000';
  const hex = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  return `#${hex.toUpperCase()}`;
}

function hexToRgbColor(hex: string): RgbColor {
  const clean = normalizeHexColor(hex).slice(1);
  return {
    r: Number.parseInt(clean.slice(0, 2), 16),
    g: Number.parseInt(clean.slice(2, 4), 16),
    b: Number.parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHexUpper(rgb: RgbColor): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

function oklchToLinearSrgb(L: number, C: number, H: number) {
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
  const clampedL = Math.max(0, Math.min(1, L));
  const clampedC = Math.max(0, C);
  const wrappedH = ((H % 360) + 360) % 360;
  let rgb = oklchToLinearSrgb(clampedL, clampedC, wrappedH);
  if (!inSrgbGamut(rgb) && clampedC > 0) {
    let lo = 0;
    let hi = clampedC;
    for (let i = 0; i < 24; i += 1) {
      const mid = (lo + hi) / 2;
      const candidate = oklchToLinearSrgb(clampedL, mid, wrappedH);
      if (inSrgbGamut(candidate)) {
        lo = mid;
        rgb = candidate;
      } else {
        hi = mid;
      }
    }
    rgb = oklchToLinearSrgb(clampedL, lo, wrappedH);
  }
  return rgbToHexUpper({
    r: linearToSrgbByte(rgb.r),
    g: linearToSrgbByte(rgb.g),
    b: linearToSrgbByte(rgb.b),
  });
}

function parseCssColorToHex(rawValue: string): string | null {
  const cleaned = String(rawValue || '')
    .replace(/!important/gi, '')
    .trim();
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(cleaned)) {
    return normalizeHexColor(cleaned);
  }
  const oklchMatch = cleaned.match(
    /^oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?(?:\s*\/\s*[\d.]+%?)?\s*\)$/i
  );
  if (oklchMatch) {
    const rawL = oklchMatch[1];
    const L = rawL.endsWith('%') ? Number.parseFloat(rawL) / 100 : Number.parseFloat(rawL);
    const C = Number.parseFloat(oklchMatch[2]);
    const H = Number.parseFloat(oklchMatch[3]);
    if (Number.isFinite(L) && Number.isFinite(C) && Number.isFinite(H)) {
      return oklchToHex(L, C, H);
    }
  }
  return null;
}

function relativeLuminanceHex(hex: string): number {
  const { r, g, b } = hexToRgbColor(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatioHex(hexA: string, hexB: string): number {
  const lA = relativeLuminanceHex(hexA);
  const lB = relativeLuminanceHex(hexB);
  return (Math.max(lA, lB) + 0.05) / (Math.min(lA, lB) + 0.05);
}

function apcaContrastHex(textHex: string, bgHex: string): number {
  const toY = (hex: string) => {
    const { r, g, b } = hexToRgbColor(hex);
    const y = (r / 255) ** 2.4 * 0.2126729 + (g / 255) ** 2.4 * 0.7151522 + (b / 255) ** 2.4 * 0.072175;
    return y > 0.022 ? y : y + (0.022 - y) ** 1.414;
  };
  const yTxt = toY(textHex);
  const yBg = toY(bgHex);
  if (Math.abs(yBg - yTxt) < 0.0005) return 0;

  let output = 0;
  if (yBg > yTxt) {
    const sapc = (yBg ** 0.56 - yTxt ** 0.57) * 1.14;
    output = sapc < 0.1 ? 0 : sapc - 0.027;
  } else {
    const sapc = (yBg ** 0.65 - yTxt ** 0.62) * 1.14;
    output = sapc > -0.1 ? 0 : sapc + 0.027;
  }
  return Math.round(output * 1000) / 10;
}

const CSS_PALETTE_PAIRS = [
  { fgVar: '--brand-foreground', bgVar: '--brand-primary', minApca: 45, label: 'UI/large' },
  { fgVar: '--text-primary', bgVar: '--surface-canvas', minApca: 60, label: 'body' },
] as const;

function stripCssCommentsPreserveLines(content: string): string {
  return content.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
}

function checkThemeInlineVar(
  content: string,
  filePath: string,
  findings: AuditFinding[],
  lineOffset = 0
): void {
  const stripped = stripCssCommentsPreserveLines(content);
  const themeRe = /@theme\b([^{};]*)\{/gi;
  let match: RegExpExecArray | null;
  while ((match = themeRe.exec(stripped)) !== null) {
    const header = match[1] || '';
    const hasInline = /\binline\b/i.test(header);
    const openBraceIdx = match.index + match[0].length - 1;
    let depth = 1;
    let quote: string | null = null;
    let i = openBraceIdx + 1;

    while (i < stripped.length && depth > 0) {
      const ch = stripped[i];
      if (quote) {
        if (ch === '\\') {
          i += 2;
          continue;
        }
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '{') {
        depth += 1;
      } else if (ch === '}') {
        depth -= 1;
      }
      i += 1;
    }

    const body = stripped.slice(openBraceIdx + 1, Math.max(openBraceIdx + 1, i - 1));
    if (!hasInline && /\bvar\(\s*--/i.test(body)) {
      const headerLine = lineOffset + (stripped.slice(0, match.index).match(/\n/g)?.length || 0) + 1;
      addFinding(
        findings,
        filePath,
        headerLine,
        'theme-inline-var',
        '`@theme` block references CSS custom properties (`var(--...)`) without `@theme inline`; use `@theme inline { ... }` in Tailwind v4.'
      );
    }
  }
}

function checkTailwindV4ColorWrap(
  content: string,
  filePath: string,
  findings: AuditFinding[],
  lineOffset = 0
): void {
  const stripped = stripCssCommentsPreserveLines(content);
  const colorVars = new Set<string>();
  const bareHslVars = new Set<string>();
  const braceStack: boolean[] = [];
  let quote: string | null = null;
  let tokenStart = 0;

  const recordThemeColorVar = (decl: string): void => {
    const m = decl.trim().match(/^(--[A-Za-z0-9_-]+)\s*:\s*([\s\S]+)$/);
    if (!m) return;
    const val = m[2].replace(/!important\s*$/i, '').trim();
    if (/^(?:#|oklch\(|hsla?\(|rgba?\(|color\()/i.test(val)) {
      colorVars.add(m[1]);
    } else if (/^\d+(?:\.\d+)?(?:deg)?\s+\d+(?:\.\d+)?%\s+\d+(?:\.\d+)?%(?:\s*\/\s*[\d.]+%?)?$/i.test(val)) {
      bareHslVars.add(m[1]);
    }
  };

  for (let i = 0; i < stripped.length; i += 1) {
    const ch = stripped[i];
    if (quote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '{') {
      const selector = stripped.slice(tokenStart, i).trim();
      braceStack.push(/(?::root\b|\.dark\b|\[data-theme\b)/i.test(selector));
      tokenStart = i + 1;
    } else if (ch === '}') {
      if (braceStack.length > 0 && braceStack[braceStack.length - 1]) {
        recordThemeColorVar(stripped.slice(tokenStart, i));
      }
      braceStack.pop();
      tokenStart = i + 1;
    } else if (ch === ';') {
      if (braceStack.length > 0 && braceStack[braceStack.length - 1]) {
        recordThemeColorVar(stripped.slice(tokenStart, i));
      }
      tokenStart = i + 1;
    }
  }

  const cssLines = stripped.split(/\r?\n/);
  const wrapVarRe = /\b(?:hsla?|rgba?)\(\s*var\(\s*(--[A-Za-z0-9_-]+)/gi;
  const nestedColorRe = /\b(?:hsla?|rgba?)\(\s*(?:oklch|hsla?|rgba?|color)\s*\(/i;
  const directBareRe =
    /(?:--color-[A-Za-z0-9_-]+|(?<![-\w])(?:background(?:-color)?|color|border(?:-(?:top|right|bottom|left|inline|block)(?:-start|-end)?)?-color|border|outline-color|fill|stroke))\s*:\s*var\(\s*(--[A-Za-z0-9_-]+)\s*\)/gi;

  for (let i = 0; i < cssLines.length; i += 1) {
    const line = cssLines[i];
    if (nestedColorRe.test(line)) {
      addFinding(
        findings,
        filePath,
        lineOffset + i + 1,
        'tailwind-v4-color-wrap',
        'Nested CSS color function (e.g. `hsl(oklch(...))` / `hsl(hsl(...))`) is invalid; reference the color value directly.'
      );
      continue;
    }
    wrapVarRe.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = wrapVarRe.exec(line)) !== null) {
      if (colorVars.has(m[1])) {
        addFinding(
          findings,
          filePath,
          lineOffset + i + 1,
          'tailwind-v4-color-wrap',
          `Custom property \`${m[1]}\` already holds a full CSS color value and must not be wrapped in \`hsl()\` or \`rgb()\`; use \`var(${m[1]})\` directly.`
        );
        break;
      }
    }
    directBareRe.lastIndex = 0;
    while ((m = directBareRe.exec(line)) !== null) {
      if (bareHslVars.has(m[1])) {
        addFinding(
          findings,
          filePath,
          lineOffset + i + 1,
          'tailwind-v4-color-wrap',
          `Custom property \`${m[1]}\` holds bare Tailwind v3 HSL channels and cannot be used directly as a CSS color in Tailwind v4; store a full CSS color or wrap with \`hsl(var(${m[1]}))\`.`
        );
        break;
      }
    }
  }
}

function stripNestedCssBlocks(body: string): string {
  let out = '';
  let depth = 0;
  let quote: string | null = null;
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    if (quote) {
      if (ch === '\\') {
        if (depth === 0) out += ch + (body[i + 1] ?? '');
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      if (depth === 0) out += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      if (depth === 0) out += ch;
    } else if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      if (depth > 0) depth -= 1;
    } else if (depth === 0) {
      out += ch;
    }
  }
  return out;
}

function checkTailwindMixedV3V4(
  content: string,
  filePath: string,
  findings: AuditFinding[],
  lineOffset = 0
): void {
  const stripped = stripCssCommentsPreserveLines(content);
  const hasV4 = /@import\s+["']tailwindcss(?:\/[^"']*)?["']|@theme\b/i.test(stripped);
  if (hasV4) {
    const cssLines = stripped.split(/\r?\n/);
    for (let i = 0; i < cssLines.length; i += 1) {
      if (/@tailwind\s+(?:base|components|utilities)\b/i.test(cssLines[i])) {
        addFinding(
          findings,
          filePath,
          lineOffset + i + 1,
          'tailwind-mixed-v3-v4',
          'Legacy Tailwind v3 `@tailwind` directive mixed with Tailwind v4 (`@import "tailwindcss"` / `@theme`); remove `@tailwind base/components/utilities` in v4.'
        );
      }
    }
  }

  const stack: Array<{
    isLayer: boolean;
    isIgnoredAtRule: boolean;
    selector: string;
    headerLine: number;
    bodyStart: number;
  }> = [];
  let quote: string | null = null;
  let line = 1;
  let tokenStart = 0;
  let tokenStartLine = 1;

  for (let i = 0; i < stripped.length; i += 1) {
    const ch = stripped[i];
    if (ch === '\n') {
      line += 1;
    }
    if (quote) {
      if (ch === '\\') {
        if (stripped[i + 1] === '\n') line += 1;
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '{') {
      const rawSelector = stripped.slice(tokenStart, i);
      const leadingWs = rawSelector.match(/^\s*/)?.[0] || '';
      const headerLine = tokenStartLine + (leadingWs.match(/\n/g)?.length || 0);
      const selector = rawSelector.trim();
      const parent = stack.length > 0 ? stack[stack.length - 1] : null;
      const isLayer = Boolean(parent?.isLayer) || /^@layer\b/i.test(selector);
      const isIgnoredAtRule =
        Boolean(parent?.isIgnoredAtRule) ||
        /^@(?:keyframes|-webkit-keyframes|property|font-face|view-transition)\b/i.test(selector);
      stack.push({
        isLayer,
        isIgnoredAtRule,
        selector,
        headerLine,
        bodyStart: i + 1,
      });
      tokenStart = i + 1;
      tokenStartLine = line;
    } else if (ch === '}') {
      const frame = stack.pop();
      if (frame && !frame.isLayer && !frame.isIgnoredAtRule && frame.selector && !frame.selector.startsWith('@')) {
        const directDecls = stripNestedCssBlocks(stripped.slice(frame.bodyStart, i));
        const hasTransparentBg = /\bbackground(?:-color)?\s*:\s*transparent\b/i.test(directDecls);
        const hasBoxReset = /\b(?:border|padding)\s*:\s*(?:0|none)\b/i.test(directDecls);
        const isOverlaySelector =
          /(?:^|[^a-zA-Z0-9_-])dialog\b|\.[a-zA-Z0-9_-]*(?:dialog|drawer|modal|sheet|popover|overlay)[a-zA-Z0-9_-]*/i.test(
            frame.selector
          ) && !/::backdrop\b/i.test(frame.selector);
        if (
          hasTransparentBg &&
          (isOverlaySelector || (hasV4 && hasBoxReset && /\.[a-zA-Z_-]/.test(frame.selector)))
        ) {
          addFinding(
            findings,
            filePath,
            lineOffset + frame.headerLine,
            'tailwind-mixed-v3-v4',
            'Unlayered CSS reset (`background: transparent`) outside `@layer base` or `@layer components` overrides Tailwind v4 `@layer utilities` (`bg-*`, `border-*`); wrap component primitives in `@layer components` with opaque surface tokens.'
          );
        }
      }
      tokenStart = i + 1;
      tokenStartLine = line;
    } else if (ch === ';') {
      tokenStart = i + 1;
      tokenStartLine = line;
    }
  }
}

function checkCssFocusVisible(
  content: string,
  filePath: string,
  findings: AuditFinding[],
  lineOffset = 0
): void {
  const stripped = stripCssCommentsPreserveLines(content);
  if (/:focus-visible\b/i.test(stripped)) return;
  const cssLines = stripped.split(/\r?\n/);
  for (let i = 0; i < cssLines.length; i += 1) {
    if (/\boutline\s*:\s*none\b/i.test(cssLines[i])) {
      addFinding(
        findings,
        filePath,
        lineOffset + i + 1,
        'focus-visible-ring',
        '`outline: none` in CSS without a `:focus-visible` focus ring replacement.'
      );
    }
  }
}

function checkCssPaletteContrast(filePath: string, content: string, findings: AuditFinding[]): void {
  const stripped = stripCssCommentsPreserveLines(content);
  const stack: Array<{ declarations: Map<string, { value: string; line: number }>; startLine: number }> = [];
  let line = 1;
  let tokenStart = 0;

  for (let i = 0; i < stripped.length; i += 1) {
    const ch = stripped[i];
    if (ch === '\n') {
      line += 1;
    } else if (ch === '{') {
      stack.push({ declarations: new Map(), startLine: line });
      tokenStart = i + 1;
    } else if (ch === '}') {
      const blockBody = stripped.slice(tokenStart, i);
      const top = stack.pop();
      if (top) {
        const bodyStartLine = line - (blockBody.match(/\n/g)?.length || 0);
        let declLine = bodyStartLine;
        for (const rawDecl of blockBody.split(';')) {
          const propMatch = rawDecl.match(
            /(--(?:brand-primary|brand-foreground|surface-canvas|text-primary))\s*:\s*([^;]+)/
          );
          if (propMatch && propMatch.index !== undefined) {
            const offsetLines = rawDecl.slice(0, propMatch.index).match(/\n/g)?.length || 0;
            top.declarations.set(propMatch[1], {
              value: propMatch[2].trim(),
              line: declLine + offsetLines,
            });
          }
          declLine += rawDecl.match(/\n/g)?.length || 0;
        }

        for (const { fgVar, bgVar, minApca, label } of CSS_PALETTE_PAIRS) {
          const fgDecl = top.declarations.get(fgVar);
          const bgDecl = top.declarations.get(bgVar);
          if (!fgDecl || !bgDecl) continue;
          const fgHex = parseCssColorToHex(fgDecl.value);
          const bgHex = parseCssColorToHex(bgDecl.value);
          if (!fgHex || !bgHex) continue;
          const wcag = contrastRatioHex(fgHex, bgHex);
          const absLc = Math.abs(apcaContrastHex(fgHex, bgHex));
          const lcDisplay = Number(absLc.toFixed(1));
          if (wcag < 4.5) {
            addFinding(
              findings,
              filePath,
              fgDecl.line,
              'oklch-apca-palette-contrast',
              `Palette pair ${fgVar} (${fgHex}) on ${bgVar} (${bgHex}) fails WCAG AA (${wcag.toFixed(2)}:1 < 4.5:1, APCA Lc ${lcDisplay}).`
            );
          } else if (absLc < minApca) {
            addFinding(
              findings,
              filePath,
              fgDecl.line,
              'oklch-apca-palette-contrast',
              `Palette pair ${fgVar} (${fgHex}) on ${bgVar} (${bgHex}) fails APCA ${label} contrast (|Lc| ${lcDisplay} < ${minApca}, WCAG ${wcag.toFixed(2)}:1).`
            );
          }
        }
      }
      tokenStart = i + 1;
    }
  }
}

/**
 * Extract JSX/HTML opening tags across multiple lines, respecting braces and strings
 * so `>` inside `onClick={() => ...}` or `disabled={a > b}` does not terminate the tag early.
 */
export function extractOpeningTags(content: string): OpeningTag[] {
  const tags: OpeningTag[] = [];
  const len = content.length;
  let line = 1;
  let i = 0;

  while (i < len) {
    const ch = content[i];
    if (ch === '\n') {
      line += 1;
      i += 1;
      continue;
    }

    // Skip JSX block comments {/* ... */}
    if (ch === '{' && content[i + 1] === '/' && content[i + 2] === '*') {
      const closeIdx = content.indexOf('*/', i + 3);
      if (closeIdx === -1) break;
      for (let k = i; k < closeIdx + 2; k += 1) {
        if (content[k] === '\n') line += 1;
      }
      i = closeIdx + 2;
      continue;
    }

    if (ch === '<') {
      const next = content[i + 1];
      const prev = i > 0 ? content[i - 1] : '';
      if (next && /[a-zA-Z]/.test(next) && !/[a-zA-Z0-9_$]/.test(prev)) {
        let nameEnd = i + 1;
        while (nameEnd < len && /[a-zA-Z0-9.:-]/.test(content[nameEnd])) {
          nameEnd += 1;
        }
        const tagName = content.slice(i + 1, nameEnd);
        const afterName = content[nameEnd] || '';
        if (/[\s/>]/.test(afterName)) {
          const startLine = line;
          let j = nameEnd;
          let scanLine = line;
          let braceDepth = 0;
          let quote: string | null = null;
          let closed = false;
          const maxLen = Math.min(len, i + 4000);

          while (j < maxLen) {
            const c = content[j];
            if (c === '\n') scanLine += 1;

            if (quote) {
              if (c === '\\') {
                if (content[j + 1] === '\n') scanLine += 1;
                j += 2;
                continue;
              }
              if (c === quote) {
                quote = null;
              }
              j += 1;
              continue;
            }

            if (c === '"' || c === "'" || c === '`') {
              quote = c;
              j += 1;
              continue;
            }

            if (c === '/' && content[j + 1] === '/') {
              while (j < maxLen && content[j] !== '\n') j += 1;
              continue;
            }
            if (c === '/' && content[j + 1] === '*') {
              j += 2;
              while (j < maxLen && !(content[j] === '*' && content[j + 1] === '/')) {
                if (content[j] === '\n') scanLine += 1;
                j += 1;
              }
              j += 2;
              continue;
            }

            if (c === '{') {
              braceDepth += 1;
            } else if (c === '}') {
              if (braceDepth > 0) braceDepth -= 1;
            } else if (c === '>' && braceDepth === 0) {
              tags.push({
                tagName: tagName.toLowerCase(),
                startLine,
                endLine: scanLine,
                text: content.slice(i, j + 1),
              });
              closed = true;
              break;
            }

            j += 1;
          }

          if (closed) {
            i = nameEnd;
            continue;
          }
        }
      }
    }

    i += 1;
  }

  return tags;
}

export function auditFileContent(filePath: string, content: string): AuditFinding[] {
  const findings: AuditFinding[] = [];
  const ext = getExtension(filePath);
  const lines = content.split(/\r?\n/);

  // 1. reduced-motion-guard (file-level check)
  if (ext === '.css') {
    const hasAnimation = /@keyframes\b|animation\s*:|transition\s*:/i.test(content);
    const hasGuard = /prefers-reduced-motion\s*:\s*reduce/i.test(content);
    if (hasAnimation && !hasGuard) {
      addFinding(
        findings,
        filePath,
        1,
        'reduced-motion-guard',
        'CSS animations/transitions found without a `@media (prefers-reduced-motion: reduce)` guard.'
      );
    }
    // 13. missing-touch-action (CSS entry file check)
    if (
      /:root\b/.test(content) &&
      /(?:^|[\n,])\s*(?:button|a)\s*(?:,|\{)/m.test(content) &&
      !/touch-action\s*:\s*manipulation/i.test(content)
    ) {
      const targetLine = lines.findIndex((l) => /^\s*(?:button|a)\b/.test(l)) + 1 || 1;
      addFinding(
        findings,
        filePath,
        targetLine,
        'missing-touch-action',
        'Global CSS entry defines `:root` and `button`/`a` rules without `touch-action: manipulation`.'
      );
    }

    // 15. oklch-apca-palette-contrast
    checkCssPaletteContrast(filePath, content, findings);
    // 16. theme-inline-var
    checkThemeInlineVar(content, filePath, findings);
    // 18. focus-visible-ring (CSS)
    checkCssFocusVisible(content, filePath, findings);
    // 19. tailwind-v4-color-wrap
    checkTailwindV4ColorWrap(content, filePath, findings);
    // 20. tailwind-mixed-v3-v4
    checkTailwindMixedV3V4(content, filePath, findings);
  } else if (['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.html'].includes(ext)) {
    const hasRaf = /\brequestAnimationFrame\s*\(/.test(content);
    const hasGuard = /prefers-reduced-motion|reducedMotion/i.test(content);
    if (hasRaf && !hasGuard) {
      const rafLine = lines.findIndex((l) => /\brequestAnimationFrame\s*\(/.test(l)) + 1;
      addFinding(
        findings,
        filePath,
        rafLine || 1,
        'reduced-motion-guard',
        '`requestAnimationFrame` loop found without a `prefers-reduced-motion` check.'
      );
    }

    // 10. color-scheme-meta-sync (file-level check)
    const themeToggleRe =
      /classList\.(?:add|remove|toggle)\(\s*['"]dark['"]\s*\)|setAttribute\(\s*['"]data-theme['"]/;
    if (
      /\blocalStorage\b/.test(content) &&
      themeToggleRe.test(content) &&
      !/\bcolorScheme\b|meta\[name=["']color-scheme["']\]/i.test(content)
    ) {
      const toggleLine = lines.findIndex((l) => themeToggleRe.test(l)) + 1;
      addFinding(
        findings,
        filePath,
        toggleLine || 1,
        'color-scheme-meta-sync',
        'Theme toggle persists to `localStorage` without syncing `document.documentElement.style.colorScheme` or `meta[name="color-scheme"]`.'
      );
    }
  }

  for (let i = 0; i < lines.length; i += 1) {
    const lineNum = i + 1;
    const line = lines[i];

    // 2. no-ui-emoji
    if (EMOJI_RE.test(line)) {
      addFinding(
        findings,
        filePath,
        lineNum,
        'no-ui-emoji',
        'UI emoji detected. Replace with crisp Lucide/SVG stroke icons.'
      );
    }

    // 3. ios-input-zoom (CSS block check)
    if (ext === '.css' && /^\s*(input|textarea|select)\b/.test(line)) {
      const block = lines.slice(i, Math.min(lines.length, i + 6)).join(' ');
      if (/font-size\s*:\s*(1[0-5]px|0\.[0-8]\d*rem|\dpx)/i.test(block)) {
        addFinding(
          findings,
          filePath,
          lineNum,
          'ios-input-zoom',
          'CSS rule sets form control `font-size` below 16px, triggering iOS Safari auto-zoom.'
        );
      }
    }

    // 5. dvh-viewport
    if (/\b(min-h-|max-h-|h-)\[?\d*vh\]?|\b100vh\b|\b90vh\b|\b80vh\b/.test(line)) {
      const isPaddingTop = /\bpt-\[\d+vh\]/.test(line);
      if (!isPaddingTop) {
        addFinding(
          findings,
          filePath,
          lineNum,
          'dvh-viewport',
          'Static `vh` viewport height detected. Prefer `dvh` (e.g. `100dvh`, `max-h-[90dvh]`) for mobile browser bars.'
        );
      }
    }

    // 6. forbidden-surface-gradient (CSS block check)
    if (ext === '.css' && /^\s*(table|thead|tbody|tr|td|th|input|textarea|select|aside)\b/.test(line)) {
      const block = lines.slice(i, Math.min(lines.length, i + 6)).join(' ');
      if (/linear-gradient\s*\(/i.test(block)) {
        addFinding(
          findings,
          filePath,
          lineNum,
          'forbidden-surface-gradient',
          'CSS applies `linear-gradient` to a table, input, or sidebar element.'
        );
      }
    }

    // 7. shadow-stacking
    if (ext !== '.css') {
      const shadowMatches = line.match(/\bshadow-(sm|md|lg|xl|2xl)\b/g) || [];
      if (shadowMatches.length > 1 || /\bshadow-2xl\b/.test(line)) {
        addFinding(
          findings,
          filePath,
          lineNum,
          'shadow-stacking',
          'Heavy or stacked `shadow-*` utility detected. Prefer 1px hairline borders and restrained single shadows.'
        );
      }
    } else if (/box-shadow\s*:/.test(line)) {
      const shadowVal = line.split('box-shadow:')[1] || '';
      const commaCount = (shadowVal.match(/px\s*,\s*/g) || []).length;
      if (commaCount >= 2) {
        addFinding(
          findings,
          filePath,
          lineNum,
          'shadow-stacking',
          'Multi-layer `box-shadow` stacking detected. Prefer 1px hairline borders over stacked shadows.'
        );
      }
    }

    // 8. no-raw-template-leak (exclude .vue standard template interpolation)
    if (ext !== '.css') {
      if (ext !== '.vue') {
        const scrubbed = line.replace(/\w+\s*=\s*\{\{[^}]*\}\}/g, '');
        if (/\{\{\s*[a-zA-Z0-9_.-]+\s*\}\}/.test(scrubbed)) {
          addFinding(
            findings,
            filePath,
            lineNum,
            'no-raw-template-leak',
            'Raw `' + '{' + '{...}' + '}' + '` template placeholder detected in UI source.'
          );
        }
      }

      // 9. ime-safe-enter-submit
      if (/\b(?:key|code)\s*===\s*['"]Enter['"]/.test(line)) {
        const ctxStart = Math.max(0, i - 10);
        const ctxEnd = Math.min(lines.length, i + 10);
        const ctx = lines.slice(ctxStart, ctxEnd).join('\n');
        const nearLine = lines.slice(Math.max(0, i - 2), Math.min(lines.length, i + 3)).join('\n');
        const inKeyDownHandler = /\b(?:onKeyDown|keydown|handleKeyDown)\b/i.test(ctx);
        const isShortcut = /\b(?:ctrlKey|metaKey)\b/.test(nearLine);
        const isGlobalWindowHandler =
          /\b(?:window|document)\.addEventListener\s*\(\s*['"]keydown['"]/.test(ctx) &&
          !/<(?:input|textarea)|HTML(?:Input|TextArea)Element/i.test(ctx);
        const hasImeGuard = /\bisComposing\b|\bkeyCode\s*(?:===|!==)\s*229\b/.test(ctx);
        if (inKeyDownHandler && !isShortcut && !isGlobalWindowHandler && !hasImeGuard) {
          addFinding(
            findings,
            filePath,
            lineNum,
            'ime-safe-enter-submit',
            'Enter key handler lacks IME composition guard (`!e.nativeEvent.isComposing && e.keyCode !== 229`), breaking Vietnamese/CJK IME input.'
          );
        }
      }
    } else if (/content-visibility\s*:\s*auto\b/i.test(line.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\*.*$/, ''))) {
      // 12. content-visibility-trap
      const block = lines.slice(i, Math.min(lines.length, i + 4)).join(' ');
      if (!/contain-intrinsic-size\s*:/i.test(block)) {
        addFinding(
          findings,
          filePath,
          lineNum,
          'content-visibility-trap',
          'Avoid `content-visibility: auto` without `contain-intrinsic-size`; it can cause scroll-jump and measurement glitches.'
        );
      }
    }
  }

  // Multi-line JSX/HTML opening-tag checks
  if (ext !== '.css') {
    const tags = extractOpeningTags(content);
    for (const tag of tags) {
      // 3. ios-input-zoom
      if (/^(input|textarea|select)$/.test(tag.tagName)) {
        const hasSmallText = /\btext-(xs|sm)\b/.test(tag.text);
        const hasBaseOverride = /\btext-(base|lg|xl|\[16px\]|\[1rem\])\b/.test(tag.text);
        if (hasSmallText && !hasBaseOverride) {
          addFinding(
            findings,
            filePath,
            tag.startLine,
            'ios-input-zoom',
            'Form control uses `text-xs`/`text-sm` without `text-base` (>=16px) mobile guard, causing iOS Safari auto-zoom.'
          );
        }
      }

      // 4. touch-target-44
      if (
        tag.tagName === 'button' ||
        tag.tagName === 'a' ||
        /\brole\s*=\s*["'](button|tab)["']/.test(tag.text)
      ) {
        const hasSmallDim = /\b(h-[6-9]|h-10|w-[6-9]|w-10|size-[6-9]|size-10)\b/.test(tag.text);
        const has44Guard = /\b(min-h-11|min-w-11|h-11|h-12|size-11)\b|\bmin-[hw]-\[44px\]/.test(
          tag.text
        );
        if (hasSmallDim && !has44Guard) {
          addFinding(
            findings,
            filePath,
            tag.startLine,
            'touch-target-44',
            'Interactive control specifies small height/width (<44px) without `min-h-[44px]`/`min-w-[44px]` guard.'
          );
        }
      }

      // 6. forbidden-surface-gradient
      if (/^(table|thead|tbody|tr|td|th|input|textarea|select|aside)$/.test(tag.tagName)) {
        if (
          /\b(bg-gradient-to-|bg-linear-to-|brand-gradient-surface)\b/.test(tag.text) ||
          /linear-gradient\s*\(/i.test(tag.text)
        ) {
          addFinding(
            findings,
            filePath,
            tag.startLine,
            'forbidden-surface-gradient',
            'Gradients are forbidden on tables, form inputs, and sidebars. Reserve gradients for hero/action surfaces.'
          );
        }
      }

      // 11. overflow-risk-layout
      if (tag.tagName === 'pre') {
        if (!/\b(overflow-x-auto|overflow-auto|whitespace-pre-wrap)\b/.test(tag.text)) {
          addFinding(
            findings,
            filePath,
            tag.startLine,
            'overflow-risk-layout',
            '`<' + 'pre>` block lacks `overflow-x-auto`, `overflow-auto`, or `whitespace-pre-wrap`, risking mobile horizontal overflow.'
          );
        }
      } else if (/(?:^|[\s"'`])-(?:right|left)-\d+\b/.test(tag.text)) {
        if (!/\b(overflow-hidden|overflow-x-clip|overflow-clip)\b/.test(content)) {
          addFinding(
            findings,
            filePath,
            tag.startLine,
            'overflow-risk-layout',
            'Negative horizontal offset (`-left-*`/`-right-*`) without `overflow-hidden` or `overflow-x-clip` container guard.'
          );
        }
      }

      // 14. hardcoded-accent-foreground
      if (
        /\bbrand-gradient-surface\b|bg-\[var\(--brand-(?:primary|secondary)\)\]/.test(tag.text) &&
        /\btext-(?:(?:white|black)\b|\[#(?:fff(?:fff)?|000(?:000)?)\])/i.test(tag.text)
      ) {
        addFinding(
          findings,
          filePath,
          tag.startLine,
          'hardcoded-accent-foreground',
          'Accent/gradient surface pairs with hardcoded `text-white`/`text-black`/`text-[#fff|#000]`; use `text-[var(--on-brand-gradient)]` or `text-[var(--brand-foreground)]`.'
        );
      }

      // 17. img-alt-required
      if (tag.tagName === 'img') {
        const rawLine = lines[tag.startLine - 1] || '';
        const isProseImgMention =
          tag.text === '<img>' &&
          (ext === '.ts' ||
            /['"`][^'"`]*<img>[^'"`]*['"`]/.test(rawLine) ||
            /^\s*\/\//.test(rawLine));
        if (!isProseImgMention && !/(?:^|[\s:])alt\s*=/i.test(tag.text)) {
          addFinding(
            findings,
            filePath,
            tag.startLine,
            'img-alt-required',
            '`<img>` element is missing an `alt=` attribute (use descriptive text or `alt=""` for decorative images).'
          );
        }
      }

      // 18. focus-visible-ring (tag-level)
      if (
        /\b(?:[\w-]+:)*outline-none\b|\boutline\s*:\s*(?:['"]none['"]|none\b)/i.test(tag.text) && !/focus-visible:|:focus-visible/i.test(tag.text)
      ) {
        addFinding(
          findings,
          filePath,
          tag.startLine,
          'focus-visible-ring',
          '`' + 'outline-none` / `' + 'outline: none` used without a `' + 'focus-visible:` or `:focus-visible` focus ring.'
        );
      }
    }

    // Check <style> blocks in .html / .vue / .svelte for theme-inline-var and focus-visible-ring
    const styleBlockRanges: Array<[number, number]> = [];
    if (['.html', '.vue', '.svelte'].includes(ext)) {
      const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
      let styleMatch: RegExpExecArray | null;
      while ((styleMatch = styleRe.exec(content)) !== null) {
        const openEnd = styleMatch.index + styleMatch[0].indexOf('>') + 1;
        const styleStartLine = content.slice(0, openEnd).match(/\n/g)?.length || 0;
        const styleEndLine = styleStartLine + (styleMatch[1].match(/\n/g)?.length || 0) + 1;
        styleBlockRanges.push([styleStartLine + 1, styleEndLine]);
        checkThemeInlineVar(styleMatch[1], filePath, findings, styleStartLine);
        checkCssFocusVisible(styleMatch[1], filePath, findings, styleStartLine);
        checkTailwindV4ColorWrap(styleMatch[1], filePath, findings, styleStartLine);
        checkTailwindMixedV3V4(styleMatch[1], filePath, findings, styleStartLine);
      }
    }

    // Fallback check for standalone outline-none / outline: none outside extracted tags & <style> blocks
    const inTagOrStyle = (lineNum: number) =>
      tags.some((t) => lineNum >= t.startLine && lineNum <= (t.endLine ?? t.startLine)) ||
      styleBlockRanges.some(([s, e]) => lineNum >= s && lineNum <= e);
    for (let i = 0; i < lines.length; i += 1) {
      const lineNum = i + 1;
      if (inTagOrStyle(lineNum)) continue;
      const lineText = lines[i];
      if (/^\s*(?:\/\/|\/\*|\*)/.test(lineText)) continue;
      if (
        /\b(?:[\w-]+:)*outline-none\b|\boutline\s*:\s*(?:['"]none['"]|none\b)/i.test(lineText) && !/focus-visible:|:focus-visible/i.test(lineText)
      ) {
        addFinding(
          findings,
          filePath,
          lineNum,
          'focus-visible-ring',
          '`' + 'outline-none` / `' + 'outline: none` used without a `' + 'focus-visible:` or `:focus-visible` focus ring.'
        );
      }
    }
  }

  const filtered = filterIgnoredFindings(findings, parseIgnoreDirectives(content));
  filtered.sort((a, b) => a.line - b.line);
  return filtered;
}

export function auditContent(content: string, filePath = 'inline.tsx'): AuditResult {
  const findings = auditFileContent(filePath, content);
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warn').length;
  return {
    file: filePath,
    errors,
    warnings,
    passed: errors === 0,
    strictPassed: errors === 0 && warnings === 0,
    findings,
  };
}

export const UX_PATCH_EXAMPLES: Record<
  UxRuleId,
  { replacementHint: string; patchExample: string }
> = {
  'no-ui-emoji': {
    replacementHint: 'Replace emoji character with a crisp stroke SVG or Lucide icon component.',
    patchExample: '<Sparkles className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />',
  },
  'ios-input-zoom': {
    replacementHint: 'Use `text-base md:text-sm` on form controls so mobile computed font-size is >= 16px.',
    patchExample: 'className="min-h-11 text-base md:text-sm"',
  },
  'touch-target-44': {
    replacementHint: 'Ensure interactive controls meet >= 44x44px hit area with `touch-manipulation`.',
    patchExample: 'className="inline-flex min-h-11 min-w-11 items-center justify-center touch-manipulation"',
  },
  'dvh-viewport': {
    replacementHint: 'Replace `100' + 'vh`/`90' + 'vh` with `100dvh`/`90dvh`.',
    patchExample: 'className="min-h-[100dvh]"',
  },
  'reduced-motion-guard': {
    replacementHint: 'Wrap animations/rAF loops in a `prefers-reduced-motion: reduce` guard.',
    patchExample: '@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }',
  },
  'forbidden-surface-gradient': {
    replacementHint: 'Replace surface gradient on tables/inputs/sidebars with solid `bg-[var(--surface-elevated)]`.',
    patchExample: 'className="bg-[var(--surface-elevated)] border border-[var(--border-hairline)]"',
  },
  'shadow-stacking': {
    replacementHint: 'Replace `shadow-' + '2xl` or stacked shadows with a crisp 1px hairline border.',
    patchExample: 'className="border border-[var(--border-hairline)] shadow-sm"',
  },
  'no-raw-template-leak': {
    replacementHint: 'Replace unresolved `' + '{' + '{...}' + '}' + '` template tokens with actual values.',
    patchExample: 'const label = brandName;',
  },
  'ime-safe-enter-submit': {
    replacementHint: 'Guard `Enter` key handlers against IME composition (`isComposing` / `keyCode === 229`).',
    patchExample: 'if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) { onSubmit(); }',
  },
  'color-scheme-meta-sync': {
    replacementHint: 'Sync `document.documentElement.style.colorScheme` and `meta[name="color-scheme"]` on theme change.',
    patchExample: 'document.documentElement.style.colorScheme = nextTheme;',
  },
  'overflow-risk-layout': {
    replacementHint: 'Add `overflow-x-auto` or `whitespace-pre-wrap` on `<' + 'pre>` and `overflow-x-clip` on negative-offset wrappers.',
    patchExample: '<' + 'pre className="overflow-x-auto max-w-full">',
  },
  'content-visibility-trap': {
    replacementHint: 'Remove `content-visibility: auto` from dynamic height sections.',
    patchExample: '/* Remove content-visibility: auto; */',
  },
  'missing-touch-action': {
    replacementHint: 'Add `touch-action: manipulation;` to base `button, a` CSS rules.',
    patchExample: 'button, a { touch-action: manipulation; }',
  },
  'hardcoded-accent-foreground': {
    replacementHint: 'Bind accent foreground text to `text-[var(--brand-foreground)]` or `text-[var(--on-brand-gradient)]`.',
    patchExample: 'className="bg-[var(--brand-primary)] text-[var(--brand-foreground)]"',
  },
  'oklch-apca-palette-contrast': {
    replacementHint: 'Use `pickReadableForeground` or adjust lightness so foreground/background contrast is >= 4.5:1.',
    patchExample: '--brand-foreground: #09090b;',
  },
  'theme-inline-var': {
    replacementHint: 'Use `@theme inline { ... }` when referencing CSS custom properties inside a Tailwind v4 `@theme` block.',
    patchExample: '@theme inline { --color-canvas: var(--surface-canvas); }',
  },
  'img-alt-required': {
    replacementHint: 'Add a descriptive `alt` attribute (or `alt=""` for decorative images) to every `<' + 'img>` element.',
    patchExample: '<' + 'img src="/avatar.png" alt="User avatar" className="h-10 w-10" />',
  },
  'focus-visible-ring': {
    replacementHint: 'Pair `outline-none` with an explicit `focus-visible:ring-2` so keyboard focus remains visible.',
    patchExample: 'className="outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40"',
  },
  'raf-lifecycle-guard': {
    replacementHint: 'Gate `requestAnimationFrame` with `IntersectionObserver`, `visibilitychange`, and `prefers-reduced-motion`.',
    patchExample: 'if (document.hidden || reducedMotion) return;',
  },
  'dialog-dismiss-guard': {
    replacementHint: 'Add `closedby="any"` and `overscroll-contain` to `<dialog>`.',
    patchExample: '<dialog closedby="any" className="overscroll-contain">',
  },
  'icon-button-aria-label': {
    replacementHint: 'Add a descriptive `aria-label` to icon-only `<button>` elements.',
    patchExample: '<button type="button" aria-label="Close panel" className="min-h-11 min-w-11">',
  },
  'flex-overflow-risk': {
    replacementHint: 'Add `min-w-0` on flex/grid children containing code or long text.',
    patchExample: '<div className="min-w-0 flex-1">',
  },
  'sticky-ancestor-overflow': {
    replacementHint: 'Replace `overflow-hidden` / `overflow-x-hidden` on sticky ancestors with `overflow-x-clip`.',
    patchExample: '<div className="overflow-x-clip">',
  },
  'non-semantic-click-handler': {
    replacementHint: 'Use a native `<button type="button">` or add `role="button" tabIndex={0}` and `onKeyDown` handler.',
    patchExample: '<button type="button" onClick={handleSelect} className="min-h-11 text-left">Select</button>',
  },
  'unlabeled-form-control': {
    replacementHint: 'Add `id` paired with `<label htmlFor>`, or `aria-label` / `aria-labelledby` / `title`.',
    patchExample: '<' + 'input id="work-email" type="email" aria-label="Work email" className="min-h-11 text-base md:text-sm" />',
  },
  'unguarded-mobile-backdrop-blur': {
    replacementHint: 'Prefix heavy `backdrop-blur-*` with `md:` and provide a crisp opaque/translucent mobile surface.',
    patchExample: 'className="bg-[var(--surface-elevated)]/95 md:backdrop-blur-md"',
  },
  'implicit-button-type': {
    replacementHint: 'Add explicit `type="button"` (or `type="submit"`/`type="reset"`) to `<button>`.',
    patchExample: '<button type="button" onClick={onAction}>Action</button>',
  },
  'dead-interactive-link': {
    replacementHint: 'Use `<button type="button">` for JS actions or a real route/fragment `#section-id` instead of `href="#"` / `javascript:`.',
    patchExample: '<button type="button" onClick={handleAction} className="min-h-11">Open details</button>',
  },
  'z-index-arms-race': {
    replacementHint: 'Use standard scale `z-10`–`z-50` or a CSS variable token instead of `z-[999]` / `zIndex: 9999`.',
    patchExample: 'className="z-50"',
  },
  'unsized-img-cls': {
    replacementHint: 'Provide explicit `width` & `height` attributes or `aspect-*` / `w-* h-*` sizing on `<img>` to prevent CLS.',
    patchExample: '<' + 'img src="/hero.webp" alt="Hero" width={800} height={450} className="w-full h-auto" />',
  },
  'arbitrary-color-drift': {
    replacementHint: 'Consolidate arbitrary hex Tailwind color utilities into semantic CSS custom properties (`var(--surface-*)`, `var(--text-*)`).',
    patchExample: 'className="bg-[var(--surface-elevated)] text-[var(--text-primary)] border-[var(--border-hairline)]"',
  },
  'unwrapped-wide-table': {
    replacementHint: 'Wrap `<table>` in an `overflow-x-auto` container so wide tables do not cause horizontal page overflow.',
    patchExample: '<div className="overflow-x-auto"><' + 'table className="w-full">...</table></div>',
  },
  'form-autocomplete-wiring': {
    replacementHint: 'Wire `autoComplete` on email, password, and tel inputs for password managers and mobile autofill.',
    patchExample: '<' + 'input id="email" type="email" autoComplete="email" className="min-h-11 text-base md:text-sm" />',
  },
  'fixed-bottom-safe-area': {
    replacementHint: 'Add `pb-[env(safe-area-inset-bottom)]` or `pb-safe` to `fixed bottom-0` bars for iOS/Android home-indicator clearance.',
    patchExample: 'className="fixed bottom-0 inset-x-0 pb-[env(safe-area-inset-bottom)]"',
  },
  'tailwind-v4-color-wrap': {
    replacementHint: 'Use `var(--token)` directly in `@theme` and CSS declarations when `--token` holds `#...`, `oklch(...)`, `hsl(...)`, or `rgb(...)`.',
    patchExample: '@theme inline { --color-primary: var(--primary); }',
  },
  'tailwind-mixed-v3-v4': {
    replacementHint: 'Use `@import "tailwindcss";` alone in Tailwind v4 and remove legacy `@tailwind base/components/utilities` directives.',
    patchExample: '@import "tailwindcss";',
  },
  'positive-tabindex': {
    replacementHint: 'Replace `tabIndex={1}` / `tabindex="1"` with `tabIndex={0}` or rely on natural DOM focus order.',
    patchExample: '<button type="button" tabIndex={0}>Continue</button>',
  },
  'ambiguous-link-text': {
    replacementHint: 'Use descriptive link text that names the destination or add a specific `aria-label`.',
    patchExample: '<a href="/docs/tokens">Read the token architecture guide</a>',
  },
  'react-hook-in-callback': {
    replacementHint: 'Extract the callback body into a dedicated child component so React Hooks are called at the top level.',
    patchExample: 'function ItemRow({ item }) { const [open, setOpen] = useState(false); return <li>{item.name}</li>; }',
  },
  'ai-placeholder-copy-leak': {
    replacementHint: 'Replace generic AI template copy and placeholder emails/names with real product domain strings.',
    patchExample: 'const supportEmail = "ops@northstar-lab.io";',
  },
  'decorative-blur-orb-spam': {
    replacementHint: 'Replace multiple blurred glow orbs with a clean 1px hairline border or subtle grid.',
    patchExample: '<div className="border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)]" />',
  },
  'gradient-heading-clip': {
    replacementHint: 'Render `<h1>`–`<h3>` with solid `text-[var(--text-primary)]` for crisp contrast and legibility.',
    patchExample: '<h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">',
  },
  'design-contract-drift': {
    replacementHint: 'Follow the project DESIGN.md polarity, palette tokens, and existing `components/ui/` primitives.',
    patchExample: 'className="bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)]"',
  },
  'rigid-desktop-grid': {
    replacementHint: 'Collapse multi-column grids to `grid-cols-1`/`grid-cols-2` on mobile and guard fixed-pixel widths with `max-w-full` or `overflow-x-auto`.',
    patchExample: 'className="grid grid-cols-1 gap-4 md:grid-cols-4"',
  },
  'unhandled-async-triad': {
    replacementHint: 'Render explicit loading, error (`role="alert"`), and empty (`items.length === 0`) branches alongside `.map()`.',
    patchExample: 'if (isLoading) return <Skeleton />; if (isError) return <div role="alert">Failed to load</div>; if (items.length === 0) return <EmptyState />;',
  },
  'multi-route-layout-drift': {
    replacementHint: 'Use the shared route container `max-w-*` width or `<PageShell>` defined in DESIGN.md and sibling routes.',
    patchExample: '<main className="mx-auto max-w-7xl px-4 py-8">',
  },
  'unpaired-polarity-surface': {
    replacementHint: 'Add matching `dark:` utilities or use semantic tokens (`bg-[var(--surface-canvas)] text-[var(--text-primary)]`).',
    patchExample: 'className="bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100"',
  },
  'ssr-hydration-hazard': {
    replacementHint: 'Initialize state with a deterministic SSR-safe default and sync browser/time values inside `useEffect`.',
    patchExample: 'const [token, setToken] = useState<string | null>(null); useEffect(() => { setToken(localStorage.getItem("token")); }, []);',
  },
  'form-submit-hazard': {
    replacementHint: 'Attach `onSubmit` to `<form>` and disable `type="submit"` buttons while an async submission is pending.',
    patchExample: '<form onSubmit={handleSubmit}><button type="submit" disabled={isSubmitting}>Save</button></form>',
  },
  'touch-hover-only-disclosure': {
    replacementHint: 'Keep hover-revealed controls reachable via `group-focus-within:`, `focus-visible:`, or `max-md:opacity-100` on touch devices.',
    patchExample: 'className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 max-md:opacity-100"',
  },
  'destructive-action-unguarded': {
    replacementHint: 'Open a confirmation `AlertDialog` or `ConfirmDialog` before executing irreversible destructive mutations.',
    patchExample: '<button type="button" onClick={() => setConfirmOpen(true)}>Delete project</button>',
  },
  'accessible-chart-and-svg': {
    replacementHint: 'Provide `aria-label` (or a `<title>` child) on informative chart `<svg>` elements, or `aria-hidden="true"` if decorative.',
    patchExample: '<svg viewBox="0 0 320 120" role="img" aria-label="Monthly active users trend">...</svg>',
  },
};

export const SLOP_STACK_RULES: readonly UxRuleId[] = [
  'no-ui-emoji',
  'forbidden-surface-gradient',
  'shadow-stacking',
  'arbitrary-color-drift',
  'ai-placeholder-copy-leak',
  'decorative-blur-orb-spam',
  'gradient-heading-clip',
  'design-contract-drift',
];

const SLOP_STACK_RULE_SET = new Set<string>(SLOP_STACK_RULES);

export function computeSlopStack(findings: ReadonlyArray<{ rule: string }> = []): {
  slopStack: number;
  templateSlopRisk: boolean;
} {
  const triggered = new Set<string>();
  for (const f of findings) {
    if (f && SLOP_STACK_RULE_SET.has(f.rule)) {
      triggered.add(f.rule);
    }
  }
  const slopStack = triggered.size;
  return {
    slopStack,
    templateSlopRisk: slopStack >= 4,
  };
}

function parseIgnoreRuleList(rawList: string): string[] {
  return String(rawList || '')
    .replace(/(?:\*\/\}|\*\/|-->).*$/, '')
    .split(/[,\s]+/)
    .map((r) => r.trim().toLowerCase())
    .filter((r) => /^[a-z0-9_-]+$/.test(r));
}

export function parseIgnoreDirectives(content = ''): IgnoreDirectives {
  const fileRules = new Set<string>();
  let fileAll = false;
  const lineRules = new Map<number, Set<string>>();
  const lines = String(content || '').split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const lineNum = i + 1;
    const commentMatch = line.match(
      /(?:\/\/|\/\*|\{\/\*|<!--)\s*(precision-lab-ignore(?:-file)?\s*:\s*[^\r\n]+)/i
    );
    if (!commentMatch) continue;
    const directive = commentMatch[1];
    const fileMatch = directive.match(/^precision-lab-ignore-file\s*:\s*(.+)$/i);
    if (fileMatch) {
      for (const rule of parseIgnoreRuleList(fileMatch[1])) {
        if (rule === 'all') fileAll = true;
        else fileRules.add(rule);
      }
      continue;
    }
    const lineMatch = directive.match(/^precision-lab-ignore\s*:\s*(.+)$/i);
    if (lineMatch) {
      const rules = parseIgnoreRuleList(lineMatch[1]);
      if (rules.length === 0) continue;
      const isCommentOnly = /^\s*(?:\/\/|\/\*|\{\/\*|<!--)/.test(line);
      const targetLines = isCommentOnly ? [lineNum, lineNum + 1] : [lineNum];
      for (const targetLine of targetLines) {
        if (!lineRules.has(targetLine)) lineRules.set(targetLine, new Set());
        const set = lineRules.get(targetLine)!;
        for (const r of rules) set.add(r);
      }
    }
  }

  return { fileAll, fileRules, lineRules };
}

export function isRuleIgnored(directives: IgnoreDirectives | null | undefined, rule: string, line: number): boolean {
  if (!directives) return false;
  const normalizedRule = String(rule || '').toLowerCase();
  if (directives.fileAll || directives.fileRules.has(normalizedRule)) return true;
  const lineSet = directives.lineRules.get(line);
  if (!lineSet) return false;
  return lineSet.has('all') || lineSet.has(normalizedRule);
}

export function filterIgnoredFindings<T extends { rule: string; line: number }>(
  findings: T[],
  directives: IgnoreDirectives | null | undefined
): T[] {
  if (!directives) return findings;
  return findings.filter((f) => !isRuleIgnored(directives, f.rule, f.line));
}

export function parseDesignContract(designMdText = '', ownedPrimitives: string[] = []): DesignContract {
  const text = typeof designMdText === 'string' ? designMdText : '';
  const normalizedOwned = new Set(
    (Array.isArray(ownedPrimitives) ? ownedPrimitives : [])
      .map((p) => String(p || '').trim().toLowerCase().replace(/\.[a-z0-9]+$/i, ''))
      .filter(Boolean)
  );

  const ownedMatch = text.match(/(?:owned\s+primitives|ui\s+primitives)\s*:\s*([^\r\n]+)/i);
  if (ownedMatch) {
    for (const part of ownedMatch[1].split(/[,`|\s]+/)) {
      const cleaned = part.trim().toLowerCase();
      if (cleaned) normalizedOwned.add(cleaned);
    }
  }

  const presetMatch = text.match(/(?:\*\*)?Preset(?:\*\*)?\s*:\s*`?([a-z0-9-]+)`?/i);
  const preset = presetMatch ? presetMatch[1].toLowerCase() : null;

  let polarity: DesignContract['polarity'] = null;
  const explicitLightOnly = /\b(?:polarity\s*:\s*light-only|light-only|light\s+mode\s+only)\b/i.test(text);
  const explicitDarkOnly = /\b(?:polarity\s*:\s*dark-only|dark-only|dark\s+mode\s+only)\b/i.test(text);
  if (explicitLightOnly && !explicitDarkOnly) {
    polarity = 'light-only';
  } else if (explicitDarkOnly && !explicitLightOnly) {
    polarity = 'dark-only';
  } else {
    const hasDarkSection = /(?:###?\s*.*\bdark\b|obsidian\s+dark|polarity\s*:\s*dark)/i.test(text);
    const hasLightSection = /(?:###?\s*.*\blight\b|crisp\s+light|polarity\s*:\s*light)/i.test(text);
    if (hasDarkSection && hasLightSection) {
      polarity = 'dual';
    } else if (hasDarkSection) {
      polarity = 'dark-only';
    } else if (hasLightSection) {
      polarity = 'light-only';
    }
  }

  const hues: number[] = [];
  const hueRe = /oklch\(\s*[\d.]+%?\s+[\d.]+\s+([\d.]+)(?:deg)?(?:\s*\/\s*[\d.]+%?)?\s*\)/gi;
  let hm: RegExpExecArray | null;
  while ((hm = hueRe.exec(text)) !== null) {
    const h = Number(hm[1]);
    if (Number.isFinite(h)) hues.push(h);
  }
  const namedHueRe = /(?:primary|secondary|brand)\s*[-_]?\s*hue\s*:\s*([\d.]+)/gi;
  while ((hm = namedHueRe.exec(text)) !== null) {
    const h = Number(hm[1]);
    if (Number.isFinite(h)) hues.push(h);
  }

  const primaryHue = hues.length > 0 ? hues[0] : null;
  const secondaryHue = hues.length > 1 ? hues[1] : null;
  const hasIndigoHue = hues.some((h) => h >= 245 && h <= 305);
  const allowIndigoPalette =
    preset === 'indigo-cyan' ||
    hasIndigoHue ||
    /\b(?:indigo|violet|purple)\b/i.test(preset || '');

  const allowGradientHeadings = /\ballowGradientHeadings\s*:\s*true\b|\ballow\s+gradient\s+headings\b/i.test(text);
  const pageMaxWidthMatch = text.match(/(?:\*\*)?Page (?:Max-Width|Container)(?:\*\*)?\s*:\s*`?(max-w-[a-z0-9-]+)`?/i);
  const pageMaxWidth = pageMaxWidthMatch ? pageMaxWidthMatch[1].toLowerCase() : null;
  const pageShellMatch = text.match(/(?:\*\*)?[Pp]age\s+[Ss]hell(?:\*\*)?\s*:\s*`?<?([A-Z][A-Za-z0-9]+)>?`?/);
  const pageShell = pageShellMatch ? pageShellMatch[1] : null;

  return {
    hasContract: text.trim().length > 0 || normalizedOwned.size > 0,
    preset,
    polarity,
    primaryHue,
    secondaryHue,
    allowIndigoPalette,
    allowGradientHeadings,
    pageMaxWidth,
    pageShell,
    ownedPrimitives: Array.from(normalizedOwned).sort(),
  };
}

const REPAIR_AGENT_HEADERS: Record<RepairTargetAgent, string> = {
  generic: 'AI Coding Assistant — Surgical UX/A11y Repair',
  claude: 'Claude Code — Surgical UX/A11y Repair',
  cursor: 'Cursor Agent — Surgical UX/A11y Repair',
  codex: 'Codex CLI — Surgical UX/A11y Repair',
  antigravity: 'Antigravity Agent — Surgical UX/A11y Repair',
};

export function buildAiRepairPrompt({
  file,
  uxScore,
  findings,
  suggestedPatches = [],
  targetAgent = 'generic',
}: BuildAiRepairPromptInput): string {
  if (!Array.isArray(findings) || findings.length === 0) return '';
  const agentKey: RepairTargetAgent = Object.prototype.hasOwnProperty.call(
    REPAIR_AGENT_HEADERS,
    targetAgent
  )
    ? targetAgent
    : 'generic';
  const header = REPAIR_AGENT_HEADERS[agentKey];
  const lines = [
    `[${header}]`,
    `Target: ${file} (UX Score: ${uxScore}/100, ${findings.length} finding(s))`,
    '',
    'Fix ONLY the Precision Lab UI findings listed below. Preserve 100% of existing props, state, event logic, data fetching, and API contracts—do not refactor unrelated code.',
    '',
    'Findings:',
  ];
  findings.forEach((f, idx) => {
    const patch =
      suggestedPatches[idx] ??
      suggestedPatches.find((p) => p.rule === f.rule && p.line === f.line) ??
      UX_PATCH_EXAMPLES[f.rule];
    const hint = patch?.replacementHint || f.message;
    const loc = `${f.file || file}:${f.line}`;
    lines.push(`${idx + 1}. [${f.severity.toUpperCase()}] ${loc} — ${f.rule}`);
    lines.push(`   Issue: ${f.message}`);
    lines.push(`   Fix: ${hint}`);
  });
  lines.push('');
  lines.push(
    'After applying the minimal diffs, re-run the Precision Lab UI audit and verify 0 errors and 0 warnings.'
  );
  return lines.join('\n');
}

export function buildSuggestedPatches(findings: UxAuditFinding[]): SuggestedPatch[] {
  return findings.map((f) => {
    const patch = UX_PATCH_EXAMPLES[f.rule] || {
      replacementHint: f.message,
      patchExample: '// Review finding and apply Precision Lab UI token/guard',
    };
    return {
      file: f.file,
      line: f.line,
      rule: f.rule,
      severity: f.severity,
      replacementHint: patch.replacementHint,
      patchExample: patch.patchExample,
    };
  });
}

function stripTagsBraceAware(inner: string): string {
  let out = '';
  let inTag = false;
  let braceDepth = 0;
  let quote: string | null = null;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (!inTag) {
      if (ch === '<' && inner[i + 1] && /[A-Za-z/!]/.test(inner[i + 1])) {
        inTag = true;
        braceDepth = 0;
        quote = null;
      } else {
        out += ch;
      }
      continue;
    }
    if (quote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
    } else if (ch === '{') {
      braceDepth += 1;
    } else if (ch === '}') {
      if (braceDepth > 0) braceDepth -= 1;
    } else if (ch === '>' && braceDepth === 0) {
      inTag = false;
    }
  }
  return out;
}

function findElementBlocks(
  content: string,
  tagName: string
): Array<{ index: number; attrs: string; inner: string }> {
  const blocks: Array<{ index: number; attrs: string; inner: string }> = [];
  const openRe = new RegExp(`<${tagName}(?=[\\s>/])`, 'gi');
  const closeRe = new RegExp(`</${tagName}\\s*>`, 'i');
  let m: RegExpExecArray | null;
  while ((m = openRe.exec(content)) !== null) {
    const startIdx = m.index;
    let j = startIdx + m[0].length;
    let braceDepth = 0;
    let quote: string | null = null;
    let openEnd = -1;
    let selfClosing = false;
    while (j < content.length) {
      const ch = content[j];
      if (quote) {
        if (ch === '\\') {
          j += 2;
          continue;
        }
        if (ch === quote) quote = null;
        j += 1;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') {
        quote = ch;
      } else if (ch === '{') {
        braceDepth += 1;
      } else if (ch === '}') {
        if (braceDepth > 0) braceDepth -= 1;
      } else if (ch === '>' && braceDepth === 0) {
        openEnd = j;
        selfClosing = content[j - 1] === '/';
        break;
      }
      j += 1;
    }
    if (openEnd === -1 || selfClosing) continue;
    const attrs = content.slice(startIdx + m[0].length, openEnd);
    const rest = content.slice(openEnd + 1);
    const closeMatch = closeRe.exec(rest);
    if (!closeMatch) continue;
    const inner = rest.slice(0, closeMatch.index);
    blocks.push({ index: startIdx, attrs, inner });
    openRe.lastIndex = openEnd + 1 + closeMatch.index + closeMatch[0].length;
  }
  return blocks;
}

export function collectUxHeuristics(
  filePath: string,
  content: string,
  options: CollectUxHeuristicsOptions = {}
): UxAuditFinding[] {
  const findings: UxAuditFinding[] = [];
  const ext = getExtension(filePath);
  const lines = content.split(/\r?\n/);
  const designContract = options?.designContract || null;
  const uiMarkupExts = new Set(['.tsx', '.jsx', '.vue', '.svelte', '.html']);
  const isUiMarkup = uiMarkupExts.has(ext);
  const normalizedPath = filePath.split('\\').join('/');

  // 20. Design contract drift (polarity, unmapped stock AI indigo/violet/purple, owned primitive reinvention)
  if (designContract && designContract.hasContract) {
    const isCommentLine = (line: string) => /^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(line);
    if (designContract.polarity === 'light-only') {
      for (let i = 0; i < lines.length; i += 1) {
        if (isCommentLine(lines[i])) continue;
        if (/(?<![\w-])dark:[a-z0-9_-]+/i.test(lines[i])) {
          findings.push({
            file: filePath,
            line: i + 1,
            rule: 'design-contract-drift',
            severity: 'warn',
            message: 'DESIGN.md specifies `light-only` polarity, but `dark:` utility classes are present.',
          });
          break;
        }
      }
    } else if (designContract.polarity === 'dark-only') {
      for (let i = 0; i < lines.length; i += 1) {
        if (isCommentLine(lines[i])) continue;
        if (/(?<![\w-])bg-white(?=\b|\/)/.test(lines[i])) {
          findings.push({
            file: filePath,
            line: i + 1,
            rule: 'design-contract-drift',
            severity: 'warn',
            message: 'DESIGN.md specifies `dark-only` polarity, but raw `bg-white` canvas utility is present.',
          });
          break;
        }
      }
    }

    if (!designContract.allowIndigoPalette) {
      const indigoRe = /(?:bg|text|border|from|to|via)-(?:indigo|violet|purple)-[4567]00\b/;
      for (let i = 0; i < lines.length; i += 1) {
        if (isCommentLine(lines[i])) continue;
        if (indigoRe.test(lines[i])) {
          findings.push({
            file: filePath,
            line: i + 1,
            rule: 'design-contract-drift',
            severity: 'warn',
            message: 'Unmapped stock AI indigo/violet/purple utility conflicts with DESIGN.md palette.',
          });
          break;
        }
      }
    }
  }

  if (ext === '.css') {
    return filterIgnoredFindings(findings, parseIgnoreDirectives(content));
  }

  // 1. rAF lifecycle guard (IntersectionObserver + visibilitychange + reduced-motion)
  if (/\brequestAnimationFrame\s*\(/.test(content)) {
    const hasIo = /\bIntersectionObserver\b/.test(content);
    const hasVis = /\bvisibilitychange\b/.test(content);
    const hasRm = /prefers-reduced-motion|reducedMotion/i.test(content);
    if (!hasIo || !hasVis || !hasRm) {
      const missing = [
        !hasIo && 'IntersectionObserver',
        !hasVis && 'visibilitychange',
        !hasRm && 'prefers-reduced-motion',
      ].filter(Boolean);
      const rafLine = lines.findIndex((l) => /\brequestAnimationFrame\s*\(/.test(l)) + 1 || 1;
      findings.push({
        file: filePath,
        line: rafLine,
        rule: 'raf-lifecycle-guard',
        severity: 'warn',
        message: `\`requestAnimationFrame\` loop missing lifecycle guard(s): ${missing.join(', ')}.`,
      });
    }
  }

  // 2. <dialog> closedby / backdrop dismiss + overscroll-behavior
  const dialogExts = new Set(['.tsx', '.jsx', '.html', '.vue', '.svelte']);
  if (dialogExts.has(ext) && /<dialog\b/i.test(content)) {
    const hasDismiss = /\bclosedby\b|\bonClick\b|\bonCancel\b|\bonClose\b/i.test(content);
    const hasOverscroll = /\boverscroll-(?:contain|y-contain|none)\b|overscroll-behavior/i.test(content);
    if (!hasDismiss || !hasOverscroll) {
      const dlgLine = lines.findIndex((l) => /<dialog\b/i.test(l)) + 1 || 1;
      findings.push({
        file: filePath,
        line: dlgLine,
        rule: 'dialog-dismiss-guard',
        severity: 'warn',
        message: '`<dialog>` element should include `closedby="any"`/backdrop dismiss and `overscroll-behavior: contain` (`overscroll-contain`).',
      });
    }
  }

  // 3. Icon-only <button> missing aria-label / sr-only
  for (const btn of findElementBlocks(content, 'button')) {
    const hasAccessibleName =
      /\b(aria-label|aria-labelledby|title)\s*=/.test(btn.attrs) || /\bsr-only\b/.test(btn.inner);
    if (hasAccessibleName) continue;
    const strippedText = stripTagsBraceAware(btn.inner).trim();
    const hasIconChild = /<(?:svg|[A-Z][A-Za-z0-9_.]*)\b/.test(btn.inner);
    if (hasIconChild && strippedText.length === 0) {
      const line = content.slice(0, btn.index).split(/\r?\n/).length;
      findings.push({
        file: filePath,
        line,
        rule: 'icon-button-aria-label',
        severity: 'error',
        message: 'Icon-only `<button>` is missing `aria-label`, `aria-labelledby`, or `.sr-only` text.',
      });
    }
  }

  // 18. Ambiguous link text (<a ...>click here / read more / ...</a> without aria-label/title/sr-only)
  const ambiguousLinkRe = /^(?:click here|here|read more|learn more|more|details|link|this link|bam vao day|bấm vào đây|xem them|xem thêm|tai day|tại đây|chi tiet|chi tiết)$/i;
  for (const anchor of findElementBlocks(content, 'a')) {
    const hasAccessibleName =
      /\b(?:aria-label|aria-labelledby|title)\s*=/.test(anchor.attrs) || /\bsr-only\b/.test(anchor.inner);
    if (hasAccessibleName) continue;
    const visibleText = stripTagsBraceAware(anchor.inner)
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/(?:\s*(?:→|›|»|>|\.|!|:|…|&rarr;|&gt;))+\s*$/gi, '')
      .trim();
    if (ambiguousLinkRe.test(visibleText)) {
      const line = content.slice(0, anchor.index).split(/\r?\n/).length;
      findings.push({
        file: filePath,
        line,
        rule: 'ambiguous-link-text',
        severity: 'warn',
        message: `Link text "${visibleText}" is ambiguous out of context (WCAG 2.4.4); use descriptive text or add \`aria-label\`.`,
      });
    }
  }

  // 4. Flex container with code/pre missing min-w-0
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/\bflex\b/.test(line) && !/\bflex-col\b/.test(line)) {
      const windowSlice = lines.slice(i, Math.min(lines.length, i + 6)).join('\n');
      if (/<(?:code|pre)\b/.test(windowSlice) && !/\bmin-w-0\b/.test(windowSlice)) {
        findings.push({
          file: filePath,
          line: i + 1,
          rule: 'flex-overflow-risk',
          severity: 'warn',
          message:
            'Flex row containing `<code>`/`<' +
            'pre>` lacks `min-w-0`, risking horizontal overflow on narrow screens.',
        });
      }
    }
  }

  // 5. Sticky ancestor overflow trap (sticky + overflow-hidden / overflow-x-hidden on layout/shell containers without overflow-x-clip / overflow-clip)
  const hasSticky = /\bsticky\b|position\s*:\s*sticky/.test(content);
  const hasOverflowClip = /\boverflow-(?:x-)?clip\b/.test(content);
  if (hasSticky && !hasOverflowClip) {
    const layoutHintRe = /\b(?:html|body|main|app|shell|layout|wrapper|container|min-h-|max-w-|flex|grid)\b/i;
    const stickyOverflowLine = lines.findIndex((l) => {
      if (/\boverflow-x-hidden\b/.test(l)) return true;
      if (/\boverflow-hidden\b/.test(l) && layoutHintRe.test(l) && !/\brounded-/.test(l)) {
        return true;
      }
      return false;
    });
    if (stickyOverflowLine !== -1) {
      findings.push({
        file: filePath,
        line: stickyOverflowLine + 1,
        rule: 'sticky-ancestor-overflow',
        severity: 'warn',
        message:
          'File uses `sticky` alongside `overflow-hidden` or `overflow-x-hidden` on a layout/shell container without `overflow-x-clip` / `overflow-clip`, which breaks `position: sticky`.',
      });
    }
  }

  // 6, 7, 9, 10, 12. Opening-tag heuristics: non-semantic-click-handler, unlabeled-form-control, implicit-button-type, dead-interactive-link, unsized-img-cls
  const tags = extractOpeningTags(content);
  for (const tag of tags) {
    const lowerTag = tag.tagName.toLowerCase();
    if (lowerTag === 'div' || lowerTag === 'span') {
      if (/(?:^|[\s\n])(?:onClick|@click|on:click)\s*=/.test(tag.text)) {
        const isBackdropOrStop = /stopPropagation|inset-0|backdrop(?!-blur)/i.test(tag.text);
        const isAriaHidden = /\baria-hidden\s*=\s*(?:"true"|'true'|\{\s*true\s*\})/i.test(tag.text);
        const hasRole = /\brole\s*=/.test(tag.text);
        const hasTabIndex = /\btabIndex\s*=|\btabindex\s*=/.test(tag.text);
        const hasKeyHandler = /(?:^|[\s\n])(?:onKeyDown|@keydown|on:keydown)\s*=/i.test(tag.text);
        if (!isBackdropOrStop && !isAriaHidden && (!hasRole || !hasTabIndex || !hasKeyHandler)) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'non-semantic-click-handler',
            severity: 'warn',
            message: `Clickable \`<${lowerTag}>\` should be a native \`<button>\` or include \`role\`, \`tabIndex\`, and keyboard handler (\`onKeyDown\`).`,
          });
        }
      }
    } else if (lowerTag === 'input' || lowerTag === 'select' || lowerTag === 'textarea') {
      if (tag.text === `<${tag.tagName}>`) continue;
      const lineText = lines[tag.startLine - 1] || '';
      if (/^\s*(?:\*|\/\/|\/\*)/.test(lineText) || new RegExp('`<' + lowerTag + '\\b').test(lineText)) {
        continue;
      }
      if (
        lowerTag === 'input' &&
        /\btype\s*=\s*["']?(?:hidden|submit|button|reset|image)\b/i.test(tag.text)
      ) {
        continue;
      }
      const hasSpreadProps = /\{\s*\.\.\.[A-Za-z0-9_$.]+\s*\}/.test(tag.text);
      const hasLabelAttr = /\b(?:id|aria-label|aria-labelledby|title)\s*=/.test(tag.text);
      if (!hasSpreadProps && !hasLabelAttr) {
        const windowStart = Math.max(0, tag.startLine - 1 - 15);
        const precedingLines = lines.slice(windowStart, tag.startLine).join('\n');
        const lastOpenLabel = precedingLines.lastIndexOf('<label');
        const lastCloseLabel = precedingLines.lastIndexOf('</label>');
        const insideLabel = lastOpenLabel !== -1 && lastOpenLabel > lastCloseLabel;
        if (!insideLabel) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'unlabeled-form-control',
            severity: 'warn',
            message: `\`<${lowerTag}>\` is missing \`id\` (for \`<label htmlFor>\`), \`aria-label\`, \`aria-labelledby\`, \`title\`, or an enclosing \`<label>\`.`,
          });
        }
      }
      if (
        lowerTag === 'input' &&
        new RegExp('<' + 'form\\b', 'i').test(content) &&
        !hasSpreadProps &&
        !/\b(?:readOnly|readonly|disabled)\b/i.test(tag.text) &&
        /\btype\s*=\s*(?:["'](?:email|password|tel)["']|\{\s*["'](?:email|password|tel)["']\s*\})/i.test(tag.text) &&
        !/\bauto[cC]omplete\s*=/.test(tag.text)
      ) {
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'form-autocomplete-wiring',
          severity: 'warn',
          message: '`<input>` with `type="email"`, `type="password"`, or `type="tel"` is missing `autoComplete` for autofill and password managers.',
        });
      }
    } else if (isUiMarkup && (lowerTag === 'button' || lowerTag === 'a' || lowerTag === 'img' || lowerTag === 'table')) {
      const lineText = lines[tag.startLine - 1] || '';
      if (
        /^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText) ||
        /['"`]<(?:button|a|img|table)\b/i.test(lineText)
      ) {
        continue;
      }
      const hasSpreadProps = /\{\s*\.\.\.[A-Za-z0-9_$.]+\s*\}/.test(tag.text);
      if (lowerTag === 'button') {
        if (
          tag.text !== `<${tag.tagName}>` &&
          !hasSpreadProps &&
          !/\btype\s*=\s*(?:["'](?:button|submit|reset)["']|\{)/.test(tag.text)
        ) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'implicit-button-type',
            severity: 'warn',
            message: '`<button>` is missing an explicit `type="button"`, `type="submit"`, or `type="reset"` attribute.',
          });
        }
      } else if (lowerTag === 'a') {
        const hasDeadHref =
          /\bhref\s*=\s*(?:["']#["']|\{\s*["']#["']\s*\})/i.test(tag.text) ||
          /\bhref\s*=\s*(?:["']\s*javascript:|\{\s*["']\s*javascript:)/i.test(tag.text);
        if (hasDeadHref) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'dead-interactive-link',
            severity: 'warn',
            message: '`<a>` uses a dead `href="#"` or `javascript:` URL; use `<button type="button">` for actions or a real route/fragment `#section-id`.',
          });
        }
      } else if (lowerTag === 'img') {
        if (tag.text !== `<${tag.tagName}>` && !hasSpreadProps) {
          const hasWidthAndHeight = /\bwidth\s*=/i.test(tag.text) && /\bheight\s*=/i.test(tag.text);
          const hasLayoutSizing = /\b(?:aspect-|h-(?:\d|full|screen|dvh|\[)|w-(?:\d|full|screen|\[)|size-(?:\d|full|\[)|inset-0|fill)\b/.test(tag.text);
          const hasInlineStyle = /\bstyle\s*=/i.test(tag.text);
          if (!hasWidthAndHeight && !hasLayoutSizing && !hasInlineStyle) {
            findings.push({
              file: filePath,
              line: tag.startLine,
              rule: 'unsized-img-cls',
              severity: 'warn',
              message: '`<img>` lacks explicit `width`/`height` or aspect/layout sizing classes, risking Cumulative Layout Shift (CLS).',
            });
          }
        }
      } else if (lowerTag === 'table') {
        if (/\bsr-only\b/.test(tag.text)) continue;
        const hasSelfOverflow = /\boverflow-(?:x-auto|auto|x-scroll)\b/.test(tag.text);
        const prevStart = Math.max(0, tag.startLine - 1 - 6);
        const prevWindow = lines.slice(prevStart, tag.startLine - 1).join('\n');
        const hasWrapperOverflow = /\boverflow-(?:x-auto|auto|x-scroll)\b/.test(prevWindow);
        if (!hasSelfOverflow && !hasWrapperOverflow) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'unwrapped-wide-table',
            severity: 'warn',
            message: '`<table>` lacks an `overflow-x-auto` (`overflow-auto` / `overflow-x-scroll`) wrapper within its preceding 6 lines, risking horizontal overflow on mobile.',
          });
        }
      }
    }
    if (
      isUiMarkup &&
      /\bclass(?:Name)?\s*=/.test(tag.text) &&
      /\bfixed\b/.test(tag.text) &&
      /\bbottom-0\b/.test(tag.text) &&
      !/\b(?:inset-0|top-0)\b/.test(tag.text) &&
      !/safe-area-inset-bottom|\bpb-safe\b/.test(tag.text)
    ) {
      const lineText = lines[tag.startLine - 1] || '';
      if (!/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) {
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'fixed-bottom-safe-area',
          severity: 'warn',
          message: 'Fixed bottom element (`fixed bottom-0`) lacks `safe-area-inset-bottom` or `pb-safe` padding for mobile home indicators.',
        });
      }
    }
    if (
      isUiMarkup &&
      /\btab[Ii]ndex\s*=\s*(?:\{\s*0*[1-9]\d*\s*\}|["']0*[1-9]\d*["']|0*[1-9]\d*(?=[\s/>]))/.test(tag.text)
    ) {
      const lineText = lines[tag.startLine - 1] || '';
      if (!/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) {
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'positive-tabindex',
          severity: 'warn',
          message: 'Positive `tabIndex` (> 0) disrupts natural keyboard focus order; use `tabIndex={0}` or native DOM order.',
        });
      }
    }
  }

  // 8. Unguarded mobile backdrop-blur
  for (let i = 0; i < lines.length; i += 1) {
    if (/(?<![:\w-])backdrop-blur-(?:md|lg|xl|2xl|3xl)\b/.test(lines[i])) {
      findings.push({
        file: filePath,
        line: i + 1,
        rule: 'unguarded-mobile-backdrop-blur',
        severity: 'warn',
        message: 'Unprefixed heavy `backdrop-blur-*` (`md`/`lg`/`xl`/`2xl`/`3xl`) hurts mobile GPU frame pacing; gate with `md:backdrop-blur-md` or use a solid/translucent surface.',
      });
    }
  }

  // 11. z-index arms race (arbitrary 3+-digit z-[...] or inline zIndex >= 100 in UI markup)
  if (isUiMarkup) {
    for (let i = 0; i < lines.length; i += 1) {
      const lineText = lines[i];
      if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) continue;
      if (
        /\bz-\[-?\d{3,}\]/.test(lineText) ||
        /\b(?:zIndex|z-index)\s*:\s*['"]?[1-9]\d{2,}\b/.test(lineText)
      ) {
        findings.push({
          file: filePath,
          line: i + 1,
          rule: 'z-index-arms-race',
          severity: 'warn',
          message: 'Arbitrary 3+-digit `z-[...]` or `zIndex >= 100` creates a z-index arms race; use semantic layering tokens or `z-10`–`z-50`.',
        });
      }
    }
  }

  // 16. Arbitrary color drift (component files hardcoding >= 4 distinct arbitrary hex Tailwind utilities)
  const componentExts = new Set(['.tsx', '.jsx', '.vue', '.svelte']);
  if (
    componentExts.has(ext) &&
    !/(?:tokens|theme|palette|preview|Demo|copy)/i.test(filePath)
  ) {
    const arbHexRe = /\b(?:bg|text|border|ring|from|to)-\[#[0-9a-fA-F]{3,8}\]/g;
    const matches = content.match(arbHexRe) || [];
    const distinctHex = new Set(matches.map((m) => m.toLowerCase()));
    if (distinctHex.size >= 4) {
      const firstLine = lines.findIndex((l) => /\b(?:bg|text|border|ring|from|to)-\[#[0-9a-fA-F]{3,8}\]/.test(l)) + 1 || 1;
      findings.push({
        file: filePath,
        line: firstLine,
        rule: 'arbitrary-color-drift',
        severity: 'info' as AuditSeverity,
        message: `Component hardcodes ${distinctHex.size} distinct arbitrary hex Tailwind utilities instead of semantic CSS variables.`,
      });
    }
  }

  // 19. React Hook called inside an array iteration callback (.map/.filter/.forEach/...)
  if (ext === '.tsx' || ext === '.jsx') {
    const iterRe = /\.(?:map|filter|forEach|reduce|some|every|flatMap)\s*\(/g;
    const hookRe = /\buse(?:State|Effect|Memo|Callback|Ref|Context|Reducer|Id|LayoutEffect|Transition|DeferredValue|SyncExternalStore|ImperativeHandle|Optimistic|ActionState)\s*(?:<[^>]+>)?\s*\(/g;
    const seenHookLines = new Set<number>();
    let iterMatch: RegExpExecArray | null;
    while ((iterMatch = iterRe.exec(content)) !== null) {
      const openIdx = iterMatch.index + iterMatch[0].length - 1;
      let depth = 1;
      let pos = openIdx + 1;
      while (pos < content.length && depth > 0) {
        const ch = content[pos];
        const next = content[pos + 1];
        if (ch === '"' || ch === "'" || ch === '`') {
          const quote = ch;
          pos += 1;
          while (pos < content.length) {
            if (content[pos] === '\\') {
              pos += 2;
              continue;
            }
            if (content[pos] === quote) {
              pos += 1;
              break;
            }
            pos += 1;
          }
          continue;
        }
        if (ch === '/' && next === '/') {
          pos += 2;
          while (pos < content.length && content[pos] !== '\n') pos += 1;
          continue;
        }
        if (ch === '/' && next === '*') {
          pos += 2;
          while (pos < content.length && !(content[pos] === '*' && content[pos + 1] === '/')) {
            pos += 1;
          }
          pos += 2;
          continue;
        }
        if (ch === '(') depth += 1;
        else if (ch === ')') depth -= 1;
        pos += 1;
      }

      const sliceEnd = depth === 0 ? pos - 1 : content.length;
      const slice = content.slice(openIdx + 1, sliceEnd);
      hookRe.lastIndex = 0;
      let hookMatch: RegExpExecArray | null;
      while ((hookMatch = hookRe.exec(slice)) !== null) {
        const absIdx = openIdx + 1 + hookMatch.index;
        const lineNum = content.slice(0, absIdx).split(/\r?\n/).length;
        const lineText = lines[lineNum - 1] || '';
        if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) continue;
        if (seenHookLines.has(lineNum)) continue;
        seenHookLines.add(lineNum);
        findings.push({
          file: filePath,
          line: lineNum,
          rule: 'react-hook-in-callback',
          severity: 'error' as AuditSeverity,
          message: 'React Hook called inside an array iteration callback (.map/.filter/.forEach), violating Rules of Hooks and crashing when list length changes.',
        });
      }
    }
  }

  // 21. AI placeholder copy leak (.tsx/.jsx/.html/.vue/.svelte markup/strings, skip tests and comments)
  const isTestFile = /\.(?:test|spec)\.[^.]+$/i.test(filePath);
  if (isUiMarkup && !isTestFile) {
    const aiCopyRe = /\blorem\s+ipsum\b|\b(?:m|user)@example\.com\b|\bacme\s+(?:inc|corp)\b\.?|\b(?:elevate|supercharge)\s+your\s+workflow\b|\+20\.1%\s+from\s+last\s+month\b|\b(?:sarah\s+k\.|john\s+doe\b|jane\s+doe\b)|oops!\s+something\s+went\s+wrong/i;
    for (let i = 0; i < lines.length; i += 1) {
      const lineText = lines[i];
      if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) continue;
      const m = lineText.match(aiCopyRe);
      if (m) {
        findings.push({
          file: filePath,
          line: i + 1,
          rule: 'ai-placeholder-copy-leak',
          severity: 'warn',
          message: `Unreplaced AI placeholder copy/data ("${m[0]}") detected; replace with domain-authentic copy.`,
        });
      }
    }
  }

  // 22. Decorative blur orb spam (>= 2 decorative blur-3xl / blur-[80px+] + rounded-full + pointer-events-none|absolute|fixed)
  if (isUiMarkup) {
    const orbTags: OpeningTag[] = [];
    for (const tag of tags) {
      const lineText = lines[tag.startLine - 1] || '';
      if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) continue;
      const hasHeavyBlur =
        /\bblur-3xl\b/.test(tag.text) ||
        (() => {
          const m = tag.text.match(/\bblur-\[(\d+)px\]/);
          return Boolean(m && Number(m[1]) >= 80);
        })();
      const hasRoundedFull = /\brounded-full\b/.test(tag.text);
      const hasDecorativePos = /(?:^|[\s"'`])(?:pointer-events-none|absolute|fixed)(?=[\s"'`]|$)/.test(tag.text);
      if (hasHeavyBlur && hasRoundedFull && hasDecorativePos) {
        orbTags.push(tag);
      }
    }
    if (orbTags.length >= 2) {
      findings.push({
        file: filePath,
        line: orbTags[0].startLine,
        rule: 'decorative-blur-orb-spam',
        severity: 'warn',
        message: `File renders ${orbTags.length} decorative blurred glow orbs (\`blur-3xl\` / \`blur-[80px+]\` + \`rounded-full\`); replace with 1px hairlines or subtle grids.`,
      });
    }
  }

  // 23. Gradient heading clip (<h1>-<h3> combining bg-clip-text + text-transparent unless allowed)
  if (isUiMarkup && !designContract?.allowGradientHeadings) {
    for (const tag of tags) {
      if (/^h[123]$/i.test(tag.tagName)) {
        const lineText = lines[tag.startLine - 1] || '';
        if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) continue;
        if (/\bbg-clip-text\b/.test(tag.text) && /\btext-transparent\b/.test(tag.text)) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'gradient-heading-clip',
            severity: 'warn',
            message: `\`<${tag.tagName.toLowerCase()}>\` combines \`bg-clip-text\` and \`text-transparent\`; use crisp solid typography unless DESIGN.md allows gradient headings.`,
          });
        }
      }
    }
  }

  // 20b. Owned primitive reinvention (<table / <dialog outside components/ui/ and assets/recipes/)
  if (
    isUiMarkup &&
    designContract &&
    designContract.ownedPrimitives.length > 0 &&
    !/(?:^|\/)(?:components\/ui|assets\/recipes)\//i.test(normalizedPath)
  ) {
    const ownedSet = new Set(designContract.ownedPrimitives);
    const hasTablePrimitive = ownedSet.has('data-table') || ownedSet.has('table');
    const hasDialogPrimitive = ownedSet.has('dialog') || ownedSet.has('modal');
    const tablePrimitiveName = ownedSet.has('data-table') ? 'data-table' : 'table';
    const dialogPrimitiveName = ownedSet.has('dialog') ? 'dialog' : 'modal';
    for (const tag of tags) {
      const lowerTag = tag.tagName.toLowerCase();
      const lineText = lines[tag.startLine - 1] || '';
      if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) continue;
      if (lowerTag === 'table' && hasTablePrimitive) {
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'design-contract-drift',
          severity: 'warn',
          message: `Raw \`<table>\` reinvents existing \`${tablePrimitiveName}\` primitive in \`components/ui/\`; reuse the owned primitive instead.`,
        });
      } else if (lowerTag === 'dialog' && hasDialogPrimitive) {
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'design-contract-drift',
          severity: 'warn',
          message: `Raw \`<dialog>\` reinvents existing \`${dialogPrimitiveName}\` primitive in \`components/ui/\`; reuse the owned primitive instead.`,
        });
      }
    }
  }

  // 24. Rigid desktop grid / fixed-width overflow risk
  if (isUiMarkup) {
    const exemptWidthTags = new Set(['table', 'thead', 'tbody', 'tr', 'th', 'td', 'svg', 'canvas']);
    for (const tag of tags) {
      const lineText = lines[tag.startLine - 1] || '';
      if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText)) continue;
      if (!/\bclass(?:Name)?\s*=/.test(tag.text)) continue;

      const rigidColsMatch = tag.text.match(/(?<![:\w-])grid-cols-(?:[4-9]|1[0-2])\b/);
      if (rigidColsMatch) {
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'rigid-desktop-grid',
          severity: 'warn',
          message: `Unprefixed \`${rigidColsMatch[0]}\` forces multi-column layout on mobile; pair \`grid-cols-1\`/\`grid-cols-2\` with responsive \`md:${rigidColsMatch[0]}\`.`,
        });
        continue;
      }

      const customGridMatch = tag.text.match(/(?<![:\w-])grid-cols-\[([^\]]+)\]/);
      if (customGridMatch) {
        const pxMatches = [...customGridMatch[1].matchAll(/(\d+(?:\.\d+)?)px/gi)];
        const hasLargeFixedTrack =
          !/\bauto-(?:fit|fill)\b/i.test(customGridMatch[1]) &&
          pxMatches.some((m) => Number(m[1]) >= 200);
        const hasMobileCollapse =
          /(?<![:\w-])grid-cols-[12]\b/.test(tag.text) &&
          /(?:sm|md|lg|xl|2xl|@sm|@md|@lg):grid-cols-/.test(tag.text);
        if (hasLargeFixedTrack && !hasMobileCollapse) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'rigid-desktop-grid',
            severity: 'warn',
            message: `Unprefixed \`grid-cols-[${customGridMatch[1]}]\` with fixed track >= 200px lacks mobile-first \`grid-cols-1\`/\`grid-cols-2\` collapse.`,
          });
          continue;
        }
      }

      const lowerTag = tag.tagName.toLowerCase();
      if (!exemptWidthTags.has(lowerTag)) {
        const fixedWidthMatches = [...tag.text.matchAll(/(?<![:\w-])(?:min-)?w-\[(\d+(?:\.\d+)?)px\]/gi)];
        const largeWidthMatch = fixedWidthMatches.find((m) => Number(m[1]) >= 380);
        if (largeWidthMatch) {
          const hasFullGuard = /(?<![:\w-])(?:max-w-full|w-full)\b/.test(tag.text);
          const hasSelfOverflow = /\boverflow-(?:x-auto|auto|x-scroll)\b/.test(tag.text);
          const prevStart = Math.max(0, tag.startLine - 1 - 6);
          const firstTagLine = tag.text.split(/\r?\n/, 1)[0];
          const tagOffsetOnLine = lineText.indexOf(firstTagLine);
          const linePrefix = tagOffsetOnLine > 0 ? lineText.slice(0, tagOffsetOnLine) : '';
          const prevWindow = `${lines.slice(prevStart, tag.startLine - 1).join('\n')}\n${linePrefix}`;
          const hasWrapperOverflow = /\boverflow-(?:x-auto|auto|x-scroll)\b/.test(prevWindow);
          if (!hasFullGuard && !hasSelfOverflow && !hasWrapperOverflow) {
            findings.push({
              file: filePath,
              line: tag.startLine,
              rule: 'rigid-desktop-grid',
              severity: 'warn',
              message: `Fixed width \`${largeWidthMatch[0]}\` on \`<${lowerTag}>\` lacks \`max-w-full\`/\`w-full\` or an \`overflow-x-auto\` container, risking mobile overflow.`,
            });
          }
        }
      }
    }
  }

  // 25. Unhandled async triad (loading / error / empty) on dynamic collection views
  const asyncUiExts = new Set(['.tsx', '.jsx', '.vue', '.svelte']);
  const isAsyncTestFile =
    /\.(?:test|spec)\.[a-z0-9]+$/i.test(normalizedPath) ||
    /(?:^|\/)(?:__tests__|tests)\//i.test(normalizedPath);
  if (asyncUiExts.has(ext) && !isAsyncTestFile) {
    const hasQueryHook = /\b(?:useQuery|useInfiniteQuery|useSWR|useFetch|useAsyncData)\s*\(/.test(content);
    const hasArrayStateFetch =
      /useState(?:<[^>]*\[\]>)?\(\s*\[\s*\]\s*\)/.test(content) &&
      /(?:\bfetch\s*\(|\baxios\.)/.test(content);
    const hasDynamicMap = /\{[^{}]*\b[a-z][a-zA-Z0-9_]*\??\.map\s*\(/.test(content);
    if ((hasQueryHook || hasArrayStateFetch) && hasDynamicMap) {
      const hasLoading = /isLoading|isPending|loading|Skeleton|Spinner|aria-busy|Suspense/.test(content);
      const hasError = /isError|error|ErrorBoundary|role=["']alert["']/.test(content);
      const hasEmpty = /\.length\s*(?:===|<=|<)\s*[01]|!\s*[\w?.]+\.length|isEmpty|EmptyState|empty/.test(content);
      const missingStates = [
        !hasLoading && 'loading',
        !hasError && 'error',
        !hasEmpty && 'empty',
      ].filter(Boolean);
      if (missingStates.length > 0) {
        const triggerLine =
          lines.findIndex((l) =>
            /\b(?:useQuery|useInfiniteQuery|useSWR|useFetch|useAsyncData)\s*\(|useState(?:<[^>]*\[\]>)?\(\s*\[\s*\]\s*\)/.test(l)
          ) + 1 || 1;
        findings.push({
          file: filePath,
          line: triggerLine,
          rule: 'unhandled-async-triad',
          severity: 'warn',
          message: `Async collection view is missing explicit lifecycle state(s): ${missingStates.join(', ')}.`,
        });
      }
    }
  }

  // 26. Multi-route layout drift (single-file DESIGN.md pageMaxWidth / pageShell check)
  const isRouteFile =
    /(?:^|\/)(?:routes|pages)\/(?!__root|_app|_layout|_document|api\.)[^/]+\.(?:tsx|jsx|vue|svelte)$|(?:^|\/)app\/(?:.+\/)?page\.(?:tsx|jsx|vue|svelte)$/i.test(
      normalizedPath
    );
  if (isRouteFile && designContract && designContract.hasContract) {
    let emittedRouteDrift = false;
    if (designContract.pageMaxWidth) {
      for (const tag of tags) {
        const lowerTag = tag.tagName.toLowerCase();
        if (lowerTag !== 'main' && lowerTag !== 'div' && lowerTag !== 'section') continue;
        if (!/\bmx-auto\b/.test(tag.text)) continue;
        const maxWidthMatch = tag.text.match(/\b(max-w-[a-z0-9-]+)\b/);
        if (!maxWidthMatch) continue;
        if (maxWidthMatch[1].toLowerCase() !== designContract.pageMaxWidth) {
          findings.push({
            file: filePath,
            line: tag.startLine,
            rule: 'multi-route-layout-drift',
            severity: 'warn',
            message: `Route container \`${maxWidthMatch[1]}\` drifts from DESIGN.md \`Page Max-Width: ${designContract.pageMaxWidth}\`.`,
          });
          emittedRouteDrift = true;
        }
        break;
      }
    }
    if (!emittedRouteDrift && designContract.pageShell) {
      const shellRe = new RegExp(`<${designContract.pageShell}\\b`);
      if (!shellRe.test(content)) {
        findings.push({
          file: filePath,
          line: 1,
          rule: 'multi-route-layout-drift',
          severity: 'warn',
          message: `Route file omits required \`<${designContract.pageShell}>\` shell specified in DESIGN.md.`,
        });
      }
    }
  }

  const isCommentLine = (line: string): boolean => /^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(line);
  const componentUiExts = new Set(['.tsx', '.jsx', '.vue', '.svelte']);
  const isTestFilePath =
    /\.(?:test|spec)\.[a-z0-9]+$/i.test(normalizedPath) ||
    /(?:^|\/)(?:__tests__|tests)\//i.test(normalizedPath);
  const isNonTestComponent = componentUiExts.has(ext) && !isTestFilePath;

  // 27. Unpaired polarity surface (hardcoded light-only Tailwind utilities without dark: pair)
  if (isUiMarkup && designContract?.polarity !== 'light-only') {
    const lightSurfaceRe =
      /(?:^|[\s"'`])(?:bg-white|bg-(?:gray|slate|zinc|neutral)-(?:50|100)|text-(?:gray|slate|zinc|neutral)-900|border-(?:gray|slate|zinc|neutral)-(?:200|300))(?=[\s"'`]|$)/;
    for (const tag of tags) {
      const lineText = lines[tag.startLine - 1] || '';
      if (isCommentLine(lineText)) continue;
      if (!lightSurfaceRe.test(tag.text)) continue;
      if (/\bdark:[a-z0-9-[\]]+/i.test(tag.text)) continue;
      if (/\b(?:isDark|isDarkPreview|theme|polarity)\b/i.test(tag.text)) continue;
      findings.push({
        file: filePath,
        line: tag.startLine,
        rule: 'unpaired-polarity-surface',
        severity: 'warn',
        message: `\`<${tag.tagName}>\` uses a hardcoded light-only surface utility without a \`dark:\` pair or semantic CSS variable.`,
      });
    }
  }

  // 28. SSR hydration hazard (browser-only / non-deterministic useState initializers or JSX text)
  if (isNonTestComponent) {
    const ssrStateRe =
      /\buseState\s*(?:<[^>]+>)?\s*\(\s*(?:\(\s*\)\s*=>\s*\{?[^)};]*?)?\b(?:localStorage|sessionStorage|window\.(?:innerWidth|innerHeight|matchMedia|location)|document\.cookie|navigator\.|Math\.random\s*\(|Date\.now\s*\(|new\s+Date\s*\([^)]*\)\.toLocale)/g;
    let ssrMatch: RegExpExecArray | null;
    while ((ssrMatch = ssrStateRe.exec(content)) !== null) {
      const lineNum = content.slice(0, ssrMatch.index).split(/\r?\n/).length;
      if (isCommentLine(lines[lineNum - 1] || '')) continue;
      findings.push({
        file: filePath,
        line: lineNum,
        rule: 'ssr-hydration-hazard',
        severity: 'warn',
        message: '`useState` initializer reads browser-only or non-deterministic state on initial render, risking SSR hydration mismatch.',
      });
    }

    const ssrJsxRe =
      />\s*\{\s*(?:Math\.random\s*\(\s*\)|Date\.now\s*\(\s*\)|new\s+Date\s*\(\s*\)\.toLocale\w*\s*\([^)]*\)|window\.(?:innerWidth|innerHeight|location(?:\.\w+)?)\b|localStorage\.getItem\s*\([^)]*\))\s*\}\s*</g;
    let jsxMatch: RegExpExecArray | null;
    while ((jsxMatch = ssrJsxRe.exec(content)) !== null) {
      const lineNum = content.slice(0, jsxMatch.index).split(/\r?\n/).length;
      if (isCommentLine(lines[lineNum - 1] || '')) continue;
      findings.push({
        file: filePath,
        line: lineNum,
        rule: 'ssr-hydration-hazard',
        severity: 'warn',
        message: 'JSX renders non-deterministic or browser-only expression directly during SSR, risking hydration mismatch.',
      });
    }
  }

  // 29. Form submit hazard (<form> without submit handler/action/dialog, or async submit without disabled submit button)
  if (isUiMarkup) {
    for (const tag of tags) {
      if (tag.tagName.toLowerCase() !== 'form') continue;
      if (isCommentLine(lines[tag.startLine - 1] || '')) continue;
      if (!/(?:\bonSubmit\b|@submit\b|\bon:submit\b|\baction\s*=|\bmethod\s*=\s*["'{]?\s*dialog\b)/i.test(tag.text)) {
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'form-submit-hazard',
          severity: 'warn',
          message: '`<form>` lacks `onSubmit` (or `action` / `method="dialog"`), risking full-page reload on Enter.',
        });
      }
    }

    if (
      isNonTestComponent &&
      /\bonSubmit\s*=\s*\{\s*async\b|\basync\s+function\s+handle\w*Submit\b|\bconst\s+handle\w*Submit\s*=\s*async\b/.test(
        content
      )
    ) {
      const submitButtons = tags.filter(
        (tag) =>
          tag.tagName.toLowerCase() === 'button' &&
          !isCommentLine(lines[tag.startLine - 1] || '') &&
          /\btype\s*=\s*(?:["']submit["']|\{\s*["']submit["']\s*\})/i.test(tag.text)
      );
      if (
        submitButtons.length > 0 &&
        submitButtons.every((tag) => !/\b(?:disabled|aria-disabled)\b/i.test(tag.text))
      ) {
        findings.push({
          file: filePath,
          line: submitButtons[0].startLine,
          rule: 'form-submit-hazard',
          severity: 'warn',
          message: 'Async form submit handler has `type="submit"` button(s) without `disabled` or `aria-disabled` pending guard.',
        });
      }
    }
  }

  // 30. Touch/keyboard hover-only disclosure (<button> or <a> hidden until group-hover without focus/mobile fallback)
  if (isUiMarkup) {
    const hiddenControlRe = /(?:^|[\s"'`])(?:opacity-0|invisible|hidden)(?=[\s"'`]|$)/;
    const groupHoverRevealRe = /\bgroup-hover:(?:opacity-100|visible|flex|inline-flex|block|inline-block)\b/;
    const fallbackRevealRe = /(?:\bfocus-visible:|\bfocus:|\bgroup-focus-within:|\bmax-md:|\bmax-sm:)/;
    for (const tag of tags) {
      const tagName = tag.tagName.toLowerCase();
      if (tagName !== 'button' && tagName !== 'a') continue;
      if (isCommentLine(lines[tag.startLine - 1] || '')) continue;
      if (!hiddenControlRe.test(tag.text) || !groupHoverRevealRe.test(tag.text)) continue;
      if (fallbackRevealRe.test(tag.text)) continue;
      findings.push({
        file: filePath,
        line: tag.startLine,
        rule: 'touch-hover-only-disclosure',
        severity: 'warn',
        message: `\`<${tagName}>\` is hidden until \`group-hover:\` without a \`focus-visible:\`, \`group-focus-within:\`, or mobile (\`max-md:\`) fallback.`,
      });
    }
  }

  // 31. Unguarded destructive action (<button onClick> with destructive label and no confirmation dialog/state guard)
  if (isUiMarkup && isNonTestComponent) {
    const hasConfirmGuard =
      /\b(?:dialog|alertdialog|AlertDialog|ConfirmDialog|ConfirmAlertDialog|window\.confirm|confirm\w*|isConfirming|pendingDelete|deleteTarget|aria-haspopup)\b/i.test(
        content
      );
    if (!hasConfirmGuard) {
      const destructiveActionRe =
        /\b(?:Delete\s+(?:account|project|workspace|repository|database|organization|user|data)|Permanently\s+delete|Revoke\s+(?:all|token|api\s+key|access)|Destroy\s+(?:workspace|project|cluster)|Drop\s+table)\b/i;
      for (const tag of tags) {
        if (tag.tagName.toLowerCase() !== 'button') continue;
        if (isCommentLine(lines[tag.startLine - 1] || '')) continue;
        if (!/(?:\bonClick\b|@click\b|\bon:click\b)/i.test(tag.text)) continue;
        const contextText = [
          tag.text,
          lines[tag.startLine - 1] || '',
          lines[tag.startLine] || '',
          lines[tag.endLine - 1] || '',
          lines[tag.endLine] || '',
        ].join(' ');
        if (!destructiveActionRe.test(contextText)) continue;
        findings.push({
          file: filePath,
          line: tag.startLine,
          rule: 'destructive-action-unguarded',
          severity: 'warn',
          message: 'Destructive `<button>` triggers `onClick` without a confirmation dialog or two-step confirmation state.',
        });
      }
    }
  }

  // 32. Accessible chart and SVG (chart-scale <svg> without aria-label, aria-labelledby, or <title>)
  if (isUiMarkup) {
    for (const tag of tags) {
      if (tag.tagName.toLowerCase() !== 'svg') continue;
      if (isCommentLine(lines[tag.startLine - 1] || '')) continue;
      if (/\baria-hidden\s*=\s*(?:["']true["']|\{\s*true\s*\})/i.test(tag.text)) continue;
      if (/\brole\s*=\s*["'](?:presentation|none)["']/i.test(tag.text)) continue;

      const viewBoxMatch = tag.text.match(
        /\bviewBox\s*=\s*["']\s*-?\d+(?:\.\d+)?[\s,]+-?\d+(?:\.\d+)?[\s,]+(\d+(?:\.\d+)?)/i
      );
      const widthMatch = tag.text.match(
        /\bwidth\s*=\s*(?:["'](\d+(?:\.\d+)?)(?:px)?["']|\{\s*(\d+(?:\.\d+)?)\s*\})/i
      );
      const hasChartScaleWidth =
        (viewBoxMatch && Number(viewBoxMatch[1]) >= 120) ||
        (widthMatch && Number(widthMatch[1] || widthMatch[2]) >= 120) ||
        /\bdata-chart\b/i.test(tag.text);
      if (!hasChartScaleWidth) continue;

      if (/\b(?:aria-label|aria-labelledby)\s*=/i.test(tag.text)) continue;

      const isSelfClosing = /\/\s*>$/.test(tag.text);
      if (!isSelfClosing) {
        const fromSvgLine = lines.slice(tag.startLine - 1).join('\n');
        const closeSvgIdx = fromSvgLine.search(/<\/svg\s*>/i);
        const svgSlice = closeSvgIdx >= 0 ? fromSvgLine.slice(0, closeSvgIdx) : fromSvgLine.slice(0, 1200);
        if (/<title(?:\s|>)/i.test(svgSlice)) continue;
      }

      findings.push({
        file: filePath,
        line: tag.startLine,
        rule: 'accessible-chart-and-svg',
        severity: 'warn',
        message: 'Chart-scale `<svg>` lacks `aria-label`, `aria-labelledby`, or a `<title>` element (or `aria-hidden="true"` if decorative).',
      });
    }
  }

  return filterIgnoredFindings(findings, parseIgnoreDirectives(content));
}

export function collectCrossRouteDrift(
  fileEntries: ReadonlyArray<{ file: string; content: string }> = []
): UxAuditFinding[] {
  const routeFileRe =
    /(?:^|\/)(?:routes|pages)\/(?!__root|_app|_layout|_document|api\.)[^/]+\.(?:tsx|jsx|vue|svelte)$|(?:^|\/)app\/(?:.+\/)?page\.(?:tsx|jsx|vue|svelte)$/i;
  const containerMaxWidthRe =
    /\b(max-w-(?:3xl|4xl|5xl|6xl|7xl|full|screen-(?:md|lg|xl|2xl)))\b/;
  const routeContainers: Array<{ file: string; content: string; line: number; maxWidth: string }> = [];

  for (const entry of Array.isArray(fileEntries) ? fileEntries : []) {
    const file = entry?.file || '';
    const content = entry?.content || '';
    const normalizedPath = String(file).replace(/\\/g, '/');
    if (!routeFileRe.test(normalizedPath)) continue;

    const tags = extractOpeningTags(content);
    for (const tag of tags) {
      const lowerTag = tag.tagName.toLowerCase();
      if (lowerTag !== 'main' && lowerTag !== 'div' && lowerTag !== 'section') continue;
      if (!/\bmx-auto\b/.test(tag.text)) continue;
      const match = tag.text.match(containerMaxWidthRe);
      if (!match) continue;
      routeContainers.push({
        file,
        content,
        line: tag.startLine,
        maxWidth: match[1],
      });
      break;
    }
  }

  if (routeContainers.length < 2) return [];

  const counts = new Map<string, number>();
  for (const item of routeContainers) {
    counts.set(item.maxWidth, (counts.get(item.maxWidth) || 0) + 1);
  }

  let dominantMaxWidth = routeContainers[0].maxWidth;
  let dominantCount = 0;
  for (const [token, count] of counts.entries()) {
    if (count > dominantCount) {
      dominantCount = count;
      dominantMaxWidth = token;
    }
  }

  const findings: UxAuditFinding[] = [];
  for (const item of routeContainers) {
    if (item.maxWidth === dominantMaxWidth) continue;
    const raw: UxAuditFinding[] = [
      {
        file: item.file,
        line: item.line,
        rule: 'multi-route-layout-drift',
        severity: 'warn',
        message: `Route layout container uses \`${item.maxWidth}\`, drifting from sibling route consensus \`${dominantMaxWidth}\`.`,
      },
    ];
    const directives = parseIgnoreDirectives(item.content);
    findings.push(...filterIgnoredFindings(raw, directives));
  }

  return findings;
}

export function auditUxSurfaceContent(
  content: string,
  filePath = 'component.tsx',
  strict = true,
  targetAgent: RepairTargetAgent = 'generic',
  options: CollectUxHeuristicsOptions = {}
): UxAuditResult {
  const base = auditContent(content, filePath);
  const heuristicFindings = collectUxHeuristics(filePath, content, options);
  const findings: UxAuditFinding[] = [...base.findings, ...heuristicFindings].sort(
    (a, b) => a.line - b.line
  );
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warn').length;
  const passed = errors === 0;
  const strictPassed = errors === 0 && warnings === 0;
  const effectivePassed = strict ? strictPassed : passed;
  const uxScore = Math.max(0, 100 - errors * 15 - warnings * 5);
  const { slopStack, templateSlopRisk } = computeSlopStack(findings);
  const suggestedPatches = buildSuggestedPatches(findings);
  const repairPrompt = buildAiRepairPrompt({
    file: filePath,
    uxScore,
    findings,
    suggestedPatches,
    targetAgent,
  });

  return {
    file: filePath,
    errors,
    warnings,
    passed,
    strictPassed,
    effectivePassed,
    uxScore,
    slopStack,
    templateSlopRisk,
    findings,
    suggestedPatches,
    repairPrompt,
  };
}

export function auditUxBatchFiles(
  files: BatchFileInput[],
  strict = true,
  targetAgent: RepairTargetAgent = 'generic',
  options: CollectUxHeuristicsOptions = {}
): BatchUxAuditResult {
  const fileSummaries: BatchFileSummary[] = [];
  const findings: UxAuditFinding[] = [];
  let totalErrors = 0;
  let totalWarnings = 0;
  let maxSlopStack = 0;

  for (const item of files) {
    const res = auditUxSurfaceContent(item.code, item.filename, strict, targetAgent, options);
    totalErrors += res.errors;
    totalWarnings += res.warnings;
    if (res.slopStack > maxSlopStack) maxSlopStack = res.slopStack;
    findings.push(...res.findings);
    fileSummaries.push({
      filename: item.filename,
      errors: res.errors,
      warnings: res.warnings,
      passed: res.passed,
      strictPassed: res.strictPassed,
      effectivePassed: res.effectivePassed,
      uxScore: res.uxScore,
      slopStack: res.slopStack,
      templateSlopRisk: res.templateSlopRisk,
      findingCount: res.findings.length,
    });
  }

  if (files.length >= 2) {
    const driftFindings = collectCrossRouteDrift(
      files.map((item) => ({ file: item.filename, content: item.code }))
    );
    for (const drift of driftFindings) {
      findings.push(drift);
      totalWarnings += 1;
      const summary = fileSummaries.find((s) => s.filename === drift.file);
      if (summary) {
        summary.warnings += 1;
        summary.findingCount += 1;
        summary.strictPassed = summary.errors === 0 && summary.warnings === 0;
        summary.effectivePassed = strict ? summary.strictPassed : summary.passed;
        summary.uxScore = Math.max(0, 100 - summary.errors * 15 - summary.warnings * 5);
      }
    }
  }

  const passed = totalErrors === 0;
  const strictPassed = totalErrors === 0 && totalWarnings === 0;
  const effectivePassed = strict ? strictPassed : passed;
  const uxScore = Math.max(0, 100 - totalErrors * 15 - totalWarnings * 5);
  const templateSlopRisk = maxSlopStack >= 4;
  const suggestedPatches = buildSuggestedPatches(findings);
  const fileLabel = files.length === 1 ? files[0].filename : `${files.length} files`;
  const repairPrompt = buildAiRepairPrompt({
    file: fileLabel,
    uxScore,
    findings,
    suggestedPatches,
    targetAgent,
  });

  return {
    file: fileLabel,
    scannedFiles: files.length,
    files: fileSummaries,
    errors: totalErrors,
    warnings: totalWarnings,
    passed,
    strictPassed,
    effectivePassed,
    uxScore,
    slopStack: maxSlopStack,
    templateSlopRisk,
    findings,
    suggestedPatches,
    repairPrompt,
  };
}

export const SAFE_FIX_RULES: readonly SafeFixRuleId[] = [
  'implicit-button-type',
  'dvh-viewport',
  'ios-input-zoom',
  'sticky-ancestor-overflow',
  'positive-tabindex',
  'tailwind-v4-color-wrap',
];

const SAFE_FIX_SCAN_EXTS = new Set(['.css', '.html', '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte']);
const SAFE_FIX_UI_MARKUP_EXTS = new Set(['.tsx', '.jsx', '.vue', '.svelte', '.html']);

function mapOpeningTags(
  content: string,
  targetTags: string[] | null,
  transform: (tagName: string, rawTag: string, startLine: number, lineText: string) => string
): string {
  const tagSet = targetTags ? new Set(targetTags) : null;
  const lines = content.split(/\r?\n/);
  let out = '';
  let lastIndex = 0;
  let i = 0;
  let line = 1;
  let inLineComment = false;
  let inBlockComment = false;
  let inHtmlComment = false;

  while (i < content.length) {
    const ch = content[i];
    const next = content[i + 1];

    if (ch === '\n') {
      inLineComment = false;
      line += 1;
      i += 1;
      continue;
    }
    if (inLineComment) {
      i += 1;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i += 2;
        continue;
      }
      i += 1;
      continue;
    }
    if (inHtmlComment) {
      if (ch === '-' && next === '-' && content[i + 2] === '>') {
        inHtmlComment = false;
        i += 3;
        continue;
      }
      i += 1;
      continue;
    }
    if (ch === '/' && next === '/') {
      inLineComment = true;
      i += 2;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i += 2;
      continue;
    }
    if (ch === '<' && next === '!' && content.slice(i, i + 4) === '<!--') {
      inHtmlComment = true;
      i += 4;
      continue;
    }

    if (ch === '<' && /[a-z]/i.test(next || '')) {
      const m = content.slice(i).match(/^<([a-z][a-z0-9-]*)(?=[\s/>])/i);
      if (m) {
        const tagName = m[1].toLowerCase();
        const startLine = line;
        let j = i + m[0].length;
        let braceDepth = 0;
        let quote: string | null = null;
        let endLine = line;

        while (j < content.length) {
          const c = content[j];
          if (c === '\n') endLine += 1;
          if (quote) {
            if (c === '\\') {
              if (content[j + 1] === '\n') endLine += 1;
              j += 2;
              continue;
            }
            if (c === quote) quote = null;
            j += 1;
            continue;
          }
          if (c === '"' || c === "'" || c === '`') {
            quote = c;
          } else if (c === '{') {
            braceDepth += 1;
          } else if (c === '}') {
            if (braceDepth > 0) braceDepth -= 1;
          } else if (c === '>' && braceDepth === 0) {
            const rawTag = content.slice(i, j + 1);
            if (!tagSet || tagSet.has(tagName)) {
              const lineText = lines[startLine - 1] || '';
              const replaced = transform(tagName, rawTag, startLine, lineText);
              if (replaced !== rawTag) {
                out += content.slice(lastIndex, i) + replaced;
                lastIndex = j + 1;
              }
            }
            i = j + 1;
            line = endLine;
            break;
          }
          j += 1;
        }
        if (j < content.length) continue;
      }
    }
    i += 1;
  }

  out += content.slice(lastIndex);
  return out;
}

export function applySafeUiFixes(content: string, filename = 'component.tsx'): SafeFixResult {
  const ext = getExtension(filename);
  if (!SAFE_FIX_SCAN_EXTS.has(ext)) {
    return { content, changed: false, appliedFixes: [] };
  }

  const counts: Record<SafeFixRuleId, number> = {
    'implicit-button-type': 0,
    'dvh-viewport': 0,
    'ios-input-zoom': 0,
    'sticky-ancestor-overflow': 0,
    'positive-tabindex': 0,
    'tailwind-v4-color-wrap': 0,
  };

  let next = content;
  const isUiMarkup = SAFE_FIX_UI_MARKUP_EXTS.has(ext);

  if (isUiMarkup) {
    next = mapOpeningTags(next, null, (tagName, rawTag, _startLine, lineText) => {
      if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(lineText) || new RegExp('[\'"`]<' + tagName + '\\b', 'i').test(lineText)) {
        return rawTag;
      }
      let updatedTag = rawTag;
      const hasSpreadProps = /\{\s*\.\.\.[A-Za-z0-9_$.]+\s*\}/.test(updatedTag);
      if (tagName === 'button') {
        if (!hasSpreadProps && !/\btype\s*=\s*(?:["'](?:button|submit|reset)["']|\{)/.test(updatedTag)) {
          counts['implicit-button-type'] += 1;
          updatedTag = updatedTag.replace(/^<button\b/i, '<button type="button"');
        }
      } else if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
        const hasSmallText = /(?<![:\w-])text-(xs|sm)\b/.test(updatedTag);
        const hasBaseOverride = /\btext-(base|lg|xl|\[16px\]|\[1rem\])\b/.test(updatedTag);
        if (hasSmallText && !hasBaseOverride) {
          counts['ios-input-zoom'] += 1;
          updatedTag = updatedTag.replace(/(?<![:\w-])text-(xs|sm)\b/, 'text-base md:text-$1');
        }
      }
      const posTabIndexRe = /\b(tab[Ii]ndex)\s*=\s*(?:\{\s*0*[1-9]\d*\s*\}|"0*[1-9]\d*"|'0*[1-9]\d*'|0*[1-9]\d*(?=[\s/>]))/g;
      updatedTag = updatedTag.replace(posTabIndexRe, (full, attr) => {
        counts['positive-tabindex'] += 1;
        if (/=\s*\{/.test(full)) return `${attr}={0}`;
        if (/=\s*'/.test(full)) return `${attr}='0'`;
        return `${attr}="0"`;
      });
      return updatedTag;
    });
  }

  const dvhLines = next.split(/\r?\n/);
  let dvhChanged = false;
  for (let i = 0; i < dvhLines.length; i += 1) {
    const line = dvhLines[i];
    if (/\bpt-\[\d+vh\]/.test(line)) continue;
    let updated = line.replace(/\b(min-h-|max-h-|h-)\[(\d+(?:\.\d+)?)vh\]/g, '$1[$2dvh]');
    updated = updated.replace(/\b(100|90|80)vh\b/g, '$1dvh');
    if (updated !== line) {
      dvhLines[i] = updated;
      dvhChanged = true;
      counts['dvh-viewport'] += 1;
    }
  }
  if (dvhChanged) {
    next = dvhLines.join('\n');
  }

  const hasSticky = /\bsticky\b|position\s*:\s*sticky/.test(next);
  const hasOverflowClip = /\boverflow-(?:x-)?clip\b/.test(next);
  if (hasSticky && !hasOverflowClip) {
    const layoutHintRe = /\b(?:html|body|main|app|shell|layout|wrapper|container|min-h-|max-w-|flex|grid)\b/i;
    const stickyLines = next.split(/\r?\n/);
    let stickyChanged = false;
    for (let i = 0; i < stickyLines.length; i += 1) {
      const l = stickyLines[i];
      if (/\boverflow-x-hidden\b/.test(l)) {
        stickyLines[i] = l.replace(/\boverflow-x-hidden\b/g, 'overflow-x-clip');
        stickyChanged = true;
        counts['sticky-ancestor-overflow'] += 1;
      } else if (/\boverflow-hidden\b/.test(l) && layoutHintRe.test(l) && !/\brounded-/.test(l)) {
        stickyLines[i] = l.replace(/\boverflow-hidden\b/, 'overflow-x-clip');
        stickyChanged = true;
        counts['sticky-ancestor-overflow'] += 1;
      }
    }
    if (stickyChanged) {
      next = stickyLines.join('\n');
    }
  }

  // 6. tailwind-v4-color-wrap
  const usesTailwindV4 = /@import\s+["']tailwindcss["']|@theme\b/.test(next);
  const hasArbitraryWrappedUtility =
    /(?:bg|text|border|ring|fill|stroke)-\[(?:hsl|rgb)a?\(\s*var\(--[a-zA-Z0-9_-]+\)\s*\)\]/.test(next);
  if (usesTailwindV4 || hasArbitraryWrappedUtility) {
    const wrapRe = /(?:hsl|rgb)a?\(\s*(var\(--[a-zA-Z0-9_-]+\))\s*\)/g;
    const v4Lines = next.split(/\r?\n/);
    let v4Changed = false;
    for (let i = 0; i < v4Lines.length; i += 1) {
      const line = v4Lines[i];
      if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(line)) continue;
      const updated = line.replace(wrapRe, (_m, innerVar) => {
        counts['tailwind-v4-color-wrap'] += 1;
        return innerVar;
      });
      if (updated !== line) {
        v4Lines[i] = updated;
        v4Changed = true;
      }
    }
    if (v4Changed) {
      next = v4Lines.join('\n');
    }
  }

  const appliedFixes: AppliedSafeFix[] = SAFE_FIX_RULES
    .filter((rule) => counts[rule] > 0)
    .map((rule) => ({ rule, count: counts[rule] }));

  return {
    content: next,
    changed: next !== content,
    appliedFixes,
  };
}

const SEMANTIC_TOKEN_MIGRATIONS: ReadonlyArray<{ pattern: RegExp; to: string }> = [
  { pattern: /\bbg-white\b/g, to: 'bg-[var(--surface-canvas)]' },
  { pattern: /\bbg-(?:gray|slate|zinc|neutral)-(?:50|100)\b/g, to: 'bg-[var(--surface-elevated)]' },
  { pattern: /\btext-(?:gray|slate|zinc|neutral)-(?:900|950)\b/g, to: 'text-[var(--text-primary)]' },
  { pattern: /\btext-(?:gray|slate|zinc|neutral)-(?:500|600)\b/g, to: 'text-[var(--text-muted)]' },
  { pattern: /\bborder-(?:gray|slate|zinc|neutral)-(?:200|300)\b/g, to: 'border-[var(--border-hairline)]' },
];

export function migrateToSemanticTokens(
  content: string,
  filename = 'component.tsx'
): TokenMigrationResult {
  const ext = getExtension(filename);
  if (!SAFE_FIX_UI_MARKUP_EXTS.has(ext)) {
    return { content, changed: false, replacements: [] };
  }

  const replacementCounts = new Map<string, TokenMigrationReplacement>();
  const lines = content.split(/\r?\n/);
  let changed = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^\s*(?:\*|\/\/|\/\*|<!--|\{\/\*)/.test(line)) continue;
    if (/\bdark:[a-z0-9-[\]]+/i.test(line)) continue;
    if (/\b(?:isDark|isDarkPreview)\b/.test(line)) continue;

    let updated = line;
    for (const rule of SEMANTIC_TOKEN_MIGRATIONS) {
      rule.pattern.lastIndex = 0;
      updated = updated.replace(rule.pattern, (matched) => {
        const key = `${matched}\0${rule.to}`;
        const existing = replacementCounts.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          replacementCounts.set(key, { from: matched, to: rule.to, count: 1 });
        }
        return rule.to;
      });
    }
    if (updated !== line) {
      lines[i] = updated;
      changed = true;
    }
  }

  const next = changed ? lines.join('\n') : content;
  return {
    content: next,
    changed: next !== content,
    replacements: Array.from(replacementCounts.values()),
  };
}

export function generateAgentHookConfig(target: AgentHookTarget): string {
  if (target === 'claude') {
    return (
      JSON.stringify(
        {
          hooks: {
            PostToolUse: [
              {
                matcher: 'Edit|MultiEdit|Write',
                hooks: [
                  {
                    type: 'command',
                    command: 'precision-lab-audit --hook-stdin --ux --strict',
                  },
                ],
              },
            ],
          },
        },
        null,
        2
      ) + '\n'
    );
  }
  if (target === 'cursor') {
    return (
      JSON.stringify(
        {
          version: 1,
          hooks: {
            afterFileEdit: [
              {
                command: 'precision-lab-audit --hook-stdin --ux --strict',
              },
            ],
          },
        },
        null,
        2
      ) + '\n'
    );
  }
  if (target === 'git-pre-commit') {
    return [
      '#!/usr/bin/env sh',
      'set -eu',
      '',
      'node skills/precision-lab-ui/scripts/audit-ui.mjs --changed --ux --strict',
      '',
    ].join('\n');
  }
  throw new Error(`Invalid hook target "${String(target)}". Expected one of: claude, cursor, git-pre-commit.`);
}
