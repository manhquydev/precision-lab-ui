import { createFileRoute } from '@tanstack/react-router';

const DEFAULT_ORIGIN = 'https://precision-lab-ui.pages.dev';

function resolveOrigin(request?: Request): string {
  if (!request?.url) return DEFAULT_ORIGIN;
  try {
    return new URL(request.url).origin;
  } catch {
    return DEFAULT_ORIGIN;
  }
}

export function buildRobotsTxt(origin: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '# LLM & Agent Discovery',
    `# Index: ${origin}/llms.txt`,
    `# Full Corpus: ${origin}/llms-full.txt`,
    `# Remote MCP: ${origin}/mcp`,
    '',
  ].join('\n');
}

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: async (ctx?: { request?: Request }) => {
        const origin = resolveOrigin(ctx?.request);
        return new Response(buildRobotsTxt(origin), {
          status: 200,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        });
      },
    },
  },
});
