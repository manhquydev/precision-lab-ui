import { describe, expect, it } from 'vitest';
import { HOME_COPY } from '../src/components/home/home-copy';
import { TOKENS_COPY } from '../src/components/tokens/tokens-copy';
import { SUPPORTED_LOCALES } from '../src/lib/i18n';
import {
  compileEdgeDtcgTokens,
  synthesizeEdgeDesignDirection,
} from '../src/server/edge-mcp';

function collectKeys(obj: unknown, prefix = ''): string[] {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return [];
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

function collectStrings(obj: unknown): string[] {
  if (typeof obj === 'string') return [obj];
  if (!obj || typeof obj !== 'object') return [];
  return Object.values(obj as Record<string, unknown>).flatMap(collectStrings);
}

describe('Tokens Workbench server helpers & i18n parity', () => {
  it('synthesizes dark-only and light-only directions with zero leaked second-theme blocks', () => {
    const darkOnly = synthesizeEdgeDesignDirection({
      brand: 'Obsidian Ops',
      domain: 'ai-workbench',
      aesthetic: 'swiss-editorial',
      polarity: 'dark-only',
      hue: 215,
    });
    expect(darkOnly.direction.polarity).toBe('dark-only');
    expect(darkOnly.palette.dark).toBeDefined();
    expect('light' in darkOnly.palette).toBe(false);
    expect(darkOnly.contrastReport.dark).toBeDefined();
    expect('light' in darkOnly.contrastReport).toBe(false);
    expect(darkOnly.dtcgTokens.color.dark).toBeDefined();
    expect('light' in darkOnly.dtcgTokens.color).toBe(false);
    expect(darkOnly.cssTokens).toContain(":root, .dark, [data-theme='dark']");
    expect(darkOnly.cssTokens).not.toContain("[data-theme='light']");
    expect(darkOnly.designMd).toContain('Obsidian Dark');
    expect(darkOnly.designMd).not.toContain('Crisp Light');

    const lightOnly = synthesizeEdgeDesignDirection({
      brand: 'Crisp Studio',
      domain: 'editorial-publishing',
      aesthetic: 'warm-organic',
      polarity: 'light-only',
      hue: 28,
    });
    expect(lightOnly.direction.polarity).toBe('light-only');
    expect(lightOnly.palette.light).toBeDefined();
    expect('dark' in lightOnly.palette).toBe(false);
    expect(lightOnly.contrastReport.light).toBeDefined();
    expect('dark' in lightOnly.contrastReport).toBe(false);
    expect(lightOnly.dtcgTokens.color.light).toBeDefined();
    expect('dark' in lightOnly.dtcgTokens.color).toBe(false);
    expect(lightOnly.cssTokens).toContain(":root, .light, [data-theme='light']");
    expect(lightOnly.cssTokens).not.toContain("[data-theme='dark']");
    expect(lightOnly.designMd).toContain('Crisp Light');
    expect(lightOnly.designMd).not.toContain('Obsidian Dark');
  });

  it('compiles DTCG tokens bidirectionally via compileEdgeDtcgTokens', () => {
    const synth = synthesizeEdgeDesignDirection({
      brand: 'Roundtrip Lab',
      aesthetic: 'spatial-bento',
      polarity: 'dual-polarity',
    });

    const fromDtcg = compileEdgeDtcgTokens({
      inputFormat: 'dtcg',
      content: JSON.stringify(synth.dtcgTokens),
      brand: 'Roundtrip Lab',
    });
    expect(fromDtcg.tokenCount).toBeGreaterThan(10);
    expect(fromDtcg.cssTokens).toContain('@theme inline');
    expect(fromDtcg.cssTokens).toContain('light-dark(');
    expect(fromDtcg.contrastReport.passed).toBe(true);

    const fromCssLegacy = compileEdgeDtcgTokens({
      inputFormat: 'css',
      content: fromDtcg.cssTokens,
      brand: 'Roundtrip Lab',
      legacyThemeSyntax: true,
    });
    expect(fromCssLegacy.cssTokens).toContain('@theme {');
    expect(fromCssLegacy.cssTokens).toContain(':root, [data-theme="light"]');
    expect(fromCssLegacy.cssTokens).toContain('.dark, [data-theme="dark"]');
    expect(fromCssLegacy.designMd).toContain('Roundtrip Lab');
  });

  it('maintains 6-locale parity for tokens-copy.ts without UI emojis or template leaks', () => {
    const enKeys = collectKeys(TOKENS_COPY.en);
    for (const locale of SUPPORTED_LOCALES) {
      const dict = TOKENS_COPY[locale];
      expect(collectKeys(dict)).toEqual(enKeys);
      for (const str of collectStrings(dict)) {
        expect(str.trim().length).toBeGreaterThan(0);
        expect(str).not.toMatch(/\{\{.*\}\}/);
        expect(str).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
      }
      expect(HOME_COPY[locale].playgroundExt.tokensCta.trim().length).toBeGreaterThan(0);
      expect(HOME_COPY[locale].playgroundExt.darkOnlyLabel.trim().length).toBeGreaterThan(0);
      expect(HOME_COPY[locale].playgroundExt.lightOnlyLabel.trim().length).toBeGreaterThan(0);
    }
  });
});
