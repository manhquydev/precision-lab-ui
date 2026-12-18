#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { isMainModule } from './is-main-module.mjs';
import { contrastRatio, apcaContrast, normalizeHex } from './init-tokens.mjs';
import { oklchToHex } from './creative-engine.mjs';
import {
  UX_REMEDIATION,
  REPAIR_AGENT_HEADERS,
  collectUxHeuristics,
  collectCrossRouteDrift,
  buildSuggestedPatches,
  computeUxScore,
  buildAiRepairPrompt,
  parseDesignContract,
  computeSlopStack,
} from './ux-heuristics.mjs';

const DEFAULT_IGNORES = new Set([
  'node_modules',
  '.git',
  'dist',
  '.next',
  'build',
  'coverage',
  'generated',
  '.agents',
  '.claude',
  '.codex',
]);

const SCAN_EXTENSIONS = new Set(['.css', '.html', '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte']);

export const NO_AUDIT_INPUT = 'No supported UI files were scanned. Check the target and ignore patterns; target a build directory directly if needed.';

export const RULE_SEVERITY = {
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

function matchIgnore(relPath, ignorePatterns) {
  const normalized = relPath.split(path.sep).join('/');
  const parts = normalized.split('/');
  for (const part of parts) {
    if (DEFAULT_IGNORES.has(part)) return true;
  }
  for (const pattern of ignorePatterns) {
    const clean = pattern.replace(/^\.\//, '').replace(/\/+$/, '');
    if (!clean) continue;
    if (clean.includes('*')) {
      const regexStr = clean
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\*\*/g, '.*')
        .replace(/\*/g, '[^/]*');
      if (new RegExp(`(^|/)${regexStr}($|/)`).test(normalized)) return true;
    } else if (
      normalized === clean ||
      normalized.startsWith(`${clean}/`) ||
      parts.includes(clean)
    ) {
      return true;
    }
  }
  return false;
}

export function collectFiles(rootDir, ignorePatterns = []) {
  const results = [];
  const absRoot = path.resolve(rootDir);
  if (!fs.existsSync(absRoot)) {
    throw new Error(`Target path does not exist: ${rootDir}`);
  }
  const stat = fs.statSync(absRoot);
  if (stat.isFile()) {
    if (SCAN_EXTENSIONS.has(path.extname(absRoot).toLowerCase())) {
      return [absRoot];
    }
    return [];
  }

  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(absRoot, full);
      if (matchIgnore(rel, ignorePatterns)) continue;
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile() && SCAN_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
        results.push(full);
      }
    }
  }

  walk(absRoot);
  return results.sort();
}

function parseRuleList(rawList) {
  return String(rawList || '')
    .replace(/(?:\*\/\}|\*\/|-->).*$/, '')
    .split(/[,\s]+/)
    .map((r) => r.trim().toLowerCase())
    .filter((r) => /^[a-z0-9_-]+$/.test(r));
}

