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
  | 'oklch-apca-palette-contrast';

export type AuditSeverity = 'error' | 'warn';

export interface AuditFinding {
  file: string;
  line: number;
  rule: AuditRuleId;
  severity: AuditSeverity;
  message: string;
}

export interface AuditResult {
  file: string;
  errors: number;
  warnings: number;
  passed: boolean;
  strictPassed: boolean;
  findings: AuditFinding[];
}

export interface OpeningTag {
  tagName: string;
  startLine: number;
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

function parseHexColor(raw: string): RgbColor | null {
  const m = raw.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  const hex = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  return {
    r: Number.parseInt(hex.slice(0, 2), 16),
    g: Number.parseInt(hex.slice(2, 4), 16),
    b: Number.parseInt(hex.slice(4, 6), 16),
  };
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

function parseOklchColor(raw: string): RgbColor | null {
  const m = raw
    .trim()
    .match(/^oklch\(\s*([0-9.]+)(%?)\s+([0-9.]+)\s+([0-9.]+)(?:deg)?(?:\s*\/\s*[^)]+)?\s*\)$/i);
  if (!m) return null;
  const rawL = Number.parseFloat(m[1]);
  const L = Math.max(0, Math.min(1, m[2] === '%' ? rawL / 100 : rawL));
  const C = Math.max(0, Number.parseFloat(m[3]));
  const H = ((Number.parseFloat(m[4]) % 360) + 360) % 360;
  if (!Number.isFinite(L) || !Number.isFinite(C) || !Number.isFinite(H)) return null;

  let rgb = oklchToLinearSrgb(L, C, H);
  if (!inSrgbGamut(rgb) && C > 0) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 24; i += 1) {
      const mid = (lo + hi) / 2;
      const candidate = oklchToLinearSrgb(L, mid, H);
      if (inSrgbGamut(candidate)) {
        lo = mid;
        rgb = candidate;
      } else {
        hi = mid;
      }
    }
    rgb = oklchToLinearSrgb(L, lo, H);
  }

  return {
    r: linearToSrgbByte(rgb.r),
    g: linearToSrgbByte(rgb.g),
    b: linearToSrgbByte(rgb.b),
  };
}

function parseCssColor(raw: string): RgbColor | null {
  return parseHexColor(raw) ?? parseOklchColor(raw);
}

function relativeLuminanceRgb({ r, g, b }: RgbColor): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function wcagContrastRgb(a: RgbColor, b: RgbColor): number {
  const lA = relativeLuminanceRgb(a);
  const lB = relativeLuminanceRgb(b);
  return (Math.max(lA, lB) + 0.05) / (Math.min(lA, lB) + 0.05);
}

function apcaContrastRgb(fg: RgbColor, bg: RgbColor): number {
  const toY = ({ r, g, b }: RgbColor) => {
    const y = (r / 255) ** 2.4 * 0.2126729 + (g / 255) ** 2.4 * 0.7151522 + (b / 255) ** 2.4 * 0.072175;
    return y > 0.022 ? y : y + (0.022 - y) ** 1.414;
  };
  const yTxt = toY(fg);
  const yBg = toY(bg);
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

function checkCssPaletteContrast(filePath: string, content: string, findings: AuditFinding[]): void {
  const stripped = content.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  const blockRe = /\{([^{}]*)\}/g;
  let blockMatch: RegExpExecArray | null;

  while ((blockMatch = blockRe.exec(stripped)) !== null) {
    const blockBody = blockMatch[1];
    const blockStartOffset = blockMatch.index + 1;
    const vars = new Map<string, { value: string; line: number }>();
    const propRe = /(--(?:brand-primary|brand-foreground|surface-canvas|text-primary))\s*:\s*([^;]+);/gi;
    let propMatch: RegExpExecArray | null;

    while ((propMatch = propRe.exec(blockBody)) !== null) {
      const name = propMatch[1].toLowerCase();
      const value = propMatch[2].trim();
      const absOffset = blockStartOffset + propMatch.index;
      const line = stripped.slice(0, absOffset).split(/\r?\n/).length;
      vars.set(name, { value, line });
    }

function rgbToHexUpper(rgb: RgbColor): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

const pairs: Array<{ bgKey: string; fgKey: string }> = [
      { bgKey: '--brand-primary', fgKey: '--brand-foreground' },
      { bgKey: '--surface-canvas', fgKey: '--text-primary' },
    ];

    for (const { bgKey, fgKey } of pairs) {
      const bgDecl = vars.get(bgKey);
      const fgDecl = vars.get(fgKey);
      if (!bgDecl || !fgDecl) continue;
      const bgRgb = parseCssColor(bgDecl.value);
      const fgRgb = parseCssColor(fgDecl.value);
      if (!bgRgb || !fgRgb) continue;

      const wcag = wcagContrastRgb(fgRgb, bgRgb);
      if (wcag < 4.5) {
        const lc = Math.round(Math.abs(apcaContrastRgb(fgRgb, bgRgb)));
        const fgHex = rgbToHexUpper(fgRgb);
        const bgHex = rgbToHexUpper(bgRgb);
        addFinding(
          findings,
          filePath,
          fgDecl.line,
          'oklch-apca-palette-contrast',
          `Palette pair ${fgKey} (${fgHex}) on ${bgKey} (${bgHex}) fails WCAG AA (${wcag.toFixed(2)}:1 < 4.5:1, APCA Lc ${lc}).`
        );
      }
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
          let braceDepth = 0;
          let quote: string | null = null;
          let closed = false;
          const maxLen = Math.min(len, i + 4000);

          while (j < maxLen) {
            const c = content[j];

            if (quote) {
              if (c === '\\') {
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
      const targetLine =
        lines.findIndex((l) => /^\s*(?:button|a)\b/.test(l)) + 1 || 1;
      addFinding(
        findings,
        filePath,
        targetLine,
        'missing-touch-action',
        'Global CSS entry defines `:root` and `button`/`a` rules without `touch-action: manipulation`.'
      );
    }

    // 15. oklch-apca-palette-contrast (CSS palette variable contrast check)
    checkCssPaletteContrast(filePath, content, findings);
  } else if (['.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.html'].includes(ext)) {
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

    // 8. no-raw-template-leak
    if (ext !== '.css') {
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
    }
  }

  findings.sort((a, b) => a.line - b.line);
  return findings;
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
