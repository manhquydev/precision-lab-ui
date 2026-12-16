import { describe, expect, it } from 'vitest';
import {
  VALID_REGISTRY_POLARITIES,
  VALID_REGISTRY_PRESETS,
  buildShadcnCssVars,
  buildShadcnThemeRegistryItem,
  contrastRatio,
} from '../src/lib/shadcn-registry-vars';
import { handleRegistrySlugRequest } from '../src/routes/r.$slug';

function assertNoLeadingDashes(cssVars: {
  theme?: Record<string, string>;
  light?: Record<string, string>;
  dark?: Record<string, string>;
}) {
  for (const section of ['theme', 'light', 'dark'] as const) {
    const bucket = cssVars[section];
    if (!bucket) continue;
    for (const key of Object.keys(bucket)) {
      expect(key.startsWith('--')).toBe(false);
    }
  }
}

describe('shadcn-registry-vars and /r/$slug route', () => {
  it('emits zero -- keys and >= 4.5:1 WCAG AA contrast across all presets and custom hexes', () => {
    for (const preset of VALID_REGISTRY_PRESETS) {
      const cssVars = buildShadcnCssVars({ preset });
      assertNoLeadingDashes(cssVars);
      expect(cssVars.light).toBeDefined();
      expect(cssVars.dark).toBeDefined();

      const lightRatio = contrastRatio(
        cssVars.light!['brand-primary'],
        cssVars.light!['brand-foreground']
      );
      const darkRatio = contrastRatio(
        cssVars.dark!['brand-primary'],
        cssVars.dark!['brand-foreground']
      );
      expect(lightRatio).toBeGreaterThanOrEqual(4.5);
      expect(darkRatio).toBeGreaterThanOrEqual(4.5);
    }

    const custom = buildShadcnCssVars({ primary: '#7C3AED', secondary: '#0891B2' });
    assertNoLeadingDashes(custom);
    expect(
      contrastRatio(custom.light!['brand-primary'], custom.light!['brand-foreground'])
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(custom.dark!['brand-primary'], custom.dark!['brand-foreground'])
    ).toBeGreaterThanOrEqual(4.5);
  });

  it('serves GET /r/theme.json and /r/precision-theme.json with 200 and CORS headers', async () => {
    for (const slug of ['theme.json', 'precision-theme.json']) {
      const res = await handleRegistrySlugRequest(
        slug,
        new Request(`https://precision-lab.test/r/${slug}`)
      );
      expect(res.status).toBe(200);
      expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
      const body = (await res.json()) as ReturnType<typeof buildShadcnThemeRegistryItem>;
      expect(body.$schema).toBe('https://ui.shadcn.com/schema/registry-item.json');
      expect(body.type).toBe('registry:theme');
      expect(body.name).toBe('precision-theme');
      assertNoLeadingDashes(body.cssVars);
    }
  });

  it('supports preset, dark-only polarity, and target=ui on /r/admin-data-table.json', async () => {
    const res = await handleRegistrySlugRequest(
      'admin-data-table.json',
      new Request(
        'https://precision-lab.test/r/admin-data-table.json?preset=indigo-cyan&polarity=dark-only&target=ui'
      )
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    const body = (await res.json()) as {
      name: string;
      files: Array<{ path: string; target?: string }>;
      cssVars: {
        theme: Record<string, string>;
        light?: Record<string, string>;
        dark?: Record<string, string>;
      };
    };
    expect(body.name).toBe('admin-data-table');
    expect(body.files[0].target).toMatch(/^@ui\/precision-lab\/[^/]+$/);
    expect(body.cssVars.light).toBeUndefined();
    expect(body.cssVars.dark).toBeDefined();
    expect(body.cssVars.dark!['brand-primary']).toBe('#818cf8');
    assertNoLeadingDashes(body.cssVars);
  });

  it('accepts dual-polarity alias and custom hexes', async () => {
    const res = await handleRegistrySlugRequest(
      'theme.json',
      new Request(
        'https://precision-lab.test/r/theme.json?polarity=dual-polarity&primary=%230052CC&secondary=%230F766E'
      )
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as ReturnType<typeof buildShadcnThemeRegistryItem>;
    expect(body.meta.polarity).toBe('dual');
    expect(body.cssVars.light!['brand-primary']).toBe('#0052cc');
    expect(body.cssVars.light!['brand-secondary']).toBe('#0f766e');
  });

  it('returns 400 JSON on invalid preset, polarity, primary/secondary hexes, and target', async () => {
    const invalidCases = [
      'https://precision-lab.test/r/theme.json?preset=neon-rainbow',
      'https://precision-lab.test/r/theme.json?polarity=midnight-only',
      'https://precision-lab.test/r/theme.json?primary=not-a-hex',
      'https://precision-lab.test/r/theme.json?secondary=%2312345',
      'https://precision-lab.test/r/admin-data-table.json?target=invalid-target',
    ];

    for (const url of invalidCases) {
      const slug = new URL(url).pathname.split('/').pop()!;
      const res = await handleRegistrySlugRequest(slug, new Request(url));
      expect(res.status).toBe(400);
      expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
      const body = (await res.json()) as { error: string };
      expect(typeof body.error).toBe('string');
      expect(body.error.length).toBeGreaterThan(0);
    }

    expect(VALID_REGISTRY_POLARITIES).toEqual(['dual', 'dark-only', 'light-only']);
  });
});
