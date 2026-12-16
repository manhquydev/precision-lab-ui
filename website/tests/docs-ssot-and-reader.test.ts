import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MarkdownReader } from '../src/components/docs/MarkdownReader';
import {
  getDocsCopy,
  getLocalizedReference,
  getProjectDocs,
  MCP_PROMPTS,
  MCP_RESOURCES,
  MCP_TOOLS,
} from '../src/components/docs/docs-data';
import { SUPPORTED_LOCALES } from '../src/lib/i18n';
import {
  MCP_PROMPTS_META,
  MCP_RESOURCES_META,
  MCP_TOOLS_META,
  REFERENCES,
} from '../src/generated/content';

const VIETNAMESE_DIACRITIC_RE = /[\u00C0-\u1EF9]/;

describe('MarkdownReader', () => {
  it('renders ####, #####, and ###### headings without hanging', () => {
    const md = [
      '#### Level Four Heading',
      '##### Level Five Heading',
      '###### Level Six Heading',
    ].join('\n');

    const html = renderToStaticMarkup(createElement(MarkdownReader, { content: md }));
    expect(html).toContain('<h4');
    expect(html).toContain('Level Four Heading');
    expect(html).toContain('<h5');
    expect(html).toContain('Level Five Heading');
    expect(html).toContain('<h6');
    expect(html).toContain('Level Six Heading');
  });

  it('consumes stray pipe lines and malformed hash lines without infinite loops', () => {
    const md = [
      'Intro paragraph.',
      '| stray pipe line without separator',
      '####### Seven hashes fallback',
      '#NoSpaceHash',
      'Outro paragraph.',
    ].join('\n');

    const html = renderToStaticMarkup(createElement(MarkdownReader, { content: md }));
    expect(html).toContain('stray pipe line without separator');
    expect(html).toContain('Seven hashes fallback');
    expect(html).toContain('#NoSpaceHash');
    expect(html).toContain('Outro paragraph.');
  });
});

describe('docs-data MCP SSOT parity', () => {
  it('exports exact 12 MCP tools, 19 resources, and 6 prompts from generated content', () => {
    expect(MCP_TOOLS).toHaveLength(12);
    expect(MCP_TOOLS.map((t) => t.name)).toEqual(MCP_TOOLS_META.map((t) => t.name));

    expect(MCP_RESOURCES).toHaveLength(19);
    expect(MCP_RESOURCES).toEqual(MCP_RESOURCES_META.map((r) => r.uri));

    expect(MCP_PROMPTS).toHaveLength(6);
    expect(MCP_PROMPTS.map((p) => p.name)).toEqual(MCP_PROMPTS_META.map((p) => p.name));
  });

  it('provides accented Vietnamese descriptions for all tools and prompts with zero stale counts', () => {
    for (const tool of MCP_TOOLS) {
      expect(VIETNAMESE_DIACRITIC_RE.test(tool.descVi)).toBe(true);
      expect(tool.descVi).not.toMatch(/\b(13|15)\s+quy tắc\b/i);
      expect(tool.descVi).not.toMatch(/\b(9|12|15)\s+(mẫu|tài liệu)\b/i);
    }

    for (const prompt of MCP_PROMPTS) {
      expect(VIETNAMESE_DIACRITIC_RE.test(prompt.descVi)).toBe(true);
      expect(prompt.descVi).not.toMatch(/\b(13|15)\s+quy tắc\b/i);
      expect(prompt.descVi).not.toMatch(/\b(9|12|15)\s+(mẫu|tài liệu)\b/i);
    }

    const enCopy = getDocsCopy('en');
    const viCopy = getDocsCopy('vi');
    expect(enCopy.mcpToolsLabel).toBe('Tools (12)');
    expect(enCopy.mcpResourcesLabel).toBe('Resources (19)');
    expect(enCopy.mcpPromptsLabel).toBe('Prompts (6)');
    expect(viCopy.mcpToolsLabel).toBe('Công cụ (12)');
    expect(viCopy.mcpResourcesLabel).toBe('Tài nguyên (19)');
    expect(viCopy.mcpPromptsLabel).toBe('Prompt (6)');
  });

  it('localizes v4.1.0 and v5.0.0 reference docs across all 6 locales and uses dynamic recipe count in DocsOverview', () => {
    for (const slug of [
      'navigation-and-feedback-chrome',
      'ui-terminology-and-disciplines',
      'core-interactive-primitives',
    ]) {
      for (const locale of SUPPORTED_LOCALES) {
        const localized = getLocalizedReference(slug, locale, slug, 'Fallback summary');
        expect(localized.title.trim().length).toBeGreaterThan(0);
        expect(localized.summary.trim().length).toBeGreaterThan(0);
        if (locale !== 'en') {
          expect(localized.title).not.toBe(slug);
          expect(localized.summary).not.toBe('Fallback summary');
        }
      }
    }

    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const docsOverviewSrc = fs.readFileSync(
      path.resolve(__dirname, '../src/components/docs/DocsOverview.tsx'),
      'utf8'
    );
    expect(docsOverviewSrc).toContain('SYSTEM_COUNTS.recipes');
    expect(docsOverviewSrc).not.toContain('all 12 recipes');
    expect(docsOverviewSrc).not.toContain('12 mẫu thành phần');
    expect(docsOverviewSrc).not.toContain('12 个组件配方');
    expect(docsOverviewSrc).not.toContain('12 レシピ');
    expect(docsOverviewSrc).not.toContain('12개 레시피');
    expect(docsOverviewSrc).not.toContain('las 12 recetas');
  });

  it('exposes philosophy, roadmap, and pilot governance docs across all 6 locales while keeping REFERENCES at 14', () => {
    expect(REFERENCES).toHaveLength(14);
    for (const locale of SUPPORTED_LOCALES) {
      const copy = getDocsCopy(locale);
      expect(copy.navProjectDocs.trim().length).toBeGreaterThan(0);

      const projectDocs = getProjectDocs(locale);
      expect(projectDocs.map((d) => d.slug)).toEqual(['philosophy', 'roadmap', 'pilot']);
      for (const doc of projectDocs) {
        expect(doc.title.trim().length).toBeGreaterThan(0);
        expect(doc.summary.trim().length).toBeGreaterThan(0);
        expect(doc.content.trim().length).toBeGreaterThan(0);
        expect(doc.lineCount).toBeGreaterThan(0);
      }
    }
  });
});
