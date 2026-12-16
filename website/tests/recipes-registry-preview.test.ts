import { describe, expect, it } from 'vitest';
import { ADAPTED_RECIPES_DATA, RECIPES } from '../src/generated/content';
import { RECIPES_COPY } from '../src/components/recipes/recipes-copy';
import type { Locale } from '../src/lib/i18n';

const LOCALES: Locale[] = ['en', 'vi', 'zh', 'ja', 'ko', 'es'];
const FRAMEWORKS = ['react', 'vue', 'svelte', 'web-components'] as const;
const NEW_PAGE_KEYS = [
  'frameworkLabel',
  'viewportLabel',
  'viewportFull',
  'viewportTablet',
  'viewportMobile',
  'copyCode',
  'copyRegistry',
  'copiedRegistry',
  'openRegistryJson',
  'dependenciesLabel',
  'zeroDepsLabel',
] as const;

const EMOJI_RE = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;

describe('recipes interactive registry preview', () => {
  it('maintains 6-locale parity for all new RECIPES_COPY.page keys without emojis or template leaks', () => {
    for (const locale of LOCALES) {
      const pageCopy = RECIPES_COPY[locale].page;
      for (const key of NEW_PAGE_KEYS) {
        const value = pageCopy[key];
        expect(typeof value).toBe('string');
        expect(value.trim().length).toBeGreaterThan(0);
        expect(EMOJI_RE.test(value)).toBe(false);
        expect(/\{\{[^{}]+\}\}/.test(value)).toBe(false);
      }
    }
  });

  it('provides non-empty code, filename, dependencies, and promptAddendum across all 4 frameworks for all 26 recipes', () => {
    expect(RECIPES).toHaveLength(26);
    for (const recipe of RECIPES) {
      const variants = ADAPTED_RECIPES_DATA[recipe.slug];
      expect(variants).toBeDefined();
      for (const fw of FRAMEWORKS) {
        const variant = variants[fw];
        expect(variant).toBeDefined();
        expect(typeof variant.code).toBe('string');
        expect(variant.code.trim().length).toBeGreaterThan(0);
        expect(typeof variant.filename).toBe('string');
        expect(variant.filename.trim().length).toBeGreaterThan(0);
        expect(Array.isArray(variant.dependencies)).toBe(true);
        expect(typeof variant.promptAddendum).toBe('string');
        expect(variant.promptAddendum.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
