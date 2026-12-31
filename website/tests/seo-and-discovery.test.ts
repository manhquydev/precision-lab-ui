import fs from 'node:fs';
import path from 'node:path';
import { expect, it, vi } from 'vitest';
import { REFERENCES } from '../src/generated/content';
import { Route as RobotsRoute } from '../src/routes/robots[.]txt';
import { Route as SitemapRoute } from '../src/routes/sitemap[.]xml';

vi.mock('@tanstack/react-router', () => ({
  createFileRoute: () => (options: unknown) => options,
}));

const {
  server: { handlers: robotsHandlers },
} = RobotsRoute as unknown as {
  server: { handlers: { GET: (ctx?: { request?: Request }) => Promise<Response> } };
};

const {
  server: { handlers: sitemapHandlers },
} = SitemapRoute as unknown as {
  server: { handlers: { GET: (ctx?: { request?: Request }) => Promise<Response> } };
};

it('serves /robots.txt with crawler and LLM discovery directives', async () => {
  const request = new Request('https://precision-lab.example/robots.txt');
  const response = await robotsHandlers.GET({ request });
  const body = await response.text();

  expect(response.status).toBe(200);
  expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
  expect(body).toContain('User-agent: *');
  expect(body).toContain('Allow: /');
  expect(body).toContain('Sitemap: https://precision-lab.example/sitemap.xml');
  expect(body).toContain('# Index: https://precision-lab.example/llms.txt');
  expect(body).toContain('# Full Corpus: https://precision-lab.example/llms-full.txt');
  expect(body).toContain('# Remote MCP: https://precision-lab.example/mcp');
});

it('serves /sitemap.xml with all primary routes, governance docs, and 14 references', async () => {
  const request = new Request('https://precision-lab.example/sitemap.xml');
  const response = await sitemapHandlers.GET({ request });
  const body = await response.text();

  expect(response.status).toBe(200);
  expect(response.headers.get('Content-Type')).toBe('application/xml; charset=utf-8');
  expect(body).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');

  const requiredPaths = [
    '/',
    '/tokens',
    '/recipes',
    '/audit',
    '/glossary',
    '/docs',
    '/docs/philosophy',
    '/docs/roadmap',
    '/docs/pilot',
  ];

  for (const routePath of requiredPaths) {
    expect(body).toContain(`<loc>https://precision-lab.example${routePath}</loc>`);
  }

  expect(REFERENCES).toHaveLength(14);
  for (const ref of REFERENCES) {
    expect(body).toContain(`<loc>https://precision-lab.example/docs/${ref.slug}</loc>`);
  }
});

it('provides valid favicon.svg and binary favicon.ico assets in public/', () => {
  const publicDir = path.resolve(__dirname, '../public');
  const svgPath = path.join(publicDir, 'favicon.svg');
  const icoPath = path.join(publicDir, 'favicon.ico');

  expect(fs.existsSync(svgPath)).toBe(true);
  expect(fs.existsSync(icoPath)).toBe(true);

  const svgContent = fs.readFileSync(svgPath, 'utf8');
  expect(svgContent).toContain('<svg');
  expect(svgContent).toContain('#09090B');
  expect(svgContent).toContain('#3387FF');
  expect(svgContent).toContain('#34D399');

  const icoBuffer = fs.readFileSync(icoPath);
  // ICO header magic bytes: 00 00 01 00 (reserved=0, type=1)
  expect(icoBuffer.readUInt16LE(0)).toBe(0);
  expect(icoBuffer.readUInt16LE(2)).toBe(1);
  const entryCount = icoBuffer.readUInt16LE(4);
  expect(entryCount).toBeGreaterThanOrEqual(1);
  // Verify embedded PNG entries (supports single- and multi-size ICO files)
  let has32x32 = false;
  for (let i = 0; i < entryCount; i++) {
    const dirOffset = 6 + i * 16;
    const width = icoBuffer[dirOffset] || 256;
    const height = icoBuffer[dirOffset + 1] || 256;
    const imageOffset = icoBuffer.readUInt32LE(dirOffset + 12);
    expect(icoBuffer.subarray(imageOffset, imageOffset + 4).toString('hex')).toBe('89504e47');
    if (width === 32 && height === 32) has32x32 = true;
  }
  expect(has32x32).toBe(true);
});
