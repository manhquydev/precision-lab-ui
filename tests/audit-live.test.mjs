import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  DEVICE_PRESETS,
  evaluatePageSnapshot,
  parseArgs,
  resolvePlaywright,
  runLiveAudit,
} from '../skills/precision-lab-ui/scripts/audit-live.mjs';

const SCRIPT_PATH = path.resolve('skills/precision-lab-ui/scripts/audit-live.mjs');

test('parseArgs parses defaults, all flags, and rejects invalid values', () => {
  const defaults = parseArgs(['https://example.com']);
  assert.deepEqual(defaults, {
    url: 'https://example.com',
    theme: 'both',
    viewports: 'both',
    devices: null,
    routes: null,
    presets: null,
    playwrightFrom: null,
    screenshotDir: null,
    timeout: 15000,
    format: 'text',
    strict: false,
    help: false,
  });

  const custom = parseArgs([
    'https://example.com/app',
    '--theme',
    'dark',
    '--viewports',
    'mobile',
    '--devices',
    'iphone-se,pixel-7',
    '--routes',
    '/,/about',
    '--playwright-from',
    './website',
    '--screenshot-dir',
    './shots',
    '--timeout',
    '8000',
    '--format',
    'json',
    '--strict',
  ]);
  assert.equal(custom.theme, 'dark');
  assert.equal(custom.viewports, 'mobile');
  assert.deepEqual(custom.devices, ['iphone-se', 'pixel-7']);
  assert.deepEqual(custom.routes, ['/', '/about']);
  assert.equal(custom.playwrightFrom, './website');
  assert.equal(custom.screenshotDir, './shots');
  assert.equal(custom.timeout, 8000);
  assert.equal(custom.format, 'json');
  assert.equal(custom.strict, true);

  assert.throws(() => parseArgs(['https://example.com', '--theme', 'sepia']), /Invalid --theme/);
  assert.throws(() => parseArgs(['https://example.com', '--viewports', 'tablet']), /Invalid --viewports/);
  assert.throws(() => parseArgs(['https://example.com', '--devices', 'nokia-3310']), /Unknown device/);
  assert.throws(() => parseArgs(['https://example.com', '--timeout', '-5']), /Invalid --timeout/);
});

test('evaluatePageSnapshot passes clean dark mobile and light desktop snapshots', () => {
  const cleanMobileDark = evaluatePageSnapshot({
    theme: 'dark',
    viewport: 'mobile',
    innerWidth: 375,
    scrollWidth: 375,
    formControls: [
      { tag: 'input', type: 'email', fontSize: 16, selector: '#email' },
      { tag: 'input', type: 'checkbox', fontSize: 12, selector: '#agree' },
    ],
    interactiveControls: [
      { tag: 'button', width: 44, height: 44, label: 'Submit' },
      { tag: 'a', width: 120, height: 48, label: 'Docs' },
    ],
    polarity: { backgroundColor: 'rgb(9, 9, 11)', color: 'rgb(250, 250, 250)' },
    reducedMotion: { hasAnimations: true, reducedMotionCollapses: true, activeAnimationsAfterReduce: 0 },
  });
  assert.deepEqual(cleanMobileDark, []);

  const cleanDesktopLight = evaluatePageSnapshot({
    theme: 'light',
    viewport: 'desktop',
    innerWidth: 1440,
    scrollWidth: 1440,
    formControls: [{ tag: 'input', type: 'text', fontSize: 14, selector: '#search' }],
    interactiveControls: [{ tag: 'button', width: 48, height: 44, label: 'Filter' }],
    polarity: { backgroundColor: 'rgb(255, 255, 255)', color: 'rgb(9, 9, 11)' },
    reducedMotion: { hasAnimations: false, reducedMotionCollapses: true, activeAnimationsAfterReduce: 0 },
  });
  assert.deepEqual(cleanDesktopLight, []);
});

