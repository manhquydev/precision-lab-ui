import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  AESTHETIC_ARCHETYPES,
  MOTION_ARCHETYPES,
} from '../../skills/precision-lab-ui/scripts/creative-engine.mjs';
import { getAuditCopy } from '../src/components/audit/audit-copy';
import { getDocsCopy } from '../src/components/docs/docs-data';
import {
  ARCHETYPES,
  buildDtcgPayload,
  buildMcpToolPayload,
  synthesizeDirection,
  type MotionArchetypeId,
} from '../src/components/home/CreativeDirectionPlayground';
import { HOME_COPY } from '../src/components/home/home-copy';
import { GLOSSARY_COPY } from '../src/components/glossary/glossary-copy';
import { RECIPES_COPY } from '../src/components/recipes/recipes-copy';
import { DICTIONARIES } from '../src/lib/i18n';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');

function collectStrings(value: unknown, prefix = '', skipPaths: Set<string> = new Set()): Array<{ path: string; text: string }> {
  if (skipPaths.has(prefix)) return [];
  if (typeof value === 'string') return [{ path: prefix, text: value }];
  if (Array.isArray(value)) {
    return value.flatMap((item, idx) => collectStrings(item, `${prefix}[${idx}]`, skipPaths));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) =>
      collectStrings(v, prefix ? `${prefix}.${k}` : k, skipPaths)
    );
  }
  return [];
}

describe('EN-mode Vietnamese leak prevention', () => {
  const viDiacriticsRe = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
  const unaccentedViTermsRe = /\b(kiem dinh|bang mau|tai lieu|cong ty|co phan|sao bac|phuong nam|minh khai)\b/i;

  it('contains zero Vietnamese text in EN dictionaries outside intentional live specimen', () => {
    const skipPaths = new Set([
      'home.ergonomics.proseParagraph1',
      'home.ergonomics.proseParagraph2',
    ]);

    const enTree = {
      i18n: DICTIONARIES.en,
      home: HOME_COPY.en,
      recipes: RECIPES_COPY.en,
      glossary: GLOSSARY_COPY.en,
      docs: getDocsCopy('en'),
      audit: getAuditCopy('en'),
    };

    const entries = collectStrings(enTree, '', skipPaths);
    for (const entry of entries) {
      expect(entry.text, `Unexpected Vietnamese diacritics at ${entry.path}`).not.toMatch(viDiacriticsRe);
      expect(entry.text, `Unexpected Vietnamese phrase at ${entry.path}`).not.toMatch(unaccentedViTermsRe);
    }

    expect(HOME_COPY.en.ergonomics.proseSpecimenBadge).toBe('LIVE SPECIMEN (VI)');
  });

  it('uses English queries and placeholders in EN recipes copy', () => {
    const enRecipes = RECIPES_COPY.en;
    expect(enRecipes.commandPalette.placeholder).toBe('Try "audit", "preset", "tokens", or "dark"...');
    expect(enRecipes.commandPalette.sampleChips.map((c) => c.query)).toEqual([
      'audit',
      'preset',
      'tokens',
      'dark',
    ]);
    expect(enRecipes.page.searchPlaceholder).toBe('Search recipes (e.g. bento, streaming, dialog)...');
    expect(Object.keys(enRecipes.categories).sort()).toEqual(
      Object.keys(RECIPES_COPY.vi.categories).sort()
    );
  });

  it('keeps AdminSurfacePatternsDemo EN defaults free of Vietnamese company names', () => {
    const src = fs.readFileSync(
      path.join(REPO_ROOT, 'website/src/components/recipes/AdminSurfacePatternsDemo.tsx'),
      'utf8'
    );
    expect(src).toContain('Northstar Systems Inc.');
    expect(src).toContain('Meridian Digital Labs');
    expect(src).toContain('Vanguard Studio');
    expect(src).not.toContain('Cong ty Co phan Sao Bac');
    expect(src).not.toContain('Kien Truc So Phuong Nam');
    expect(src).not.toContain('Acme Vietnam JSC');
  });
});

describe('CreativeDirectionPlayground MCP & DTCG schema parity', () => {
  const validAesthetics = new Set(Object.keys(AESTHETIC_ARCHETYPES));
  const validMotions = new Set(Object.keys(MOTION_ARCHETYPES));
  const motionIds: MotionArchetypeId[] = ['subtle', 'editorial', 'kinetic', 'spatial-3d'];

  it('produces valid synthesize_design_direction arguments for every archetype, polarity, and motion', () => {
    for (const archetype of ARCHETYPES) {
      for (const polarity of ['dark', 'light'] as const) {
        const direction = synthesizeDirection(archetype, archetype.defaultHue, polarity);
        const dtcg = buildDtcgPayload(direction);
        expect(dtcg.$schema).toBe('https://tr.designtokens.org/format/');

        for (const motion of motionIds) {
          const mcp = buildMcpToolPayload(direction, motion);
          expect(mcp.tool).toBe('synthesize_design_direction');
          expect(mcp.arguments.brand).toBe('Precision Lab');
          expect(mcp.arguments.domain).toBe('developer-platform');
          expect(validAesthetics.has(mcp.arguments.aesthetic)).toBe(true);
          expect(validMotions.has(mcp.arguments.motionArchetype)).toBe(true);
          expect(mcp.arguments.polarity).toBe(polarity === 'dark' ? 'dark-first' : 'light-first');
          expect(mcp.arguments.hue).toBeGreaterThanOrEqual(0);
          expect(mcp.arguments.hue).toBeLessThanOrEqual(360);
          expect(Object.keys(mcp.arguments).sort()).toEqual([
            'aesthetic',
            'brand',
            'domain',
            'hue',
            'motionArchetype',
            'polarity',
          ]);
        }
      }
    }
  });

  it('matches mcp_config.json in DocsOverview and McpReferenceSection snippets', () => {
    const mcpConfig = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, 'mcp_config.json'), 'utf8')
    );
    const serverCfg = mcpConfig.mcpServers['precision-lab-ui'];
    expect(serverCfg.command).toBe('node');
    expect(serverCfg.args).toEqual(['mcp/server.mjs', '--plugin-cwd']);

    const docsOverview = fs.readFileSync(
      path.join(REPO_ROOT, 'website/src/components/docs/DocsOverview.tsx'),
      'utf8'
    );
    expect(docsOverview).toContain('"command": "node"');
    expect(docsOverview).toContain('"args": ["mcp/server.mjs", "--plugin-cwd"]');
    expect(docsOverview).not.toContain('precision-lab-mcp');

    const mcpRef = fs.readFileSync(
      path.join(REPO_ROOT, 'website/src/components/home/McpReferenceSection.tsx'),
      'utf8'
    );
    expect(mcpRef).toContain('"command": "node"');
    expect(mcpRef).toContain('"args": ["mcp/server.mjs"]');
    expect(mcpRef).not.toContain('precision-lab-mcp');
  });

  it('excludes dead footer_probe* keys and stale v4.1.0 counts from EN dictionary and DocsOverview', () => {
    const footerKeys = Object.keys(DICTIONARIES.en.footer);
    expect(footerKeys).not.toContain('colHealthTitle');
    expect(footerKeys.some((k) => k.startsWith('probe'))).toBe(false);

    const docsOverview = fs.readFileSync(
      path.join(REPO_ROOT, 'website/src/components/docs/DocsOverview.tsx'),
      'utf8'
    );
    expect(docsOverview).toContain('SYSTEM_COUNTS.recipes');
    expect(docsOverview).not.toContain('all 12 recipes');
  });
});
