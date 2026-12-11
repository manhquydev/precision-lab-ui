#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const LIVE_RULE_SEVERITY = {
  'horizontal-overflow': 'error',
  'ios-input-zoom': 'error',
  'touch-target-44': 'warn',
  'theme-polarity': 'error',
  'reduced-motion-guard': 'warn',
};

const VIEWPORT_PRESETS = {
  mobile: { name: 'mobile', width: 375, height: 812 },
  desktop: { name: 'desktop', width: 1440, height: 900 },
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

export function parseCssColorLuminance(cssColor) {
  if (!cssColor || typeof cssColor !== 'string') return null;
  const match = cssColor.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (!match) return null;
  const r = Number(match[1]) / 255;
  const g = Number(match[2]) / 255;
  const b = Number(match[3]) / 255;
  const a = match[4] !== undefined ? Number(match[4]) : 1;
  if (a === 0) return null;

  const toLinear = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function addLiveFinding(findings, rule, message, meta = {}) {
  findings.push({
    rule,
    severity: LIVE_RULE_SEVERITY[rule],
    message,
    ...meta,
  });
}

/**
 * Evaluate a single page snapshot (for one theme + viewport) against runtime Precision Lab UI rules.
 * Pure function so tests and MCP tools can evaluate snapshots deterministically.
 */
export function evaluatePageSnapshot(snapshot = {}) {
  const findings = [];
  const theme = snapshot.theme || 'dark';
  const viewport = snapshot.viewport || 'desktop';
  const meta = { theme, viewport };

  // 1. Horizontal overflow (375px / 1440px)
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
  const isMobile = viewport === 'mobile' || (typeof snapshot.innerWidth === 'number' && snapshot.innerWidth <= 480);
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

  // 3. Touch target >= 44x44px
  if (Array.isArray(snapshot.interactiveControls)) {
    for (const ctrl of snapshot.interactiveControls) {
      if (typeof ctrl.width !== 'number' || typeof ctrl.height !== 'number') continue;
      if (ctrl.width <= 0 || ctrl.height <= 0) continue;
      if (ctrl.width < 44 || ctrl.height < 44) {
        const label = ctrl.label ? ` "${ctrl.label}"` : '';
        addLiveFinding(
          findings,
          'touch-target-44',
          `Interactive <${ctrl.tag || 'button'}>${label} is ${Math.round(ctrl.width)}x${Math.round(ctrl.height)}px (<44x44px).`,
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

  return findings;
}

export function printHelp() {
  process.stdout.write(`Usage: audit-live.mjs <url> [options]

Runtime Playwright DOM & computed-style auditor for Precision Lab UI.
Requires optional \`playwright\` package; exits with code 2 if unavailable.

Options:
  --theme <dark|light|both>         Color scheme(s) to audit (default: both)
  --viewports <mobile|desktop|both> Viewports to audit: 375px / 1440px (default: both)
  --screenshot-dir <dir>            Save viewport/theme PNG screenshots to directory
  --timeout <ms>                    Navigation timeout in ms (default: 15000)
  --format <text|json>              Output format (default: text)
  --strict                          Treat warnings as failures (exit code 1)
  -h, --help                        Show this help message
`);
}

export function parseArgs(argv = []) {
  const opts = {
    url: null,
    theme: 'both',
    viewports: 'both',
    screenshotDir: null,
    timeout: 15000,
    format: 'text',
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
    } else if (arg === '--screenshot-dir') {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error('Missing value for --screenshot-dir');
      }
      opts.screenshotDir = val;
      i += 1;
    } else if (arg === '--timeout') {
      const val = Number(argv[i + 1]);
      if (!Number.isFinite(val) || val <= 0) {
        throw new Error(`Invalid --timeout "${argv[i + 1]}". Expected positive number in ms.`);
      }
      opts.timeout = Math.floor(val);
      i += 1;
    } else if (arg === '--format') {
      const val = argv[i + 1];
      if (!val || !['text', 'json'].includes(val)) {
        throw new Error(`Invalid --format "${val}". Expected "text" or "json".`);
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

async function collectDomSnapshot(page, theme, viewportName) {
  const baseSnapshot = await page.evaluate(() => {
    const docEl = document.documentElement;
    const body = document.body;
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
          selector: el.id ? `#${el.id}` : el.tagName.toLowerCase(),
        };
      });

    const interactiveControls = Array.from(
      document.querySelectorAll('button, a, [role="button"], [role="tab"]')
    )
      .filter(isVisible)
      .map((el) => {
        const rect = el.getBoundingClientRect();
        const label = (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40);
        return {
          tag: el.tagName.toLowerCase(),
          width: rect.width,
          height: rect.height,
          label,
          selector: el.id ? `#${el.id}` : el.tagName.toLowerCase(),
        };
      });

    const bodyBg = body ? window.getComputedStyle(body).backgroundColor : '';
    const htmlBg = window.getComputedStyle(docEl).backgroundColor;
    const backgroundColor =
      bodyBg && bodyBg !== 'rgba(0, 0, 0, 0)' && bodyBg !== 'transparent' ? bodyBg : htmlBg;

    const runningBefore =
      typeof document.getAnimations === 'function' ? document.getAnimations().length : 0;

    return {
      innerWidth: window.innerWidth,
      scrollWidth: docEl.scrollWidth,
      formControls,
      interactiveControls,
      polarity: {
        backgroundColor,
        color: window.getComputedStyle(body || docEl).color,
        colorScheme: window.getComputedStyle(docEl).colorScheme,
      },
      runningBefore,
    };
  });

  await page.emulateMedia({ reducedMotion: 'reduce' });
  const runningAfter = await page.evaluate(() => {
    if (typeof document.getAnimations !== 'function') return 0;
    return document.getAnimations().filter((a) => a.playState === 'running').length;
  });

  return {
    theme,
    viewport: viewportName,
    innerWidth: baseSnapshot.innerWidth,
    scrollWidth: baseSnapshot.scrollWidth,
    formControls: baseSnapshot.formControls,
    interactiveControls: baseSnapshot.interactiveControls,
    polarity: baseSnapshot.polarity,
    reducedMotion: {
      hasAnimations: baseSnapshot.runningBefore > 0,
      reducedMotionCollapses: runningAfter === 0,
      activeAnimationsAfterReduce: runningAfter,
    },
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
    screenshotDir = null,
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
    playwright = playwrightLoader ? await playwrightLoader() : await import('playwright');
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
  const viewportList =
    viewports === 'both'
      ? [VIEWPORT_PRESETS.mobile, VIEWPORT_PRESETS.desktop]
      : [VIEWPORT_PRESETS[viewports]];

  if (screenshotDir) {
    fs.mkdirSync(screenshotDir, { recursive: true });
  }

  const findings = [];
  const screenshots = [];
  let checksRun = 0;

  const browser = await playwright.chromium.launch({ headless: true });
  try {
    for (const currentTheme of themes) {
      for (const vp of viewportList) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          colorScheme: currentTheme,
        });
        try {
          const page = await context.newPage();
          page.setDefaultTimeout(timeout);
          await page.goto(url, { waitUntil: 'load', timeout });

          if (screenshotDir) {
            const shotPath = path.join(screenshotDir, `${vp.name}-${currentTheme}.png`);
            await page.screenshot({ path: shotPath, fullPage: false });
            screenshots.push(shotPath);
          }

          const snapshot = await collectDomSnapshot(page, currentTheme, vp.name);
          findings.push(...evaluatePageSnapshot(snapshot));
          checksRun += 1;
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
    } else {
      process.stderr.write(`${result.message}\nInstall with: ${result.installHint}\n`);
    }
    return { exitCode: 2, result };
  }

  if (opts.format === 'json') {
    process.stdout.write(JSON.stringify({ ...result, strict: opts.strict }, null, 2) + '\n');
  } else {
    for (const f of result.findings) {
      process.stdout.write(
        `[${f.severity}] (${f.theme}/${f.viewport}) (${f.rule}) ${f.message}\n`
      );
    }
    process.stdout.write(
      `Audited ${result.url} across ${result.checksRun} viewport/theme pass(es): ${result.errors} error(s), ${result.warnings} warning(s).\n`
    );
  }

  return { exitCode: result.exitCode, result };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runLiveAuditCli()
    .then((res) => process.exit(res.exitCode))
    .catch((err) => {
      process.stderr.write(`Error: ${err.message}\n`);
      process.exit(1);
    });
}