test('evaluatePageSnapshot catches overflow, iOS zoom, touch targets, polarity, and reduced-motion', () => {
  const findings = evaluatePageSnapshot({
    theme: 'dark',
    viewport: 'mobile',
    innerWidth: 375,
    scrollWidth: 420,
    formControls: [{ tag: 'input', type: 'text', fontSize: 14, selector: '#q' }],
    interactiveControls: [
      { tag: 'button', width: 32, height: 32, label: 'Close' },
      { tag: 'button', width: 42, height: 42, label: 'Menu' },
      { tag: 'a', width: 30, height: 18, label: 'Inline link', inInlineText: true },
    ],
    polarity: { backgroundColor: 'rgb(255, 255, 255)' },
    reducedMotion: { hasAnimations: true, reducedMotionCollapses: false, activeAnimationsAfterReduce: 2 },
    pageErrors: ['TypeError: x is undefined'],
    hydrationErrors: ['Minified React error #418'],
    brokenImages: [{ src: '/missing.png', alt: 'Missing' }],
    fixedOverlaps: [{ fixedSelector: '.sticky-bar', targetSelector: '#submit', intersectionArea: 240 }],
  });

  const rules = new Set(findings.map((f) => f.rule));
  assert.deepEqual(rules, new Set([
    'horizontal-overflow',
    'ios-input-zoom',
    'touch-target-40',
    'touch-target-44',
    'theme-polarity',
    'reduced-motion-guard',
    'page-error',
    'hydration-error',
    'broken-image',
    'fixed-overlap',
  ]));

  const accentFindings = evaluatePageSnapshot({
    theme: 'dark',
    viewport: 'desktop',
    innerWidth: 1440,
    scrollWidth: 1440,
    accentContrastTargets: [
      {
        tag: 'button',
        label: 'Broken Monochrome CTA',
        selector: 'button.cta',
        color: 'rgb(255, 255, 255)',
        backgroundColor: 'rgb(250, 250, 250)',
        backgroundImage: 'none',
        fontSize: 14,
        fontWeight: 600,
      },
      {
        tag: 'a',
        label: 'Gradient CTA',
        selector: 'a.grad',
        color: 'rgb(255, 255, 255)',
        backgroundColor: 'rgba(0, 0, 0, 0)',
        backgroundImage: 'linear-gradient(135deg, rgb(0, 105, 255), rgb(16, 185, 129))',
        fontSize: 14,
        fontWeight: 600,
      },
    ],
  });
  assert.equal(accentFindings.length, 2);
  assert.ok(accentFindings.every((f) => f.rule === 'accent-contrast-aa'));
  assert.match(accentFindings[0].message, /1\.04:1/);

  const passingAccent = evaluatePageSnapshot({
    theme: 'dark',
    viewport: 'desktop',
    innerWidth: 1440,
    scrollWidth: 1440,
    accentContrastTargets: [
      {
        tag: 'button',
        label: 'Safe Monochrome CTA',
        selector: 'button.safe',
        color: 'rgb(9, 9, 11)',
        backgroundColor: 'rgb(250, 250, 250)',
        backgroundImage: 'none',
        fontSize: 14,
        fontWeight: 600,
      },
    ],
  });
  assert.deepEqual(passingAccent, []);

  const lightFail = evaluatePageSnapshot({
    theme: 'light',
    viewport: 'desktop',
    innerWidth: 1440,
    scrollWidth: 1440,
    polarity: { backgroundColor: 'rgb(9, 9, 11)' },
  });
  assert.equal(lightFail.length, 1);
  assert.equal(lightFail[0].rule, 'theme-polarity');
});

test('runLiveAudit returns playwright_unavailable cleanly without throwing', async () => {
  const res = await runLiveAudit({
    url: 'https://example.com',
    playwrightLoader: async () => {
      throw new Error("Cannot find package 'playwright'");
    },
  });
  assert.equal(res.status, 'playwright_unavailable');
  assert.equal(res.exitCode, 2);
  assert.ok(res.message.includes('playwright'));
  assert.ok(res.installHint.includes('playwright'));
});

