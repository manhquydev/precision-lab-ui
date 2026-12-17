import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import {
  extractBrandTokensFromWebSource,
  validatePublicHttpUrl,
  fetchPublicWebSource,
  parseBrandExtractorArgs,
  runBrandExtractorCli,
} from '../skills/precision-lab-ui/scripts/brand-extractor.mjs';

const BRAND_CLI_PATH = path.resolve('skills/precision-lab-ui/scripts/brand-extractor.mjs');

test('extractBrandTokensFromWebSource parses HTML with meta, Google Fonts, :root/.dark vars, and selectors', () => {
  const html = `<!doctype html>
  <html>
    <head>
      <title>Nova Cloud | AI Infrastructure</title>
      <meta property="og:site_name" content="Nova Cloud" />
      <meta name="theme-color" content="#0F62FE" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@600&family=Plus+Jakarta+Sans:wght@400;600&display=swap" />
      <style>
        :root {
          --surface-canvas: #FFFFFF;
          --surface-elevated: #F4F4F5;
          --text-primary: #09090B;
          --text-muted: #52525B;
          --border-hairline: #E4E4E7;
          --brand-secondary: #047857;
        }
        .dark {
          --surface-canvas: #09090B;
          --surface-elevated: #111114;
          --text-primary: #FAFAFA;
          --brand-primary: #4589FF;
          --brand-secondary: #34D399;
        }
        button, .btn { border-radius: 10px; }
      </style>
    </head>
    <body><h1>Hello</h1></body>
  </html>`;

  const res = extractBrandTokensFromWebSource(html);
  assert.equal(res.brand, 'Nova Cloud');
  assert.equal(res.polarity, 'dual');
  assert.equal(res.primary, '#0F62FE');
  assert.equal(res.secondary, '#047857');
  assert.equal(res.primaryDark, '#4589FF');
  assert.equal(res.secondaryDark, '#34D399');
  assert.equal(res.surfaceCanvas, '#FFFFFF');
  assert.equal(res.surfaceElevated, '#F4F4F5');
  assert.equal(res.textPrimary, '#09090B');
  assert.match(res.fonts.display, /Space Grotesk/);
  assert.match(res.fonts.sans, /Plus Jakarta Sans/);
  assert.equal(res.radius.md, '10px');
  assert.equal(res.dtcgTokens.$schema, 'https://tr.designtokens.org/format/');
  assert.ok(res.tokens.contrast.textOnCanvas.wcag >= 4.5);
  assert.ok(Math.abs(res.tokens.contrast.textOnCanvas.apca) > 80);
});

test('extractBrandTokensFromWebSource infers dark-only from dark body CSS and auto-repairs low contrast', () => {
  const css = `
    body {
      background-color: #09090B;
      color: #27272A;
      font-family: 'IBM Plex Sans', sans-serif;
    }
    button {
      background-color: #6366F1;
      border-radius: 0.5rem;
    }
    a {
      color: #22D3EE;
    }
    .card {
      background-color: #111114;
      border-color: #27272A;
    }
  `;

  const res = extractBrandTokensFromWebSource(css, { brand: 'Obsidian Ops' });
  assert.equal(res.brand, 'Obsidian Ops');
  assert.equal(res.polarity, 'dark-only');
  assert.equal(res.surfaceCanvas, '#09090B');
  assert.equal(res.surfaceElevated, '#111114');
  assert.ok(res.contrastRepairs.length >= 1, 'Expected low-contrast #27272A on #09090B to be repaired');
  assert.ok(res.contrastRepairs[0].afterRatio >= 4.5);
  assert.ok(res.tokens.contrast.textOnCanvas.wcag >= 4.5);
});

