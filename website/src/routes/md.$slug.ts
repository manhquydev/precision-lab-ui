import { createFileRoute } from '@tanstack/react-router';
import {
  PHILOSOPHY_DOC,
  PILOT_DOC,
  README_CONTENT,
  REFERENCES,
  ROADMAP_DOC,
} from '@/generated/content';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function resolveMarkdownBySlug(rawSlug: string): { slug: string; content: string } | null {
  const cleanSlug = rawSlug.replace(/\.md$/i, '').trim();
  if (!cleanSlug) return null;

  if (cleanSlug === 'readme') {
    return { slug: 'readme', content: README_CONTENT };
  }
  if (cleanSlug === 'philosophy' && PHILOSOPHY_DOC) {
    return { slug: 'philosophy', content: PHILOSOPHY_DOC.content };
  }
  if (cleanSlug === 'roadmap' && ROADMAP_DOC) {
    return { slug: 'roadmap', content: ROADMAP_DOC.content };
  }
  if (cleanSlug === 'pilot' && PILOT_DOC) {
    return { slug: 'pilot', content: PILOT_DOC.content };
  }

  const refDoc = REFERENCES.find((doc) => doc.slug === cleanSlug);
  if (refDoc) {
    return { slug: refDoc.slug, content: refDoc.content };
  }

  return null;
}

export const Route = createFileRoute('/md/$slug')({
  server: {
    handlers: {
      OPTIONS: async () => {
        return new Response(null, {
          status: 204,
          headers: CORS_HEADERS,
        });
      },
      GET: async ({ params }) => {
        const resolved = resolveMarkdownBySlug(params.slug);
        if (!resolved) {
          const validSlugs = [
            'readme',
            'philosophy',
            'roadmap',
            'pilot',
            ...REFERENCES.map((doc) => doc.slug),
          ];
          return new Response(
            `# 404 — Markdown Document Not Found\n\nUnknown slug: \`${params.slug}\`\n\nAvailable slugs:\n${validSlugs.map((s) => `- /md/${s}.md`).join('\n')}\n`,
            {
              status: 404,
              headers: {
                ...CORS_HEADERS,
                'Content-Type': 'text/markdown; charset=utf-8',
                'Cache-Control': 'public, max-age=300',
              },
            }
          );
        }

        return new Response(resolved.content, {
          status: 200,
          headers: {
            ...CORS_HEADERS,
            'Content-Type': 'text/markdown; charset=utf-8',
            'Cache-Control': 'public, max-age=300',
          },
        });
      },
    },
  },
});