test('runLiveAudit runs with mock Playwright and writes optional screenshots', async () => {
  const tmpShots = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-live-shots-'));
  try {
    const mockPlaywright = {
      chromium: {
        launch: async () => ({
          newContext: async ({ viewport, colorScheme }) => ({
            newPage: async () => ({
              setDefaultTimeout: () => {},
              goto: async () => {},
              screenshot: async ({ path: outPath }) => {
                fs.writeFileSync(outPath, 'png-stub');
              },
              emulateMedia: async () => {},
              evaluate: async (fn) => {
                const src = fn.toString();
                if (src.includes('getAnimations') && !src.includes('scrollWidth')) {
                  return 0;
                }
                return {
                  innerWidth: viewport.width,
                  scrollWidth: viewport.width,
                  formControls: [{ tag: 'input', type: 'text', fontSize: 16, selector: '#s' }],
                  interactiveControls: [{ tag: 'button', width: 44, height: 44, label: 'Go' }],
                  polarity: {
                    backgroundColor: colorScheme === 'dark' ? 'rgb(9, 9, 11)' : 'rgb(255, 255, 255)',
                    color: colorScheme === 'dark' ? 'rgb(250, 250, 250)' : 'rgb(9, 9, 11)',
                    colorScheme,
                  },
                  runningBefore: 1,
                };
              },
            }),
            close: async () => {},
          }),
          close: async () => {},
        }),
      },
    };

    const res = await runLiveAudit({
      url: 'http://127.0.0.1:3000',
      theme: 'both',
      viewports: 'both',
      screenshotDir: tmpShots,
      playwrightLoader: async () => mockPlaywright,
    });

    assert.equal(res.status, 'pass');
    assert.equal(res.exitCode, 0);
    assert.equal(res.checksRun, 4);
    assert.equal(res.errors, 0);
    assert.equal(res.warnings, 0);
    assert.equal(res.screenshots.length, 4);
    for (const shot of res.screenshots) {
      assert.ok(fs.existsSync(shot));
    }
  } finally {
    fs.rmSync(tmpShots, { recursive: true, force: true });
  }
});

test('CLI --help exits 0 and missing Playwright exits 2 with JSON payload', () => {
  const helpOut = execFileSync(process.execPath, [SCRIPT_PATH, '--help'], { encoding: 'utf8' });
  assert.ok(helpOut.includes('--screenshot-dir'));
  assert.ok(helpOut.includes('--theme'));

  const res = spawnSync(
    process.execPath,
    [SCRIPT_PATH, 'https://example.com', '--format', 'json'],
    { encoding: 'utf8' }
  );
  // In zero-dep environment without playwright installed, exit code must be 2
  if (res.status === 2) {
    const parsed = JSON.parse(res.stdout);
    assert.equal(parsed.status, 'playwright_unavailable');
    assert.ok(parsed.installHint);
  } else {
    // If playwright happens to be globally/locally available, exit code must be 0 or 1
    assert.ok([0, 1].includes(res.status));
  }
});

