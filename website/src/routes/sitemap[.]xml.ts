import { createFileRoute } from '@tanstack/react-router';
import { REFERENCES } from '@/generated/content';

const DEFAULT_ORIGIN = 'https://precision-lab-ui.pages.dev';

function resolveOrigin(request?: Request): string {
  if (!request?.url) return DEFAULT_ORIGIN;
  try {
    return new URL(request.url).origin;
  } catch {
    return DEFAULT_ORIGIN;
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildSitemapXml(origin: string): string {
  const staticPaths: Array<{ path: string; priority: string }> = [
    { path: '/', priority: '1.0' },
    { path: '/tokens', priority: '0.9' },
    { path: '/recipes', priority: '0.9' },
    { path: '/audit', priority: '0.9' },
    { path: '/glossary', priority: '0.8' },
    { path: '/docs', priority: '0.9' },
    { path: '/docs/philosophy', priority: '0.8' },
    { path: '/docs/roadmap', priority: '0.8' },
    { path: '/docs/pilot', priority: '0.8' },
  ];

  const referencePaths = REFERENCES.map((ref) => ({
    path: `/docs/${ref.slug}`,
    priority: '0.7',
  }));

  const urls = [...staticPaths, ...referencePaths]
    .map(
      ({ path, priority }) =>
        `  <url>\n    <loc>${escapeXml(`${origin}${path}`)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`
    )
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    '',
  ].join('\n');
}

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async (ctx?: { request?: Request }) => {
        const origin = resolveOrigin(ctx?.request);
        return new Response(buildSitemapXml(origin), {
          status: 200,
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        });
      },
    },
  },
});