test('extractBrandTokensFromWebSource parses DevTools computed-styles JSON', () => {
  const computed = {
    brand: 'DevTools Corp',
    body: {
      backgroundColor: 'rgb(255, 255, 255)',
      color: 'rgb(17, 24, 39)',
      fontFamily: "'Inter', sans-serif",
    },
    h1: {
      fontFamily: "'Cal Sans', sans-serif",
      color: '#111827',
    },
    button: {
      backgroundColor: '#2563EB',
      borderRadius: '8px',
    },
    card: {
      backgroundColor: '#F8FAFC',
      borderColor: '#E2E8F0',
    },
    nav: {
      color: '#0D9488',
    },
    cssVars: {
      '--text-muted': '#475569',
    },
  };

  const res = extractBrandTokensFromWebSource(computed);
  assert.equal(res.brand, 'DevTools Corp');
  assert.equal(res.polarity, 'light-only');
  assert.equal(res.primary, '#2563EB');
  assert.equal(res.secondary, '#0D9488');
  assert.equal(res.surfaceCanvas, '#FFFFFF');
  assert.equal(res.surfaceElevated, '#F8FAFC');
  assert.equal(res.textMuted, '#475569');
  assert.match(res.fonts.display, /Cal Sans/);
  assert.equal(res.radius.md, '8px');
});

test('validatePublicHttpUrl enforces SSRF allow/deny rules and allowLocal override', () => {
  assert.ok(validatePublicHttpUrl('https://example.com/tokens.css') instanceof URL);
  assert.ok(validatePublicHttpUrl('http://design.acme.io') instanceof URL);

  const blocked = [
    'file:///etc/passwd',
    'ftp://example.com/a',
    'http://localhost:3000',
    'http://app.localhost:8080',
    'http://printer.local',
    'http://127.0.0.1:8080',
    'http://10.0.0.5/internal',
    'http://172.16.4.2/meta',
    'http://192.168.1.10/admin',
    'http://169.254.169.254/latest/meta-data',
    'http://0.0.0.0:3000',
    'http://[::1]:3000',
    'http://[fc00::1]/',
    'http://[fe80::1]/',
    'http://[::ffff:127.0.0.1]/',
  ];

  for (const url of blocked) {
    assert.throws(() => validatePublicHttpUrl(url), /Unsupported|Blocked/);
  }

  // allowLocal permits localhost/private IPs, still rejects non-http protocols
  assert.ok(validatePublicHttpUrl('http://localhost:3000', { allowLocal: true }) instanceof URL);
  assert.ok(validatePublicHttpUrl('http://127.0.0.1:4173', { allowLocal: true }) instanceof URL);
  assert.throws(() => validatePublicHttpUrl('file:///etc/passwd', { allowLocal: true }), /Unsupported/);
});

test('fetchPublicWebSource fetches HTML + up to 3 stylesheets and blocks private redirects', async () => {
  const mockFetch = async (url) => {
    if (url === 'https://acme.test/') {
      return new Response(
        `<html><head><title>Acme</title>
          <link rel="stylesheet" href="/a.css" />
          <link rel="stylesheet" href="/b.css" />
          <link rel="stylesheet" href="/c.css" />
          <link rel="stylesheet" href="/d.css" />
        </head><body></body></html>`,
        { status: 200, headers: { 'content-type': 'text/html' } }
      );
    }
    if (url.endsWith('/a.css')) return new Response(':root { --brand-primary: #0055FF; }', { status: 200 });
    if (url.endsWith('/b.css')) return new Response(':root { --brand-secondary: #047857; }', { status: 200 });
    if (url.endsWith('/c.css')) return new Response('.card { background: #F4F4F5; }', { status: 200 });
    if (url.endsWith('/d.css')) return new Response(':root { --brand-primary: #FF0000; }', { status: 200 });
    return new Response('not found', { status: 404 });
  };

  const fetched = await fetchPublicWebSource('https://acme.test/', { fetchImpl: mockFetch });
  assert.equal(fetched.stylesheets.length, 3);
  const extracted = extractBrandTokensFromWebSource(fetched);
  assert.equal(extracted.primary, '#0055FF');
  assert.equal(extracted.secondary, '#047857');

  // Private redirect rejection
  const redirectFetch = async () =>
    new Response(null, { status: 302, headers: { location: 'http://169.254.169.254/latest' } });
  await assert.rejects(
    () => fetchPublicWebSource('https://acme.test/redirect', { fetchImpl: redirectFetch }),
    /Blocked private/
  );
});

