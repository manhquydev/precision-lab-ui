import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  DEVICE_PRESETS,
  LIVE_RULE_SEVERITY,
  comparePngBuffers,
  decodePng,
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
    baselineDir: null,
    updateBaselines: false,
    diffThreshold: 0.02,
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
