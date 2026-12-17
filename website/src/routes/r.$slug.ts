import { createFileRoute } from '@tanstack/react-router';
import { PAGE_BLOCKS, RECIPES } from '@/generated/content';
import {
  buildShadcnBaseRegistryItem,
  buildShadcnCssVars,
  buildShadcnThemeRegistryItem,
  normalizeRegistryHex,
  normalizeRegistryPolarity,
  VALID_REGISTRY_POLARITIES,
  VALID_REGISTRY_PRESETS,
  type RegistryPolarity,
  type RegistryPreset,
} from '@/lib/shadcn-registry-vars';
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

function jsonResponse(payload: unknown, status: number): Response {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}

export async function handleRegistrySlugRequest(slug: string, request: Request): Promise<Response> {
  const cleanSlug = slug.replace(/\.json$/i, '');
  const url = new URL(request.url);

  const presetParam = url.searchParams.get('preset') ?? 'a4-duo';
  if (!VALID_REGISTRY_PRESETS.includes(presetParam as RegistryPreset)) {
    return jsonResponse(
      {
        error: `Unsupported preset "${presetParam}".`,
        validPresets: [...VALID_REGISTRY_PRESETS],
      },
      400
    );
  }

  let polarity: RegistryPolarity;
  const polarityParam = url.searchParams.get('polarity') ?? 'dual';
  try {
    polarity = normalizeRegistryPolarity(polarityParam);
  } catch (err) {
    return jsonResponse(
      {
        error: err instanceof Error ? err.message : `Unsupported polarity "${polarityParam}".`,
        validPolarities: [...VALID_REGISTRY_POLARITIES],
      },
      400
    );
  }

  const primaryParam = url.searchParams.get('primary');
  let primary: string | null = null;
  if (primaryParam !== null) {
    try {
      primary = normalizeRegistryHex(primaryParam);
    } catch (err) {
      return jsonResponse(
        {
          error: err instanceof Error ? err.message : `Invalid primary hex "${primaryParam}".`,
        },
        400
      );
    }
  }

  const secondaryParam = url.searchParams.get('secondary');
  let secondary: string | null = null;
  if (secondaryParam !== null) {
    try {
      secondary = normalizeRegistryHex(secondaryParam);
    } catch (err) {
      return jsonResponse(
        {
          error: err instanceof Error ? err.message : `Invalid secondary hex "${secondaryParam}".`,
        },
        400
      );
    }
  }

  const targetParam = url.searchParams.get('target');
  if (targetParam !== null && targetParam !== 'ui' && targetParam !== 'default') {
    return jsonResponse(
      {
        error: `Unsupported target "${targetParam}".`,
        validTargets: ['default', 'ui'],
      },
      400
    );
  }

  if (cleanSlug === 'base' || cleanSlug === 'precision-base') {
    const baseItem = buildShadcnBaseRegistryItem({
      preset: presetParam,
      polarity,
      primary,
      secondary,
    });
    return jsonResponse(baseItem, 200);
  }

  if (cleanSlug === 'theme' || cleanSlug === 'precision-theme') {
    const themeItem = buildShadcnThemeRegistryItem({
      preset: presetParam,
      polarity,
      primary,
      secondary,
    });
    return jsonResponse(themeItem, 200);
  }

  const frameworkParam = url.searchParams.get('framework') ?? 'react';
  if (!SUPPORTED_FRAMEWORKS.includes(frameworkParam as TargetFramework)) {
    return jsonResponse(
      {
        error: `Unsupported framework "${frameworkParam}".`,
        validFrameworks: [...SUPPORTED_FRAMEWORKS],
      },
      400
    );
  }

  const item = buildShadcnRegistryItem(cleanSlug, frameworkParam as TargetFramework);
  if (!item) {
    return jsonResponse(
      {
        error: `Registry item "${cleanSlug}" not found.`,
        validSlugs: [...RECIPES.map((r) => r.slug), ...PAGE_BLOCKS.map((b) => b.slug)],
      },
      404
    );
  }

  const cssVars = buildShadcnCssVars({
    preset: presetParam,
    polarity,
    primary,
    secondary,
  });

  const files =
    targetParam === 'ui' && Array.isArray(item.files) && item.files.length > 0
      ? item.files.map((file, idx) => {
          if (idx !== 0) return file;
          const filename = file.path.split('/').pop() ?? file.path;
          return {
            ...file,
            target: `@ui/precision-lab/${filename}`,
          };
        })
      : item.files;

  return jsonResponse(
    {
      ...item,
      files,
      cssVars,
    },
    200
  );
}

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
        return handleRegistrySlugRequest(params.slug, request);
      },
    },
  },
});
