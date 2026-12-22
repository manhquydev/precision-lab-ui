import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  DEVICE_PRESETS,
  LIVE_REMEDIATION,
  LIVE_RULE_SEVERITY,
  buildLiveAiRepairPrompt,
  comparePngBuffers,
  compositeRgbaLayers,
  decodePng,
  evaluatePageSnapshot,
  formatLiveMarkdownReport,
  parseArgs,
  parseCssColorLuminance,
  parseCssColorRgba,
  parseGradientStops,
  resolvePlaywright,
  runLiveAudit,
  runLiveAuditCli,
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

test('narrow desktop is opt-in and does not inherit phone rules', () => {
  const devices = ['desktop-compact', 'desktop-narrow'];
  assert.deepEqual(parseArgs(['https://example.com', '--devices', devices.join(',')]).devices, devices);
  assert.equal(DEVICE_PRESETS['desktop-compact'].width, 1153);
  assert.equal(DEVICE_PRESETS['desktop-narrow'].height, 720);
  assert.throws(() => parseArgs(['https://example.com', '--devices', 'constructor']), /Unknown device/);

  const snapshot = {
    theme: 'light',
    innerWidth: 440,
    scrollWidth: 460,
    formControls: [{ tag: 'input', type: 'search', fontSize: 14, selector: '#q' }],
    interactiveControls: [{ tag: 'button', width: 32, height: 32, label: 'Open' }],
    polarity: { backgroundColor: 'rgb(255, 255, 255)' },
  };
  const narrow = evaluatePageSnapshot({ ...snapshot, viewport: 'desktop-narrow', isMobile: false, hasTouch: false });
  assert.deepEqual(narrow.map((finding) => finding.rule), ['horizontal-overflow', 'touch-target-44']);
  const touch = evaluatePageSnapshot({ ...snapshot, viewport: 'desktop-narrow', hasTouch: true });
  const fallback = evaluatePageSnapshot({ ...snapshot, viewport: 'custom' });
  for (const findings of [touch, fallback]) {
    assert.ok(findings.some(({ rule }) => rule === 'ios-input-zoom'));
    assert.ok(findings.some(({ rule }) => rule === 'touch-target-40'));
  }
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
        newContext: async ({ viewport, colorScheme, isMobile, hasTouch }) => {
          seenViewports.push({ width: viewport.width, height: viewport.height, colorScheme, isMobile, hasTouch });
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
    devices: ['iphone-se', 'desktop-narrow'],
    routes: ['/', '/about'],
    playwrightLoader: async () => mockPlaywright,
  });

  assert.equal(res.status, 'pass');
  assert.equal(res.checksRun, 4);
  assert.deepEqual(seenViewports, [
    { width: 375, height: 667, colorScheme: 'dark', isMobile: true, hasTouch: true },
    { width: 440, height: 720, colorScheme: 'dark', isMobile: false, hasTouch: false },
  ]);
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

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makePngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function makeSyntheticRgbaPng(width, height, pixelFn) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0; // filter None
    for (let x = 0; x < width; x += 1) {
      const [r, g, b, a] = pixelFn(x, y);
      const px = rowStart + 1 + x * 4;
      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
      raw[px + 3] = a;
    }
  }
  const idat = zlib.deflateSync(raw);
  return Buffer.concat([
    sig,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', idat),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
}

test('LIVE_RULE_SEVERITY includes all 13 rules including cls-threshold and visual-regression', () => {
  assert.equal(Object.keys(LIVE_RULE_SEVERITY).length, 13);
  assert.equal(LIVE_RULE_SEVERITY['cls-threshold'], 'warn');
  assert.equal(LIVE_RULE_SEVERITY['visual-regression'], 'warn');
});

test('evaluatePageSnapshot flags cls-threshold when CLS > 0.1 and passes when <= 0.1', () => {
  const clean = evaluatePageSnapshot({ theme: 'dark', viewport: 'desktop', cls: 0.08 });
  assert.equal(clean.filter((f) => f.rule === 'cls-threshold').length, 0);

  const shifted = evaluatePageSnapshot({ theme: 'dark', viewport: 'mobile', cls: 0.24 });
  const clsFindings = shifted.filter((f) => f.rule === 'cls-threshold');
  assert.equal(clsFindings.length, 1);
  assert.equal(clsFindings[0].severity, 'warn');
  assert.ok(clsFindings[0].message.includes('0.240'));
});

test('parseArgs validates --baseline-dir, --update-baselines, and --diff-threshold', () => {
  const opts = parseArgs([
    'https://example.com',
    '--baseline-dir',
    './baselines',
    '--update-baselines',
    '--diff-threshold',
    '0.05',
  ]);
  assert.equal(opts.baselineDir, './baselines');
  assert.equal(opts.updateBaselines, true);
  assert.equal(opts.diffThreshold, 0.05);

  assert.throws(() => parseArgs(['https://example.com', '--diff-threshold', '1.5']), /--diff-threshold/);
  assert.throws(() => parseArgs(['https://example.com', '--diff-threshold', '-0.1']), /--diff-threshold/);
});

test('decodePng and comparePngBuffers compare pure-Node PNGs accurately', () => {
  const imgA = makeSyntheticRgbaPng(4, 4, () => [10, 20, 30, 255]);
  const imgB = makeSyntheticRgbaPng(4, 4, (x, y) => (x === 0 && y === 0 ? [255, 0, 0, 255] : [10, 20, 30, 255]));
  const imgSmall = makeSyntheticRgbaPng(2, 2, () => [10, 20, 30, 255]);

  const decoded = decodePng(imgA);
  assert.equal(decoded.width, 4);
  assert.equal(decoded.height, 4);
  assert.equal(decoded.data.length, 64);

  const same = comparePngBuffers(imgA, imgA);
  assert.equal(same.diffPixels, 0);
  assert.equal(same.diffRatio, 0);

  const onePixelDiff = comparePngBuffers(imgA, imgB);
  assert.equal(onePixelDiff.diffPixels, 1);
  assert.equal(onePixelDiff.totalPixels, 16);
  assert.equal(onePixelDiff.diffRatio, 1 / 16);

  const mismatch = comparePngBuffers(imgA, imgSmall);
  assert.equal(mismatch.dimensionMismatch, true);
  assert.equal(mismatch.diffRatio, 1);
});

test('runLiveAudit writes baselines with --update-baselines and flags visual-regression on diff', async () => {
  const tmpBaseline = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-live-baseline-'));
  try {
    let currentPng = makeSyntheticRgbaPng(4, 4, () => [9, 9, 11, 255]);
    const mockPlaywright = {
      chromium: {
        launch: async () => ({
          newContext: async () => ({
            newPage: async () => ({
              setDefaultTimeout: () => {},
              addInitScript: async () => {},
              goto: async () => {},
              screenshot: async () => currentPng,
              emulateMedia: async () => {},
              evaluate: async (fn) => {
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
                  cls: 0.01,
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

    const writeRes = await runLiveAudit({
      url: 'http://127.0.0.1:3000',
      theme: 'dark',
      viewports: 'desktop',
      baselineDir: tmpBaseline,
      updateBaselines: true,
      playwrightLoader: async () => mockPlaywright,
    });
    assert.equal(writeRes.status, 'pass');
    assert.ok(fs.existsSync(path.join(tmpBaseline, 'desktop-dark.png')));

    // Same screenshot passes
    const passRes = await runLiveAudit({
      url: 'http://127.0.0.1:3000',
      theme: 'dark',
      viewports: 'desktop',
      baselineDir: tmpBaseline,
      diffThreshold: 0.02,
      playwrightLoader: async () => mockPlaywright,
    });
    assert.equal(passRes.warnings, 0);

    // Changed screenshot (4 of 16 pixels = 25% > 2%) flags visual-regression
    currentPng = makeSyntheticRgbaPng(4, 4, (x, y) => (y === 0 ? [255, 255, 255, 255] : [9, 9, 11, 255]));
    const failRes = await runLiveAudit({
      url: 'http://127.0.0.1:3000',
      theme: 'dark',
      viewports: 'desktop',
      baselineDir: tmpBaseline,
      diffThreshold: 0.02,
      strict: true,
      playwrightLoader: async () => mockPlaywright,
    });
    assert.equal(failRes.status, 'fail');
    const vr = failRes.findings.filter((f) => f.rule === 'visual-regression');
    assert.equal(vr.length, 1);
    assert.equal(vr[0].severity, 'warn');
  } finally {
    fs.rmSync(tmpBaseline, { recursive: true, force: true });
  }
});

test('parseArgs validates --mask-selectors and runLiveAudit passes mask locators to screenshot', async () => {
  const parsed = parseArgs([
    'https://example.com',
    '--mask-selectors',
    '.clock,[data-dynamic]',
    '--mask-selectors',
    '.live-badge',
  ]);
  assert.deepEqual(parsed.maskSelectors, ['.clock', '[data-dynamic]', '.live-badge']);
  assert.throws(() => parseArgs(['https://example.com', '--mask-selectors', '--strict']), /Missing value for --mask-selectors/);

  const tmpShots = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-live-mask-'));
  try {
    const requestedLocators = [];
    const screenshotCalls = [];
    const mockPlaywright = {
      chromium: {
        launch: async () => ({
          newContext: async () => ({
            newPage: async () => ({
              setDefaultTimeout: () => {},
              goto: async () => {},
              emulateMedia: async () => {},
              locator: (sel) => {
                requestedLocators.push(sel);
                return { __selector: sel };
              },
              screenshot: async (opts) => {
                screenshotCalls.push(opts);
                return makeSyntheticRgbaPng(2, 2, () => [9, 9, 11, 255]);
              },
              evaluate: async (fn) => {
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
                  cls: 0,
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
      screenshotDir: tmpShots,
      maskSelectors: ['.clock', '[data-dynamic]'],
      playwrightLoader: async () => mockPlaywright,
    });

    assert.equal(res.status, 'pass');
    assert.deepEqual(requestedLocators, ['.clock', '[data-dynamic]']);
    assert.equal(screenshotCalls.length, 1);
    assert.deepEqual(screenshotCalls[0].mask, [{ __selector: '.clock' }, { __selector: '[data-dynamic]' }]);
  } finally {
    fs.rmSync(tmpShots, { recursive: true, force: true });
  }
});

test('parseCssColorLuminance and parseGradientStops support oklch(), color(srgb), and accent-contrast-aa', () => {
  const srgbWhite = parseCssColorLuminance('color(srgb 1 1 1)');
  const srgbBlack = parseCssColorLuminance('color(srgb 0 0 0)');
  assert.ok(Math.abs(srgbWhite - 1) < 1e-4);
  assert.ok(Math.abs(srgbBlack) < 1e-4);
  assert.equal(parseCssColorLuminance('color(srgb 1 1 1 / 0)'), null);

  const oklchWhite = parseCssColorLuminance('oklch(1 0 0)');
  const oklchDark = parseCssColorLuminance('oklch(0.15 0.02 260)');
  const oklchTransparent = parseCssColorLuminance('oklch(0.8 0.1 200 / 0)');
  assert.ok(oklchWhite > 0.99);
  assert.ok(oklchDark < 0.05);
  assert.equal(oklchTransparent, null);

  const stops = parseGradientStops(
    'linear-gradient(135deg, oklch(0.82 0.12 200), color(srgb 0.95 0.95 0.98))'
  );
  assert.equal(stops.length, 2);

  const contrastFail = evaluatePageSnapshot({
    theme: 'dark',
    viewport: 'desktop',
    accentContrastTargets: [
      {
        tag: 'button',
        label: 'OKLCH Low Contrast',
        selector: 'button.oklch-bad',
        color: 'oklch(0.98 0.01 240)',
        backgroundColor: 'color(srgb 0.92 0.94 0.96)',
        backgroundImage: 'none',
        fontSize: 14,
        fontWeight: 600,
      },
      {
        tag: 'a',
        label: 'Modern Gradient Bad',
        selector: 'a.grad-oklch',
        color: 'color(srgb 1 1 1)',
        backgroundColor: 'rgba(0, 0, 0, 0)',
        backgroundImage: 'linear-gradient(135deg, oklch(0.85 0.1 190), color(srgb 0.9 0.92 0.95))',
        fontSize: 14,
        fontWeight: 600,
      },
    ],
  });
  assert.equal(contrastFail.length, 2);
  assert.ok(contrastFail.every((f) => f.rule === 'accent-contrast-aa'));

  const contrastPass = evaluatePageSnapshot({
    theme: 'dark',
    viewport: 'desktop',
    accentContrastTargets: [
      {
        tag: 'button',
        label: 'OKLCH High Contrast',
        selector: 'button.oklch-ok',
        color: 'oklch(0.99 0 0)',
        backgroundColor: 'color(srgb 0.05 0.2 0.6)',
        backgroundImage: 'none',
        fontSize: 14,
        fontWeight: 600,
      },
    ],
  });
  assert.deepEqual(contrastPass, []);
});

test('runLiveAudit resets reducedMotion before each preset pass and awaits document.fonts.ready', async () => {
  const events = [];
  const tmpShots = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-live-reset-'));
  try {
    const mockPlaywright = {
      chromium: {
        launch: async () => ({
          newContext: async () => ({
            newPage: async () => ({
              setDefaultTimeout: () => {},
              goto: async () => {
                events.push('goto');
              },
              emulateMedia: async (opts) => {
                events.push(`emulate:${opts.reducedMotion}`);
              },
              screenshot: async () => {
                events.push('screenshot');
                return makeSyntheticRgbaPng(2, 2, () => [9, 9, 11, 255]);
              },
              evaluate: async (fn, arg) => {
                const src = fn.toString();
                if (arg && typeof arg === 'object' && '--brand-primary' in arg) {
                  events.push('preset-vars');
                  return;
                }
                if (src.includes('document.fonts')) {
                  events.push('fonts-ready');
                  return;
                }
                if (src.includes('getAnimations') && !src.includes('scrollWidth')) {
                  events.push('animations-after-reduce');
                  return 0;
                }
                events.push('dom-snapshot');
                return {
                  innerWidth: 1440,
                  scrollWidth: 1440,
                  formControls: [],
                  interactiveControls: [],
                  accentContrastTargets: [],
                  brokenImages: [],
                  fixedOverlaps: [],
                  polarity: { backgroundColor: 'rgb(9, 9, 11)' },
                  runningBefore: 1,
                  cls: 0,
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
      presets: ['a4-duo', 'indigo-cyan'],
      screenshotDir: tmpShots,
      playwrightLoader: async () => mockPlaywright,
    });

    assert.equal(res.status, 'pass');
    assert.deepEqual(events, [
      'goto',
      'emulate:no-preference',
      'preset-vars',
      'fonts-ready',
      'screenshot',
      'dom-snapshot',
      'emulate:reduce',
      'animations-after-reduce',
      'emulate:no-preference',
      'preset-vars',
      'fonts-ready',
      'screenshot',
      'dom-snapshot',
      'emulate:reduce',
      'animations-after-reduce',
    ]);
  } finally {
    fs.rmSync(tmpShots, { recursive: true, force: true });
  }
});

test('collectDomSnapshot fixed-overlap includes button[type=button], a, position:sticky and ignores offscreen elements', async () => {
  let capturedDomEval = null;
  const mockPlaywright = {
    chromium: {
      launch: async () => ({
        newContext: async () => ({
          newPage: async () => ({
            setDefaultTimeout: () => {},
            goto: async () => {},
            emulateMedia: async () => {},
            evaluate: async (fn) => {
              const src = fn.toString();
              if (src.includes('fixedOverlaps')) {
                capturedDomEval = fn;
                return {
                  innerWidth: 390,
                  scrollWidth: 390,
                  formControls: [],
                  interactiveControls: [],
                  accentContrastTargets: [],
                  brokenImages: [],
                  fixedOverlaps: [],
                  polarity: { backgroundColor: 'rgb(9, 9, 11)' },
                  runningBefore: 0,
                  cls: 0,
                };
              }
              if (src.includes('getAnimations')) return 0;
            },
            close: async () => {},
          }),
          close: async () => {},
        }),
        close: async () => {},
      }),
    },
  };

  await runLiveAudit({
    url: 'http://127.0.0.1:3000',
    theme: 'dark',
    viewports: 'mobile',
    playwrightLoader: async () => mockPlaywright,
  });

  assert.equal(typeof capturedDomEval, 'function');

  // Execute the extracted browser evaluate function against a minimal DOM mock
  const makeEl = ({ id, tagName, position = 'static', pointerEvents = 'auto', rect, children = [] }) => {
    const el = {
      id,
      tagName: tagName.toUpperCase(),
      className: '',
      textContent: id,
      getAttribute: () => null,
      closest: () => null,
      contains: (other) => children.includes(other),
      getBoundingClientRect: () => rect,
      __style: {
        display: 'block',
        visibility: 'visible',
        opacity: '1',
        position,
        pointerEvents,
        backgroundColor: 'rgb(9, 9, 11)',
        backgroundImage: 'none',
        color: 'rgb(250, 250, 250)',
        colorScheme: 'dark',
        fontSize: '16px',
        fontWeight: '400',
      },
    };
    return el;
  };

  const stickyBar = makeEl({
    id: 'sticky-bar',
    tagName: 'div',
    position: 'sticky',
    rect: { left: 0, top: 600, right: 390, bottom: 660, width: 390, height: 60 },
  });
  const offscreenSkip = makeEl({
    id: 'skip-link',
    tagName: 'a',
    position: 'fixed',
    rect: { left: 16, top: -96, right: 180, bottom: -52, width: 164, height: 44 },
  });
  const btnTypeButton = makeEl({
    id: 'action-btn',
    tagName: 'button',
    rect: { left: 20, top: 610, right: 140, bottom: 654, width: 120, height: 44 },
  });
  const linkControl = makeEl({
    id: 'docs-link',
    tagName: 'a',
    rect: { left: 160, top: 610, right: 260, bottom: 654, width: 100, height: 44 },
  });

  const allEls = [stickyBar, offscreenSkip, btnTypeButton, linkControl];
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  try {
    globalThis.window = {
      innerWidth: 390,
      innerHeight: 844,
      getComputedStyle: (el) => el.__style,
    };
    globalThis.document = {
      documentElement: {
        scrollWidth: 390,
        __style: stickyBar.__style,
      },
      body: { __style: stickyBar.__style },
      getAnimations: () => [],
      querySelectorAll: (sel) => {
        if (sel === '*') return allEls;
        if (sel.includes('button, a')) return [offscreenSkip, btnTypeButton, linkControl];
        if (sel === 'img') return [];
        return [];
      },
    };

    const result = capturedDomEval();
    assert.deepEqual(
      result.fixedOverlaps.map((o) => ({ fixed: o.fixedSelector, target: o.targetSelector })),
      [
        { fixed: '#sticky-bar', target: '#action-btn' },
        { fixed: '#sticky-bar', target: '#docs-link' },
      ]
    );
  } finally {
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
  }
});

test('LIVE_REMEDIATION, buildLiveAiRepairPrompt, formatLiveMarkdownReport, and CLI --repair-prompt/--format markdown', async () => {
  for (const rule of Object.keys(LIVE_RULE_SEVERITY)) {
    assert.equal(typeof LIVE_REMEDIATION[rule], 'string');
    assert.ok(LIVE_REMEDIATION[rule].length > 10, `Missing remediation for ${rule}`);
  }

  const mdParsed = parseArgs(['https://example.com', '--format', 'markdown', '--repair-prompt', '--agent', 'antigravity']);
  assert.equal(mdParsed.format, 'markdown');
  assert.equal(mdParsed.repairPrompt, true);
  assert.equal(mdParsed.agent, 'antigravity');
  assert.throws(() => parseArgs(['https://example.com', '--format', 'xml']), /Invalid --format/);
  assert.throws(() => parseArgs(['https://example.com', '--agent', 'unknown']), /Invalid --agent/);

  const cleanResult = {
    status: 'pass',
    url: 'https://example.com',
    checksRun: 2,
    errors: 0,
    warnings: 0,
    passed: true,
    findings: [],
  };
  assert.equal(buildLiveAiRepairPrompt(cleanResult, 'claude'), '');
  const cleanMd = formatLiveMarkdownReport(cleanResult);
  assert.match(cleanMd, /## Precision Lab Live UI Audit/);
  assert.match(cleanMd, /No live DOM or visual findings detected/);

  const failingResult = {
    status: 'fail',
    url: 'https://example.com/pricing',
    checksRun: 2,
    errors: 1,
    warnings: 1,
    passed: false,
    findings: [
      {
        rule: 'horizontal-overflow',
        severity: 'error',
        viewport: 'mobile',
        theme: 'dark',
        route: '/pricing',
        selector: '.hero-grid',
        message: 'scrollWidth 420px exceeds innerWidth 375px',
      },
      {
        rule: 'cls-threshold',
        severity: 'warn',
        viewport: 'desktop',
        theme: 'light',
        message: 'CLS 0.14 exceeds 0.1',
      },
    ],
  };

  const prompt = buildLiveAiRepairPrompt(failingResult, 'claude');
  assert.match(prompt, /\[Claude Code — Surgical UX\/A11y Repair — Live Browser Critic\]/);
  assert.match(prompt, /Target URL: https:\/\/example\.com\/pricing/);
  assert.match(prompt, /Selector: \.hero-grid/);
  assert.match(prompt, /horizontal-overflow/);
  assert.match(prompt, /cls-threshold/);
  assert.equal(/[\u{1F300}-\u{1FAFF}]/u.test(prompt), false);

  const mdWithPrompt = formatLiveMarkdownReport({
    ...failingResult,
    repairPrompt: prompt,
    targetAgent: 'claude',
  });
  assert.match(mdWithPrompt, /### Findings/);
  assert.match(mdWithPrompt, /### AI Repair Prompt \(claude\)/);
  assert.equal(/[\u{1F300}-\u{1FAFF}]/u.test(mdWithPrompt), false);

  // End-to-end CLI test with fake playwright package via --playwright-from
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-live-cli-'));
  try {
    const pwDir = path.join(tmpDir, 'node_modules', 'playwright');
    fs.mkdirSync(pwDir, { recursive: true });
    fs.writeFileSync(path.join(tmpDir, 'package.json'), JSON.stringify({ name: 'pw-stub', type: 'module' }));
    fs.writeFileSync(
      path.join(pwDir, 'package.json'),
      JSON.stringify({ name: 'playwright', type: 'module', exports: './index.mjs' })
    );
    fs.writeFileSync(
      path.join(pwDir, 'index.mjs'),
      `export const chromium = {
        async launch() {
          return {
            async newContext() {
              return {
                async newPage() {
                  return {
                    on() {},
                    setDefaultTimeout() {},
                    async emulateMedia() {},
                    async goto() {},
                    async evaluate() {
                      return {
                        viewport: 'mobile',
                        theme: 'dark',
                        scrollWidth: 420,
                        innerWidth: 375,
                        bgLuminance: 0.02,
                        smallInputs: [],
                        smallTouchTargets: [],
                        hasReducedMotionRule: true,
                        brokenImages: [],
                        fixedOverlaps: [],
                        lowContrastSamples: [],
                        clsScore: 0,
                        pageErrors: [],
                        hydrationErrors: [],
                      };
                    },
                    async close() {},
                  };
                },
                async close() {},
              };
            },
            async close() {},
          };
        },
      };`
    );

    const cliRes = await runLiveAuditCli([
      'https://example.com',
      '--theme',
      'dark',
      '--viewports',
      'mobile',
      '--playwright-from',
      tmpDir,
      '--format',
      'json',
      '--repair-prompt',
      '--agent',
      'cursor',
    ]);
    assert.equal(cliRes.exitCode, 1);
    assert.equal(cliRes.targetAgent, 'cursor');
    assert.match(cliRes.repairPrompt, /\[Cursor Agent — Surgical UX\/A11y Repair — Live Browser Critic\]/);
    assert.match(cliRes.repairPrompt, /horizontal-overflow/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('parseCssColorRgba, compositeRgbaLayers, and evaluatePageSnapshot openDialogs surface/contrast checks', () => {
  assert.deepEqual(parseCssColorRgba('transparent'), { r: 0, g: 0, b: 0, a: 0 });
  assert.deepEqual(parseCssColorRgba('#fff'), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(parseCssColorRgba('#09090b'), { r: 9, g: 9, b: 11, a: 1 });
  assert.deepEqual(parseCssColorRgba('rgba(0, 0, 0, 0.5)'), { r: 0, g: 0, b: 0, a: 0.5 });
  assert.deepEqual(parseCssColorRgba('rgb(255 128 0 / 50%)'), { r: 255, g: 128, b: 0, a: 0.5 });
  assert.equal(parseCssColorRgba('not-a-color'), null);

  // Transparent dialog over 50% black backdrop over white page -> mid-gray (~127.5)
  const composited = compositeRgbaLayers(['transparent', 'rgba(0, 0, 0, 0.5)', '#ffffff']);
  assert.ok(composited);
  assert.ok(Math.abs(composited.r - 127.5) < 0.1);
  assert.equal(composited.a, 1);
  assert.ok(composited.luminance > 0.2 && composited.luminance < 0.23);

  // Dark theme: transparent dialog over light page with light backdrop fails theme-polarity + control contrast
  const darkDialogFail = evaluatePageSnapshot({
    theme: 'dark',
    viewport: 'mobile',
    polarity: { backgroundColor: 'rgb(9, 9, 11)' },
    openDialogs: [
      {
        selector: 'dialog.mobile-nav-drawer',
        backgroundColor: 'rgba(0, 0, 0, 0)',
        backdropColor: 'rgba(255, 255, 255, 0.85)',
        pageBackgroundColor: 'rgb(255, 255, 255)',
        isFullBleedWrapper: false,
        controls: [
          {
            tag: 'a',
            label: 'Docs',
            selector: 'a.nav-link',
            color: 'rgb(245, 245, 245)',
            backgroundColor: 'rgba(0, 0, 0, 0)',
            fontSize: 16,
            fontWeight: 500,
          },
        ],
      },
    ],
  });
  assert.equal(darkDialogFail.filter((f) => f.rule === 'theme-polarity').length, 1);
  assert.equal(darkDialogFail.filter((f) => f.rule === 'accent-contrast-aa').length, 1);

  // Light theme: transparent dialog over dark backdrop fails light polarity (< 0.5)
  const lightDialogFail = evaluatePageSnapshot({
    theme: 'light',
    viewport: 'mobile',
    polarity: { backgroundColor: 'rgb(255, 255, 255)' },
    openDialogs: [
      {
        selector: 'dialog.sheet',
        backgroundColor: 'transparent',
        backdropColor: 'rgba(9, 9, 11, 0.8)',
        pageBackgroundColor: 'rgb(255, 255, 255)',
        isFullBleedWrapper: false,
        controls: [],
      },
    ],
  });
  assert.equal(lightDialogFail.length, 1);
  assert.equal(lightDialogFail[0].rule, 'theme-polarity');
  assert.equal(lightDialogFail[0].selector, 'dialog.sheet');

  // Full-bleed transparent wrapper skips outer dialog polarity check, still checks controls
  const fullBleedPass = evaluatePageSnapshot({
    theme: 'dark',
    viewport: 'mobile',
    polarity: { backgroundColor: 'rgb(9, 9, 11)' },
    openDialogs: [
      {
        selector: 'dialog.wrapper',
        backgroundColor: 'transparent',
        backdropColor: 'rgba(255, 255, 255, 0.8)',
        pageBackgroundColor: 'rgb(255, 255, 255)',
        isFullBleedWrapper: true,
        controls: [
          {
            tag: 'button',
            label: 'Close',
            selector: 'button.close',
            color: 'rgb(250, 250, 250)',
            backgroundColor: 'rgb(9, 9, 11)',
            fontSize: 14,
            fontWeight: 600,
          },
        ],
      },
    ],
  });
  assert.deepEqual(fullBleedPass, []);

  // Opaque dark dialog with high-contrast controls passes
  const cleanDarkDialog = evaluatePageSnapshot({
    theme: 'dark',
    viewport: 'mobile',
    polarity: { backgroundColor: 'rgb(9, 9, 11)' },
    openDialogs: [
      {
        selector: 'dialog.mobile-nav-drawer',
        backgroundColor: 'rgb(18, 18, 22)',
        backdropColor: 'rgba(0, 0, 0, 0.6)',
        pageBackgroundColor: 'rgb(9, 9, 11)',
        isFullBleedWrapper: false,
        controls: [
          {
            tag: 'a',
            label: 'Home',
            selector: 'a.home',
            color: 'rgb(244, 244, 245)',
            backgroundColor: 'rgba(0, 0, 0, 0)',
            fontSize: 16,
            fontWeight: 500,
          },
        ],
      },
    ],
  });
  assert.deepEqual(cleanDarkDialog, []);
});

test('runLiveAudit safely probes mobile nav drawer and closes it in finally', async () => {
  let clicked = false;
  let pressedEscape = false;
  const mockPlaywright = {
    chromium: {
      launch: async () => ({
        newContext: async () => ({
          newPage: async () => ({
            setDefaultTimeout: () => {},
            goto: async () => {},
            emulateMedia: async () => {},
            keyboard: {
              press: async (key) => {
                if (key === 'Escape') pressedEscape = true;
              },
            },
            locator: (sel) => ({
              first: () => ({
                count: async () => (sel.includes('aria-expanded="false"') ? 1 : 0),
                isVisible: async () => true,
                click: async () => {
                  clicked = true;
                },
              }),
              count: async () => (sel.includes('mobile-nav-drawer') ? 1 : 0),
            }),
            evaluate: async (fn) => {
              const src = fn.toString();
              if (src.includes('getAnimations') && !src.includes('scrollWidth')) return 0;
              if (src.includes('d.close')) return;
              if (src.includes('scrollWidth')) {
                return {
                  innerWidth: 375,
                  scrollWidth: 375,
                  formControls: [],
                  interactiveControls: [],
                  accentContrastTargets: [],
                  brokenImages: [],
                  fixedOverlaps: [],
                  openDialogs: [],
                  polarity: { backgroundColor: 'rgb(255, 255, 255)' },
                  runningBefore: 0,
                  cls: 0,
                };
              }
              return [
                {
                  selector: 'dialog.mobile-nav-drawer',
                  backgroundColor: 'rgba(0, 0, 0, 0)',
                  backdropColor: 'rgba(0, 0, 0, 0.75)',
                  pageBackgroundColor: 'rgb(255, 255, 255)',
                  isFullBleedWrapper: false,
                  controls: [
                    {
                      tag: 'a',
                      label: 'Menu Item',
                      selector: 'a.item',
                      color: 'rgb(20, 20, 20)',
                      backgroundColor: 'rgba(0, 0, 0, 0)',
                      fontSize: 16,
                      fontWeight: 500,
                    },
                  ],
                },
              ];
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
    theme: 'light',
    viewports: 'mobile',
    playwrightLoader: async () => mockPlaywright,
  });

  assert.equal(clicked, true);
  assert.equal(pressedEscape, true);
  assert.equal(res.status, 'fail');
  assert.ok(res.findings.some((f) => f.rule === 'theme-polarity' && f.selector === 'dialog.mobile-nav-drawer'));
  assert.ok(res.findings.some((f) => f.rule === 'accent-contrast-aa' && f.selector === 'a.item'));
});
