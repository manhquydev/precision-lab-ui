import { createFileRoute } from '@tanstack/react-router';
import { RECIPES } from '@/generated/content';
import {
  buildShadcnRegistryItem,
  SUPPORTED_FRAMEWORKS,
  type TargetFramework,
} from '@/server/edge-mcp';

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
      GET: async ({ params, request }) => {
        const cleanSlug = params.slug.replace(/\.json$/i, '');
        const url = new URL(request.url);
        const frameworkParam = url.searchParams.get('framework') ?? 'react';
        if (!SUPPORTED_FRAMEWORKS.includes(frameworkParam as TargetFramework)) {
          return new Response(
            JSON.stringify(
              {
                error: `Unsupported framework "${frameworkParam}".`,
                validFrameworks: [...SUPPORTED_FRAMEWORKS],
              },
              null,
              2
            ),
            {
              status: 400,
              headers: {
                ...CORS_HEADERS,
                'Content-Type': 'application/json; charset=utf-8',
                'Cache-Control': 'public, max-age=300',
              },
            }
          );
        }
        const item = buildShadcnRegistryItem(cleanSlug, frameworkParam as TargetFramework);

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