test('parseBrandExtractorArgs & runBrandExtractorCli support --from-url, --file, --format, --out, --allow-local, and SSRF guard', async () => {
  const parsed = parseBrandExtractorArgs([
    '--from-url',
    'https://acme.test',
    '--brand',
    'Acme',
    '--format',
    'css',
    '--allow-local',
    '--out',
    'tokens.css',
  ]);
  assert.equal(parsed.fromUrl, 'https://acme.test');
  assert.equal(parsed.brand, 'Acme');
  assert.equal(parsed.format, 'css');
  assert.equal(parsed.allowLocal, true);
  assert.equal(parsed.out, 'tokens.css');

  // Local HTTP server test for --from-url with --allow-local and SSRF block without --allow-local
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(`<!doctype html><html><head>
      <title>Local Studio</title>
      <meta name="theme-color" content="#0F62FE" />
      <style>:root { --surface-canvas: #FFFFFF; --text-primary: #09090B; }</style>
    </head><body><h1>Local</h1></body></html>`);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const localUrl = `http://127.0.0.1:${address.port}/`;
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'plui-brand-cli-'));

  try {
    // 1. SSRF block when --allow-local is omitted
    const blockedRes = await runBrandExtractorCli(['--from-url', localUrl]);
    assert.equal(blockedRes.exitCode, 1);

    // 2. --from-url + --allow-local + --format dtcg
    const dtcgOut = path.join(tempDir, 'tokens.dtcg.json');
    const dtcgRes = await runBrandExtractorCli([
      '--from-url',
      localUrl,
      '--allow-local',
      '--format',
      'dtcg',
      '--out',
      dtcgOut,
    ]);
    assert.equal(dtcgRes.exitCode, 0);
    const dtcgJson = JSON.parse(fs.readFileSync(dtcgOut, 'utf8'));
    assert.equal(dtcgJson.$schema, 'https://tr.designtokens.org/format/');

    // 3. --from-url with mocked fetchImpl + --format css & design-md
    const mockFetch = async () =>
      new Response(
        `<html><head><meta name="theme-color" content="#2563EB" /><style>:root { --surface-canvas: #FFFFFF; --text-primary: #09090B; }</style></head></html>`,
        { status: 200, headers: { 'content-type': 'text/html' } }
      );
    const cssRes = await runBrandExtractorCli(
      ['--from-url', 'https://acme.test/', '--brand', 'MockBrand', '--format', 'css'],
      { fetchImpl: mockFetch }
    );
    assert.equal(cssRes.exitCode, 0);
    assert.match(cssRes.output, /@theme/);

    const designRes = await runBrandExtractorCli(
      ['--from-url', 'https://acme.test/', '--brand', 'MockBrand', '--format', 'design-md'],
      { fetchImpl: mockFetch }
    );
    assert.equal(designRes.exitCode, 0);
    assert.match(designRes.output, /MockBrand/);

    // 4. Real CLI subprocess --help & --file
    const helpOut = execFileSync(process.execPath, [BRAND_CLI_PATH, '--help'], { encoding: 'utf8' });
    assert.match(helpOut, /--from-url/);

    const htmlPath = path.join(tempDir, 'brand.html');
    fs.writeFileSync(
      htmlPath,
      '<html><head><title>FileBrand</title><meta name="theme-color" content="#0F62FE" /></head></html>',
      'utf8'
    );
    const cliOut = execFileSync(
      process.execPath,
      [BRAND_CLI_PATH, '--file', htmlPath, '--format', 'json'],
      { encoding: 'utf8' }
    );
    const parsedOut = JSON.parse(cliOut);
    assert.equal(parsedOut.brand, 'FileBrand');
    assert.equal(parsedOut.primary, '#0F62FE');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});