export function parseIgnoreDirectives(content = '') {
  const fileRules = new Set();
  let fileAll = false;
  const lineRules = new Map();
  const lines = String(content || '').split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const lineNum = i + 1;
    const commentMatch = line.match(/(?:\/\/|\/\*|\{\/\*|<!--)\s*(precision-lab-ignore(?:-file)?\s*:\s*[^\r\n]+)/i);
    if (!commentMatch) continue;
    const directive = commentMatch[1];
    const fileMatch = directive.match(/^precision-lab-ignore-file\s*:\s*(.+)$/i);
    if (fileMatch) {
      for (const rule of parseRuleList(fileMatch[1])) {
        if (rule === 'all') fileAll = true;
        else fileRules.add(rule);
      }
      continue;
    }
    const lineMatch = directive.match(/^precision-lab-ignore\s*:\s*(.+)$/i);
    if (lineMatch) {
      const rules = parseRuleList(lineMatch[1]);
      if (rules.length === 0) continue;
      const isCommentOnly = /^\s*(?:\/\/|\/\*|\{\/\*|<!--)/.test(line);
      const targetLines = isCommentOnly ? [lineNum, lineNum + 1] : [lineNum];
      for (const targetLine of targetLines) {
        if (!lineRules.has(targetLine)) lineRules.set(targetLine, new Set());
        const set = lineRules.get(targetLine);
        for (const r of rules) set.add(r);
      }
    }
  }

  return { fileAll, fileRules, lineRules };
}

export function isRuleIgnored(directives, rule, line) {
  if (!directives) return false;
  const normalizedRule = String(rule || '').toLowerCase();
  if (directives.fileAll || directives.fileRules.has(normalizedRule)) return true;
  const lineSet = directives.lineRules.get(line);
  if (!lineSet) return false;
  return lineSet.has('all') || lineSet.has(normalizedRule);
}

export function filterIgnoredFindings(findings, directives) {
  if (!directives) return findings;
  return findings.filter((f) => !isRuleIgnored(directives, f.rule, f.line));
}

function addFinding(findings, file, line, rule, message) {
  findings.push({
    file,
    line,
    rule,
    severity: RULE_SEVERITY[rule],
    message,
  });
}

function parseCssColorToHex(rawValue) {
  const cleaned = String(rawValue || '')
    .replace(/!important/gi, '')
    .trim();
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
  return null;
}

const CSS_PALETTE_PAIRS = [
  { fgVar: '--brand-foreground', bgVar: '--brand-primary', minApca: 45, label: 'UI/large' },
  { fgVar: '--text-primary', bgVar: '--surface-canvas', minApca: 60, label: 'body' },
];

function stripCssCommentsPreserveLines(content) {
  return content.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
}

function checkThemeInlineVar(content, filePath, findings, lineOffset = 0) {
  const stripped = stripCssCommentsPreserveLines(content);
  const themeRe = /@theme\b([^{};]*)\{/gi;
  let match;
  while ((match = themeRe.exec(stripped)) !== null) {
    const header = match[1] || '';
    const hasInline = /\binline\b/i.test(header);
    const openBraceIdx = match.index + match[0].length - 1;
    let depth = 1;
    let quote = null;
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

function checkTailwindV4ColorWrap(content, filePath, findings, lineOffset = 0) {
  const stripped = stripCssCommentsPreserveLines(content);
  const colorVars = new Set();
  const bareHslVars = new Set();
  const braceStack = [];
  let quote = null;
  let tokenStart = 0;

  const recordThemeColorVar = (decl) => {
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
  const directBareRe = /(?:--color-[A-Za-z0-9_-]+|(?<![-\w])(?:background(?:-color)?|color|border(?:-(?:top|right|bottom|left|inline|block)(?:-start|-end)?)?-color|border|outline-color|fill|stroke))\s*:\s*var\(\s*(--[A-Za-z0-9_-]+)\s*\)/gi;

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
    let m;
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

function stripNestedCssBlocks(body) {
  let out = '';
  let depth = 0;
  let quote = null;
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    if (quote) {
      if (depth === 0) out += ch;
      if (ch === '\\') {
        if (i + 1 < body.length) {
          i += 1;
          if (depth === 0) out += body[i];
        }
        continue;
      }
      if (ch === quote) quote = null;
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

function checkTailwindMixedV3V4(content, filePath, findings, lineOffset = 0) {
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

  const stack = [];
  let quote = null;
  let tokenStart = 0;
  let line = 1;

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
      const trimmedStart = rawSelector.trimStart();
      const selector = trimmedStart.trim();
      const selectorNewlines = (trimmedStart.match(/\n/g) || []).length;
      const headerLine = line - selectorNewlines;
      const parent = stack.length > 0 ? stack[stack.length - 1] : null;
      const isLayer = Boolean(parent?.isLayer) || /^@layer\b/i.test(selector);
      const isIgnoredAtRule =
        Boolean(parent?.isIgnoredAtRule) ||
        /^@(?:keyframes|-webkit-keyframes|property|font-face|view-transition)\b/i.test(selector);
      stack.push({ isLayer, isIgnoredAtRule, selector, headerLine, bodyStart: i + 1 });
      tokenStart = i + 1;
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
    } else if (ch === ';') {
      tokenStart = i + 1;
    }
  }
}

function checkCssFocusVisible(content, filePath, findings, lineOffset = 0) {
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

function checkCssPaletteContrast(content, filePath, findings) {
  // Strip CSS comments while preserving newlines for accurate line numbers
  const stripped = stripCssCommentsPreserveLines(content);
  const stack = [];
  let line = 1;
  let tokenStart = 0;

  for (let i = 0; i < stripped.length; i++) {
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
          const propMatch = rawDecl.match(/(--(?:brand-primary|brand-foreground|surface-canvas|text-primary))\s*:\s*([^;]+)/);
          if (propMatch) {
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
          const wcag = contrastRatio(fgHex, bgHex);
          const absLc = Math.abs(apcaContrast(fgHex, bgHex));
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
export function extractOpeningTags(content) {
  const tags = [];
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
      // Must start with a letter and not be a TS generic like useState<string>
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
          let quote = null;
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

            // Skip // and /* */ comments inside tag attributes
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
            // Advance only past `<tagName` so nested tags inside attributes/children aren't skipped,
            // wait: attributes don't contain nested tags unless inside `{...}` JSX props.
            // Advancing past `nameEnd` is safe and handles any malformed `<` gracefully.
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

export function auditFileContent(filePath, content) {
  const findings = [];
  const ext = path.extname(filePath).toLowerCase();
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
    // 15. oklch-apca-palette-contrast
    checkCssPaletteContrast(content, filePath, findings);
    // 16. theme-inline-var
    checkThemeInlineVar(content, filePath, findings);
    // 18. focus-visible-ring (CSS)
    checkCssFocusVisible(content, filePath, findings);
    // 19. tailwind-v4-color-wrap
    checkTailwindV4ColorWrap(content, filePath, findings);
    // 20. tailwind-mixed-v3-v4
    checkTailwindMixedV3V4(content, filePath, findings);
  } else if (SCAN_EXTENSIONS.has(ext)) {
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
    const themeToggleRe = /classList\.(?:add|remove|toggle)\(\s*['"]dark['"]\s*\)|setAttribute\(\s*['"]data-theme['"]/;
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

    // 8. no-raw-template-leak (exclude .vue where {{ ... }} is standard template interpolation)
    if (ext !== '.css') {
      if (ext !== '.vue') {
        // Match {{identifier}} in copy while ignoring React inline prop objects like style={{ ... }}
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
      if (tag.tagName === 'button' || tag.tagName === 'a' || /\brole\s*=\s*["'](button|tab)["']/.test(tag.text)) {
        const hasSmallDim = /\b(h-[6-9]|h-10|w-[6-9]|w-10|size-[6-9]|size-10)\b/.test(tag.text);
        const has44Guard = /\b(min-h-11|min-w-11|h-11|h-12|size-11)\b|\bmin-[hw]-\[44px\]/.test(tag.text);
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
            '`<pre>` block lacks `overflow-x-auto`, `overflow-auto`, or `whitespace-pre-wrap`, risking mobile horizontal overflow.'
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
        (/\b(?:[\w-]+:)*outline-none\b|\boutline\s*:\s*(?:['"]none['"]|none\b)/i.test(tag.text)) &&
        !/focus-visible:|:focus-visible/i.test(tag.text)
      ) {
        addFinding(
          findings,
          filePath,
          tag.startLine,
          'focus-visible-ring',
          '`outline-none` / `outline: none` used without a `focus-visible:` or `:focus-visible` focus ring.'
        );
      }
    }

    // Check <style> blocks in .html / .vue / .svelte for theme-inline-var and focus-visible-ring
    const styleBlockRanges = [];
    if (['.html', '.vue', '.svelte'].includes(ext)) {
      const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
      let styleMatch;
      while ((styleMatch = styleRe.exec(content)) !== null) {
        const openEnd = styleMatch.index + styleMatch[0].indexOf('>') + 1;
        const styleStartLine = (content.slice(0, openEnd).match(/\n/g)?.length || 0);
        const styleEndLine =
          styleStartLine + (styleMatch[1].match(/\n/g)?.length || 0) + 1;
        styleBlockRanges.push([styleStartLine + 1, styleEndLine]);
        checkThemeInlineVar(styleMatch[1], filePath, findings, styleStartLine);
        checkCssFocusVisible(styleMatch[1], filePath, findings, styleStartLine);
        checkTailwindV4ColorWrap(styleMatch[1], filePath, findings, styleStartLine);
        checkTailwindMixedV3V4(styleMatch[1], filePath, findings, styleStartLine);
      }
    }

    // Fallback check for standalone outline-none / outline: none outside extracted tags & <style> blocks
    const inTagOrStyle = (lineNum) =>
      tags.some((t) => lineNum >= t.startLine && lineNum <= (t.endLine ?? t.startLine)) ||
      styleBlockRanges.some(([s, e]) => lineNum >= s && lineNum <= e);
    for (let i = 0; i < lines.length; i += 1) {
      const lineNum = i + 1;
      if (inTagOrStyle(lineNum)) continue;
      const lineText = lines[i];
      if (/^\s*(?:\/\/|\/\*|\*)/.test(lineText)) continue;
      if (
        /\b(?:[\w-]+:)*outline-none\b|\boutline\s*:\s*(?:['"]none['"]|none\b)/i.test(lineText) &&
        !/focus-visible:|:focus-visible/i.test(lineText)
      ) {
        addFinding(
          findings,
          filePath,
          lineNum,
          'focus-visible-ring',
          '`outline-none` / `outline: none` used without a `focus-visible:` or `:focus-visible` focus ring.'
        );
      }
    }
  }

  const filtered = filterIgnoredFindings(findings, parseIgnoreDirectives(content));
  filtered.sort((a, b) => a.line - b.line);
  return filtered;
}

export function auditContent(content, filePath = 'inline.tsx') {
  const findings = auditFileContent(filePath, content);
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warn').length;
  return {
    file: filePath,
    errors,
    warnings,
    passed: errors === 0,
    findings,
  };
}

function runGit(args, cwd) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function collectGitChangedFiles(targets, { since = null, ignore = [] } = {}) {
  const targetList = Array.isArray(targets) && targets.length > 0 ? targets : ['.'];
  const absTargets = targetList.map((t) => {
    const abs = path.resolve(t);
    if (!fs.existsSync(abs)) {
      throw new Error(`Target path does not exist: ${t}`);
    }
    return { abs, isFile: fs.statSync(abs).isFile() };
  });

  const first = absTargets[0];
  const gitCwd = first.isFile ? path.dirname(first.abs) : first.abs;
  let gitRoot;
  try {
    gitRoot = runGit(['rev-parse', '--show-toplevel'], gitCwd).trim();
  } catch {
    throw new Error(`Target is not inside a git repository: ${targetList[0]}`);
  }

  const rawFiles = new Set();
  const addLines = (out) => {
    for (const line of out.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed) rawFiles.add(trimmed);
    }
  };

  if (since) {
    addLines(runGit(['diff', '--name-only', '--diff-filter=ACMRTUXB', since], gitRoot));
  } else {
    try {
      addLines(runGit(['diff', '--name-only', '--diff-filter=ACMRTUXB', 'HEAD'], gitRoot));
    } catch {
      addLines(runGit(['diff', '--name-only', '--diff-filter=ACMRTUXB'], gitRoot));
      addLines(runGit(['diff', '--cached', '--name-only', '--diff-filter=ACMRTUXB'], gitRoot));
    }
  }
  addLines(runGit(['ls-files', '--others', '--exclude-standard'], gitRoot));

  const matched = new Set();
  for (const relFromRoot of rawFiles) {
    const absFile = path.resolve(gitRoot, relFromRoot);
    if (!fs.existsSync(absFile) || !fs.statSync(absFile).isFile()) continue;
    if (!SCAN_EXTENSIONS.has(path.extname(absFile).toLowerCase())) continue;

    const inScope = absTargets.some(({ abs, isFile }) =>
      isFile ? absFile === abs : absFile === abs || absFile.startsWith(abs + path.sep)
    );
    if (!inScope) continue;

    const relForIgnore = path.relative(gitRoot, absFile);
    if (matchIgnore(relForIgnore, ignore)) continue;
    matched.add(absFile);
  }

  return Array.from(matched).sort();
}

export function discoverDesignContext(startPath, explicitDesignDoc = null) {
  let designMdText = '';
  if (explicitDesignDoc) {
    const absDoc = path.resolve(explicitDesignDoc);
    if (!fs.existsSync(absDoc)) {
      throw new Error(`Design contract file does not exist: ${explicitDesignDoc}`);
    }
    designMdText = fs.readFileSync(absDoc, 'utf8');
  }

  const ownedPrimitives = new Set();
  let dir = path.resolve(startPath || '.');
  if (fs.existsSync(dir) && fs.statSync(dir).isFile()) {
    dir = path.dirname(dir);
  }
  while (true) {
    if (!designMdText) {
      const candidate = path.join(dir, 'DESIGN.md');
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        designMdText = fs.readFileSync(candidate, 'utf8');
      }
    }
    for (const uiSubdir of [path.join(dir, 'src', 'components', 'ui'), path.join(dir, 'components', 'ui')]) {
      if (fs.existsSync(uiSubdir) && fs.statSync(uiSubdir).isDirectory()) {
        for (const entry of fs.readdirSync(uiSubdir, { withFileTypes: true })) {
          if (!entry.isFile()) continue;
          const ext = path.extname(entry.name).toLowerCase();
          if (SCAN_EXTENSIONS.has(ext)) {
            ownedPrimitives.add(path.basename(entry.name, ext).toLowerCase());
          }
        }
      }
    }
    if (fs.existsSync(path.join(dir, '.git'))) break;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }

  return parseDesignContract(designMdText, Array.from(ownedPrimitives));
}

export function parseHookStdinPayload(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) return [];
  let payload;
  try {
    payload = JSON.parse(trimmed);
  } catch {
    return [];
  }
  if (!payload || typeof payload !== 'object') return [];
  const candidates = [];
  const pushIfStr = (v) => {
    if (typeof v === 'string' && v.trim()) candidates.push(v.trim());
  };
  pushIfStr(payload.tool_input?.file_path);
  pushIfStr(payload.tool_input?.path);
  pushIfStr(payload.file_path);
  pushIfStr(payload.path);
  if (Array.isArray(payload.files)) {
    for (const item of payload.files) {
      if (typeof item === 'string') pushIfStr(item);
      else if (item && typeof item === 'object') {
        pushIfStr(item.file_path);
        pushIfStr(item.path);
      }
    }
  }
  return Array.from(new Set(candidates));
}

function computeReportSlopSummary(findings) {
  const byFile = new Map();
  for (const f of findings) {
    const key = f.file || '';
    if (!byFile.has(key)) byFile.set(key, []);
    byFile.get(key).push(f);
  }
  let maxSlopStack = 0;
  for (const group of byFile.values()) {
    const { slopStack } = computeSlopStack(group);
    if (slopStack > maxSlopStack) maxSlopStack = slopStack;
  }
  return {
    slopStack: maxSlopStack,
    templateSlopRisk: maxSlopStack >= 4,
  };
}

function scanFileList(files, opts = {}) {
  const findings = [];
  const seen = opts.ux ? new Set() : null;
  const designCache = new Map();
  const fileEntries = opts.ux && files.length >= 2 ? [] : null;
  const explicitContract =
    opts.designContract ||
    (opts.designDoc ? discoverDesignContext(process.cwd(), opts.designDoc) : null);

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(process.cwd(), file) || file;
    if (fileEntries) {
      fileEntries.push({ file: rel, content });
    }
    let designContract = explicitContract;
    if (opts.ux && !designContract) {
      const dirKey = path.dirname(path.resolve(file));
      if (!designCache.has(dirKey)) {
        designCache.set(dirKey, discoverDesignContext(dirKey));
      }
      designContract = designCache.get(dirKey);
    }
    const fileFindings = opts.ux
      ? [...auditFileContent(rel, content), ...collectUxHeuristics(rel, content, { designContract })]
      : auditFileContent(rel, content);
    if (seen) {
      for (const f of fileFindings) {
        const key = `${f.file}\0${f.line}\0${f.rule}`;
        if (seen.has(key)) continue;
        seen.add(key);
        findings.push(f);
      }
    } else {
      findings.push(...fileFindings);
    }
  }
  if (fileEntries && fileEntries.length >= 2) {
    const driftFindings = collectCrossRouteDrift(fileEntries);
    for (const f of driftFindings) {
      const key = `${f.file}\0${f.line}\0${f.rule}`;
      if (seen.has(key)) continue;
      seen.add(key);
      findings.push(f);
    }
  }
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warn').length;
  return {
    scannedFiles: files.length,
    errors,
    warnings,
    findings,
  };
}

export function auditDirectory(targetDir, opts = {}) {
  const files = collectFiles(targetDir, opts.ignore || []);
  return scanFileList(files, opts);
}

function resolveTargetFiles(targets = ['.'], opts = {}) {
  const targetList = Array.isArray(targets) ? (targets.length > 0 ? targets : ['.']) : [targets || '.'];
  if (opts.changed || opts.since) {
    return collectGitChangedFiles(targetList, {
      since: opts.since || null,
      ignore: opts.ignore || [],
    });
  }
  const fileSet = new Set();
  for (const target of targetList) {
    for (const file of collectFiles(target, opts.ignore || [])) {
      fileSet.add(file);
    }
  }
  return Array.from(fileSet).sort();
}

export function auditPaths(targets = ['.'], opts = {}) {
  const files = resolveTargetFiles(targets, opts);
  return scanFileList(files, opts);
}

function toPosixRelPath(filePath) {
  const rel = path.isAbsolute(filePath) ? path.relative(process.cwd(), filePath) : filePath;
  return rel.split(path.sep).join('/');
}

function writeBaselineFile(baselinePath, findings) {
  const counts = new Map();
  for (const f of findings) {
    const file = toPosixRelPath(f.file);
    const key = `${file}\0${f.rule}\0${f.message}`;
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, { file, rule: f.rule, message: f.message, count: 1 });
    }
  }
  const entries = Array.from(counts.values()).sort(
    (a, b) =>
      a.file.localeCompare(b.file) ||
      a.rule.localeCompare(b.rule) ||
      a.message.localeCompare(b.message)
  );
  const absOut = path.resolve(baselinePath);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  fs.writeFileSync(absOut, JSON.stringify({ version: 1, entries }, null, 2) + '\n', 'utf8');
  return entries;
}

function applyBaselineFile(baselinePath, findings) {
  const absPath = path.resolve(baselinePath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`Baseline file does not exist: ${baselinePath}`);
  }
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(absPath, 'utf8'));
  } catch (err) {
    throw new Error(`Invalid baseline JSON in ${baselinePath}: ${err.message}`);
  }
  if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.entries)) {
    throw new Error(`Invalid baseline format in ${baselinePath}: expected { version: 1, entries: [] }.`);
  }
  const remaining = new Map();
  for (const entry of parsed.entries) {
    if (!entry || typeof entry.file !== 'string' || typeof entry.rule !== 'string' || typeof entry.message !== 'string') {
      continue;
    }
    const count = Number(entry.count);
    if (!Number.isFinite(count) || count <= 0) continue;
    const key = `${entry.file}\0${entry.rule}\0${entry.message}`;
    remaining.set(key, (remaining.get(key) || 0) + count);
  }

  let suppressedByBaseline = 0;
  const netFindings = [];
  for (const f of findings) {
    const key = `${toPosixRelPath(f.file)}\0${f.rule}\0${f.message}`;
    const avail = remaining.get(key) || 0;
    if (avail > 0) {
      remaining.set(key, avail - 1);
      suppressedByBaseline += 1;
    } else {
      netFindings.push(f);
    }
  }
  return { netFindings, suppressedByBaseline };
}

export const SAFE_FIX_RULES = Object.freeze([
  'implicit-button-type',
  'dvh-viewport',
  'ios-input-zoom',
  'sticky-ancestor-overflow',
  'positive-tabindex',
  'tailwind-v4-color-wrap',
]);

const UI_MARKUP_EXTS = new Set(['.tsx', '.jsx', '.vue', '.svelte', '.html']);

function mapOpeningTags(content, targetTags, transform) {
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
        let quote = null;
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
              if (typeof replaced === 'string' && replaced !== rawTag) {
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

export function applySafeUiFixes(content, filename = 'component.tsx') {
  const ext = path.extname(filename).toLowerCase();
  if (!SCAN_EXTENSIONS.has(ext)) {
    return { content, changed: false, appliedFixes: [] };
  }

  const counts = {
    'implicit-button-type': 0,
    'dvh-viewport': 0,
    'ios-input-zoom': 0,
    'sticky-ancestor-overflow': 0,
    'positive-tabindex': 0,
    'tailwind-v4-color-wrap': 0,
  };

  let next = content;
  const isUiMarkup = UI_MARKUP_EXTS.has(ext);

  // 1, 3 & 5. implicit-button-type, ios-input-zoom & positive-tabindex (opening-tag level)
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

  // 2. dvh-viewport (line-by-line, skipping pt-[Nvh])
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

  // 4. sticky-ancestor-overflow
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

  const appliedFixes = SAFE_FIX_RULES
    .filter((rule) => counts[rule] > 0)
    .map((rule) => ({ rule, count: counts[rule] }));

  return {
    content: next,
    changed: next !== content,
    appliedFixes,
  };
}

const SEMANTIC_TOKEN_MIGRATIONS = Object.freeze([
  { pattern: /\bbg-white\b/g, to: 'bg-[var(--surface-canvas)]' },
  { pattern: /\bbg-(?:gray|slate|zinc|neutral)-(?:50|100)\b/g, to: 'bg-[var(--surface-elevated)]' },
  { pattern: /\btext-(?:gray|slate|zinc|neutral)-(?:900|950)\b/g, to: 'text-[var(--text-primary)]' },
  { pattern: /\btext-(?:gray|slate|zinc|neutral)-(?:500|600)\b/g, to: 'text-[var(--text-muted)]' },
  { pattern: /\bborder-(?:gray|slate|zinc|neutral)-(?:200|300)\b/g, to: 'border-[var(--border-hairline)]' },
]);

export function migrateToSemanticTokens(content, filename = 'component.tsx') {
  const ext = path.extname(filename).toLowerCase();
  if (!UI_MARKUP_EXTS.has(ext)) {
    return { content, changed: false, replacements: [] };
  }

  const replacementCounts = new Map();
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

export function buildUnifiedDiff(filename, before, after) {
  if (before === after) return '';
  const a = before.split(/\r?\n/);
  const b = after.split(/\r?\n/);
  const n = a.length;
  const m = b.length;

  // Compute LCS table for clean minimal hunks
  const dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const ops = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      ops.push({ type: ' ', text: a[i], aLine: i + 1, bLine: j + 1 });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ type: '-', text: a[i], aLine: i + 1, bLine: j + 1 });
      i += 1;
    } else {
      ops.push({ type: '+', text: b[j], aLine: i + 1, bLine: j + 1 });
      j += 1;
    }
  }
  while (i < n) {
    ops.push({ type: '-', text: a[i], aLine: i + 1, bLine: j + 1 });
    i += 1;
  }
  while (j < m) {
    ops.push({ type: '+', text: b[j], aLine: i + 1, bLine: j + 1 });
    j += 1;
  }

  const CONTEXT = 3;
  const changeIndices = [];
  for (let idx = 0; idx < ops.length; idx += 1) {
    if (ops[idx].type !== ' ') changeIndices.push(idx);
  }
  if (changeIndices.length === 0) return '';

  const hunks = [];
  let hunkStart = Math.max(0, changeIndices[0] - CONTEXT);
  let hunkEnd = Math.min(ops.length - 1, changeIndices[0] + CONTEXT);
  for (let k = 1; k < changeIndices.length; k += 1) {
    const nextStart = Math.max(0, changeIndices[k] - CONTEXT);
    const nextEnd = Math.min(ops.length - 1, changeIndices[k] + CONTEXT);
    if (nextStart <= hunkEnd + 1) {
      hunkEnd = nextEnd;
    } else {
      hunks.push([hunkStart, hunkEnd]);
      hunkStart = nextStart;
      hunkEnd = nextEnd;
    }
  }
  hunks.push([hunkStart, hunkEnd]);

  const out = [`--- a/${filename}`, `+++ b/${filename}`];
  for (const [start, end] of hunks) {
    const slice = ops.slice(start, end + 1);
    const aStart = slice[0].aLine;
    const bStart = slice[0].bLine;
    const aCount = slice.filter((o) => o.type !== '+').length;
    const bCount = slice.filter((o) => o.type !== '-').length;
    out.push(`@@ -${aStart},${aCount} +${bStart},${bCount} @@`);
    for (const o of slice) {
      out.push(`${o.type}${o.text}`);
    }
  }
  return out.join('\n') + '\n';
}

export function generateAgentHookConfig(target) {
  if (target === 'claude') {
    return JSON.stringify(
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
    ) + '\n';
  }
  if (target === 'cursor') {
    return JSON.stringify(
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
    ) + '\n';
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
  throw new Error(`Invalid hook target "${target}". Expected one of: claude, cursor, git-pre-commit.`);
}

export function printHelp() {
  process.stdout.write(`Usage: audit-ui.mjs [targetPath...] [options]

Static UI auditor for Precision Lab UI rules.
An audit with no supported files exits with code 1 (unless --changed or --since is used).

Options:
  --format <text|json|github|markdown>  Output format (default: text)
  --strict                     Treat warnings as failures (exit code 1)
  --ignore <glob/dir>          Ignore matching directory or glob (repeatable)
  --changed                    Scan only git working-tree changed and untracked UI files
  --since <git-ref>            Scan only UI files changed since <git-ref> plus untracked files
  --write-baseline <file>      Write current findings as a versioned baseline JSON and exit 0
  --baseline <file>            Suppress findings matching baseline JSON counts
  --ux                         Include 32 UX/A11y heuristic rules, uxScore, slopStack, and patches
  --design-doc <path>          Path to DESIGN.md contract (auto-discovered when omitted under --ux)
  --hook-stdin                 PostToolUse/afterFileEdit stdin JSON mode (exits 2 on violations, 0 when clean/ignored)
  --fail-under <0-100>         Fail (exit code 1) if UX score is below threshold
  --repair-prompt              Generate surgical AI repair prompt when findings > 0
  --agent <name>               Target agent for --repair-prompt: generic, claude, cursor, codex, antigravity (default: generic)
  --fix                        Apply 6 deterministic safe UI fixes in place and re-audit
  --fix-dry-run                Preview unified diffs for 6 deterministic safe UI fixes (or --migrate-tokens) without writing files
  --migrate-tokens             Convert unpaired hardcoded light-only Tailwind classes to semantic CSS variables in place and re-audit
  --emit-hook <target>         Print agent/git hook config (claude, cursor, git-pre-commit) and exit 0
  -h, --help                   Show this help message
`);
}

function escapeGithubData(value) {
  return String(value ?? '')
    .replace(/%/g, '%25')
    .replace(/\r/g, '%0D')
    .replace(/\n/g, '%0A');
}

function escapeGithubProperty(value) {
  return escapeGithubData(value)
    .replace(/:/g, '%3A')
    .replace(/,/g, '%2C');
}

function escapeMarkdownCell(value) {
  return String(value ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ');
}

export function formatMarkdownReport(report) {
  const scannedFiles = report?.scannedFiles ?? 0;
  const errors = report?.errors ?? 0;
  const warnings = report?.warnings ?? 0;
  const passed =
    typeof report?.passed === 'boolean' ? report.passed : errors === 0;
  const status = passed ? 'PASS' : 'FAIL';

  const lines = [
    '## Precision Lab UI Audit',
    '',
    `- **Files scanned:** ${scannedFiles}`,
    `- **Errors:** ${errors}`,
    `- **Warnings:** ${warnings}`,
  ];
  if (typeof report?.uxScore === 'number') {
    lines.push(`- **UX Score:** ${report.uxScore}/100`);
  }
  if (typeof report?.slopStack === 'number') {
    lines.push(
      `- **Slop Stack:** ${report.slopStack}${report.templateSlopRisk ? ' (Template Slop Risk)' : ''}`
    );
  }
  lines.push(`- **Status:** ${status}`);

  const findings = Array.isArray(report?.findings) ? report.findings : [];
  if (findings.length > 0) {
    lines.push('');
    lines.push('| File:Line | Severity | Rule | Message |');
    lines.push('| --- | --- | --- | --- |');
    for (const f of findings) {
      const fileLoc = `${escapeMarkdownCell(f.file)}:${f.line ?? 1}`;
      const sev = escapeMarkdownCell(f.severity);
      const rule = escapeMarkdownCell(f.rule);
      const msg = escapeMarkdownCell(f.message);
      lines.push(`| \`${fileLoc}\` | ${sev} | \`${rule}\` | ${msg} |`);
    }
  }

  return lines.join('\n') + '\n';
}

export function parseArgs(argv) {
  const opts = {
    targets: [],
    targetDir: '.',
    format: 'text',
    strict: false,
    ignore: [],
    changed: false,
    since: null,
    baseline: null,
    writeBaseline: null,
    ux: false,
    designDoc: null,
    hookStdin: false,
    failUnder: null,
    repairPrompt: false,
    agent: 'generic',
    fix: false,
    fixDryRun: false,
    migrateTokens: false,
    emitHook: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--strict') {
      opts.strict = true;
    } else if (arg === '--changed') {
      opts.changed = true;
    } else if (arg === '--fix') {
      opts.fix = true;
    } else if (arg === '--fix-dry-run') {
      opts.fixDryRun = true;
    } else if (arg === '--migrate-tokens') {
      opts.migrateTokens = true;
    } else if (arg === '--emit-hook') {
      const val = argv[i + 1];
      if (!val || !['claude', 'cursor', 'git-pre-commit'].includes(val)) {
        throw new Error(`Invalid --emit-hook "${val}". Expected one of: claude, cursor, git-pre-commit.`);
      }
      opts.emitHook = val;
      i += 1;
    } else if (arg === '--since') {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error('Missing value for --since');
      }
      opts.since = val;
      i += 1;
    } else if (arg === '--baseline') {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error('Missing value for --baseline');
      }
      opts.baseline = val;
      i += 1;
    } else if (arg === '--write-baseline') {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error('Missing value for --write-baseline');
      }
      opts.writeBaseline = val;
      i += 1;
    } else if (arg === '--ux') {
      opts.ux = true;
    } else if (arg === '--hook-stdin') {
      opts.hookStdin = true;
    } else if (arg === '--design-doc') {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error('Missing value for --design-doc');
      }
      opts.designDoc = val;
      i += 1;
    } else if (arg === '--repair-prompt') {
      opts.repairPrompt = true;
    } else if (arg === '--fail-under') {
      const val = argv[i + 1];
      if (val === undefined || val === '' || val.startsWith('--')) {
        throw new Error(`Invalid --fail-under "${val}". Expected a finite number between 0 and 100.`);
      }
      const num = Number(val);
      if (!Number.isFinite(num) || num < 0 || num > 100) {
        throw new Error(`Invalid --fail-under "${val}". Expected a finite number between 0 and 100.`);
      }
      opts.failUnder = num;
      i += 1;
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
      if (!val || !['text', 'json', 'github', 'markdown'].includes(val)) {
        throw new Error(`Invalid --format "${val}". Expected "text", "json", "github", or "markdown".`);
      }
      opts.format = val;
      i += 1;
    } else if (arg === '--ignore') {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error('Missing value for --ignore');
      }
      opts.ignore.push(val);
      i += 1;
    } else if (arg.startsWith('--')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      opts.targets.push(arg);
    }
  }

  opts.targetDir = opts.targets[0] || '.';
  return opts;
}

export function runAudit(argv = process.argv.slice(2), io = {}) {
  const opts = parseArgs(argv);
  if (opts.help) {
    printHelp();
    return { exitCode: 0, help: true };
  }

  if (opts.emitHook) {
    const hookConfig = generateAgentHookConfig(opts.emitHook);
    process.stdout.write(hookConfig);
    return { exitCode: 0, hookTarget: opts.emitHook, hookConfig };
  }

  if (opts.hookStdin) {
    let rawStdin = '';
    if (typeof io.stdinText === 'string') {
      rawStdin = io.stdinText;
    } else {
      try {
        rawStdin = fs.readFileSync(0, 'utf8');
      } catch {
        rawStdin = '';
      }
    }
    const candidatePaths = parseHookStdinPayload(rawStdin);
    const validFiles = [];
    for (const p of candidatePaths) {
      const abs = path.resolve(p);
      if (!fs.existsSync(abs)) continue;
      let stat;
      try {
        stat = fs.statSync(abs);
      } catch {
        continue;
      }
      if (!stat.isFile()) continue;
      if (!SCAN_EXTENSIONS.has(path.extname(abs).toLowerCase())) continue;
      const rel = path.relative(process.cwd(), abs) || abs;
      if (matchIgnore(rel, opts.ignore)) continue;
      validFiles.push(abs);
    }

    if (validFiles.length === 0) {
      return { exitCode: 0, hookStdin: true, scannedFiles: 0, findings: [], slopStack: 0, templateSlopRisk: false };
    }

    const hookReport = scanFileList(validFiles, {
      ux: opts.ux,
      designDoc: opts.designDoc,
    });
    const { slopStack, templateSlopRisk } = computeReportSlopSummary(hookReport.findings);
    const uxScore = computeUxScore(hookReport.errors, hookReport.warnings);
    const shouldBlock =
      hookReport.errors > 0 ||
      (opts.strict && hookReport.warnings > 0) ||
      templateSlopRisk;

    if (shouldBlock && hookReport.findings.length > 0) {
      const lines = [
        `[precision-lab-ui] ${validFiles.map((f) => path.relative(process.cwd(), f) || f).join(', ')}: ${hookReport.errors} error(s), ${hookReport.warnings} warning(s), UX Score ${uxScore}/100, slopStack=${slopStack}${templateSlopRisk ? ' [TEMPLATE SLOP RISK]' : ''}`,
      ];
      for (const f of hookReport.findings) {
        const hint = UX_REMEDIATION[f.rule] || '';
        lines.push(`  L${f.line} [${f.severity}] ${f.rule}: ${f.message}${hint ? ` -> ${hint}` : ''}`);
      }
      process.stderr.write(`${lines.join('\n')}\n`);
    }

    return {
      exitCode: shouldBlock ? 2 : 0,
      hookStdin: true,
      report: { ...hookReport, uxScore, slopStack, templateSlopRisk },
    };
  }

  const isIncremental = Boolean(opts.changed || opts.since);
  const effectiveTargets = opts.targets.length > 0 ? opts.targets : ['.'];

  let fixResults = [];
  if (opts.fix || opts.fixDryRun || opts.migrateTokens) {
    const targetFiles = resolveTargetFiles(effectiveTargets, {
      ignore: opts.ignore,
      changed: opts.changed,
      since: opts.since,
    });
    if (!isIncremental && targetFiles.length === 0) {
      process.stderr.write(`${NO_AUDIT_INPUT}\n`);
      if (opts.format === 'json') {
        process.stdout.write(
          JSON.stringify({ scannedFiles: 0, errors: 0, warnings: 0, findings: [], passed: false }, null, 2) + '\n'
        );
      }
      return { exitCode: 1 };
    }
    for (const file of targetFiles) {
      const before = fs.readFileSync(file, 'utf8');
      const rel = path.relative(process.cwd(), file) || file;
      let current = before;
      let appliedFixes = [];
      let replacements = [];
      if (opts.fix || (opts.fixDryRun && !opts.migrateTokens)) {
        const fixed = applySafeUiFixes(current, rel);
        current = fixed.content;
        appliedFixes = fixed.appliedFixes;
      }
      if (opts.migrateTokens) {
        const migrated = migrateToSemanticTokens(current, rel);
        current = migrated.content;
        replacements = migrated.replacements;
      }
      if (current !== before) {
        const diff = buildUnifiedDiff(rel, before, current);
        if ((opts.fix || opts.migrateTokens) && !opts.fixDryRun) {
          fs.writeFileSync(file, current, 'utf8');
        }
        fixResults.push({ file: rel, appliedFixes, replacements, diff });
      }
    }
    if (opts.fixDryRun) {
      if (opts.format === 'json') {
        process.stdout.write(
          JSON.stringify(
            {
              dryRun: true,
              scannedFiles: targetFiles.length,
              fixedFiles: fixResults.length,
              diffs: fixResults,
              passed: true,
            },
            null,
            2
          ) + '\n'
        );
      } else if (fixResults.length === 0) {
        process.stdout.write(`Dry run: 0 safe fixes needed across ${targetFiles.length} file(s).\n`);
      } else {
        for (const item of fixResults) {
          process.stdout.write(item.diff);
        }
        process.stdout.write(`Dry run: ${fixResults.length} file(s) would be updated.\n`);
      }
      return { exitCode: 0, dryRun: true, fixResults };
    }
  }

  const report = auditPaths(effectiveTargets, {
    ignore: opts.ignore,
    ux: opts.ux,
    designDoc: opts.designDoc,
    changed: opts.changed,
    since: opts.since,
  });

  const noInput = !isIncremental && report.scannedFiles === 0;
  if (noInput) process.stderr.write(`${NO_AUDIT_INPUT}\n`);

  if (opts.writeBaseline && !noInput) {
    const entries = writeBaselineFile(opts.writeBaseline, report.findings);
    if (opts.format === 'json') {
      process.stdout.write(
        JSON.stringify(
          {
            ...report,
            baselineWritten: opts.writeBaseline,
            baselineEntries: entries.length,
            strict: opts.strict,
            passed: true,
          },
          null,
          2
        ) + '\n'
      );
    } else {
      process.stdout.write(
        `Wrote baseline (${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}) to ${opts.writeBaseline}.\n`
      );
    }
    return { exitCode: 0, report };
  }

  if (opts.baseline) {
    const { netFindings, suppressedByBaseline } = applyBaselineFile(opts.baseline, report.findings);
    report.findings = netFindings;
    report.errors = netFindings.filter((f) => f.severity === 'error').length;
    report.warnings = netFindings.filter((f) => f.severity === 'warn').length;
    report.suppressedByBaseline = suppressedByBaseline;
  }

  const hasFailUnder = opts.failUnder !== null;
  const includeUxFields = opts.ux || opts.repairPrompt || hasFailUnder;
  let uxExtras = {};
  if (includeUxFields) {
    const uxScore = computeUxScore(report.errors, report.warnings);
    const remediation = Array.from(
      new Set(report.findings.map((f) => UX_REMEDIATION[f.rule]).filter(Boolean))
    );
    const suggestedPatches = buildSuggestedPatches(report.findings);
    const { slopStack, templateSlopRisk } = computeReportSlopSummary(report.findings);
    uxExtras = { uxScore, slopStack, templateSlopRisk, remediation, suggestedPatches };
    if (hasFailUnder) {
      uxExtras.failUnder = opts.failUnder;
    }
    if (opts.repairPrompt) {
      uxExtras.repairPrompt = buildAiRepairPrompt({
        file: effectiveTargets.length > 1 ? effectiveTargets.join(', ') : opts.targetDir,
        uxScore,
        findings: report.findings,
        suggestedPatches,
        targetAgent: opts.agent,
      });
      uxExtras.targetAgent = opts.agent;
    }
  }

  const failed =
    noInput ||
    report.errors > 0 ||
    (opts.strict && report.warnings > 0) ||
    (hasFailUnder && uxExtras.uxScore < opts.failUnder);

  const summaryPrefix =
    isIncremental && report.scannedFiles === 0
      ? 'Scanned 0 changed UI file(s)'
      : `Scanned ${report.scannedFiles} file(s)`;

  if (opts.format === 'json') {
    const fixExtras = opts.fix ? { fixedFiles: fixResults.length, fixes: fixResults } : {};
    process.stdout.write(
      JSON.stringify({ ...report, ...uxExtras, ...fixExtras, strict: opts.strict, passed: !failed }, null, 2) + '\n'
    );
  } else if (opts.format === 'github') {
    for (const f of report.findings) {
      const level = f.severity === 'error' ? 'error' : 'warning';
      const title = escapeGithubProperty(`Precision Lab UI (${f.rule})`);
      const file = escapeGithubProperty(f.file);
      const message = escapeGithubData(f.message);
      process.stdout.write(`::${level} file=${file},line=${f.line},title=${title}::${message}\n`);
    }
    let summary = `${summaryPrefix}: ${report.errors} error(s), ${report.warnings} warning(s).`;
    if (includeUxFields) {
      summary += ` UX Score: ${uxExtras.uxScore}/100.`;
    }
    if (hasFailUnder) {
      summary += ` Gate: >= ${opts.failUnder}/100.`;
    }
    process.stdout.write(`::notice title=Precision Lab UI Audit::${escapeGithubData(summary)}\n`);
    if (opts.repairPrompt && report.findings.length > 0 && uxExtras.repairPrompt) {
      process.stdout.write(
        `::notice title=Precision Lab UI Repair Prompt::${escapeGithubData(uxExtras.repairPrompt)}\n`
      );
    }
  } else if (opts.format === 'markdown') {
    process.stdout.write(
      formatMarkdownReport({ ...report, ...uxExtras, passed: !failed })
    );
  } else {
    for (const f of report.findings) {
      process.stdout.write(`[${f.severity}] ${f.file}:${f.line} (${f.rule}) ${f.message}\n`);
    }
    if (opts.fix && fixResults.length > 0) {
      process.stdout.write(`Applied safe fixes to ${fixResults.length} file(s).\n`);
    }
    process.stdout.write(
      `${summaryPrefix}: ${report.errors} error(s), ${report.warnings} warning(s).\n`
    );
    if (report.suppressedByBaseline > 0) {
      process.stdout.write(`Suppressed ${report.suppressedByBaseline} finding(s) via baseline.\n`);
    }
    if (opts.ux || hasFailUnder) {
      const gateSuffix = hasFailUnder ? ` (fail-under: ${opts.failUnder})` : '';
      const slopSuffix = uxExtras.templateSlopRisk ? ' [Template Slop Risk]' : '';
      process.stdout.write(`UX Score: ${uxExtras.uxScore}/100${gateSuffix}. Slop Stack: ${uxExtras.slopStack}${slopSuffix}.\n`);
    }
    if (opts.repairPrompt && report.findings.length > 0 && uxExtras.repairPrompt) {
      const agentLabel = REPAIR_AGENT_HEADERS[opts.agent].split(' — ')[0];
      process.stdout.write(`\n--- AI Repair Prompt (${agentLabel}) ---\n${uxExtras.repairPrompt}\n`);
    }
  }

  return { exitCode: failed ? 1 : 0, report: { ...report, ...uxExtras } };
}

if (isMainModule(import.meta.url)) {
  try {
    const res = runAudit();
    process.exit(res.exitCode);
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    process.exit(1);
  }
}
