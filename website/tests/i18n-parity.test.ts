import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { getAuditCopy, getRemediationHint } from '../src/components/audit/audit-copy';
import { getDocsCopy, getLocalizedReference } from '../src/components/docs/docs-data';
import { GLOSSARY_COPY } from '../src/components/glossary/glossary-copy';
import { HOME_COPY } from '../src/components/home/home-copy';
import { RECIPES_COPY } from '../src/components/recipes/recipes-copy';
import { REFERENCES } from '../src/generated/content';
import { RULE_SEVERITY, type AuditRuleId } from '../src/lib/audit-engine';
import {
  DICTIONARIES,
  SUPPORTED_LOCALES,
  formatSwitchLocale,
  getDictionary,
  isValidLocale,
  type Locale,
} from '../src/lib/i18n';
import { m } from '../src/paraglide/messages';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MESSAGES_DIR = path.resolve(__dirname, '..', 'messages');
const EMOJI_RE = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;
const PLACEHOLDER_RE = /\{([a-zA-Z0-9_]+)\}/g;

function extractPlaceholders(value: string): string[] {
  const matches = [...value.matchAll(PLACEHOLDER_RE)].map((match) => match[1]);
  return matches.sort();
}

function loadMessages(locale: Locale): Record<string, string> {
  const raw = fs.readFileSync(path.join(MESSAGES_DIR, `${locale}.json`), 'utf8');
  const parsed = JSON.parse(raw) as Record<string, string>;
  delete parsed.$schema;
  return parsed;
}

