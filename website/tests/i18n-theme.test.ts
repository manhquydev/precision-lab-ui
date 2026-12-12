import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getAuditCopy, getRemediationHint } from '../src/components/audit/audit-copy';
import { getDocsCopy, REFERENCE_LOCALIZED } from '../src/components/docs/docs-data';
import { sanitizeDocText } from '../src/components/docs/MarkdownReader';
import {
  ARCHETYPES,
  synthesizeDirection,
  wcagContrast,
} from '../src/components/home/CreativeDirectionPlayground';
import { useSyncedTheme } from '../src/components/home/HomePrimitives';
import { RECIPES_COPY } from '../src/components/recipes/recipes-copy';
import {
  MCP_PROMPTS_META,
  MCP_RESOURCES_META,
  MCP_TOOLS_META,
  RECIPES,
  REFERENCES,
  SYSTEM_COUNTS,
} from '../src/generated/content';
import { RULE_SEVERITY, type AuditRuleId } from '../src/lib/audit-engine';
import { DICTIONARIES, normalizeVietnamese } from '../src/lib/i18n';
import {
  isValidPreset,
  PRESET_OPTIONS,
  resolveInitialPreset,
  resolveInitialTheme,
  THEME_INIT_SCRIPT,
  ThemeContext,
  useTheme,
  type ThemeContextValue,
} from '../src/lib/theme';

describe('i18n EN/VI key parity and Vietnamese normalization', () => {
  it('has identical keys between EN and VI audit copy', () => {
    const en = getAuditCopy('en');
    const vi = getAuditCopy('vi');
    expect(Object.keys(en).sort()).toEqual(Object.keys(vi).sort());
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(vi[key].trim().length).toBeGreaterThan(0);
    }
  });

  it('has EN and VI remediation hints for every audit rule', () => {
    const rules = Object.keys(RULE_SEVERITY) as AuditRuleId[];
    for (const rule of rules) {
      expect(getRemediationHint('en', rule).trim().length).toBeGreaterThan(0);
      expect(getRemediationHint('vi', rule).trim().length).toBeGreaterThan(0);
    }
  });

  it('has identical keys between EN and VI docs copy and covers all 11 references', () => {
    const en = getDocsCopy('en');
    const vi = getDocsCopy('vi');
    expect(Object.keys(en).sort()).toEqual(Object.keys(vi).sort());

    expect(REFERENCES.length).toBe(11);
    for (const doc of REFERENCES) {
      const localized = REFERENCE_LOCALIZED[doc.slug];
      expect(localized).toBeDefined();
      expect(localized.titleVi.trim().length).toBeGreaterThan(0);
      expect(localized.summaryVi.trim().length).toBeGreaterThan(0);
    }
  });

  it('normalizes Vietnamese diacritics consistently', () => {
    expect(normalizeVietnamese('Tiếng Việt có dấu đ/Đ')).toBe('tieng viet co dau d/d');
    expect(normalizeVietnamese('  Kiểm định UI  ')).toBe('kiem dinh ui');
  });

  it('uses proper Vietnamese diacritics across VI copy dictionaries', () => {
    const unaccentedViRe =
      /\b(Khong|khong|Kiem dinh|kiem dinh|Tai lieu|tai lieu|Bang mau|bang mau|Huong khac phuc|Nghiem ngat|Tieu chuan|Mau thanh phan|Tong quan|Giay phep)\b/;
    const samples: string[] = [
      ...Object.values(DICTIONARIES.vi.nav),
      ...Object.values(DICTIONARIES.vi.actions),
      ...Object.values(DICTIONARIES.vi.commandSections),
      ...Object.values(DICTIONARIES.vi.footer),
      ...Object.values(DICTIONARIES.vi.playground),
      ...Object.values(getAuditCopy('vi')),
      ...Object.values(getDocsCopy('vi')).flatMap((v) =>
        typeof v === 'string'
          ? [v]
          : v.flatMap((pillar) => [pillar.title, pillar.summary])
      ),
      ...(Object.keys(RULE_SEVERITY) as AuditRuleId[]).map((r) => getRemediationHint('vi', r)),
      ...Object.values(REFERENCE_LOCALIZED).flatMap((v) => [v.titleVi, v.summaryVi]),
    ];
    for (const text of samples) {
      expect(text).not.toMatch(unaccentedViRe);
    }
    expect(DICTIONARIES.vi.nav.audit).toBe('Kiểm định');
    expect(DICTIONARIES.vi.nav.docs).toBe('Tài liệu');
  });

  it('sanitizes raw template leaks and emojis in documentation text', () => {
    const dirty = 'Hello {{BRAND_NAME}} world 🚀!';
    const cleaned = sanitizeDocText(dirty);
    expect(cleaned).not.toContain('{{BRAND_NAME}}');
    expect(cleaned).not.toContain('🚀');
    expect(cleaned).toContain('[BRAND_NAME]');
  });
});