test('runLiveAudit supports multi-device and multi-route presets', async () => {
  const visitedUrls = [];
  const seenViewports = [];
  const mockPlaywright = {
    chromium: {
      launch: async () => ({
        newContext: async ({ viewport, colorScheme }) => {
          seenViewports.push({ width: viewport.width, height: viewport.height, colorScheme });
          return {
            newPage: async () => ({
              setDefaultTimeout: () => {},
              on: () => {},
              goto: async (targetUrl) => {
                visitedUrls.push(targetUrl);
              },
              emulateMedia: async () => {},
              evaluate: async (fn) => {
                const src = fn.toString();
                if (src.includes('getAnimations') && !src.includes('scrollWidth')) return 0;
                return {
                  innerWidth: viewport.width,
                  scrollWidth: viewport.width,
                  formControls: [],
                  interactiveControls: [],
                  brokenImages: [],
                  fixedOverlaps: [],
                  polarity: {
                    backgroundColor: colorScheme === 'dark' ? 'rgb(9, 9, 11)' : 'rgb(255, 255, 255)',
                  },
                  runningBefore: 0,
                };
              },
              close: async () => {},
            }),
            close: async () => {},
          };
        },
        close: async () => {},
      }),
    },
  };

  assert.equal(DEVICE_PRESETS['iphone-se'].width, 375);
  assert.equal(DEVICE_PRESETS['pixel-7'].deviceScaleFactor, 2.625);

  const res = await runLiveAudit({
    url: 'http://127.0.0.1:3000',
    theme: 'dark',
    devices: ['iphone-se', 'pixel-7'],
    routes: ['/', '/about'],
    playwrightLoader: async () => mockPlaywright,
  });

  assert.equal(res.status, 'pass');
  assert.equal(res.checksRun, 4);
  assert.equal(seenViewports.length, 2);
  assert.deepEqual(visitedUrls, [
    'http://127.0.0.1:3000/',
    'http://127.0.0.1:3000/about',
    'http://127.0.0.1:3000/',
    'http://127.0.0.1:3000/about',
  ]);
});

test('resolvePlaywright resolves playwright from --playwright-from directory via createRequire', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-pw-resolve-'));
  try {
    fs.writeFileSync(path.join(tmpDir, 'package.json'), JSON.stringify({ name: 'pw-host', version: '1.0.0' }));
    const pwDir = path.join(tmpDir, 'node_modules', 'playwright');
    fs.mkdirSync(pwDir, { recursive: true });
    fs.writeFileSync(
      path.join(pwDir, 'index.js'),
      'module.exports = { chromium: { launch: async () => ({}) }, __mockedFrom: true };\n'
    );
    const mod = await resolvePlaywright(tmpDir);
    assert.equal(mod.__mockedFrom, true);
    assert.equal(typeof mod.chromium.launch, 'function');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('parseArgs supports --presets and runLiveAudit sweeps presets', async () => {
  const parsed = parseArgs(['https://example.com', '--presets', 'a4-duo,monochrome-ink']);
  assert.deepEqual(parsed.presets, ['a4-duo', 'monochrome-ink']);
  assert.throws(() => parseArgs(['https://example.com', '--presets', 'unknown-preset']), /Unknown preset/);

  const appliedVars = [];
  const mockPlaywright = {
    chromium: {
      launch: async () => ({
        newContext: async () => ({
          newPage: async () => ({
            setDefaultTimeout: () => {},
            on: () => {},
            goto: async () => {},
            emulateMedia: async () => {},
            evaluate: async (fn, arg) => {
              if (arg && typeof arg === 'object' && '--on-brand-gradient' in arg) {
                appliedVars.push(arg);
                return;
              }
              const src = fn.toString();
              if (src.includes('getAnimations') && !src.includes('scrollWidth')) return 0;
              return {
                innerWidth: 1440,
                scrollWidth: 1440,
                formControls: [],
                interactiveControls: [],
                accentContrastTargets: [],
                brokenImages: [],
                fixedOverlaps: [],
                polarity: { backgroundColor: 'rgb(9, 9, 11)' },
                runningBefore: 0,
              };
            },
            close: async () => {},
          }),
          close: async () => {},
        }),
        close: async () => {},
      }),
    },
  };

  const res = await runLiveAudit({
    url: 'http://127.0.0.1:3000',
    theme: 'dark',
    viewports: 'desktop',
    presets: ['a4-duo', 'monochrome-ink'],
    playwrightLoader: async () => mockPlaywright,
  });

  assert.equal(res.status, 'pass');
  assert.equal(res.checksRun, 2);
  assert.equal(appliedVars.length, 2);
  assert.equal(appliedVars[1]['--on-brand-gradient'], '#09090b');
});
