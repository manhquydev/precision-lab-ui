#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DEFAULT_IGNORES = new Set([
  'node_modules',
  '.git',
  'dist',
  '.next',
  'build',
  'coverage',
]);

const SCAN_EXTENSIONS = new Set(['.css', '.html', '.jsx', '.tsx', '.vue', '.svelte']);

export const RULE_SEVERITY = {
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

function addFinding(findings, file, line, rule, message) {
  findings.push({
    file,
    line,
    rule,
    severity: RULE_SEVERITY[rule],
    message,
  });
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

    // 3. ios-input-zoom
    if (ext !== '.css') {
      if (/<(input|textarea|select)\b[^>]*>/i.test(line)) {
        const hasSmallText = /\btext-(xs|sm)\b/.test(line);
        const hasBaseOverride = /\btext-(base|lg|xl|\[16px\]|\[1rem\])\b/.test(line);
        if (hasSmallText && !hasBaseOverride) {
          addFinding(
            findings,
            filePath,
            lineNum,
            'ios-input-zoom',
            'Form control uses `text-xs`/`text-sm` without `text-base` (>=16px) mobile guard, causing iOS Safari auto-zoom.'
          );
        }
      }
    } else if (/^\s*(input|textarea|select)\b/.test(line)) {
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

    // 4. touch-target-44
    if (ext !== '.css' && /<(button|a)\b|role=["'](button|tab)["']/.test(line)) {
      const hasSmallDim = /\b(h-[6-9]|h-10|w-[6-9]|w-10|size-[6-9]|size-10)\b/.test(line);
      const has44Guard = /\b(min-h-\[44px\]|min-w-\[44px\]|min-h-11|min-w-11|h-11|h-12|size-11)\b/.test(line);
      if (hasSmallDim && !has44Guard) {
        addFinding(
          findings,
          filePath,
          lineNum,
          'touch-target-44',
          'Interactive control specifies small height/width (<44px) without `min-h-[44px]`/`min-w-[44px]` guard.'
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

    // 6. forbidden-surface-gradient
    if (ext !== '.css') {
      if (/<(table|thead|tbody|tr|td|th|input|textarea|select|aside)\b/i.test(line)) {
        if (/\b(bg-gradient-to-|bg-linear-to-|brand-gradient-surface)\b/.test(line) || /linear-gradient\s*\(/i.test(line)) {
          addFinding(
            findings,
            filePath,
            lineNum,
            'forbidden-surface-gradient',
            'Gradients are forbidden on tables, form inputs, and sidebars. Reserve gradients for hero/action surfaces.'
          );
        }
      }
    } else if (/^\s*(table|thead|tbody|tr|td|th|input|textarea|select|aside)\b/.test(line)) {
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
  }

  return findings;
}

export function auditDirectory(targetDir, opts = {}) {
  const files = collectFiles(targetDir, opts.ignore || []);
  const findings = [];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(process.cwd(), file) || file;
    findings.push(...auditFileContent(rel, content));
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

export function printHelp() {
  process.stdout.write(`Usage: audit-ui.mjs [targetDir] [options]

Static UI auditor for Precision Lab UI rules.

Options:
  --format <text|json>  Output format (default: text)
  --strict              Treat warnings as failures (exit code 1)
  --ignore <glob/dir>   Ignore matching directory or glob (repeatable)
  -h, --help            Show this help message
`);
}

export function parseArgs(argv) {
  const opts = {
    targetDir: '.',
    format: 'text',
    strict: false,
    ignore: [],
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--strict') {
      opts.strict = true;
    } else if (arg === '--format') {
      const val = argv[i + 1];
      if (!val || !['text', 'json'].includes(val)) {
        throw new Error(`Invalid --format "${val}". Expected "text" or "json".`);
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
      opts.targetDir = arg;
    }
  }

  return opts;
}

export function runAudit(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  if (opts.help) {
    printHelp();
    return { exitCode: 0, help: true };
  }

  const report = auditDirectory(opts.targetDir, { ignore: opts.ignore });
  const failed = report.errors > 0 || (opts.strict && report.warnings > 0);

  if (opts.format === 'json') {
    process.stdout.write(JSON.stringify({ ...report, strict: opts.strict, passed: !failed }, null, 2) + '\n');
  } else {
    for (const f of report.findings) {
      process.stdout.write(`[${f.severity}] ${f.file}:${f.line} (${f.rule}) ${f.message}\n`);
    }
    process.stdout.write(
      `Scanned ${report.scannedFiles} file(s): ${report.errors} error(s), ${report.warnings} warning(s).\n`
    );
  }

  return { exitCode: failed ? 1 : 0, report };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const res = runAudit();
    process.exit(res.exitCode);
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    process.exit(1);
  }
}