describe('Paraglide JS v2 i18n parity across en, vi, zh, ja, ko, es', () => {
  it('exposes all 6 supported locales and validates them via isValidLocale', () => {
    expect(SUPPORTED_LOCALES).toEqual(['en', 'vi', 'zh', 'ja', 'ko', 'es']);
    for (const locale of SUPPORTED_LOCALES) {
      expect(isValidLocale(locale)).toBe(true);
    }
    expect(isValidLocale('fr')).toBe(false);
    expect(isValidLocale('')).toBe(false);
    expect(isValidLocale(null)).toBe(false);
  });

  it('has 100% key and {param} placeholder parity across messages/{en,vi,zh,ja,ko,es}.json with 0 emojis', () => {
    const catalogs = Object.fromEntries(
      SUPPORTED_LOCALES.map((locale) => [locale, loadMessages(locale)])
    ) as Record<Locale, Record<string, string>>;

    const enKeys = Object.keys(catalogs.en).sort();
    expect(enKeys.length).toBeGreaterThan(50);

    for (const locale of SUPPORTED_LOCALES) {
      const keys = Object.keys(catalogs[locale]).sort();
      expect(keys, `Key mismatch for ${locale}.json`).toEqual(enKeys);

      for (const key of enKeys) {
        const value = catalogs[locale][key];
        expect(value.trim().length, `Empty value for ${locale}.${key}`).toBeGreaterThan(0);
        expect(value, `Emoji detected in ${locale}.${key}`).not.toMatch(EMOJI_RE);
        expect(
          extractPlaceholders(value),
          `Placeholder mismatch for ${locale}.${key}`
        ).toEqual(extractPlaceholders(catalogs.en[key]));
      }
    }
  });

  it('compiles live Paraglide m.* functions and backs DICTIONARIES/getDictionary for every locale', () => {
    expect(m.nav_overview({}, { locale: 'en' })).toBe('Overview');
    expect(m.nav_overview({}, { locale: 'vi' })).toBe('Tổng quan');
    expect(m.nav_overview({}, { locale: 'zh' })).toBe('概览');
    expect(m.nav_overview({}, { locale: 'ja' })).toBe('概要');
    expect(m.nav_overview({}, { locale: 'ko' })).toBe('개요');
    expect(m.nav_overview({}, { locale: 'es' })).toBe('Resumen');

    expect(m.docs_specCount({ count: '14' }, { locale: 'en' })).toBe('14 specifications');
    expect(m.docs_specCount({ count: '14' }, { locale: 'vi' })).toBe('14 tài liệu đặc tả');
    expect(m.docs_specCount({ count: '14' }, { locale: 'zh' })).toBe('14 份规范文档');
    expect(m.docs_specCount({ count: '14' }, { locale: 'ja' })).toBe('14 件の仕様書');
    expect(m.docs_specCount({ count: '14' }, { locale: 'ko' })).toBe('14개 명세');
    expect(m.docs_specCount({ count: '14' }, { locale: 'es' })).toBe('14 especificaciones');

    for (const locale of SUPPORTED_LOCALES) {
      const dict = getDictionary(locale);
      expect(DICTIONARIES[locale].nav).toEqual(dict.nav);
      expect(DICTIONARIES[locale].footer).toEqual(dict.footer);
      expect(DICTIONARIES[locale].playground).toEqual(dict.playground);
      expect(formatSwitchLocale(locale, 'KO')).toContain('KO');
    }
  });

  it('prevents untranslated English leaks on core navigation & playground strings in vi, zh, ja, ko, es', () => {
    for (const locale of ['vi', 'zh', 'ja', 'ko', 'es'] as const) {
      const d = DICTIONARIES[locale];
      expect(d.nav.overview).not.toBe(DICTIONARIES.en.nav.overview);
      expect(d.nav.recipes).not.toBe(DICTIONARIES.en.nav.recipes);
      expect(d.nav.glossary).not.toBe(DICTIONARIES.en.nav.glossary);
      expect(d.nav.audit).not.toBe(DICTIONARIES.en.nav.audit);
      expect(d.nav.docs).not.toBe(DICTIONARIES.en.nav.docs);
      expect(d.playground.title).not.toBe(DICTIONARIES.en.playground.title);
      expect(d.footer.ctaTitle).not.toBe(DICTIONARIES.en.footer.ctaTitle);
    }
  });

  it('covers all 6 locales in HOME_COPY, RECIPES_COPY, GLOSSARY_COPY, DOCS_COPY, AUDIT_COPY, and REFERENCES', () => {
    const enHomeKeys = Object.keys(HOME_COPY.en).sort();
    const enRecipeKeys = Object.keys(RECIPES_COPY.en).sort();
    const enGlossaryKeys = Object.keys(GLOSSARY_COPY.en).sort();
    const enDocsKeys = Object.keys(getDocsCopy('en')).sort();
    const enAuditKeys = Object.keys(getAuditCopy('en')).sort();
    const rules = Object.keys(RULE_SEVERITY) as AuditRuleId[];

    for (const locale of SUPPORTED_LOCALES) {
      expect(Object.keys(HOME_COPY[locale]).sort()).toEqual(enHomeKeys);
      expect(Object.keys(RECIPES_COPY[locale]).sort()).toEqual(enRecipeKeys);
      expect(Object.keys(GLOSSARY_COPY[locale]).sort()).toEqual(enGlossaryKeys);
      expect(Object.keys(getDocsCopy(locale)).sort()).toEqual(enDocsKeys);
      expect(Object.keys(getAuditCopy(locale)).sort()).toEqual(enAuditKeys);

      for (const rule of rules) {
        expect(getRemediationHint(locale, rule).trim().length).toBeGreaterThan(0);
      }

      for (const doc of REFERENCES) {
        const localized = getLocalizedReference(doc.slug, locale, doc.title, doc.summary);
        expect(localized.title.trim().length).toBeGreaterThan(0);
        expect(localized.summary.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps v5.0.0 18-rule, 12-tool, 14-reference, and 20-recipe counts synced and excludes dead footer_probe* keys across all 6 Paraglide message catalogs', () => {
    const deadMessageKeys = [
      'footer_colHealthTitle',
      'footer_probeLabel',
      'footer_probeOk',
      'footer_probeChecking',
      'footer_probeError',
      'footer_probeRefresh',
    ] as const;
    const deadFooterProps = [
      'colHealthTitle',
      'probeLabel',
      'probeOk',
      'probeChecking',
      'probeError',
      'probeRefresh',
    ] as const;

    for (const locale of SUPPORTED_LOCALES) {
      const catalog = loadMessages(locale);
      for (const deadKey of deadMessageKeys) {
        expect(deadKey in catalog, `Dead key ${deadKey} still present in ${locale}.json`).toBe(false);
      }
      const footerDict = DICTIONARIES[locale].footer as Record<string, string>;
      for (const deadProp of deadFooterProps) {
        expect(deadProp in footerDict, `Dead prop ${deadProp} still present in DICTIONARIES.${locale}.footer`).toBe(false);
      }

      expect(catalog.footer_mcpSpec, `Stale MCP tool count in ${locale}.footer_mcpSpec`).toContain('12');
      expect(catalog.footer_mcpSpec, `Stale 11 tool count in ${locale}.footer_mcpSpec`).not.toContain('11');
      expect(catalog.footer_treeDocsLabel, `Stale reference count in ${locale}.footer_treeDocsLabel`).toContain('14');
      expect(catalog.footer_treeRecipesLabel, `Stale recipe count in ${locale}.footer_treeRecipesLabel`).toContain('20');
      expect(catalog.footer_ctaSubtitle, `Stale rule count in ${locale}.footer_ctaSubtitle`).toContain('18');
      expect(catalog.audit_eyebrow, `Stale rule count in ${locale}.audit_eyebrow`).toContain('18');
      expect(catalog.audit_noFindings, `Stale rule count in ${locale}.audit_noFindings`).toContain('18');
    }
  });
});