describe('theme polarity and preset contracts', () => {
  it('exposes all 4 canonical presets with valid hex colors', () => {
    const ids = PRESET_OPTIONS.map((p) => p.id);
    expect(ids).toEqual(['a4-duo', 'indigo-cyan', 'amber-rose', 'monochrome-ink']);
    for (const preset of PRESET_OPTIONS) {
      expect(isValidPreset(preset.id)).toBe(true);
      expect(preset.lightPrimary).toMatch(/^#[0-9A-F]{6}$/i);
      expect(preset.darkPrimary).toMatch(/^#[0-9A-F]{6}$/i);
    }
    expect(isValidPreset('unknown-preset')).toBe(false);
    expect(isValidPreset(null)).toBe(false);
  });

  it('defaults safely in SSR environment and honors prefers-color-scheme in init script', () => {
    expect(resolveInitialTheme()).toBe('dark');
    expect(resolveInitialPreset()).toBe('a4-duo');
    expect(THEME_INIT_SCRIPT).toContain("prefers-color-scheme: light");
    expect(THEME_INIT_SCRIPT).toContain("pl-theme");
    expect(THEME_INIT_SCRIPT).toContain("pl-preset");
  });

  it('keeps multiple ThemeContext consumers (useTheme & useSyncedTheme) in sync', () => {
    const sharedValue: ThemeContextValue = {
      mounted: true,
      theme: 'light',
      preset: 'amber-rose',
      setTheme: () => {},
      setThemeWithTransition: () => {},
      toggleTheme: () => {},
      setPreset: () => {},
    };

    function HeaderConsumer() {
      const { theme, preset } = useTheme();
      return React.createElement('span', { 'data-role': 'header' }, `${theme}:${preset}`);
    }

    function HeroConsumer() {
      const { theme, preset } = useSyncedTheme();
      return React.createElement('span', { 'data-role': 'hero' }, `${theme}:${preset}`);
    }

    const html = renderToStaticMarkup(
      React.createElement(
        ThemeContext.Provider,
        { value: sharedValue },
        React.createElement(HeaderConsumer),
        React.createElement(HeroConsumer)
      )
    );

    expect(html).toContain('data-role="header">light:amber-rose<');
    expect(html).toContain('data-role="hero">light:amber-rose<');
  });

  it('guarantees WCAG AA >= 4.5:1 for every preset x polarity token in app.css', () => {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const appCss = fs.readFileSync(path.resolve(__dirname, '../src/styles/app.css'), 'utf8');

    const parseHex = (hex: string) => {
      const clean = hex.replace('#', '');
      const n = parseInt(clean, 16);
      return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    };

    for (const preset of PRESET_OPTIONS) {
      for (const polarity of ['dark', 'light'] as const) {
        const blockRe = new RegExp(
          `:root\\[data-theme="${polarity}"\\]\\[data-preset="${preset.id}"\\]\\s*\\{([^}]+)\\}`,
          'm'
        );
        const match = appCss.match(blockRe);
        expect(match, `Missing CSS block for ${preset.id} (${polarity})`).toBeTruthy();
        const block = match![1];

        const primary = block.match(/--brand-primary:\s*(#[0-9a-fA-F]{6})/)?.[1];
        const secondary = block.match(/--brand-secondary:\s*(#[0-9a-fA-F]{6})/)?.[1];
        const brandFg = block.match(/--brand-foreground:\s*(#[0-9a-fA-F]{6})/)?.[1];
        const secondaryFg = block.match(/--brand-secondary-foreground:\s*(#[0-9a-fA-F]{6})/)?.[1];
        const gradientFg = block.match(/--on-brand-gradient:\s*(#[0-9a-fA-F]{6})/)?.[1];

        expect(primary).toBeTruthy();
        expect(secondary).toBeTruthy();
        expect(brandFg).toBeTruthy();
        expect(secondaryFg).toBeTruthy();
        expect(gradientFg).toBeTruthy();

        const primaryRatio = wcagContrast(parseHex(primary!), parseHex(brandFg!));
        const secondaryRatio = wcagContrast(parseHex(secondary!), parseHex(secondaryFg!));
        const pRgb = parseHex(primary!);
        const sRgb = parseHex(secondary!);
        const midRgb = {
          r: Math.round((pRgb.r + sRgb.r) / 2),
          g: Math.round((pRgb.g + sRgb.g) / 2),
          b: Math.round((pRgb.b + sRgb.b) / 2),
        };
        const gradientMidRatio = wcagContrast(midRgb, parseHex(gradientFg!));

        expect(primaryRatio, `${preset.id} ${polarity} primary`).toBeGreaterThanOrEqual(4.5);
        expect(secondaryRatio, `${preset.id} ${polarity} secondary`).toBeGreaterThanOrEqual(4.5);
        expect(gradientMidRatio, `${preset.id} ${polarity} gradient mid`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('guarantees WCAG AA >= 4.5:1 for all 6 playground archetypes across polarities and hues', () => {
    const sampleHues = [0, 60, 120, 180, 240, 300];
    for (const archetype of ARCHETYPES) {
      for (const polarity of ['dark', 'light'] as const) {
        for (const hue of sampleHues) {
          const result = synthesizeDirection(archetype, hue, polarity);
          expect(
            result.wcagRatio,
            `${archetype.id} ${polarity} hue=${hue}`
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });
});

describe('SSOT anti-drift and recipes workbench parity', () => {
  it('keeps SYSTEM_COUNTS aligned with generated SSOT arrays', () => {
    expect(SYSTEM_COUNTS.recipes).toBe(RECIPES.length);
    expect(SYSTEM_COUNTS.references).toBe(REFERENCES.length);
    expect(SYSTEM_COUNTS.mcpTools).toBe(MCP_TOOLS_META.length);
    expect(SYSTEM_COUNTS.mcpResources).toBe(MCP_RESOURCES_META.length);
    expect(SYSTEM_COUNTS.mcpPrompts).toBe(MCP_PROMPTS_META.length);
    expect(SYSTEM_COUNTS.staticRules).toBe(Object.keys(RULE_SEVERITY).length);
    expect(SYSTEM_COUNTS.liveChecks).toBeGreaterThan(0);
  });

  it('has EN/VI parity and proper Vietnamese diacritics across all 12 recipes', () => {
    const enSections = Object.keys(RECIPES_COPY.en.sections).sort();
    const viSections = Object.keys(RECIPES_COPY.vi.sections).sort();
    expect(enSections).toHaveLength(12);
    expect(enSections).toEqual(viSections);
    expect(Object.keys(RECIPES_COPY.en.page).sort()).toEqual(
      Object.keys(RECIPES_COPY.vi.page).sort()
    );

    const unaccentedViRe =
      /\b(Khong|khong|Kiem dinh|kiem dinh|Tai lieu|tai lieu|Bang mau|bang mau|Mau thanh phan|Tong quan|Sao chep|Thanh phan)\b/;
    const viSamples = [
      ...Object.values(RECIPES_COPY.vi.page),
      ...Object.values(RECIPES_COPY.vi.sections).flatMap((s) => [s.tabLabel, s.title, s.summary]),
    ];
    for (const text of viSamples) {
      expect(text.trim().length).toBeGreaterThan(0);
      expect(text).not.toMatch(unaccentedViRe);
    }
  });

  it('eliminates hardcoded version drift in api.health.ts and llms[.]txt.ts', () => {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const healthSrc = fs.readFileSync(path.resolve(__dirname, '../src/routes/api.health.ts'), 'utf8');
    const llmsSrc = fs.readFileSync(path.resolve(__dirname, '../src/routes/llms[.]txt.ts'), 'utf8');
    expect(healthSrc).toContain('SKILL_VERSION');
    expect(healthSrc).not.toContain("'3.1.0'");
    expect(healthSrc).not.toContain("'3.0.0'");
    expect(llmsSrc).toContain('SYSTEM_COUNTS');
    expect(llmsSrc).toContain('MCP_TOOLS_META');
  });
});
