import { createFileRoute } from '@tanstack/react-router';
import { RECIPES } from '@/generated/content';
import { buildShadcnRegistryItem } from '@/server/edge-mcp';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export const Route = createFileRoute('/r/$slug')({
  server: {
    handlers: {
      OPTIONS: async () => {
        return new Response(null, {
          status: 204,
          headers: CORS_HEADERS,
        });
      },
      GET: async ({ params }) => {
        const cleanSlug = params.slug.replace(/\.json$/i, '');
        const item = buildShadcnRegistryItem(cleanSlug);

        if (!item) {
          return new Response(
            JSON.stringify(
              {
                error: `Registry item "${cleanSlug}" not found.`,
                validSlugs: RECIPES.map((r) => r.slug),
              },
              null,
              2
            ),
            {
              status: 404,
              headers: {
                ...CORS_HEADERS,
                'Content-Type': 'application/json; charset=utf-8',
                'Cache-Control': 'public, max-age=300',
              },
            }
          );
        }

        return new Response(JSON.stringify(item, null, 2), {
          status: 200,
          headers: {
            ...CORS_HEADERS,
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'public, max-age=300',
          },
        });
      },
    },
  },
});
