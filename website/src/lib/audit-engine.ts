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
  | 'no-raw-template-leak';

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
  } else if (['.jsx', '.tsx', '.vue', '.svelte', '.html'].includes(ext)) {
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
          'Raw `{{...}}` template placeholder detected in UI source.'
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
