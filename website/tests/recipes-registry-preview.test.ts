import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ADAPTED_BLOCKS_DATA, ADAPTED_RECIPES_DATA, PAGE_BLOCKS, RECIPES } from '../src/generated/content';
import { RECIPES_COPY } from '../src/components/recipes/recipes-copy';
import { auditContent, collectUxHeuristics } from '../src/lib/audit-engine';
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

  it('provides non-empty code, filename, dependencies, and promptAddendum across all 4 frameworks for all 32 recipes', () => {
    expect(RECIPES).toHaveLength(32);
    expect(PAGE_BLOCKS).toHaveLength(6);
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

  it('provides non-empty code, filename, dependencies, and promptAddendum across all 4 frameworks for all 6 PAGE_BLOCKS', () => {
    expect(PAGE_BLOCKS).toHaveLength(6);
    for (const block of PAGE_BLOCKS) {
      const variants = ADAPTED_BLOCKS_DATA[block.slug];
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

  it('maintains 6-locale parity for RECIPES_COPY.blocksSection without emojis or template leaks', () => {
    const blockKeys = [
      'eyebrow',
      'title',
      'subtitle',
      'depsLabel',
      'copyCliLabel',
      'copiedCliLabel',
      'openJsonLabel',
      'previewLabel',
      'sourceLabel',
      'hideSourceLabel',
      'copyCodeLabel',
      'copiedCodeLabel',
      'copyPromptLabel',
      'copiedPromptLabel',
      'viewportFull',
      'viewportTablet',
      'viewportMobile',
    ] as const;
    for (const locale of LOCALES) {
      const blocksCopy = RECIPES_COPY[locale].blocksSection;
      for (const key of blockKeys) {
        const value = blocksCopy[key];
        expect(typeof value).toBe('string');
        expect(value.trim().length).toBeGreaterThan(0);
        expect(EMOJI_RE.test(value)).toBe(false);
        expect(/\{\{[^{}]+\}\}/.test(value)).toBe(false);
      }
    }
  });

  it('has zero React hooks inside .map() callbacks in recipes.tsx', () => {
    const recipesPath = path.resolve(__dirname, '../src/routes/recipes.tsx');
    const source = fs.readFileSync(recipesPath, 'utf8');
    // Match any .map((...) => { ... }) block and ensure no useState/useEffect/useMemo/useRef/useCallback inside
    const mapSegments = source.split(/\.map\s*\(/g).slice(1);
    expect(mapSegments.length).toBeGreaterThan(0);
    for (const seg of mapSegments) {
      const bodyPreview = seg.slice(0, 600);
      expect(/\buse(?:State|Effect|Memo|Ref|Callback|Context)\s*\(/.test(bodyPreview)).toBe(false);
    }
  });

  it('passes auditContent and collectUxHeuristics cleanly for recipes.tsx, PageBlocksWorkbench.tsx, and SplitPaneTriageInspectorDemo.tsx', () => {
    const files = [
      path.resolve(__dirname, '../src/routes/recipes.tsx'),
      path.resolve(__dirname, '../src/components/recipes/PageBlocksWorkbench.tsx'),
      path.resolve(__dirname, '../src/components/recipes/SplitPaneTriageInspectorDemo.tsx'),
    ];
    for (const filePath of files) {
      const content = fs.readFileSync(filePath, 'utf8');
      const auditRes = auditContent(content, filePath);
      const uxFindings = collectUxHeuristics(content, filePath);
      const errors = [...auditRes.findings, ...uxFindings].filter((f) => f.severity === 'error');
      const warnings = [...auditRes.findings, ...uxFindings].filter((f) => f.severity === 'warning');
      expect(errors).toEqual([]);
      expect(warnings).toEqual([]);
    }
  });

  it('maintains 6-locale parity for split-pane-triage-inspector recipe copy without emojis', () => {
    for (const locale of LOCALES) {
      const entry = RECIPES_COPY[locale].sections['split-pane-triage-inspector'];
      expect(entry.index).toBe('31');
      expect(entry.tabLabel.trim().length).toBeGreaterThan(0);
      expect(entry.title.trim().length).toBeGreaterThan(0);
      expect(entry.summary.trim().length).toBeGreaterThan(0);
      expect(EMOJI_RE.test(entry.tabLabel + entry.title + entry.summary)).toBe(false);
    }
  });
});
